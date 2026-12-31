/* KidsPlaybox 遊戲共用 WebAudio 音效與自動解鎖封裝 */
(() => {
  if (window.KPBGameAudio) return;

  let ac = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;
  let baseGain = 0.7;
  let unlockBound = false;

  const canPlay = () => !muted && !document.hidden;

  function ensureContext() {
    if (ac) return ac;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      ac = new Ctx();
      master = ac.createGain();
      master.gain.value = muted ? 0 : baseGain;
      const comp = ac.createDynamicsCompressor();
      master.connect(comp);
      comp.connect(ac.destination);

      const len = Math.max(1, Math.floor(ac.sampleRate));
      noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } catch {
      ac = null;
      master = null;
      noiseBuf = null;
      return null;
    }
    return ac;
  }

  function unlock() {
    const ctx = ensureContext();
    if (!ctx) return null;
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function bindAutoUnlock() {
    if (unlockBound) return;
    unlockBound = true;
    const onGesture = () => {
      unlock();
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };
    window.addEventListener('pointerdown', onGesture, { capture: true, passive: true, once: true });
    window.addEventListener('keydown', onGesture, { capture: true, passive: true, once: true });
  }

  function applyGain() {
    if (master && ac) {
      master.gain.setValueAtTime(muted ? 0 : baseGain, ac.currentTime);
    }
  }

  function setMuted(next) {
    muted = Boolean(next);
    applyGain();
    return muted;
  }

  function toggleMuted() {
    return setMuted(!muted);
  }

  function makeEnv(startTime, attack, duration, gain) {
    const g = ac.createGain();
    const safeGain = Math.max(0.0001, gain);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.exponentialRampToValueAtTime(safeGain, startTime + Math.max(0.001, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.002, attack) + Math.max(0.005, duration));
    g.connect(master);
    return g;
  }

  function tone({
    freq = 440,
    to = 0,
    duration = 0.14,
    type = 'sine',
    gain = 0.22,
    delay = 0,
    attack = 0.008,
  } = {}) {
    if (!canPlay()) return;
    const ctx = unlock();
    if (!ctx || !master) return;
    const t = ctx.currentTime + Math.max(0, delay);
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t);
    if (to > 0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + Math.max(0.005, duration));
    const env = makeEnv(t, attack, duration, gain);
    osc.connect(env);
    osc.start(t);
    osc.stop(t + attack + duration + 0.05);
  }

  function chord(freqs, opts = {}) {
    if (!Array.isArray(freqs) || !freqs.length || !canPlay()) return;
    const { step = 0.07, delay = 0, ...rest } = opts;
    freqs.forEach((f, i) => {
      tone({ ...rest, freq: f, delay: delay + i * step });
    });
  }

  function noise({
    duration = 0.12,
    gain = 0.14,
    filterType = 'bandpass',
    freq = 1200,
    to = 0,
    q = 1.2,
    delay = 0,
    attack = 0.008,
  } = {}) {
    if (!canPlay()) return;
    const ctx = unlock();
    if (!ctx || !master || !noiseBuf) return;
    const t = ctx.currentTime + Math.max(0, delay);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(20, freq), t);
    if (to > 0) filter.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + Math.max(0.005, duration));
    const env = makeEnv(t, attack, duration, gain);
    src.connect(filter);
    filter.connect(env);
    src.start(t);
    src.stop(t + attack + duration + 0.05);
  }

  const PRESETS = {
    tap: () => {
      tone({ freq: 520, to: 380, duration: 0.06, type: 'triangle', gain: 0.18, attack: 0.004 });
    },
    click: () => PRESETS.tap(),
    pick: () => {
      tone({ freq: 420, to: 680, duration: 0.09, type: 'sine', gain: 0.18, attack: 0.005 });
    },
    ok: () => {
      tone({ freq: 523.25, duration: 0.12, type: 'triangle', gain: 0.2 });
      tone({ freq: 659.25, duration: 0.2, type: 'triangle', gain: 0.22, delay: 0.08 });
    },
    correct: () => PRESETS.ok(),
    wrong: () => {
      tone({ freq: 240, to: 185, duration: 0.14, type: 'triangle', gain: 0.16, attack: 0.01 });
      tone({ freq: 195, to: 155, duration: 0.16, type: 'sine', gain: 0.14, delay: 0.1, attack: 0.01 });
    },
    nope: () => PRESETS.wrong(),
    pop: () => {
      tone({ freq: 210, to: 620, duration: 0.12, type: 'sine', gain: 0.24, attack: 0.004 });
      noise({ duration: 0.06, gain: 0.1, filterType: 'bandpass', freq: 1400, to: 600, q: 1.5 });
    },
    flip: () => {
      noise({ duration: 0.14, gain: 0.1, filterType: 'bandpass', freq: 1200, to: 2800, q: 0.9, attack: 0.02 });
    },
    win: () => {
      chord([523.25, 659.25, 783.99, 1046.5], { step: 0.085, duration: 0.28, type: 'triangle', gain: 0.2 });
    },
    celebrate: () => PRESETS.win(),
  };

  function play(name) {
    const fn = PRESETS[name];
    if (!fn || !canPlay()) return;
    try {
      fn();
    } catch {
      // Ignore WebAudio transient errors on restricted browsers
    }
  }

  function bindMuteButton(btn, { storageSlug, key = 'muted', onToggle = null } = {}) {
    const el = typeof btn === 'string' ? document.querySelector(btn) : btn;
    if (!el) return null;
    const store = storageSlug && typeof window.KPBStorage === 'function' ? window.KPBStorage(storageSlug) : null;
    if (store) {
      const saved = store.get(key);
      if (saved === '1' || saved === 'true') setMuted(true);
      else if (saved === '0' || saved === 'false') setMuted(false);
    }
    const sync = () => {
      el.setAttribute('aria-pressed', String(muted));
    };
    sync();
    el.addEventListener('click', () => {
      unlock();
      toggleMuted();
      store?.set(key, muted ? '1' : '0');
      sync();
      onToggle?.(muted);
    });
    return { sync, isMuted: () => muted };
  }

  bindAutoUnlock();

  window.KPBGameAudio = {
    unlock,
    ctx: () => ac,
    isMuted: () => muted,
    setMuted,
    toggleMuted,
    setVolume: (v) => {
      baseGain = Math.max(0, Math.min(1, Number(v) || 0));
      applyGain();
    },
    tone,
    chord,
    noise,
    play,
    presets: Object.freeze(Object.keys(PRESETS)),
    bindMuteButton,
  };
})();
