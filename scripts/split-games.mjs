import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const GAMES_DIR = path.join(ROOT, 'games');

function splitGame(srcHtmlPath, slug) {
  const dir = path.join(GAMES_DIR, slug);
  fs.mkdirSync(dir, { recursive: true });
  const htmlPath = path.join(dir, 'index.html');
  let html = fs.readFileSync(srcHtmlPath, 'utf-8');

  if (html.includes('shared/shell/back-pill.js')) {
    return { slug, status: 'skipped (already split)' };
  }

  // 1. Replace external Three.js r128 & OrbitControls r128 URLs with local shared/vendor/
  html = html.replace(
    /https:\/\/(?:cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js|cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\/build\/three\.min\.js)/g,
    '../../shared/vendor/three.r128.min.js',
  );
  html = html.replace(
    /https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\/examples\/js\/controls\/OrbitControls\.js/g,
    '../../shared/vendor/OrbitControls.r128.js',
  );

  // 2. Replace inlined Three.js / OrbitControls <script> blocks with local vendor tags
  html = html.replace(
    /<script[^>]*data-source="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"[^>]*>[\s\S]*?<\/script>/g,
    '<script src="../../shared/vendor/three.r128.min.js"></script>',
  );
  html = html.replace(
    /<script[^>]*data-source="https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\/examples\/js\/controls\/OrbitControls\.js"[^>]*>[\s\S]*?<\/script>/g,
    '<script src="../../shared/vendor/OrbitControls.r128.js"></script>',
  );

  const created = [];

  // 3. Extract <style> block(s) into style.css
  const styleBlocks = [];
  let firstStyleReplaced = false;
  html = html.replace(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi, (full, content) => {
    const trimmed = content.trim();
    if (!trimmed) return '';
    styleBlocks.push(trimmed);
    if (!firstStyleReplaced) {
      firstStyleReplaced = true;
      return '<link rel="stylesheet" href="style.css">';
    }
    return '';
  });
  if (styleBlocks.length > 0) {
    fs.writeFileSync(path.join(dir, 'style.css'), styleBlocks.join('\n\n') + '\n', 'utf-8');
    created.push('style.css');
  }

  // 4. Extract inline <script> block(s), rewriting raw localStorage to KPBStorage(slug)
  let scriptIdx = 0;
  let storageTagged = false;
  html = html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/gi, (full, attrs, content) => {
    if (/\bsrc\s*=/i.test(attrs)) return full;
    if (/type\s*=\s*["']importmap["']/i.test(attrs)) return full;

    let trimmed = content.trim();
    if (!trimmed) return full;

    if (trimmed.length > 400000 && /three\.js authors|!function\(t,e\)\{"object"==typeof exports/i.test(trimmed.slice(0, 600))) {
      return '<script src="../../shared/vendor/three.r128.min.js"></script>';
    }

    if (trimmed.includes('localStorage')) {
      trimmed = trimmed
        .replace(/(?:window\.)?localStorage\.getItem\(/g, `KPBStorage('${slug}').get(`)
        .replace(/(?:window\.)?localStorage\.setItem\(/g, `KPBStorage('${slug}').set(`)
        .replace(/(?:window\.)?localStorage\.removeItem\(/g, `KPBStorage('${slug}').remove(`);
    }

    const isModule = /type\s*=\s*["']module["']/i.test(attrs);
    scriptIdx++;
    const filename = scriptIdx === 1 ? 'main.js' : `part-${scriptIdx}.js`;
    fs.writeFileSync(path.join(dir, filename), trimmed + '\n', 'utf-8');
    created.push(filename);

    const needsTag = !storageTagged && trimmed.includes('KPBStorage(');
    const storageTag = needsTag ? '<script src="../../shared/utils/storage.js"></script>\n' : '';
    if (needsTag) storageTagged = true;
    return isModule
      ? `${storageTag}<script type="module" src="${filename}"></script>`
      : `${storageTag}<script src="${filename}"></script>`;
  });

  // 5. Inject back-pill.js before </body>
  const pillTag = '<script src="../../shared/shell/back-pill.js" defer></script>\n';
  html = html.includes('</body>') ? html.replace('</body>', `${pillTag}</body>`) : html + pillTag;

  fs.writeFileSync(htmlPath, html, 'utf-8');
  return { slug, status: 'ok', created };
}

// CLI mode: `node scripts/split-games.mjs <src.html> <slug>` (for _inbox ingest)
const args = process.argv.slice(2);
if (args.length === 2) {
  const [srcPath, slug] = args;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid slug "${slug}": only lowercase letters, digits, and hyphens allowed`);
  }
  const res = splitGame(path.resolve(srcPath), slug);
  console.log(`Split single game: ${res.slug} -> ${res.status} (${(res.created || []).join(', ')})`);
} else {
  const slugs = fs
    .readdirSync(GAMES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(GAMES_DIR, d.name, 'index.html')))
    .map((d) => d.name)
    .sort();

  let okCount = 0;
  let skippedCount = 0;
  for (const slug of slugs) {
    const res = splitGame(path.join(GAMES_DIR, slug, 'index.html'), slug);
    if (res.status === 'ok') okCount++;
    else skippedCount++;
  }
  console.log(`Split games complete: ${okCount} split, ${skippedCount} skipped (total ${slugs.length})`);
}
