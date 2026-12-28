'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const stage = $('#stage'), optotype = $('#optotype'), pop = $('#pop'), burst = $('#burst'), resetBtn = $('#reset');

const ANGLE = { U: -90, D: 90, L: 180, R: 0 };
const DIRS = Object.keys(ANGLE);
const LEVELS = [0, 1, 2, 3, 4, 5, 6, 7]; // 0 = largest
const E_MAX = 300; // design px
const E_MIN_CSS = 96 / 2.54; // CSS 1cm; physical size varies a little by screen
const EYE_LABEL = { left: '遮左眼', both: '雙眼看', right: '遮右眼' };
const SPEECH = { // split where a line may break
  idle: ['看看 E 的開口', '朝哪邊？'],
  ok: ['答對了！', '好棒喔！'],
  miss: ['再試一次', '看看喔！'],
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let current = { dir: null, level: null };
let stageScale = 1;
let eyeMode = 'both';
let isAnimating = false;
let pendingTimer = 0, hintTimer = 0, holdTimer = 0;
let popAnim = null;
let muted = false;

/* ---------- sound ---------- */
let ac = null;
function wakeAudio() {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
  } catch { /* no audio available: the game stays playable in silence */ }
}
// Tablets only allow audio to start inside certain gesture events, so wake it on any of them.
['touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, wakeAudio, true));

function tone(from, to, at, dur, gain, type = 'sine') {
  if (muted) return;
  wakeAudio();
  if (!ac) return;
  try {
    const t = ac.currentTime + at, osc = ac.createOscillator(), amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is optional */ }
}
const sound = {
  pop: () => tone(420, 620, 0, 0.08, 0.3),
  ok: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(f, f, i * 0.09, 0.45, 0.2, 'triangle');
    tone(f * 2, f * 2, i * 0.09, 0.18, 0.05);
  }),
  miss: () => { tone(329.63, 329.63, 0, 0.25, 0.15); tone(261.63, 261.63, 0.2, 0.25, 0.15); },
  hint: () => tone(880, 880, 0, 0.25, 0.2),
  reset: () => tone(261.63, 392, 0, 0.2, 0.25),
};

/* ---------- drawing ---------- */
function setMood(mood) {
  stage.dataset.mood = mood;
  const tail = '<svg viewBox="0 0 44 32"><path d="M4 0h34q-2 18 6 31Q14 24 4 0Z" fill="#fff"/></svg>';
  $('#bubble').innerHTML = SPEECH[mood].map((s) => `<span>${s}</span>`).join('') + tail;
}

// Equal ratio between neighbouring levels. The minimum is divided by stageScale so it stays 1cm on screen.
function eSize(level = current.level) {
  const min = Math.min(E_MIN_CSS / stageScale, E_MAX);
  return E_MAX * (min / E_MAX) ** (level / (LEVELS.length - 1));
}

function renderE() {
  const size = eSize();
  optotype.style.width = optotype.style.height = size + 'px';
  optotype.style.transform = `rotate(${ANGLE[current.dir]}deg)`;
}

function sparkle() {
  if (calm.matches) return;
  const colors = ['#FFC857', '#76C882', '#6AA8DC', '#F49A9A'];
  const near = eSize() * 0.45, far = Math.min(near * 1.3 + 85, 262);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, reach = i % 2 ? far : far * 0.82, s = i % 2 ? 1 : 0.65;
    burst.insertAdjacentHTML('beforeend', `<svg viewBox="-10 -10 20 20"><path d="M0-10C1.500-3 3-1.500 10 0 3 1.500 1.500 3 0 10-1.500 3-3 1.500-10 0-3-1.500-1.500-3 0-10Z" fill="${colors[i % 4]}"/></svg>`);
    const at = (r, k) => `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(${k}) rotate(${k * 60}deg)`;
    burst.lastChild.animate(
      [{ opacity: 0, transform: at(near, 0.2) }, { opacity: 1, transform: at(reach * 0.92, s), offset: 0.45 }, { opacity: 0, transform: at(reach, 0.3) }],
      { duration: 780, easing: 'ease-out' });
  }
}

