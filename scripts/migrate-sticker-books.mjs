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
  const dataPath = path.join(dir, 'data.js');

  if (!fs.existsSync(htmlPath)) {
    if (fs.existsSync(dataPath)) {
      return { slug, skipped: true, convertedCount: 0, beforeBytes: 0, afterBytes: 0 };
    }
    throw new Error(`[${slug}] 找不到 index.html 或 data.js`);
  }

  const html = fs.readFileSync(htmlPath, 'utf-8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const title = titleMatch ? titleMatch[1] : slug;

  const sc = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const stickersJson = sc.match(/const allStickers=Object\.freeze\((\[.*?\])\);/s)[1];
  const stickers = JSON.parse(stickersJson);
  const symbolsRaw = sc.match(/const SYMBOLS=(".*?");/s)[1];
  const symbols = JSON.parse(symbolsRaw);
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
      fs.mkdirSync(path.dirname(newAbs), { recursive: true });
      fs.renameSync(oldAbs, newAbs);
    }
    newBackgrounds.push(newRel);
  }

  // 3. Flatten & convert stickers and silhouettes PNG -> WebP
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
        fs.mkdirSync(path.dirname(newAbs), { recursive: true });
        const res = convertPngToWebp(oldAbs, newAbs);
        beforeBytes += res.before;
        afterBytes += res.after;
        convertedCount++;
        fs.unlinkSync(oldAbs);
      } else if (oldAbs !== newAbs && fs.existsSync(oldAbs)) {
        fs.mkdirSync(path.dirname(newAbs), { recursive: true });
        fs.renameSync(oldAbs, newAbs);
      }
    }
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

  const updatedStickers = stickers.map((s) => {
    const copy = { ...s };
    if (copy.stickerFile) copy.stickerFile = `assets/stickers/${s.id}.webp`;
    if (copy.silhouetteFile) copy.silhouetteFile = `assets/silhouettes/${s.id}.webp`;
    return copy;
  });

  // 4. Remove unused assets/placement.json
  const placementPath = path.join(dir, 'assets', 'placement.json');
  if (fs.existsSync(placementPath)) fs.unlinkSync(placementPath);

  // 5. Write slim data.js (without redundant `symbols`; single viewer play.html generates them dynamically)
  const dataPayload = {
    slug,
    title,
    storageKey,
    statusPrefix,
    spreadCount,
    pageCount,
    backgrounds: newBackgrounds,
    stickers: updatedStickers,
  };
  fs.writeFileSync(
    dataPath,
    `window.STICKER_BOOK_DATA = ${JSON.stringify(dataPayload)};\n`,
    'utf-8',
  );

  // 6. Remove duplicate per-book index.html (served via sticker-books/play.html?id=<slug>)
  fs.unlinkSync(htmlPath);

  const shortTitle = title.split('｜')[0];
  console.log(
    `  Catalog:\n  { id: '${slug}-sticker-book', category: 'sticker-book', title: '${shortTitle}', description: '<補充簡介>', ageRange: '3 歲以上', href: 'sticker-books/play.html?id=${slug}' },`,
  );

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
