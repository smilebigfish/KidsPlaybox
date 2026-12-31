import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENGINE_DIR = path.join(ROOT, 'shared', 'engines', 'story-sticker');
const STORIES_DIR = path.join(ROOT, 'stories');
const CATALOG_PATH = path.join(ROOT, 'src', 'data', 'stories.js');
const CWEBP_CANDIDATES = ['/opt/homebrew/bin/cwebp', '/usr/local/bin/cwebp', 'cwebp'];
const WIDTH = 1600;
const HEIGHT = 800;

function roundSvgFloats(svg) {
  return svg
    .replace(/-?\d+\.\d{3,}/g, (match) => {
      const s = Number(match).toFixed(2).replace(/\.?0+$/, '');
      return s === '-0' ? '0' : s;
    })
    .replace(/>\s+</g, '><');
}

function loadCommonSprites() {
  const p = path.join(ENGINE_DIR, 'common-sprites.js');
  if (!fs.existsSync(p)) return {};
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(p, 'utf-8'), ctx);
  return ctx.window.COMMON_SPR || {};
}

function detectFormat(html, storyObj) {
  const hasKit = html.includes('function KIT(');
  const hasParent = Boolean(storyObj && storyObj.parent && typeof storyObj.parent === 'object');
  if (hasKit && hasParent) return 'v3'; // 157 格式：KIT + STORY.parent
  if (hasKit) return 'v2'; // 61–155 格式：KIT，無 STORY.parent
  return 'v1'; // 1–60 格式：BOOK()
}

