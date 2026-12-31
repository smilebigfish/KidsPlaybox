/* 點原本難度提示區塊後，用彈窗切換簡單／普通／困難 */
(() => {
  if (window.KPBDiffPicker) return;

  const LABELS = { easy: '簡單', normal: '普通', hard: '困難' };
  let cfg = null;
  let root = null;
  let lastFocus = null;

  function ensure() {
    if (root) return;
    const style = document.createElement('style');
    style.textContent = `
#kpb-diff-picker{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(62,42,28,.38)}
#kpb-diff-picker[hidden]{display:none}
#kpb-diff-picker .kpb-diff-card{width:min(360px,92vw);padding:22px 20px 18px;border:3px solid #d7b48a;border-radius:28px;background:#fffaf0;box-shadow:0 10px 24px rgba(72,46,24,.22);color:#5a3b24;font:700 20px/1.3 "PingFang TC","Noto Sans TC",system-ui,sans-serif;text-align:center}
#kpb-diff-picker h2{margin:0 0 14px;font-size:24px}
#kpb-diff-picker .kpb-diff-choices{display:flex;flex-direction:column;gap:10px}
#kpb-diff-picker button{min-height:52px;border:2px solid #d0ae82;border-radius:18px;background:#fffdf7;color:#5a3b24;font:inherit;cursor:pointer;touch-action:manipulation}
#kpb-diff-picker button[aria-pressed=true]{background:#4b9364;border-color:#3d7a52;color:#fff}
#kpb-diff-picker .kpb-diff-close{margin-top:12px;width:100%;background:#f4e6cf}
#kpb-diff-picker button:focus-visible{outline:3px solid #c9843a;outline-offset:2px}
`;
    document.head.appendChild(style);
    root = document.createElement('div');
    root.id = 'kpb-diff-picker';
    root.hidden = true;
    root.innerHTML = `<div class="kpb-diff-card" role="dialog" aria-modal="true" aria-labelledby="kpb-diff-title">
      <h2 id="kpb-diff-title">選擇難度</h2>
      <div class="kpb-diff-choices">
        <button type="button" data-diff="easy">簡單</button>
        <button type="button" data-diff="normal">普通</button>
        <button type="button" data-diff="hard">困難</button>
      </div>
      <button type="button" class="kpb-diff-close">關閉</button>
    </div>`;
    document.body.appendChild(root);
    root.addEventListener('click', (e) => {
      if (e.target === root || e.target.classList.contains('kpb-diff-close')) {
        close();
        return;
      }
      const btn = e.target.closest('[data-diff]');
      if (!btn || !cfg) return;
      cfg.setDiff(btn.dataset.diff);
      paint();
      close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root && !root.hidden) {
        e.preventDefault();
        close();
      }
    });
  }

  function paint() {
    if (!root || !cfg) return;
    const cur = cfg.getDiff();
    root.querySelectorAll('[data-diff]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.diff === cur));
    });
  }

  function open() {
    if (!cfg) return;
    ensure();
    paint();
    lastFocus = document.activeElement;
    root.hidden = false;
    root.querySelector('[aria-pressed=true]')?.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  const VALID = new Set(['easy', 'normal', 'hard']);

  function createState({
    slug = '',
    defaultDiff = 'easy',
    key = 'diff',
    trigger = null,
    onChange = null,
    formatTrigger = null,
  } = {}) {
    const safeDefault = VALID.has(defaultDiff) ? defaultDiff : 'easy';
    const store = slug && typeof window.KPBStorage === 'function' ? window.KPBStorage(slug) : null;
    const saved = store ? store.get(key) : null;
    let diff = VALID.has(saved) ? saved : safeDefault;

    const triggerEl = typeof trigger === 'string' ? document.querySelector(trigger) : trigger;

    function label(d = diff) {
      return LABELS[d] || LABELS.easy;
    }

    function syncTrigger() {
      if (!triggerEl) return;
      const text = label(diff);
      triggerEl.setAttribute('aria-label', `目前難度${text}，點一下選擇難度`);
      if (typeof formatTrigger === 'function') {
        formatTrigger(triggerEl, diff, text);
      } else {
        triggerEl.textContent = text;
      }
    }

    function set(next, { silent = false } = {}) {
      if (!VALID.has(next)) return diff;
      const prev = diff;
      diff = next;
      store?.set(key, next);
      syncTrigger();
      paint();
      if (!silent && next !== prev && typeof onChange === 'function') {
        onChange(next, prev);
      }
      return diff;
    }

    window.KPBDiffPicker.mount({
      getDiff: () => diff,
      setDiff: (d) => set(d),
    });

    if (triggerEl) {
      if (triggerEl.tagName !== 'BUTTON') {
        if (!triggerEl.hasAttribute('role')) triggerEl.setAttribute('role', 'button');
        if (!triggerEl.hasAttribute('tabindex')) triggerEl.setAttribute('tabindex', '0');
        triggerEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      }
      triggerEl.addEventListener('click', () => open());
      syncTrigger();
    }

    return {
      get: () => diff,
      set,
      label,
      open,
      syncTrigger,
    };
  }

  window.KPBDiffPicker = {
    labels: LABELS,
    mount(options) {
      cfg = options;
      ensure();
      paint();
    },
    createState,
    open,
    close,
    refresh: paint,
    label(diff) {
      return LABELS[diff] || LABELS.easy;
    }
  };
})();
