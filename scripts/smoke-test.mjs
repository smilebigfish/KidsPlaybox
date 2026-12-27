import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startStaticServer } from './dev-server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function findBrowser() {
  const pwCache = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright');
  const candidates = [];
  if (fs.existsSync(pwCache)) {
    for (const d of fs.readdirSync(pwCache)) {
      if (d.startsWith('chromium_headless_shell-')) {
        const sub = path.join(pwCache, d);
        for (const arch of fs.readdirSync(sub)) {
          candidates.push(path.join(sub, arch, 'chrome-headless-shell'));
        }
      }
    }
  }
  candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  return candidates.find((p) => fs.existsSync(p));
}

async function loadHrefs() {
  const dataIndex = path.join(ROOT, 'src', 'data', 'index.js');
  let items = [];
  if (fs.existsSync(dataIndex)) {
    const mod = await import(pathToFileURL(dataIndex).href);
    items = mod.CONTENT_ITEMS;
  } else {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
    const m = html.match(/const CONTENT_ITEMS = (\[[\s\S]*?\]);/);
    items = new Function(`return ${m[1]};`)();
  }
  return ['index.html', ...items.map((i) => i.href)];
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && this.handlers.has(msg.method)) {
        for (const fn of this.handlers.get(msg.method)) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

async function waitForDebugUrl(proc) {
  return new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error('Browser startup timeout')), 15000);
    proc.stderr.on('data', (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited early (${code}): ${buf}`));
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const filterArg = args.find((a) => a.startsWith('--filter='))?.slice(9);
  const limitArg = Number(args.find((a) => a.startsWith('--limit='))?.slice(8) || 0);
  const screenshotArg = args.find((a) => a.startsWith('--screenshot='))?.slice(13);

  const browserPath = findBrowser();
  if (!browserPath) throw new Error('找不到 Chromium / Google Chrome 執行檔');

  let hrefs = await loadHrefs();
  if (filterArg) hrefs = hrefs.filter((h) => h.includes(filterArg));
  if (limitArg > 0) hrefs = hrefs.slice(0, limitArg);

  const { server, url: baseUrl } = await startStaticServer({ port: 0 });
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'kpb-smoke-'));
  const proc = spawn(
    browserPath,
    [
      '--headless',
      '--no-sandbox',
      '--disable-gpu-sandbox',
      '--disable-dev-shm-usage',
      '--mute-audio',
      '--window-size=960,600',
      '--use-gl=angle',
      '--use-angle=swiftshader-webgl',
      '--enable-unsafe-swiftshader',
      '--remote-debugging-port=0',
      `--user-data-dir=${tmpProfile}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  let cdp;
  const failures = [];
  const startTime = Date.now();

  try {
    const wsBrowserUrl = await waitForDebugUrl(proc);
    cdp = new CDPClient(wsBrowserUrl);
    await cdp.ready;

    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

    const sendSession = (method, params = {}) => {
      const id = ++cdp.id;
      return new Promise((resolve, reject) => {
        cdp.pending.set(id, { resolve, reject });
        cdp.ws.send(JSON.stringify({ id, sessionId, method, params }));
      });
    };

    const pageErrors = [];
    const local404s = [];
    const consoleErrors = [];

    cdp.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text;
        pageErrors.push(String(desc).slice(0, 200));
      } else if (msg.method === 'Network.responseReceived') {
        const r = msg.params.response;
        if (r.url.startsWith(baseUrl) && r.status >= 400 && !r.url.endsWith('/favicon.ico')) {
          local404s.push(`${r.status} ${r.url.replace(baseUrl, '')}`);
        }
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        const txt = msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ');
        if (!txt.includes('favicon.ico')) consoleErrors.push(txt.slice(0, 200));
      }
    });

    await sendSession('Page.enable');
    await sendSession('Runtime.enable');
    await sendSession('Network.enable');

    // Block external CDN requests from stalling offline smoke tests, report them cleanly
    await sendSession('Network.setBlockedURLs', {
      urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*'],
    });

    for (let i = 0; i < hrefs.length; i++) {
      const href = hrefs[i];
      pageErrors.length = 0;
      local404s.length = 0;
      consoleErrors.length = 0;

      const targetUrl = `${baseUrl}/${href}`;
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 6000);
        const onMsg = (evt) => {
          const msg = JSON.parse(evt.data);
          if (msg.sessionId === sessionId && msg.method === 'Page.loadEventFired') {
            clearTimeout(timer);
            cdp.ws.removeEventListener('message', onMsg);
            resolve();
          }
        };
        cdp.ws.addEventListener('message', onMsg);
        sendSession('Page.navigate', { url: targetUrl }).catch(() => {
          clearTimeout(timer);
          resolve();
        });
      });

      await new Promise((r) => setTimeout(r, 250));

      if (screenshotArg && hrefs.length === 1) {
        const { data } = await sendSession('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
        fs.mkdirSync(path.dirname(path.resolve(ROOT, screenshotArg)), { recursive: true });
        fs.writeFileSync(path.resolve(ROOT, screenshotArg), Buffer.from(data, 'base64'));
      }

      if (pageErrors.length || local404s.length || consoleErrors.length) {
        failures.push({
          href,
          pageErrors: [...pageErrors],
          local404s: [...local404s],
          consoleErrors: [...consoleErrors],
        });
      }
    }
  } finally {
    cdp?.close();
    proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 200));
    server.close();
    try {
      fs.rmSync(tmpProfile, { recursive: true, force: true });
    } catch {
      // Ignore cleanup race with child browser process
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`Smoke-tested ${hrefs.length} pages in ${elapsed}s | Failures: ${failures.length}`);
  if (failures.length) {
    for (const f of failures) {
      console.log(`FAIL ${f.href}`);
      if (f.local404s.length) console.log(`  404: ${f.local404s.join(', ')}`);
      if (f.pageErrors.length) console.log(`  EXC: ${f.pageErrors.join(' | ')}`);
      if (f.consoleErrors.length) console.log(`  CON: ${f.consoleErrors.join(' | ')}`);
    }
    process.exit(1);
  }
  console.log('SMOKE TEST PASSED (0 errors, 0 local 404s)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