function stripKitRuntime(storyJs) {
  const kitIdx = storyJs.indexOf('function KIT(');
  if (kitIdx < 0) return storyJs;
  const openBrace = storyJs.indexOf('{');
  let depth = 0;
  let i = storyJs.indexOf('{', kitIdx);
  for (; i < storyJs.length; i++) {
    if (storyJs[i] === '{') depth++;
    else if (storyJs[i] === '}') {
      depth--;
      if (depth === 0) break;
    }
  }
  if (openBrace < 0 || depth !== 0) return storyJs;
  let rest = storyJs
    .slice(i + 1)
    .replace(/^\s*\n/, '')
    .replace(/(?<![.\w$])PROP(?=[.\[])/g, 'KPBKit.PROP')
    .replace(/(?<![.\w$])FX(?=[.\[])/g, 'KPBKit.FX')
    .replace(/(?<![.\w$])fade\(/g, 'KPBKit.fade(');
  if (rest.includes('KPBKit.FX.') && !/\bconst\s+m\s*=/.test(rest) && /\bm\s*\(/.test(rest)) {
    rest = 'const m=(e,a,b)=>e>=a&&e<b;\n' + rest;
  }
  return storyJs.slice(0, openBrace + 1) + '\n' + rest;
}

function collectSeekSpriteIds(storyJs) {
  const ids = new Set();
  const stub = {
    FX: {},
    KPBKit: { PROP: {}, FX: {}, fade: () => {} },
    STORY: {},
    SPR: {},
    USE: {},
    thumb: 0,
    later: () => {},
    play: () => {},
    tone: () => {},
    noise: () => {},
    hump: () => 0,
    ss: () => 0,
    arc: () => 0,
    lerp: (a, b, t) => a + (b - a) * t,
    clamp: (v) => v,
    START: () => {},
    BOOK: (b) => {
      for (const p of (b && b.pages) || []) {
        if (p && p.sk) {
          if (p.sk.img) ids.add(p.sk.img);
          if (p.sk.hap) ids.add(p.sk.hap);
        }
      }
    },
    KIT: (s) => {
      if (s && Array.isArray(s.seek)) {
        if (s.seek[0]) ids.add(s.seek[0]);
        if (s.seek[1]) ids.add(s.seek[1]);
      }
    },
  };
  stub.window = stub;
  try {
    vm.runInNewContext(storyJs, stub, { timeout: 2000 });
  } catch {
    for (const m of storyJs.matchAll(/seek\s*:\s*\[\s*'([^']+)'\s*,\s*'([^']+)'/g)) {
      ids.add(m[1]);
      ids.add(m[2]);
    }
    for (const m of storyJs.matchAll(/\bsk\s*:\s*\{[^}]*img\s*:\s*'([^']+)'[^}]*hap\s*:\s*'([^']+)'[^}]*\}/g)) {
      ids.add(m[1]);
      ids.add(m[2]);
    }
  }
  return ids;
}

function stripObjectProps(src, propSet) {
  let out = '';
  let i = 0;
  let inStr = null;
  let inLineComment = false;
  let inBlockComment = false;
  const isIdent = (c) => /[a-zA-Z0-9_$]/.test(c || '');

  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];
    if (inLineComment) {
      out += ch;
      if (ch === '\n') inLineComment = false;
      i++;
      continue;
    }
    if (inBlockComment) {
      out += ch;
      if (ch === '*' && next === '/') {
        out += '/';
        i += 2;
        inBlockComment = false;
        continue;
      }
      i++;
      continue;
    }
    if (inStr) {
      out += ch;
      if (ch === '\\') {
        out += next || '';
        i += 2;
        continue;
      }
      if (ch === inStr) inStr = null;
      i++;
      continue;
    }
    if (ch === '/' && next === '/') {
      inLineComment = true;
      out += '//';
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      out += '/*';
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      inStr = ch;
      out += ch;
      i++;
      continue;
    }

    if (isIdent(ch) && !isIdent(src[i - 1])) {
      let j = i;
      while (j < src.length && isIdent(src[j])) j++;
      const word = src.slice(i, j);
      let k = j;
      while (k < src.length && /\s/.test(src[k])) k++;
      if (propSet.has(word) && src[k] === ':' && src[k + 1] !== ':') {
        let p = out.length - 1;
        while (p >= 0 && /\s/.test(out[p])) p--;
        if (p >= 0 && (out[p] === '{' || out[p] === ',')) {
          let v = k + 1;
          let depth = 0;
          let vs = null;
          while (v < src.length) {
            const c = src[v];
            if (vs) {
              if (c === '\\') { v += 2; continue; }
              if (c === vs) vs = null;
              v++;
              continue;
            }
            if (c === "'" || c === '"' || c === '`') { vs = c; v++; continue; }
            if (c === '{' || c === '[' || c === '(') { depth++; v++; continue; }
            if (c === '}' || c === ']' || c === ')') {
              if (depth === 0 && c === '}') break;
              depth--;
              v++;
              continue;
            }
            if (c === ',' && depth === 0) break;
            v++;
          }
          if (src[v] === ',') {
            i = v + 1;
            while (i < src.length && (src[i] === ' ' || src[i] === '\t')) i++;
            continue;
          }
          if (out[p] === ',') out = out.slice(0, p) + out.slice(p + 1);
          i = v;
          continue;
        }
      }
      out += word;
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function cleanStoryJs(rawStoryJs) {
  const seekIds = collectSeekSpriteIds(rawStoryJs);
  let next = stripObjectProps(rawStoryJs, new Set(['sk', 'seek']));
  next = next.replace(/\bA\.seek\s*\(\s*\)\s*;?\s*/g, '');
  next = next.replace(/\bA\.p\.sk\.[^\s;]+;?\s*/g, '');

  const lines = next.split('\n');
  const filtered = lines.filter((line) => {
    const m = line.match(/^const\s+([A-Za-z_$][\w$]*)\s*=\s*\([^)]*\)\s*=>\s*\(\{\s*img\s*:\s*'([^']+)'\s*,\s*hap\s*:\s*'([^']+)'/);
    if (!m) return true;
    const [, fnName, imgId, hapId] = m;
    if (!seekIds.has(imgId) && !seekIds.has(hapId)) return true;
    const rest = next.replace(line, '');
    return new RegExp(`(?<![.\\w$])${fnName}\\s*\\(`).test(rest);
  });
  next = filtered.join('\n');

  const unusedSeekIds = [];
  for (const id of seekIds) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`['"]${esc}['"]`).test(next)) unusedSeekIds.push(id);
  }
  return { next, unusedSeekIds };
}

function cleanUnusedSpritesAndUse(SPR, USE, unusedIds) {
  let removed = 0;
  for (const id of unusedIds) {
    if (id in SPR) {
      delete SPR[id];
      removed++;
    }
    if (USE && typeof USE === 'object') {
      for (const pageUse of Object.values(USE)) {
        if (pageUse && typeof pageUse === 'object' && id in pageUse) delete pageUse[id];
      }
    }
  }
  return removed;
}

function parseCover(html, slug) {
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const title = titleMatch ? titleMatch[1].trim() : slug;
  const covMatch = html.match(/<section id="cover"[^>]*>([\s\S]*?)<\/section>/);
  if (!covMatch) return { cover: { title, h2: title, sub: '' }, svg: null, plainTitle: title, plainSub: '' };
  const covHtml = covMatch[1];
  const svgMatch = covHtml.match(/<svg[\s\S]*?<\/svg>/);
  const h2Match = covHtml.match(/<h2(?:\s+style="--n:(\d+)")?>([\s\S]*?)<\/h2>/);
  const pMatch = covHtml.match(/<p>([\s\S]*?)<\/p>/);
  const cover = {
    title,
    h2: h2Match ? h2Match[2].trim() : title,
    sub: pMatch ? pMatch[1].trim() : '',
  };
  if (h2Match && h2Match[1] != null) cover.n = Number(h2Match[1]);
  return {
    cover,
    svg: svgMatch ? svgMatch[0] : null,
    plainTitle: cover.h2.replace(/<[^>]+>/g, '').replace(/\s+/g, ''),
    plainSub: cover.sub.replace(/<[^>]+>/g, '').replace(/\s+/g, ''),
  };
}

function checkCatalogOverlap(plainTitle) {
  if (!fs.existsSync(CATALOG_PATH)) return { scrollMatch: null, stickerMatch: null };
  const src = fs.readFileSync(CATALOG_PATH, 'utf-8');
  const rows = [...src.matchAll(/\{\s*id:\s*'([^']+)',\s*category:\s*'story',\s*format:\s*'([^']+)',\s*kind:\s*'([^']+)',\s*storyId:\s*'([^']+)',\s*title:\s*'([^']+)'/g)]
    .map((m) => ({ id: m[1], format: m[2], kind: m[3], storyId: m[4], title: m[5] }));
  return {
    scrollMatch: rows.find((r) => r.format === 'scroll' && r.title === plainTitle) || null,
    stickerMatch: rows.find((r) => r.format === 'sticker' && r.title === plainTitle) || null,
  };
}

function findBrowser() {
  const pwCache = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
  const candidates = [];
  if (fs.existsSync(pwCache)) {
    for (const d of fs.readdirSync(pwCache)) {
      if (d.startsWith('chromium_headless_shell-')) {
        const sub = path.join(pwCache, d);
        for (const arch of fs.readdirSync(sub)) candidates.push(path.join(sub, arch, 'chrome-headless-shell'));
      }
    }
  }
  candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  return candidates.find((p) => fs.existsSync(p));
}

function findCwebp() {
  return CWEBP_CANDIDATES.find((c) => c === 'cwebp' || fs.existsSync(c)) || 'cwebp';
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
    });
    this.ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) {
        const { res, rej } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message));
        else res(m.result);
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify(sessionId ? { id, sessionId, method, params } : { id, method, params }));
    });
  }
  close() { this.ws.close(); }
}

