import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const targetArg = args.find((a) => !a.startsWith('--'));
const targetDir = targetArg ? path.resolve(ROOT, targetArg) : path.join(ROOT, 'sticker-books');

function readPngHeader(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(29);
    fs.readSync(fd, buf, 0, 29, 0);
    if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
      bitDepth: buf[24],
      colorType: buf[25], // 6=RGBA, 4=Gray+Alpha, 3=Indexed, 2=RGB
    };
  } finally {
    fs.closeSync(fd);
  }
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const files = walkFiles(targetDir);
let skippedCompressed = 0;
let candidateCount = 0;
let beforeBytes = 0;
let afterBytes = 0;

for (const file of files) {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg' || ext === '.webp') {
    skippedCompressed++;
    continue;
  }
  if (ext !== '.png') continue;

  const header = readPngHeader(file);
  if (!header) continue;
  // Already indexed/palette compressed PNG (e.g. pngquant) -> skip
  if (header.colorType === 3) {
    skippedCompressed++;
    continue;
  }

  const stat = fs.statSync(file);
  candidateCount++;
  beforeBytes += stat.size;

  if (apply) {
    const outFile = file.replace(/\.png$/i, '.webp');
    execFileSync('cwebp', ['-quiet', '-q', '85', '-alpha_q', '90', '-m', '4', file, '-o', outFile]);
    const outStat = fs.statSync(outFile);
    if (outStat.size < stat.size) {
      afterBytes += outStat.size;
      fs.unlinkSync(file);
    } else {
      afterBytes += stat.size;
      fs.unlinkSync(outFile);
    }
  }
}

console.log(`Target: ${path.relative(ROOT, targetDir)}`);
console.log(`Skipped (already compressed JPG/WebP/indexed PNG): ${skippedCompressed}`);
console.log(`Uncompressed PNG candidates: ${candidateCount} (${(beforeBytes / 1048576).toFixed(2)} MB)`);
if (apply) {
  const saved = (beforeBytes - afterBytes) / 1048576;
  console.log(`Converted result: ${(afterBytes / 1048576).toFixed(2)} MB (saved ${saved.toFixed(2)} MB)`);
} else {
  console.log('Dry-run mode. Pass --apply to convert PNGs to WebP.');
}