function clearFx() {
  clearTimeout(hintTimer);
  stage.classList.remove('show-opening');
  $$('.dir').forEach((b) => b.classList.remove('hit', 'oops', 'guide'));
  burst.replaceChildren();
}

function showOpening() {
  stage.classList.add('show-opening');
  $(`.dir[data-dir="${current.dir}"]`).classList.add('guide');
}

/* ---------- game ---------- */
const pick = (list, not) => {
  const rest = list.filter((x) => x !== not);
  return rest[Math.floor(Math.random() * rest.length)];
};

function nextTrial() {
  clearTimeout(pendingTimer);
  clearFx();
  current = { dir: pick(DIRS, current.dir), level: pick(LEVELS, current.level) };
  renderE();
  setMood('idle');
  popAnim?.cancel();
  popAnim = pop.animate(
    [{ opacity: 0, transform: calm.matches ? 'none' : 'scale(.7)' }, { opacity: 1, transform: 'none' }],
    { duration: 320, easing: 'cubic-bezier(.3, 1.4, .5, 1)' });
  isAnimating = false;
}

function submitAnswer(dir) {
  if (isAnimating) return false;
  isAnimating = true;
  clearFx();
  const ok = dir === current.dir;
  $(`.dir[data-dir="${dir}"]`).classList.add(ok ? 'hit' : 'oops');
  setMood(ok ? 'ok' : 'miss');
  if (ok) { sound.ok(); sparkle(); } else { sound.miss(); showOpening(); }
  pendingTimer = setTimeout(nextTrial, ok ? 850 : 950);
  return true;
}

function showHint() {
  if (isAnimating) return;
  clearFx();
  void stage.offsetWidth; // restart the pulse when tapped again
  showOpening();
  sound.hint();
  hintTimer = setTimeout(clearFx, 1200);
}

function setEye(mode) {
  eyeMode = mode;
  stage.dataset.eye = mode;
  $$('.eye').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === mode));
}

function pokeBear() {
  sound.pop();
  if (!calm.matches) {
    $('#bear svg').animate(
      ['none', 'rotate(-4deg)', 'rotate(4deg)', 'rotate(-3deg)', 'none'].map((transform) => ({ transform, transformOrigin: '50% 90%' })),
      { duration: 520, easing: 'ease-in-out' });
  }
  if (eyeMode === 'both') return;
  const side = eyeMode[0], opts = { duration: 900, easing: 'ease-in-out' };
  $(`.reach.${side}`).animate({ opacity: [0, 1, 1, 0], offset: [0, 0.12, 0.85, 1] }, opts);
  $(`.rest.${side}`).animate({ opacity: [1, 0, 0, 1], offset: [0, 0.12, 0.85, 1] }, opts);
}

function resetGame() {
  setEye('both');
  nextTrial();
  sound.reset();
}

/* ---------- input ---------- */
// pointerup rather than click: clicks get lost when a toddler's finger slides or a palm rests on the screen.
function onTap(el, fn) {
  el.addEventListener('pointerup', (e) => {
    const r = el.getBoundingClientRect();
    if (e.button === 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) fn();
  });
  el.addEventListener('click', (e) => { if (e.detail === 0) fn(); }); // keyboard and assistive tech
}
const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };

$$('.eye').forEach((b) => {
  b.innerHTML = `<span class="knob"><svg viewBox="0 0 24 22" fill="none" stroke="#5596CC" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><path d="m4 11 6 6L20 5"/></svg></span><span class="txt">${EYE_LABEL[b.dataset.mode]}</span><svg class="rays" viewBox="0 0 42 42" stroke="#6AA8DC" stroke-width="5" stroke-linecap="round"><path d="M8 18 11 5M19 23 30 12M24 33l13-2"/></svg>`;
  onTap(b, () => { setEye(b.dataset.mode); sound.pop(); });
});
$$('.dir').forEach((b) => onTap(b, () => submitAnswer(b.dataset.dir)));
onTap($('#hint'), showHint);
onTap($('#bear'), pokeBear);