async function waitForDebugUrl(proc) {
  return new Promise((res, rej) => {
    let buf = '';
    const t = setTimeout(() => rej(new Error('Browser startup timeout')), 15000);
    proc.stderr.on('data', (c) => {
      buf += c.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(t); res(m[1]); }
    });
    proc.on('exit', (code) => { clearTimeout(t); rej(new Error(`Browser exited (${code}): ${buf}`)); });
  });
}

function runCwebp(cwebpBin, pngBuf, outPath, withAlpha) {
  return new Promise((resolve, reject) => {
    const args = withAlpha
      ? ['-quiet', '-q', '85', '-alpha_q', '90', '-o', outPath, '--', '-']
      : ['-quiet', '-q', '85', '-o', outPath, '--', '-'];
    const p = spawn(cwebpBin, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (c) => (err += c.toString()));
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`cwebp failed (${code}): ${err}`))));
    p.stdin.end(pngBuf);
  });
}

async function renderWebps(coverSvg, bgEntries, outDir) {
  const browser = findBrowser();
  if (!browser) throw new Error('找不到 Chromium / Google Chrome 執行檔');
  const cwebpBin = findCwebp();
  const bgDir = path.join(outDir, 'bg');
  if (bgEntries.length) fs.mkdirSync(bgDir, { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kpb-split-'));
  const proc = spawn(
    browser,
    [
      '--headless', '--no-sandbox', '--disable-gpu-sandbox', '--disable-dev-shm-usage',
      '--mute-audio', `--window-size=${WIDTH},${HEIGHT}`, '--remote-debugging-port=0',
      `--user-data-dir=${tmp}`, 'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  let cdp;
  const tasks = [];
  try {
    cdp = new CDPClient(await waitForDebugUrl(proc));
    await cdp.ready;
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const send = (m, p = {}) => cdp.send(m, p, sessionId);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
    await send('Runtime.evaluate', {
      expression: `document.open();document.write('<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent}svg{display:block;width:1600px;height:800px}</style></head><body></body></html>');document.close();`,
    });

    const capture = async (svgMarkup, outPath, withAlpha) => {
      await send('Runtime.evaluate', {
        expression: `(async (svg) => { document.body.innerHTML = svg; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return true; })(${JSON.stringify(svgMarkup)})`,
        awaitPromise: true,
        returnByValue: true,
      });
      const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 } });
      tasks.push(runCwebp(cwebpBin, Buffer.from(data, 'base64'), outPath, withAlpha));
    };

    if (coverSvg) {
      await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 169, g: 200, b: 191, a: 1 } });
      const norm = coverSvg.replace(
        /<svg[^>]*>/,
        `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 2000 1000" preserveAspectRatio="xMidYMax slice">`,
      );
      await capture(norm, path.join(outDir, 'cover.webp'), false);
    }

    if (bgEntries.length) {
      await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
      for (const { safe, m } of bgEntries) {
        const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="${m.x} ${m.y} ${m.w} ${m.h}">${m.svg}</svg>`;
        await capture(bgSvg, path.join(bgDir, `${safe}.webp`), true);
      }
    }
    await Promise.all(tasks);
  } finally {
    cdp?.close();
    proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 200));
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
  }
}

async function splitStoryFile(srcPath, slug, { dryRun = false, noWebp = false } = {}) {
  const html = fs.readFileSync(srcPath, 'utf-8');
  const { cover, svg: coverSvg, plainTitle, plainSub } = parseCover(html, slug);

  const scriptTagIdx = html.indexOf('<script>const SPR={');
  if (scriptTagIdx < 0) throw new Error(`[${slug}] 找不到 SPR 區塊`);
  const engStartIdx = html.indexOf('\nconst $=q=>', scriptTagIdx);
  if (engStartIdx < 0) throw new Error(`[${slug}] 找不到引擎起始 const $=q=>`);
  const sprJsRaw = html
    .slice(scriptTagIdx + '<script>'.length, engStartIdx)
    .replace(/<\/script>\s*<script[^>]*>/g, '\n')
    .trim();

  const ctx = {};
  vm.runInNewContext(sprJsRaw.replace(/\bconst\s+(SPR|STORY|USE)\s*=/g, 'this.$1='), ctx);
  if (!ctx.SPR || !ctx.STORY || !ctx.USE) {
    throw new Error(`[${slug}] sprites 區塊缺少 SPR/STORY/USE`);
  }

  const format = detectFormat(html, ctx.STORY);
  const skIdx = html.indexOf('window.__sk=');
  if (skIdx < 0) throw new Error(`[${slug}] 找不到 window.__sk= 結尾標記`);
  const storyStart = html.indexOf('\n', skIdx) + 1;
  const scriptEnd = html.lastIndexOf('</script>');
  const strippedKit = stripKitRuntime(html.slice(storyStart, scriptEnd).trim()) + '\n';
  const { next: storyJs, unusedSeekIds } = cleanStoryJs(strippedKit);
  new Function(storyJs); // 語法把關

  const removedSeekSprites = cleanUnusedSpritesAndUse(ctx.SPR, ctx.USE, unusedSeekIds);
  delete ctx.STORY.seek;
  ctx.STORY.cover = cover;
  if (ctx.STORY.parent && ctx.STORY.parent.note && typeof ctx.STORY.parent.orig === 'string') {
    ctx.STORY.parent.orig = ctx.STORY.parent.orig.replace(/（(?:出處：|古文是)[^）]*）\s*$/, '');
  }

  const bgEntries = [];
  for (const [k, m] of Object.entries(ctx.SPR)) {
    if (/^bg(?:\.|$)/i.test(k) && m && m.svg && m.w >= 1500) {
      const safe = k.replace(/[^a-zA-Z0-9._-]/g, '_');
      bgEntries.push({ key: k, safe, m });
    }
  }

  const outDir = path.join(STORIES_DIR, slug, 'sticker');
  const common = loadCommonSprites();
  const commonSer = Object.fromEntries(Object.entries(common).map(([k, v]) => [k, JSON.stringify(v)]));

  if (!dryRun) {
    fs.mkdirSync(outDir, { recursive: true });
    if (!noWebp) {
      await renderWebps(coverSvg, bgEntries, outDir);
      for (const { key, safe, m } of bgEntries) {
        ctx.SPR[key] = { x: m.x, y: m.y, w: m.w, h: m.h, src: `bg/${safe}.webp` };
      }
    }
  }

  let dedupedCommon = 0;
  for (const [k, m] of Object.entries(ctx.SPR)) {
    if (m && typeof m.svg === 'string') m.svg = roundSvgFloats(m.svg);
    if (k in commonSer && JSON.stringify(m) === commonSer[k]) {
      delete ctx.SPR[k];
      dedupedCommon++;
    }
  }

  // Clear stale USE keys missing from both SPR and COMMON_SPR
  for (const pageUse of Object.values(ctx.USE || {})) {
    if (!pageUse || typeof pageUse !== 'object') continue;
    for (const uk of Object.keys(pageUse)) {
      if (!(uk in ctx.SPR) && !(uk in common)) delete pageUse[uk];
    }
  }

  const sprJs = `const SPR=${JSON.stringify(ctx.SPR)};\nconst STORY=${JSON.stringify(ctx.STORY)};\nconst USE=${JSON.stringify(ctx.USE)};\n`;
  if (!dryRun) {
    fs.writeFileSync(path.join(outDir, 'sprites.js'), sprJs, 'utf-8');
    fs.writeFileSync(path.join(outDir, 'story.js'), storyJs, 'utf-8');
  }

  const overlap = checkCatalogOverlap(plainTitle);
  const storyId = overlap.scrollMatch ? overlap.scrollMatch.storyId : slug;
  const kindHint = overlap.scrollMatch ? overlap.scrollMatch.kind : '<folk|fable|world|bible>';
  return {
    slug,
    format,
    hasParent: Boolean(ctx.STORY.parent),
    hasNote: Boolean(ctx.STORY.parent?.note),
    bgCount: bgEntries.length,
    removedSeekSprites,
    dedupedCommon,
    sprKB: +(Buffer.byteLength(sprJs) / 1024).toFixed(1),
    storyKB: +(Buffer.byteLength(storyJs) / 1024).toFixed(1),
    plainTitle,
    plainSub,
    overlap,
    catalogSnippet: `  { id: '${slug}-sticker', category: 'story', format: 'sticker', kind: '${kindHint}', storyId: '${storyId}', title: '${plainTitle}', description: '${plainSub.replace(/'/g, "\\'")}', ageRange: '3 歲以上', href: 'stories/sticker.html?id=${slug}' },`,
  };
}

