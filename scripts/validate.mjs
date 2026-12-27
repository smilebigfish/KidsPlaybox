import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function loadCatalog() {
  const dataIndex = path.join(ROOT, 'src', 'data', 'index.js');
  if (fs.existsSync(dataIndex)) {
    const mod = await import(pathToFileURL(dataIndex).href);
    const tax = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'taxonomy.js')).href);
    return {
      items: mod.CONTENT_ITEMS,
      categories: tax.CATEGORY_LIST,
      themes: tax.THEME_LIST,
      quadrants: tax.QUADRANT_LIST,
      formats: tax.STORY_FORMAT_LIST,
      kinds: tax.STORY_KIND_LIST,
      source: 'src/data/',
    };
  }

  // Fallback for legacy single-file index.html before Phase 1 migration
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!scriptMatch) throw new Error('找不到首頁 <script> 區塊');
  const extractArr = (name) => {
    const re = new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);`);
    const m = scriptMatch[1].match(re);
    if (!m) throw new Error(`找不到 ${name}`);
    return new Function(`return ${m[1]};`)();
  };
  return {
    items: extractArr('CONTENT_ITEMS'),
    categories: extractArr('CATEGORY_LIST'),
    themes: extractArr('THEME_LIST'),
    quadrants: extractArr('QUADRANT_LIST'),
    formats: extractArr('STORY_FORMAT_LIST'),
    kinds: extractArr('STORY_KIND_LIST'),
    source: 'index.html',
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
  const { items, categories, themes, quadrants, formats, kinds, source } = await loadCatalog();
  const errors = [];
  const warnings = [];

  const validCats = new Set(categories.map((c) => c.id));
  const validThemes = new Set(themes.map((t) => t.id).filter((id) => id !== 'all'));
  const validQuads = new Set(quadrants.map((q) => q.id).filter((id) => id !== 'all'));
  const validFormats = new Set(formats.map((f) => f.id).filter((id) => id !== 'all'));
  const validKinds = new Set(kinds.map((k) => k.id).filter((id) => id !== 'all'));

  const seenIds = new Set();
  const seenHrefs = new Set();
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

    if (!validCats.has(item.category)) {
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
      const target = path.join(ROOT, item.href);
      if (!fs.existsSync(target)) {
        errors.push(`[${item.id}] Missing target file: ${item.href}`);
      }
    }
    if (!existingThumbs.has(item.id)) {
      errors.push(`[${item.id}] Missing thumbnail in assets/thumbs/`);
    }

    if (item.category === 'game') {
      if (!validThemes.has(item.theme)) errors.push(`[${item.id}] Invalid game theme: ${item.theme}`);
      if (!validQuads.has(item.quadrant)) errors.push(`[${item.id}] Invalid game quadrant: ${item.quadrant}`);
    } else if (item.category === 'story') {
      if (!validFormats.has(item.format)) errors.push(`[${item.id}] Invalid story format: ${item.format}`);
      if (!validKinds.has(item.kind)) errors.push(`[${item.id}] Invalid story kind: ${item.kind}`);
      if (!item.storyId) errors.push(`[${item.id}] Missing storyId`);
    }
  }

  for (const thumbId of existingThumbs) {
    if (!seenIds.has(thumbId)) {
      warnings.push(`Orphan thumbnail: assets/thumbs/${thumbId}`);
    }
  }

  const diskPages = [
    ...walkIndexHtml(path.join(ROOT, 'games')),
    ...walkIndexHtml(path.join(ROOT, 'stories')),
    ...walkIndexHtml(path.join(ROOT, 'sticker-books')),
  ];
  for (const page of diskPages) {
    if (!seenHrefs.has(page)) {
      warnings.push(`Unlisted sub-page on disk: ${page}`);
    }
  }

  // Guardrail: forbid runtime Tailwind Play CDN and external Three.js CDNs
  for (const page of ['index.html', ...diskPages]) {
    const content = fs.readFileSync(path.join(ROOT, page), 'utf-8');
    if (content.includes('cdn.tailwindcss.com')) {
      errors.push(`[${page}] Forbidden runtime CDN: cdn.tailwindcss.com`);
    }
    if (/https?:\/\/(?:cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\/[^\s"'<>]*three/i.test(content)) {
      errors.push(`[${page}] External Three.js CDN detected; use shared/vendor/ instead`);
    }
  }

  console.log(`Catalog source: ${source}`);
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
