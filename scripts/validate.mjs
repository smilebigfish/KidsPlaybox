import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function loadCatalog() {
  const mod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'index.js')).href);
  return {
    items: mod.CONTENT_ITEMS,
    categories: mod.CATEGORY_LIST,
  };
}

function walkIndexHtml(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkIndexHtml(full, results);
    } else if (entry.name === 'index.html') {
      results.push(path.relative(ROOT, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

async function main() {
  const { items, categories } = await loadCatalog();
  const errors = [];
  const warnings = [];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  const seenIds = new Set();
  const seenHrefs = new Set();
  const seenDiskPages = new Set();
  const catalogStickerStories = new Set();
  const catalogStickerBooks = new Set();
  const thumbsDir = path.join(ROOT, 'assets', 'thumbs');
  const existingThumbs = new Set(
    fs.existsSync(thumbsDir)
      ? fs.readdirSync(thumbsDir).filter((f) => /\.(jpe?g|webp|png)$/i.test(f)).map((f) => path.parse(f).name)
      : [],
  );

  for (const item of items) {
    if (!item.id || !/^[a-z0-9-]+$/.test(item.id)) {
      errors.push(`Invalid id format: ${item.id}`);
    }
    if (seenIds.has(item.id)) {
      errors.push(`Duplicate id: ${item.id}`);
    }
    seenIds.add(item.id);

    const catDef = categoryMap.get(item.category);
    if (!catDef) {
      errors.push(`[${item.id}] Unknown category: ${item.category}`);
    }
    if (!item.title || !item.description || !item.ageRange || !item.href) {
      errors.push(`[${item.id}] Missing required field (title/description/ageRange/href)`);
    }
    if (item.href) {
      if (seenHrefs.has(item.href)) {
        errors.push(`[${item.id}] Duplicate href: ${item.href}`);
      }
      seenHrefs.add(item.href);
      const [hrefPath, hrefQuery = ''] = item.href.split('?');
      seenDiskPages.add(hrefPath);
      const target = path.join(ROOT, hrefPath);
      if (!fs.existsSync(target)) {
        errors.push(`[${item.id}] Missing target file: ${hrefPath}`);
      }
      if (hrefPath === 'stories/sticker.html') {
        const sid = new URLSearchParams(hrefQuery).get('id') || '';
        if (!/^[a-z0-9-]+$/.test(sid)) {
          errors.push(`[${item.id}] Invalid sticker story query id: ${sid}`);
        } else {
          catalogStickerStories.add(sid);
          for (const reqFile of ['sprites.js', 'story.js', 'cover.webp']) {
            const p = path.join(ROOT, 'stories', sid, 'sticker', reqFile);
            if (!fs.existsSync(p)) {
              errors.push(`[${item.id}] Missing stories/${sid}/sticker/${reqFile}`);
            }
          }
          const sprFile = path.join(ROOT, 'stories', sid, 'sticker', 'sprites.js');
          if (fs.existsSync(sprFile)) {
            const sprTxt = fs.readFileSync(sprFile, 'utf-8');
            const storyLine = sprTxt.match(/\nconst STORY=(\{.*\});/)?.[1] || '';
            if (storyLine.includes('"seek":')) {
              errors.push(`[${item.id}] Residual STORY.seek detected in stories/${sid}/sticker/sprites.js`);
            }
            if (!storyLine.includes('"parent":')) {
              errors.push(`[${item.id}] Missing STORY.parent in stories/${sid}/sticker/sprites.js`);
            }
          }
        }
      } else if (hrefPath === 'sticker-books/play.html') {
        const sbid = new URLSearchParams(hrefQuery).get('id') || '';
        if (!/^[a-z0-9-]+$/.test(sbid)) {
          errors.push(`[${item.id}] Invalid sticker-book query id: ${sbid}`);
        } else {
          catalogStickerBooks.add(sbid);
          const p = path.join(ROOT, 'sticker-books', sbid, 'data.js');
          if (!fs.existsSync(p)) {
            errors.push(`[${item.id}] Missing sticker-books/${sbid}/data.js`);
          }
        }
      }
    }
    if (!existingThumbs.has(item.id)) {
      errors.push(`[${item.id}] Missing thumbnail in assets/thumbs/`);
    }

    if (catDef) {
      for (const f of catDef.filters || []) {
        const validIds = new Set(f.options.map((o) => o.id).filter((id) => id !== 'all'));
        if (!validIds.has(item[f.key])) {
          errors.push(`[${item.id}] Invalid ${catDef.id}.${f.key}: ${item[f.key]}`);
        }
      }
      if (catDef.requireStoryId && !item.storyId) {
        errors.push(`[${item.id}] Missing storyId`);
      }
    }
  }

  for (const thumbId of existingThumbs) {
    if (!seenIds.has(thumbId)) {
      warnings.push(`Orphan thumbnail: assets/thumbs/${thumbId}`);
    }
  }

  const diskPages = categories
    .map((c) => c.dir)
    .filter(Boolean)
    .flatMap((dir) => walkIndexHtml(path.join(ROOT, dir)));
  for (const page of diskPages) {
    if (!seenDiskPages.has(page)) {
      warnings.push(`Unlisted sub-page on disk: ${page}`);
    }
  }

  const storiesDir = path.join(ROOT, 'stories');
  if (fs.existsSync(storiesDir)) {
    for (const entry of fs.readdirSync(storiesDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (fs.existsSync(path.join(storiesDir, entry.name, 'sticker')) && !catalogStickerStories.has(entry.name)) {
        warnings.push(`Orphan sticker story directory: stories/${entry.name}/sticker`);
      }
    }
  }
  const sbDir = path.join(ROOT, 'sticker-books');
  if (fs.existsSync(sbDir)) {
    for (const entry of fs.readdirSync(sbDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (!catalogStickerBooks.has(entry.name)) {
        warnings.push(`Orphan sticker-book directory: sticker-books/${entry.name}`);
      }
    }
  }

  // Guardrail: forbid runtime Tailwind Play CDN, external Three.js CDNs, missing back-pill, raw localStorage, and >300KB game JS
  const viewerPages = ['stories/sticker.html', 'sticker-books/play.html'].filter((p) => fs.existsSync(path.join(ROOT, p)));
  for (const page of ['index.html', ...viewerPages, ...diskPages]) {
    const content = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    if (content.includes('cdn.tailwindcss.com')) {
      errors.push(`[${page}] Forbidden runtime CDN: cdn.tailwindcss.com`);
    }
    if (/https?:\/\/(?:cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\/[^\s"'<>]*three/i.test(content)) {
      errors.push(`[${page}] External Three.js CDN detected; use shared/vendor/ instead`);
    }
    if (page !== 'index.html' && !content.includes('shared/shell/back-pill.js')) {
      errors.push(`[${page}] Missing shared/shell/back-pill.js`);
    }
  }
  const gamesDir = path.join(ROOT, 'games');
  for (const entry of fs.readdirSync(gamesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const gd = path.join(gamesDir, entry.name);
    for (const file of fs.readdirSync(gd)) {
      if (!file.endsWith('.js')) continue;
      const fp = path.join(gd, file);
      const stat = fs.statSync(fp);
      if (stat.size > 300 * 1024) {
        errors.push(`[games/${entry.name}/${file}] Oversized JS (${(stat.size / 1024).toFixed(0)} KB > 300 KB); move vendor bundle to shared/vendor/`);
      }
      if (fs.readFileSync(fp, 'utf-8').includes('localStorage')) {
        errors.push(`[games/${entry.name}/${file}] Raw localStorage detected; use KPBStorage('${entry.name}')`);
      }
    }
  }

  console.log('Catalog source: src/data/');
  console.log(`Items: ${items.length} | Sub-pages on disk: ${diskPages.length} | Thumbs: ${existingThumbs.size}`);
  if (warnings.length) {
    console.log(`Warnings (${warnings.length}):`);
    warnings.forEach((w) => console.log(`  WARN: ${w}`));
  }
  if (errors.length) {
    console.error(`Errors (${errors.length}):`);
    errors.forEach((e) => console.error(`  ERR: ${e}`));
    process.exit(1);
  }
  console.log('VALIDATION PASSED (0 errors)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