function injectBackPillIntoScrolls() {
  let updated = 0;
  for (const entry of fs.readdirSync(STORIES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const p = path.join(STORIES_DIR, entry.name, 'scroll', 'index.html');
    if (!fs.existsSync(p)) continue;
    let html = fs.readFileSync(p, 'utf-8');
    if (html.includes('shared/shell/back-pill.js')) continue;
    const tag = '<script src="../../../shared/shell/back-pill.js" defer></script>\n';
    html = html.includes('</body>') ? html.replace('</body>', `${tag}</body>`) : html + tag;
    fs.writeFileSync(p, html, 'utf-8');
    updated++;
  }
  return updated;
}

const rawArgs = process.argv.slice(2);
const flags = new Set(rawArgs.filter((a) => a.startsWith('--')));
const pos = rawArgs.filter((a) => !a.startsWith('--'));
const dryRun = flags.has('--dry-run');
const noWebp = flags.has('--no-webp');

if (pos.length === 2) {
  const [srcPath, slug] = pos;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid slug "${slug}": only lowercase letters, digits, and hyphens allowed`);
  }
  const res = await splitStoryFile(srcPath, slug, { dryRun, noWebp });
  console.log(`${dryRun ? '[DRY-RUN] ' : ''}Format: ${res.format} | ${res.slug} (${res.plainTitle})`);
  console.log(`  sprites: ${res.sprKB}KB | story: ${res.storyKB}KB | bgs: ${res.bgCount} | removedSeek: ${res.removedSeekSprites} | dedupedCommon: ${res.dedupedCommon}`);
  console.log(`  STORY.parent: ${res.hasParent ? (res.hasNote ? 'OK (含 note)' : 'OK') : 'MISSING — 請從 CSV 或人工補上 {orig, adapt, tip}'}`);
  if (res.overlap.scrollMatch) console.log(`  Notice: 已有同名立體長卷 (${res.overlap.scrollMatch.id})，請共用 storyId: '${res.overlap.scrollMatch.storyId}'`);
  if (res.overlap.stickerMatch) console.log(`  Notice: 已有同名貼紙故事 (${res.overlap.stickerMatch.id})，屬覆寫更新，勿重複新增目錄項目`);
  if (!res.overlap.stickerMatch) console.log(`  Catalog:\n${res.catalogSnippet}`);
  if (!dryRun && noWebp) console.log('  Note: 已略過 WebP 渲染（--no-webp）；正式上架前請轉存 cover.webp 與 bg/*.webp');
} else {
  const scrollUpdated = injectBackPillIntoScrolls();
  console.log('Usage: node scripts/split-story-sticker.mjs <src.html> <slug> [--dry-run] [--no-webp]');
  console.log(`Injected back-pill.js into ${scrollUpdated} scroll stories`);
}
