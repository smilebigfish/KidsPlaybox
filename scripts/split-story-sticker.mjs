import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ENGINE_DIR = path.join(ROOT, 'shared', 'engines', 'story-sticker');
const STORIES_DIR = path.join(ROOT, 'stories');

function ensureSharedEngine(sampleHtml) {
  fs.mkdirSync(ENGINE_DIR, { recursive: true });
  const cssPath = path.join(ENGINE_DIR, 'engine.css');
  const jsPath = path.join(ENGINE_DIR, 'engine.js');

  if (!fs.existsSync(cssPath)) {
    const css = sampleHtml.match(/<style>([\s\S]*?)<\/style>/)[1].trim();
    fs.writeFileSync(cssPath, css + '\n', 'utf-8');
  }
  if (!fs.existsSync(jsPath)) {
    const engMatch = sampleHtml.match(/\n(const \$=q=>[\s\S]*?\n(?:async )?function START\([^)]*\)\{[^\n]*\})\n/);
    if (!engMatch) throw new Error('無法定位 story-sticker 共用引擎區塊');
    // Note: keep everything from const $=q=> up to window.__sk=... line
    const fullStartIdx = sampleHtml.indexOf('\nconst $=q=>');
    const storyCommentIdx = sampleHtml.indexOf('\n// 《', fullStartIdx);
    const skIdx = sampleHtml.indexOf('window.__sk=', fullStartIdx);
    const skEnd = sampleHtml.indexOf('\n', skIdx);
    const endIdx = storyCommentIdx > 0 && storyCommentIdx < skEnd + 10 ? storyCommentIdx : skEnd;
    const js = sampleHtml.slice(fullStartIdx + 1, endIdx).trim();
    fs.writeFileSync(
      jsPath,
      '/* KidsPlaybox 互動貼紙故事共用引擎（60 篇故事共用） */\n' + js + '\n',
      'utf-8',
    );
  }
}

function splitStoryFile(srcPath, slug) {
  const html = fs.readFileSync(srcPath, 'utf-8');

  // Extract head metadata
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  const title = titleMatch ? titleMatch[1] : slug;
  const searchMetaMatch = html.match(/<meta name="claude:search"[^>]*>/);
  const searchMeta = searchMetaMatch ? searchMetaMatch[0] + '\n' : '';

  // Extract optional cover custom CSS color if different from default #a9c8bf
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  const coverBgMatch = styleMatch?.[1].match(/#cover\{[^}]*background:([^;}\s]+)/);
  const coverBgStyle =
    coverBgMatch && coverBgMatch[1] !== '#a9c8bf'
      ? `<style>#cover{background:${coverBgMatch[1]}}</style>\n`
      : '';

  // Extract exact body markup between <body> and <script>
  const bodyMatch = html.match(/<body>\s*([\s\S]*?)\s*<script>/);
  if (!bodyMatch) throw new Error(`[${slug}] 找不到 <body> 內容`);
  const bodyHtml = bodyMatch[1].trim();

  // Extract SPR + STORY + USE (data) before engine starts at `const $=q=>`
  const scriptTagIdx = html.indexOf('<script>const SPR={');
  if (scriptTagIdx < 0) throw new Error(`[${slug}] 找不到 SPR 區塊`);
  const engStartIdx = html.indexOf('\nconst $=q=>', scriptTagIdx);
  if (engStartIdx < 0) throw new Error(`[${slug}] 找不到引擎起始 const $=q=>`);
  const sprJs = html
    .slice(scriptTagIdx + '<script>'.length, engStartIdx)
    .replace(/<\/script>\s*<script[^>]*>/g, '\n')
    .trim();

  // Story logic starts right after window.__sk=... line
  const skIdx = html.indexOf('window.__sk=');
  if (skIdx < 0) throw new Error(`[${slug}] 找不到 window.__sk= 結尾標記`);
  const storyStart = html.indexOf('\n', skIdx) + 1;
  const scriptEnd = html.lastIndexOf('</script>');
  const storyJs = html.slice(storyStart, scriptEnd).trim();

  const outDir = path.join(STORIES_DIR, slug, 'sticker');
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(outDir, 'sprites.js'), sprJs + '\n', 'utf-8');
  fs.writeFileSync(path.join(outDir, 'story.js'), storyJs + '\n', 'utf-8');

  const shellHtml = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>${title}</title>
${searchMeta}<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="../../../shared/engines/story-sticker/engine.css">
${coverBgStyle}</head>
<body>
${bodyHtml}
<script src="sprites.js"></script>
<script src="../../../shared/engines/story-sticker/engine.js"></script>
<script src="story.js"></script>
<script src="../../../shared/shell/back-pill.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, 'index.html'), shellHtml, 'utf-8');
  return { slug, sprBytes: sprJs.length, storyBytes: storyJs.length };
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

// CLI mode: single file ingest (`node scripts/split-story-sticker.mjs <src> <slug>`) or batch all 60
const args = process.argv.slice(2);
if (args.length === 2) {
  const [srcPath, slug] = args;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid slug "${slug}": only lowercase letters, digits, and hyphens allowed`);
  }
  ensureSharedEngine(fs.readFileSync(srcPath, 'utf-8'));
  const res = splitStoryFile(srcPath, slug);
  console.log(`Split single story: ${res.slug} (sprites ${(res.sprBytes / 1024).toFixed(1)}KB, story ${(res.storyBytes / 1024).toFixed(1)}KB)`);
} else {
  const sampleHtml = fs.readFileSync(
    path.join(STORIES_DIR, 'ant-and-grasshopper', 'sticker', 'index.html'),
    'utf-8',
  );
  ensureSharedEngine(sampleHtml);

  const slugs = fs
    .readdirSync(STORIES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(STORIES_DIR, d.name, 'sticker', 'index.html')))
    .map((d) => d.name)
    .sort();

  let count = 0;
  for (const slug of slugs) {
    const p = path.join(STORIES_DIR, slug, 'sticker', 'index.html');
    const txt = fs.readFileSync(p, 'utf-8');
    if (txt.includes('shared/engines/story-sticker/engine.js')) continue;
    splitStoryFile(p, slug);
    count++;
  }
  const scrollUpdated = injectBackPillIntoScrolls();
  console.log(`Migrated ${count} sticker stories to shared engine + sprites.js + story.js`);
  console.log(`Injected back-pill.js into ${scrollUpdated} scroll stories`);
}