const box = $('#box');
let swipe = null;
box.addEventListener('pointerdown', (e) => { if (!swipe) { swipe = { id: e.pointerId, x: e.clientX, y: e.clientY }; capture(box, e); } });
box.addEventListener('pointercancel', (e) => { if (swipe?.id === e.pointerId) swipe = null; });
box.addEventListener('pointerup', (e) => {
  if (swipe?.id !== e.pointerId) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
  swipe = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  submitAnswer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
});

const KEYS = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
addEventListener('keydown', (e) => {
  const dir = KEYS[e.key];
  if (!dir) return;
  e.preventDefault();
  if (!e.repeat) submitAnswer(dir);
});

function startHold() {
  clearTimeout(holdTimer);
  resetBtn.classList.add('holding');
  holdTimer = setTimeout(() => { endHold(); resetGame(); }, 800);
}
function endHold() {
  clearTimeout(holdTimer);
  resetBtn.classList.remove('holding');
}
resetBtn.addEventListener('pointerdown', (e) => { if (e.button === 0) { capture(resetBtn, e); startHold(); } });
['pointerup', 'pointercancel', 'lostpointercapture', 'keyup', 'blur'].forEach((t) => resetBtn.addEventListener(t, endHold));
resetBtn.addEventListener('keydown', (e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) startHold(); });
addEventListener('contextmenu', (e) => e.preventDefault());

function fitStage() {
  stageScale = Math.min(document.body.clientWidth / 1600, document.body.clientHeight / 900) || 1;
  stage.style.transform = `scale(${stageScale})`;
  if (current.dir) renderE();
}
fitStage();
new ResizeObserver(fitStage).observe(document.body);

/* ---------- self check ---------- */
window.SELF_CHECK = () => {
  const saved = { current, eyeMode, isAnimating };
  const checks = [];
  const check = (name, pass) => checks.push({ name, pass: Boolean(pass) });
  muted = true;
  try {
    const ringStyle = getComputedStyle($('#ring'));
    check('reset ring is blank when idle', parseFloat(ringStyle.strokeDashoffset) === 100 && ringStyle.opacity === '0');

    check('four orientations render at the right angle', DIRS.every((dir) => {
      current = { dir, level: 0 };
      renderE();
      const m = new DOMMatrix(getComputedStyle(optotype).transform);
      const deg = Math.round(Math.atan2(m.b, m.a) * 180 / Math.PI);
      return (deg - ANGLE[dir]) % 360 === 0 && optotype.getBoundingClientRect().width > 0;
    }));

    check('200 trials: no repeated direction, level in range', Array.from({ length: 200 }).every(() => {
      const prev = current.dir;
      nextTrial();
      return DIRS.includes(current.dir) && current.dir !== prev && LEVELS.includes(current.level);
    }));

    check('smallest E is 1cm on screen', Math.abs(eSize(LEVELS.length - 1) * stageScale - Math.min(E_MIN_CSS, E_MAX * stageScale)) < 0.5);

    check('eye mode survives 20 trials', Object.keys(EYE_LABEL).every((mode) => {
      setEye(mode);
      for (let i = 0; i < 20; i++) nextTrial();
      return eyeMode === mode && stage.dataset.eye === mode;
    }));

    nextTrial();
    const trial = current;
    const first = submitAnswer(trial.dir), second = submitAnswer(pick(DIRS, trial.dir));
    check('input lock blocks a double submit', first && !second && isAnimating && current === trial && stage.dataset.mood === 'ok');
  } finally {
    nextTrial(); // clears timers and unlocks
    setEye(saved.eyeMode);
    if (saved.current.dir && !saved.isAnimating) { current = saved.current; renderE(); }
    muted = false;
  }
  const passed = checks.every((c) => c.pass);
  console.info(`[SELF_CHECK] ${passed ? 'passed' : 'FAILED'} ${checks.filter((c) => c.pass).length}/${checks.length}`, checks);
  return { passed, checks };
};

window.SELF_CHECK(); // also leaves the first trial on screen
