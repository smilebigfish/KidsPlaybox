/* 全站共用左上角「← 回遊樂箱」極簡半透明導覽膠囊 */
(() => {
  if (document.getElementById('kpb-back-pill')) return;

  const scriptEl = document.currentScript;
  const pos = scriptEl?.dataset?.pos || 'top-left';
  const posMap = {
    'top-left': 'top: var(--kpb-pill-top, max(10px, env(safe-area-inset-top, 10px))); left: var(--kpb-pill-left, max(10px, env(safe-area-inset-left, 10px)));',
    'top-right': 'top: var(--kpb-pill-top, max(10px, env(safe-area-inset-top, 10px))); right: var(--kpb-pill-right, max(10px, env(safe-area-inset-right, 10px)));',
    'bottom-left': 'bottom: var(--kpb-pill-bottom, max(10px, env(safe-area-inset-bottom, 10px))); left: var(--kpb-pill-left, max(10px, env(safe-area-inset-left, 10px)));',
    'bottom-right': 'bottom: var(--kpb-pill-bottom, max(10px, env(safe-area-inset-bottom, 10px))); right: var(--kpb-pill-right, max(10px, env(safe-area-inset-right, 10px)));',
  };
  const posCss = posMap[pos] || posMap['top-left'];
  const fallbackUrl = (() => {
    if (scriptEl && scriptEl.src) {
      return new URL('../../index.html', scriptEl.src);
    }
    const parts = window.location.pathname.split('/').filter(Boolean);
    const knownRoots = new Set(['games', 'stories', 'sticker-books', 'tools', 'lessons']);
    const markerIdx = parts.findIndex((p) => knownRoots.has(p));
    const rel = markerIdx >= 0
      ? '../'.repeat(Math.max(1, parts.length - markerIdx - (parts[parts.length - 1].endsWith('.html') ? 1 : 0))) + 'index.html'
      : '../../index.html';
    return new URL(rel, window.location.href);
  })();
  const fallbackHref = fallbackUrl.href;
  const faviconHref = (scriptEl && scriptEl.src)
    ? new URL('../../assets/favicon.svg', scriptEl.src).href
    : new URL('assets/favicon.svg', fallbackUrl).href;

  let targetHref = fallbackHref;
  try {
    const saved = sessionStorage.getItem('kpb:lastHomeUrl');
    if (saved) {
      const parsed = new URL(saved, window.location.origin);
      const isHomePath = parsed.pathname === fallbackUrl.pathname || parsed.pathname === fallbackUrl.pathname.replace(/index\.html$/, '');
      if (
        parsed.origin === window.location.origin &&
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        isHomePath
      ) {
        targetHref = parsed.href;
      }
    }
  } catch {
    // Ignore invalid URL or storage access errors in private browsing
  }

  const mount = () => {
    if (document.getElementById('kpb-back-pill')) return;

    if (!document.querySelector('link[rel~="icon"]')) {
      const iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      iconLink.type = 'image/svg+xml';
      iconLink.href = faviconHref;
      document.head.appendChild(iconLink);
    }

    const style = document.createElement('style');
    style.textContent = `
      #kpb-back-pill {
        position: fixed;
        ${posCss}
        z-index: 99999;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 6px 12px;
        border-radius: 9999px;
        border: 1px solid rgba(255, 255, 255, 0.45);
        background: rgba(28, 25, 23, 0.48);
        color: #fff;
        font: 600 13px/1.1 'Noto Sans TC', 'PingFang TC', system-ui, sans-serif;
        letter-spacing: 0.02em;
        text-decoration: none;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);
        opacity: 0.78;
        transition: opacity 0.18s ease, transform 0.18s ease, background-color 0.18s ease;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      #kpb-back-pill:hover,
      #kpb-back-pill:focus-visible {
        opacity: 1;
        background: rgba(28, 25, 23, 0.82);
        transform: translateY(-1px);
      }
      #kpb-back-pill:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 2px;
      }
      @media print {
        #kpb-back-pill {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);

    const link = document.createElement('a');
    link.id = 'kpb-back-pill';
    link.href = targetHref;
    link.textContent = '← 回遊樂箱';
    link.setAttribute('aria-label', '返回小小遊樂箱首頁');
    document.body.appendChild(link);
  };

  if (document.body) {
    mount();
  } else {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  }
})();
