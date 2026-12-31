import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENGINE_DIR = path.join(ROOT, 'shared', 'engines', 'story-sticker');
const STORIES_DIR = path.join(ROOT, 'stories');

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
  return storyJs.slice(0, openBrace + 1) + '\n' + storyJs.slice(i + 1).replace(/^\s*\n/, '');
}

function parseCover(html, slug) {
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const title = titleMatch ? titleMatch[1].trim() : slug;
  const covMatch = html.match(/<section id="cover"[^>]*>([\s\S]*?)<\/section>/);
  if (!covMatch) return { cover: { title, h2: title, sub: '' }, svg: null };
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
  return { cover, svg: svgMatch ? svgMatch[0] : null };
}

function ensureSharedEngine(sampleHtml) {
  fs.mkdirSync(ENGINE_DIR, { recursive: true });
  const cssPath = path.join(ENGINE_DIR, 'engine.css');
  const jsPath = path.join(ENGINE_DIR, 'engine.js');

  if (!fs.existsSync(cssPath)) {
    const css = sampleHtml.match(/<style>([\s\S]*?)<\/style>/)[1].trim();
    fs.writeFileSync(cssPath, css + '\n', 'utf-8');
  }
  if (!fs.existsSync(jsPath)) {
    const fullStartIdx = sampleHtml.indexOf('\nconst $=q=>');
    const storyCommentIdx = sampleHtml.indexOf('\n// 《', fullStartIdx);
    const skIdx = sampleHtml.indexOf('window.__sk=', fullStartIdx);
    const skEnd = sampleHtml.indexOf('\n', skIdx);
    const endIdx = storyCommentIdx > 0 && storyCommentIdx < skEnd + 10 ? storyCommentIdx : skEnd;
    const js = sampleHtml.slice(fullStartIdx + 1, endIdx).trim();
    fs.writeFileSync(
      jsPath,
      '/* KidsPlaybox 互動貼紙故事共用引擎 */\n' + js + '\n',
      'utf-8',
    );
  }
}

function splitStoryFile(srcPath, slug) {
  const html = fs.readFileSync(srcPath, 'utf-8');
  const { cover, svg: coverSvg } = parseCover(html, slug);

  // Extract SPR + STORY + USE (data) before engine starts at `const $=q=>`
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

  // Round SVG floats and deduplicate against common-sprites.js
  const common = loadCommonSprites();
  const commonSer = Object.fromEntries(Object.entries(common).map(([k, v]) => [k, JSON.stringify(v)]));
  for (const [k, m] of Object.entries(ctx.SPR)) {
    if (m && typeof m.svg === 'string') m.svg = roundSvgFloats(m.svg);
    if (k in commonSer && JSON.stringify(m) === commonSer[k]) {
      delete ctx.SPR[k];
    }
  }
  ctx.STORY.cover = cover;
  const sprJs = `const SPR=${JSON.stringify(ctx.SPR)};\nconst STORY=${JSON.stringify(ctx.STORY)};\nconst USE=${JSON.stringify(ctx.USE)};\n`;

  // Story logic starts right after window.__sk=... line
  const skIdx = html.indexOf('window.__sk=');
  if (skIdx < 0) throw new Error(`[${slug}] 找不到 window.__sk= 結尾標記`);
  const storyStart = html.indexOf('\n', skIdx) + 1;
  const scriptEnd = html.lastIndexOf('</script>');
  const storyJs = stripKitRuntime(html.slice(storyStart, scriptEnd).trim()) + '\n';

  const outDir = path.join(STORIES_DIR, slug, 'sticker');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'sprites.js'), sprJs, 'utf-8');
  fs.writeFileSync(path.join(outDir, 'story.js'), storyJs, 'utf-8');

  if (coverSvg) {
    // Save temporary SVG source notice for optional WebP rendering step
    const svgPath = path.join(outDir, 'cover.svg');
    if (!fs.existsSync(path.join(outDir, 'cover.webp'))) {
      fs.writeFileSync(svgPath, coverSvg, 'utf-8');
    }
  }

  return {
    slug,
    sprBytes: Buffer.byteLength(sprJs),
    storyBytes: Buffer.byteLength(storyJs),
    href: `stories/sticker.html?id=${slug}`,
    hasCoverSvg: Boolean(coverSvg),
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

const args = process.argv.slice(2);
if (args.length === 2) {
  const [srcPath, slug] = args;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid slug "${slug}": only lowercase letters, digits, and hyphens allowed`);
  }
  ensureSharedEngine(fs.readFileSync(srcPath, 'utf-8'));
  const res = splitStoryFile(srcPath, slug);
  console.log(
    `Split single story: ${res.slug} -> ${res.href} (sprites ${(res.sprBytes / 1024).toFixed(1)}KB, story ${(res.storyBytes / 1024).toFixed(1)}KB)`,
  );
  if (res.hasCoverSvg && !fs.existsSync(path.join(STORIES_DIR, slug, 'sticker', 'cover.webp'))) {
    console.log(`Note: 請將 stories/${slug}/sticker/cover.svg 轉為 cover.webp 後移除 cover.svg`);
  }
} else {
  const scrollUpdated = injectBackPillIntoScrolls();
  console.log(`Usage: node scripts/split-story-sticker.mjs <src.html> <slug>`);
  console.log(`Injected back-pill.js into ${scrollUpdated} scroll stories`);
}
