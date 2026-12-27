import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SB_DIR = path.join(ROOT, 'sticker-books');

function convertPngToWebp(srcPath, destPath) {
  execFileSync('cwebp', ['-quiet', '-q', '85', '-alpha_q', '90', '-m', '4', srcPath, '-o', destPath]);
  return {
    before: fs.statSync(srcPath).size,
    after: fs.statSync(destPath).size,
  };
}

function migrateBook(slug) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid slug "${slug}": only lowercase letters, digits, and hyphens allowed`);
  }
  const dir = path.join(SB_DIR, slug);
  const htmlPath = path.join(dir, 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf-8');
  if (html.includes('shared/engines/sticker-book/engine.js')) {
    return { slug, skipped: true, convertedCount: 0, beforeBytes: 0, afterBytes: 0 };
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const title = titleMatch ? titleMatch[1] : slug;
  const bookAriaMatch = html.match(/<main class="workspace" aria-label="([^"]+)"/);
  const bookAria = bookAriaMatch ? bookAriaMatch[1] : title;
  const sceneAriaMatch = html.match(/<svg id="scene"[^>]*aria-label="([^"]+)"/);
  const sceneAria = sceneAriaMatch ? sceneAriaMatch[1] : title;

  const sc = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const stickersJson = sc.match(/const allStickers=Object\.freeze\((\[.*?\])\);/s)[1];
  const stickers = JSON.parse(stickersJson);
  const symbolsRaw = sc.match(/const SYMBOLS=(".*?");/s)[1];
  let symbols = JSON.parse(symbolsRaw);
  const bgArrRaw = sc.match(/const BACKGROUNDS=(\[.*?\]);/s)[1];
  const oldBackgrounds = JSON.parse(bgArrRaw);
  const keyMatch = sc.match(/KEY='([^']+)'/);
  const storageKey = keyMatch ? keyMatch[1] : `kpb-sb-${slug}`;
  const statusMatch = sc.match(/'([^']+)第'\+\(state\.page\+1\)/);
  const statusPrefix = statusMatch ? statusMatch[1] : title;
  const spreadCount = oldBackgrounds.length;
  const pageCount = spreadCount * 2;

  // 1. Extract font if only embedded in HTML
  const fontDir = path.join(dir, 'assets', 'font');
  const fontPath = path.join(fontDir, 'StickerLabelTC.otf');
  if (!fs.existsSync(fontPath)) {
    const b64Match = html.match(/data:font\/otf;base64,([A-Za-z0-9+/=]+)/);
    if (b64Match) {
      fs.mkdirSync(fontDir, { recursive: true });
      fs.writeFileSync(fontPath, Buffer.from(b64Match[1], 'base64'));
    }
  }
  const licPath = path.join(fontDir, 'LICENSE.txt');
  if (fs.existsSync(licPath)) {
    const globalLic = path.join(ROOT, 'assets', 'fonts', 'STICKER_LABEL_LICENSE.txt');
    if (!fs.existsSync(globalLic)) {
      fs.mkdirSync(path.dirname(globalLic), { recursive: true });
      fs.copyFileSync(licPath, globalLic);
    }
    fs.unlinkSync(licPath);
  }

  // 2. Flatten backgrounds to assets/backgrounds/spread{N}.jpg (keep already-compressed JPG untouched!)
  const newBackgrounds = [];
  for (let i = 0; i < oldBackgrounds.length; i++) {
    const oldRel = oldBackgrounds[i];
    const oldAbs = path.join(dir, oldRel);
    const newRel = `assets/backgrounds/spread${i + 1}.jpg`;
    const newAbs = path.join(dir, newRel);
    if (oldAbs !== newAbs && fs.existsSync(oldAbs)) {
      fs.renameSync(oldAbs, newAbs);
    }
    newBackgrounds.push(newRel);
  }

  // 3. Flatten & convert stickers and silhouettes PNG -> WebP
  const pathMap = new Map();
  let beforeBytes = 0;
  let afterBytes = 0;
  let convertedCount = 0;

  const processAssetKind = (kind) => {
    const kindDir = path.join(dir, 'assets', kind);
    const suffix = kind === 'silhouettes' ? '-photo-ghost' : '-photo';
    for (const s of stickers) {
      const symRe = new RegExp(`<symbol id="${s.id}${suffix}"[^>]*>[\\s\\S]*?<image[^>]*href="([^"]+)"`);
      const m = symbols.match(symRe);
      if (!m) continue;
      const oldRel = m[1];
      const oldAbs = path.join(dir, oldRel);
      const newRel = `assets/${kind}/${s.id}.webp`;
      const newAbs = path.join(dir, newRel);
      if (fs.existsSync(oldAbs) && oldAbs.endsWith('.png')) {
        const res = convertPngToWebp(oldAbs, newAbs);
        beforeBytes += res.before;
        afterBytes += res.after;
        convertedCount++;
        fs.unlinkSync(oldAbs);
      } else if (oldAbs !== newAbs && fs.existsSync(oldAbs)) {
        fs.renameSync(oldAbs, newAbs);
      }
      pathMap.set(oldRel, newRel);
    }
    // Clean empty nested subdirs (e.g. 跨頁1/左頁)
    if (fs.existsSync(kindDir)) {
      for (const entry of fs.readdirSync(kindDir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          fs.rmSync(path.join(kindDir, entry.name), { recursive: true, force: true });
        }
      }
    }
  };

  processAssetKind('stickers');
  processAssetKind('silhouettes');

  // Rewrite hrefs in SYMBOLS and sticker metadata
  for (const [oldRel, newRel] of pathMap.entries()) {
    symbols = symbols.split(oldRel).join(newRel);
  }
  const updatedStickers = stickers.map((s) => {
    const copy = { ...s };
    if (copy.stickerFile) copy.stickerFile = `assets/stickers/${s.id}.webp`;
    if (copy.silhouetteFile) copy.silhouetteFile = `assets/silhouettes/${s.id}.webp`;
    return copy;
  });

  // 4. Remove unused assets/placement.json
  const placementPath = path.join(dir, 'assets', 'placement.json');
  if (fs.existsSync(placementPath)) fs.unlinkSync(placementPath);

  // 5. Write data.js
  const dataPayload = {
    slug,
    title,
    storageKey,
    statusPrefix,
    spreadCount,
    pageCount,
    backgrounds: newBackgrounds,
    stickers: updatedStickers,
    symbols,
  };
  fs.writeFileSync(
    path.join(dir, 'data.js'),
    `window.STICKER_BOOK_DATA = ${JSON.stringify(dataPayload)};\n`,
    'utf-8',
  );

  // 6. Write minimal index.html shell
  const shellHtml = `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<style>@font-face{font-family:StickerLabelTC;src:url(assets/font/StickerLabelTC.otf) format('opentype');font-display:swap;}</style>
<link rel="stylesheet" href="../../shared/engines/sticker-book/engine.css">
</head>
<body>
<svg id="art-library" aria-hidden="true" width="0" height="0" style="position:absolute;overflow:hidden;pointer-events:none"></svg>
<main class="workspace" aria-label="${bookAria}">
 <article id="book" class="book" aria-label="互動貼紙書">
  <section class="scene-wrap" aria-label="${bookAria}場景">
   <svg id="scene" viewBox="0 0 2048 1152" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${sceneAria}"></svg>
   <div class="top-tools">
    <span id="progress" class="sr-only" aria-label="目前貼紙進度">0 / 10</span>
    <button id="reset" class="icon-button reset" type="button" aria-label="重新開始本頁"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff6df" stroke="#b79252" stroke-width="2"/><path d="M13 20a12 12 0 1 1 1 12" fill="none" stroke="#886b44" stroke-width="4.2" stroke-linecap="round"/><path d="M11 10 10 23 23 21Z" fill="#886b44" stroke="#886b44" stroke-width="1.5" stroke-linejoin="round"/></svg></button>
   </div>
   <div id="page-indicator" class="page-indicator" aria-label="目前頁碼"></div>
  </section>
  <section id="tray" class="tray" aria-label="尚未放置的貼紙">
   <button id="prev" class="icon-button nav" type="button" aria-label="上一頁"><svg viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="30" fill="#fbf0d5" stroke="#fffaf0" stroke-width="2"/><circle cx="33" cy="33" r="24" fill="#e6af43" stroke="#af843f" stroke-width="2"/><path d="M38 20 25 33l13 13" fill="none" stroke="#8b6b41" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 20 25 33l13 13" fill="none" stroke="#fff4d3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   <div id="stickers" class="stickers" aria-label="貼紙"></div>
   <button id="next" class="icon-button nav" type="button" aria-label="下一頁"><svg viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="30" fill="#fbf0d5" stroke="#fffaf0" stroke-width="2"/><circle cx="33" cy="33" r="24" fill="#e6af43" stroke="#af843f" stroke-width="2"/><path d="M28 20 41 33 28 46" fill="none" stroke="#8b6b41" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 20 41 33 28 46" fill="none" stroke="#fff4d3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  </section>
  <div id="status" class="sr-only" aria-live="polite"></div>
 </article>
</main>
<div id="drag-layer" aria-hidden="true"></div>
<script src="data.js"></script>
<script src="../../shared/utils/storage.js"></script>
<script src="../../shared/engines/sticker-book/engine.js"></script>
<script src="../../shared/shell/back-pill.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(htmlPath, shellHtml, 'utf-8');

  return { slug, convertedCount, beforeBytes, afterBytes };
}

const cliSlug = process.argv[2];
const slugs = cliSlug
  ? [cliSlug]
  : fs
      .readdirSync(SB_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

let totBefore = 0;
let totAfter = 0;
let totFiles = 0;
let skippedCount = 0;
for (const slug of slugs) {
  const res = migrateBook(slug);
  if (res.skipped) {
    skippedCount++;
    continue;
  }
  totBefore += res.beforeBytes;
  totAfter += res.afterBytes;
  totFiles += res.convertedCount;
  console.log(
    `OK ${slug.padEnd(24)} | ${String(res.convertedCount).padStart(3)} PNG→WebP | ${(res.beforeBytes / 1048576).toFixed(2)} MB → ${(res.afterBytes / 1048576).toFixed(2)} MB`,
  );
}
console.log(
  `\nTOTAL: ${slugs.length - skippedCount} migrated, ${skippedCount} skipped | ${totFiles} PNG→WebP | ${(totBefore / 1048576).toFixed(2)} MB → ${(totAfter / 1048576).toFixed(2)} MB (saved ${((totBefore - totAfter) / 1048576).toFixed(2)} MB)`,
);
