import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ============================================================================
   1. AUDIO SYNTHESIZER (Warm Web Audio API Toybox Foley & Melodies)
   ============================================================================ */
class ToyAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.noiseBuf = null;
    this.scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.72;
        this.master.connect(this.ctx.destination);

        // Pre-bake soft white noise buffer
        const len = this.ctx.sampleRate * 1.5;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

        // Gentle continuous engine hum
        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'triangle';
        this.engineOsc.frequency.value = 68;
        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.value = 180;
        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.0001;
        this.engineOsc.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.master);
        this.engineOsc.start();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    } catch (_) {}
  }

  setMuted(m) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
  }

  updateEngine(speedRatio, isExcavator) {
    if (!this.ctx || !this.engineOsc || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const base = isExcavator ? 52 : 70;
    const freq = base + speedRatio * (isExcavator ? 38 : 54);
    const vol = speedRatio > 0.03 ? (0.02 + speedRatio * 0.055) : 0.0001;
    this.engineOsc.frequency.setTargetAtTime(freq, t, 0.08);
    this.engineFilter.frequency.setTargetAtTime(140 + speedRatio * 220, t, 0.08);
    this.engineGain.gain.setTargetAtTime(vol, t, 0.08);
  }

  playHorn(isFireTruck) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = isFireTruck ? [587.33, 783.99] : [261.63, 329.63];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.16);
      osc2.frequency.setValueAtTime(freq * 1.5, t + idx * 0.16);
      filt.type = 'lowpass';
      filt.frequency.value = isFireTruck ? 1800 : 950;
      g.gain.setValueAtTime(0.001, t + idx * 0.16);
      g.gain.linearRampToValueAtTime(0.22, t + idx * 0.16 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.16 + 0.24);
      osc.connect(filt);
      osc2.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      osc.start(t + idx * 0.16);
      osc2.start(t + idx * 0.16);
      osc.stop(t + idx * 0.16 + 0.26);
      osc2.stop(t + idx * 0.16 + 0.26);
    });
  }

  playXylophone(noteIdx = 0, delay = 0, vol = 0.22) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const freq = this.scale[((noteIdx % this.scale.length) + this.scale.length) % this.scale.length];
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    harm.frequency.setValueAtTime(freq * 2, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
    const hg = this.ctx.createGain();
    hg.gain.value = 0.18;
    osc.connect(g);
    harm.connect(hg);
    hg.connect(g);
    g.connect(this.master);
    osc.start(t);
    harm.start(t);
    osc.stop(t + 0.45);
    harm.stop(t + 0.45);
  }

  playHappyArpeggio() {
    [0, 2, 3, 5].forEach((n, i) => this.playXylophone(n, i * 0.075, 0.2));
  }

  playWaterSpray(duration = 0.45) {
    this.unlock();
    if (!this.ctx || !this.noiseBuf || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1100, t);
    filt.frequency.linearRampToValueAtTime(1700, t + duration * 0.5);
    filt.frequency.linearRampToValueAtTime(1000, t + duration);
    filt.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + duration + 0.04);
  }

  playDigSwoosh() {
    this.unlock();
    if (!this.ctx || !this.noiseBuf || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(520, t);
    filt.frequency.exponentialRampToValueAtTime(180, t + 0.32);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.36);

    // Cute mechanical boop
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.18);
    og.gain.setValueAtTime(0.12, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(og);
    og.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playWoodClack() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const f = 310 + Math.random() * 90;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.06);
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playMudSquelch() {
    this.unlock();
    if (!this.ctx || !this.noiseBuf || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(340, t);
    filt.frequency.exponentialRampToValueAtTime(760, t + 0.11);
    filt.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.15);
  }

  playBubblePop() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const base = 420 + Math.random() * 340;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.08);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  playAnimalChirp(high = true) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const f1 = high ? 620 : 380;
    const f2 = high ? 940 : 520;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(f2, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(f1 * 1.15, t + 0.19);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playDuckQuack() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [0, 0.17].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(490, t + offset);
      osc.frequency.exponentialRampToValueAtTime(340, t + offset + 0.12);
      filt.type = 'bandpass';
      filt.frequency.value = 1150;
      filt.Q.value = 2.6;
      g.gain.setValueAtTime(0.001, t + offset);
      g.gain.linearRampToValueAtTime(0.18, t + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.13);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.15);
    });
  }
}

const audio = new ToyAudio();
function vibe(ms = 24) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch (_) {}
}

/* ============================================================================
   2. PROCEDURAL CANVAS PBR TEXTURES
   ============================================================================ */
function makeWoodTexture(baseHex = '#c5925d', grainHex = '#a87442', planks = true) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  // Wood fibers
  for (let i = 0; i < 160; i++) {
    ctx.strokeStyle = i % 2 ? grainHex : 'rgba(255,244,224,0.16)';
    ctx.globalAlpha = 0.12 + Math.random() * 0.18;
    ctx.lineWidth = 1.5 + Math.random() * 3;
    const y = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 16, 340, y + (Math.random() - 0.5) * 16, 512, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (planks) {
    ctx.strokeStyle = 'rgba(92, 56, 26, 0.35)';
    ctx.lineWidth = 4;
    for (let y = 64; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeFoamStripeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const cols = ['#f79bb4', '#fce086', '#94dcf0', '#c7b0f2', '#a8e3b8'];
  const stripeH = 256 / cols.length;
  cols.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, idx * stripeH, 256, stripeH + 1);
  });
  // Soft foam speckles
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(180,140,120,0.08)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeMudSplatterTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const x = 32 + Math.random() * 192;
    const y = 32 + Math.random() * 192;
    const r = 6 + Math.random() * 22;
    ctx.fillStyle = i % 3 === 0 ? '#6e4a2f' : '#855b3c';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTireTrackTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);
  ctx.fillStyle = 'rgba(116, 79, 50, 0.78)';
  // Dual parallel tire chevron treads
  [28, 100].forEach((cx) => {
    for (let y = 14; y < 246; y += 22) {
      ctx.save();
      ctx.translate(cx, y);
      ctx.beginPath();
      ctx.roundRect(-16, -6, 14, 7, 3);
      ctx.roundRect(2, -1, 14, 7, 3);
      ctx.fill();
      ctx.restore();
    }
  });
  // Organic mud flecks
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = 'rgba(104, 68, 42, 0.52)';
    ctx.beginPath();
    ctx.arc(16 + Math.random() * 96, 10 + Math.random() * 236, 2 + Math.random() * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeIslandGroundTexture(islandSpan) {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  const toPx = (v) => ((v + islandSpan / 2) / islandSpan) * size;
  const scalePx = size / islandSpan;

  // 1. Rich Morandi Sage Grass Base
  ctx.fillStyle = '#9ac074';
  ctx.fillRect(0, 0, size, size);

  // Soft sunlit meadow variation blobs
  for (let i = 0; i < 120; i++) {
    const gx = Math.random() * size;
    const gy = Math.random() * size;
    const gr = 50 + Math.random() * 140;
    const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(181, 212, 126, 0.24)' : 'rgba(122, 164, 92, 0.18)');
    grad.addColorStop(1, 'rgba(154, 192, 116, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic grass speckles
  for (let i = 0; i < 4500; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(218, 232, 168, 0.28)' : 'rgba(98, 134, 70, 0.22)';
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 1.5 + Math.random() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Curved Ring Road + Central Connector (matching 5-Zone Map Layout)
  const drawRoadStroke = (widthUnits, color) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = widthUnits * scalePx;

    // Outer loop connecting all 5 zones smoothly
    ctx.beginPath();
    ctx.moveTo(toPx(-10), toPx(-9.5));
    ctx.bezierCurveTo(toPx(-2), toPx(-10.5), toPx(7), toPx(-11), toPx(11.5), toPx(-6.5)); // North to Car Wash
    ctx.bezierCurveTo(toPx(15.5), toPx(-2), toPx(12.5), toPx(4), toPx(9.5), toPx(9.5));   // Car Wash to Campfire/Bridge
    ctx.bezierCurveTo(toPx(7), toPx(13.5), toPx(1), toPx(14), toPx(-4.5), toPx(13.5));    // Bridge to Mud Puddle
    ctx.bezierCurveTo(toPx(-11.5), toPx(13), toPx(-11.5), toPx(7.5), toPx(-8.5), toPx(2.5)); // Mud to Sandbox east
    ctx.bezierCurveTo(toPx(-6), toPx(-1.5), toPx(-14.5), toPx(-6.5), toPx(-10), toPx(-9.5)); // Sandbox to Orchard
    ctx.closePath();
    ctx.stroke();

    // Central park plaza connector (Car Wash -> Center -> Sandbox/Bridge)
    ctx.beginPath();
    ctx.moveTo(toPx(11.2), toPx(-6.0));
    ctx.quadraticCurveTo(toPx(1.5), toPx(0.5), toPx(-8.2), toPx(2.5));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toPx(-1.0), toPx(-9.5));
    ctx.quadraticCurveTo(toPx(0.5), toPx(-1.0), toPx(1.5), toPx(12.2));
    ctx.stroke();
  };

  // Curb shadow, cream curb, warm dirt surface
  drawRoadStroke(6.8, '#819f63');
  drawRoadStroke(6.2, '#d9c5a3');
  drawRoadStroke(5.4, '#eadbc0');

  // Subtle pebbles & sand grain along road
  ctx.save();
  for (let i = 0; i < 1800; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 152, 114, 0.25)' : 'rgba(255, 248, 232, 0.32)';
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + Math.random() * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Soft fertile soil circle under Orchard boulders (-0.5, -13.5)
  const fx = toPx(-0.5), fy = toPx(-13.5);
  const fgrad = ctx.createRadialGradient(fx, fy, 12, fx, fy, 3.8 * scalePx);
  fgrad.addColorStop(0, '#8d6443');
  fgrad.addColorStop(0.75, '#9d7452');
  fgrad.addColorStop(1, 'rgba(154,192,116,0)');
  ctx.fillStyle = fgrad;
  ctx.beginPath();
  ctx.arc(fx, fy, 3.8 * scalePx, 0, Math.PI * 2);
  ctx.fill();

  // Warm cleared earth ring under Campfire (14.5, 8.2)
  const cx = toPx(14.5), cy = toPx(8.2);
  const cgrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 3.4 * scalePx);
  cgrad.addColorStop(0, '#c8a982');
  cgrad.addColorStop(0.7, 'rgba(200, 169, 130, 0.65)');
  cgrad.addColorStop(1, 'rgba(154,192,116,0)');
  ctx.fillStyle = cgrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 3.4 * scalePx, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ============================================================================
   3. SCENE, RENDERER, LIGHTING & DAY/SUNSET SYSTEM
   ============================================================================ */
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const skyColorDay = new THREE.Color('#d8eef8');
const skyColorDusk = new THREE.Color('#f0ae86');
const fogColorDay = new THREE.Color('#e3f2f9');
const fogColorDusk = new THREE.Color('#e89e7c');
scene.background = skyColorDay.clone();
scene.fog = new THREE.FogExp2(fogColorDay.getHex(), 0.0085);

// Procedural IBL (RoomEnvironment - zero external HDRs)
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
scene.environmentIntensity = 0.58;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.5, 160);
const camOffset = new THREE.Vector3(0, 21.5, 22.5);
const camLookTarget = new THREE.Vector3(-4, 0, 1);
camera.position.copy(camLookTarget).add(camOffset);
camera.lookAt(camLookTarget);

// Lights
const hemiLight = new THREE.HemisphereLight('#f2fbff', '#b59d78', 1.05);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff6e5', 1.85);
sunLight.position.set(18, 32, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -30;
sunLight.shadow.camera.right = 30;
sunLight.shadow.camera.top = 30;
sunLight.shadow.camera.bottom = -30;
sunLight.shadow.camera.near = 6;
sunLight.shadow.camera.far = 85;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.035;
scene.add(sunLight);

// Soft bounce fill light
const fillLight = new THREE.DirectionalLight('#c4e0f5', 0.42);
fillLight.position.set(-20, 14, -18);
scene.add(fillLight);

// Shared Textures & Material Library (Toy Craft Families)
const texWood = makeWoodTexture('#c79460', '#a67240', true);
const texWoodPlain = makeWoodTexture('#d8ae7e', '#bc8e5e', false);
const texWoodDark = makeWoodTexture('#9b6d46', '#7d5231', true);
const texFoamStripe = makeFoamStripeTexture();
const texMudSplatter = makeMudSplatterTexture();
const texTireTrack = makeTireTrackTexture();

const MAT = {
  fireRed: new THREE.MeshStandardMaterial({ color: '#e25b4d', roughness: 0.28, metalness: 0.05 }),
  excYellow: new THREE.MeshStandardMaterial({ color: '#f4c759', roughness: 0.28, metalness: 0.05 }),
  creamTrim: new THREE.MeshStandardMaterial({ color: '#f3e7d1', roughness: 0.55, metalness: 0.02 }),
  satinWood: new THREE.MeshStandardMaterial({ map: texWoodPlain, roughness: 0.75, metalness: 0 }),
  plankWood: new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.78, metalness: 0 }),
  darkWood: new THREE.MeshStandardMaterial({ map: texWoodDark, roughness: 0.82, metalness: 0 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#393b3f', roughness: 0.88, metalness: 0.02 }),
  metalGrey: new THREE.MeshStandardMaterial({ color: '#7a828a', roughness: 0.48, metalness: 0.25 }),
  glass: new THREE.MeshStandardMaterial({ color: '#a2d5e3', roughness: 0.14, metalness: 0.1 }),
  sand: new THREE.MeshStandardMaterial({ color: '#ebd2a4', roughness: 0.9, metalness: 0 }),
  soil: new THREE.MeshStandardMaterial({ color: '#845d3f', roughness: 0.92, metalness: 0 }),
  mud: new THREE.MeshStandardMaterial({ color: '#7c5539', roughness: 0.38, metalness: 0.05 }),
  water: new THREE.MeshStandardMaterial({ color: '#6cc8ea', roughness: 0.15, metalness: 0.08, transparent: true, opacity: 0.82 }),
  foliageA: new THREE.MeshStandardMaterial({ color: '#7fb069', roughness: 0.82, metalness: 0 }),
  foliageB: new THREE.MeshStandardMaterial({ color: '#97c174', roughness: 0.82, metalness: 0 }),
  trunk: new THREE.MeshStandardMaterial({ color: '#8f6241', roughness: 0.88, metalness: 0 }),
  rock: new THREE.MeshStandardMaterial({ color: '#9c9c92', roughness: 0.88, metalness: 0 }),
  moss: new THREE.MeshStandardMaterial({ color: '#7ea65c', roughness: 0.86, metalness: 0 }),
  bearBrown: new THREE.MeshStandardMaterial({ color: '#9b6947', roughness: 0.84, metalness: 0 }),
  bearCream: new THREE.MeshStandardMaterial({ color: '#e6c9a8', roughness: 0.84, metalness: 0 }),
  foxOrange: new THREE.MeshStandardMaterial({ color: '#df743e', roughness: 0.82, metalness: 0 }),
  foxCream: new THREE.MeshStandardMaterial({ color: '#f7ebd9', roughness: 0.82, metalness: 0 }),
  duckYellow: new THREE.MeshStandardMaterial({ color: '#f9d14c', roughness: 0.26, metalness: 0.04 }),
  duckBeak: new THREE.MeshStandardMaterial({ color: '#ef8642', roughness: 0.35, metalness: 0.02 }),
  eyeDark: new THREE.MeshStandardMaterial({ color: '#2b221e', roughness: 0.22, metalness: 0.05 }),
  lampPost: new THREE.MeshStandardMaterial({ color: '#6b757e', roughness: 0.55, metalness: 0.2 }),
  acornCap: new THREE.MeshStandardMaterial({ color: '#754e32', roughness: 0.86, metalness: 0 }),
  acornNut: new THREE.MeshStandardMaterial({ color: '#b57b48', roughness: 0.62, metalness: 0 }),
};

function enableShadow(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

/* ============================================================================
   4. ISLAND BASE, WORLD GEOMETRY & COLLISION REGISTRY
   ============================================================================ */
const ISLAND_HALF = 23.5;
const ISLAND_SPAN = 48;
const staticObstacles = []; // { x, z, r }
const clickableRegistry = []; // { root, type, onTap }

// Rounded-square wooden toy tray island
function buildIsland() {
  const group = new THREE.Group();
  const groundTex = makeIslandGroundTexture(ISLAND_SPAN);

  // Wooden base tray
  const shape = new THREE.Shape();
  const s = ISLAND_HALF + 0.8;
  const r = 7.5;
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const trayGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 2.2,
    bevelEnabled: true,
    bevelThickness: 0.65,
    bevelSize: 0.65,
    bevelSegments: 5
  });
  trayGeo.rotateX(Math.PI / 2);
  const trayMesh = new THREE.Mesh(trayGeo, MAT.satinWood);
  trayMesh.position.y = -0.35;
  trayMesh.receiveShadow = true;
  group.add(trayMesh);

  // Green rounded-top turf slab with mapped road texture
  const turfGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.45,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.35,
    bevelSegments: 4
  });
  turfGeo.rotateX(Math.PI / 2);
  // Remap UVs cleanly onto [-ISLAND_SPAN/2, +ISLAND_SPAN/2]
  const pos = turfGeo.attributes.position;
  const uv = turfGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, (x + ISLAND_SPAN / 2) / ISLAND_SPAN, 1 - (z + ISLAND_SPAN / 2) / ISLAND_SPAN);
  }
  uv.needsUpdate = true;
  const turfMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88, metalness: 0 });
  const turfMesh = new THREE.Mesh(turfGeo, turfMat);
  turfMesh.position.y = 0.0;
  turfMesh.receiveShadow = true;
  turfMesh.name = 'ground';
  group.add(turfMesh);

  // Soft studio tabletop surround below island
  const tableGeo = new THREE.CircleGeometry(110, 48);
  tableGeo.rotateX(-Math.PI / 2);
  const tableMat = new THREE.MeshStandardMaterial({ color: '#f5efe2', roughness: 0.95, metalness: 0 });
  const tableMesh = new THREE.Mesh(tableGeo, tableMat);
  tableMesh.position.y = -3.25;
  tableMesh.receiveShadow = true;
  group.add(tableMesh);

  scene.add(group);
  return { turfMesh, tableMat };
}

const { turfMesh, tableMat } = buildIsland();

/* ============================================================================
   5. BUILD THE 5 PARK ZONES & INTERACTIVE PROPS
   ============================================================================ */

// Helper: Floating Blue Water-Droplet Cue
function createWaterCue(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const dropMat = new THREE.MeshStandardMaterial({
    color: '#6ad2f7',
    emissive: '#3baee0',
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.9
  });
  const makeDrop = (scale) => {
    const d = new THREE.Group();
    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.32 * scale, 16, 16), dropMat);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.31 * scale, 0.52 * scale, 16), dropMat);
    top.position.y = 0.28 * scale;
    d.add(bot, top);
    return d;
  };
  const mainDrop = makeDrop(1.15);
  const sub1 = makeDrop(0.55); sub1.position.set(-0.65, 0.45, 0.2);
  const sub2 = makeDrop(0.45); sub2.position.set(0.62, 0.25, -0.2);
  g.add(mainDrop, sub1, sub2);
  g.visible = false;
  scene.add(g);
  return { group: g, baseY: y };
}

// Helper: Cute Stylized Tree (clickable to shake & drop leaves)
const trees = [];
function createToyTree(x, z, scale = 1, hasApples = false) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 2.4, 14), MAT.trunk);
  trunk.position.y = 1.15;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 2.6;
  const puffs = [
    [0, 0.7, 0, 1.35, MAT.foliageA],
    [-0.95, 0.2, 0.4, 0.95, MAT.foliageB],
    [0.9, 0.25, 0.3, 1.0, MAT.foliageB],
    [0.1, 0.2, -0.9, 0.98, MAT.foliageA],
    [-0.45, 0.95, -0.3, 0.88, MAT.foliageB],
  ];
  puffs.forEach(([px, py, pz, pr, mat]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(pr, 18, 16), mat);
    m.position.set(px, py, pz);
    crown.add(m);
  });

  if (hasApples) {
    const appleMat = new THREE.MeshStandardMaterial({ color: '#e86f51', roughness: 0.34, metalness: 0.04 });
    [[0.85, 0.1, 0.95], [-0.9, 0.35, 0.85], [0.2, 1.25, 0.92], [-0.4, -0.1, 1.05], [1.1, 0.65, -0.2]].forEach(([ax, ay, az]) => {
      const ap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), appleMat);
      ap.position.set(ax, ay, az);
      crown.add(ap);
    });
  }
  g.add(crown);
  enableShadow(g);
  scene.add(g);

  staticObstacles.push({ x, z, r: 1.05 * scale });
  const item = { group: g, crown, shakeT: 0, x, z };
  trees.push(item);
  clickableRegistry.push({
    root: g,
    type: 'tree',
    onTap: () => {
      item.shakeT = 1.0;
      audio.playXylophone(Math.floor(Math.random() * 6));
      vibe(18);
      spawnFallingLeaves(x, 3.2 * scale, z, 9);
    }
  });
  return item;
}

// ---------- ZONE 1: SANDBOX & WATERWAY ----------
const zone1 = {
  center: new THREE.Vector3(-14.5, 0, 3.0),
  state: 'blocked', // 'blocked' -> 'dug' -> 'filled'
  waterLevel: 0,
  sandMounds: [],
  duck: null,
  duckAngle: 0,
  waterMesh: null,
  pumpStream: null,
  cue: createWaterCue(-14.2, 2.3, 3.2),
  awayTimer: 0
};

function buildSandboxZone() {
  const g = new THREE.Group();
  g.position.copy(zone1.center);

  // Rounded wooden sandbox border beams
  const frameMat = MAT.plankWood;
  const walls = [
    [0, 0.38, -4.8, 9.6, 0.76, 0.72],
    [0, 0.38, 4.8, 9.6, 0.76, 0.72],
    [-4.8, 0.38, 0, 0.72, 0.76, 10.2],
    [4.8, 0.38, -1.6, 0.72, 0.76, 6.8],
  ];
  walls.forEach(([wx, wy, wz, w, h, d]) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.2), frameMat);
    b.position.set(wx, wy, wz);
    g.add(b);
  });

  // Soft sand floor
  const sandFloor = new THREE.Mesh(new RoundedBoxGeometry(9.2, 0.32, 9.2, 4, 0.14), MAT.sand);
  sandFloor.position.set(0, 0.12, 0);
  g.add(sandFloor);

  // Sculpted sand dunes on the west side
  [[-2.2, 0.22, 1.4, 2.5, 0.45, 2.2], [-1.5, 0.2, -1.8, 2.2, 0.38, 1.9], [-2.8, 0.18, -0.2, 1.8, 0.35, 1.8]].forEach(([sx, sy, sz, rx, ry, rz]) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), MAT.sand);
    d.scale.set(rx, ry, rz);
    d.position.set(sx, sy, sz);
    g.add(d);
  });

  // Recessed waterway channel bed (diagonal from pump to sluice)
  const bedMat = new THREE.MeshStandardMaterial({ color: '#c4ab80', roughness: 0.9 });
  const trenchBed = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.28, 8.8, 4, 0.12), bedMat);
  trenchBed.position.set(1.2, 0.14, 0.2);
  trenchBed.rotation.y = 0.42;
  g.add(trenchBed);

  // Shimmering animated water surface inside waterway
  const waterGeo = new RoundedBoxGeometry(2.4, 0.24, 8.5, 4, 0.1);
  const waterMesh = new THREE.Mesh(waterGeo, MAT.water);
  waterMesh.position.set(1.2, 0.08, 0.2);
  waterMesh.rotation.y = 0.42;
  waterMesh.scale.y = 0.01;
  waterMesh.visible = false;
  g.add(waterMesh);
  zone1.waterMesh = waterMesh;

  // Wooden sluice chute leading out toward Mud Puddle
  const sluice = new THREE.Group();
  sluice.position.set(4.5, 0.32, 4.1);
  sluice.rotation.y = 0.62;
  const sBot = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.2, 3.2, 3, 0.06), MAT.plankWood);
  const sL = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.6, 3.2, 3, 0.08), MAT.plankWood); sL.position.set(-0.78, 0.24, 0);
  const sR = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.6, 3.2, 3, 0.08), MAT.plankWood); sR.position.set(0.78, 0.24, 0);
  sluice.add(sBot, sL, sR);
  g.add(sluice);

  // Vintage water hand-pump at upper-left corner of trench
  const pump = new THREE.Group();
  pump.position.set(-0.8, 0.35, -3.9);
  const pumpMat = new THREE.MeshStandardMaterial({ color: '#9c7758', roughness: 0.45, metalness: 0.3 });
  const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 1.7, 14), pumpMat); pCol.position.y = 0.85;
  const pTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), pumpMat); pTop.position.y = 1.72;
  const pSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.8, 12), pumpMat);
  pSpout.rotation.z = -Math.PI / 2.6;
  pSpout.position.set(0.45, 1.35, 0);
  const pHandle = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.75, 6, 10), pumpMat);
  pHandle.rotation.z = 0.9;
  pHandle.position.set(-0.42, 1.45, 0);
  pump.add(pCol, pTop, pSpout, pHandle);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.15, 10), MAT.water);
  stream.position.set(0.78, 0.62, 0);
  stream.visible = false;
  pump.add(stream);
  zone1.pumpStream = stream;
  g.add(pump);

  // Blocking sand clumps (cleared by Excavator!)
  const moundOffsets = [
    [0.8, 0.45, -1.2, 1.25],
    [1.4, 0.5, 0.4, 1.35],
    [2.1, 0.45, 2.0, 1.15],
  ];
  moundOffsets.forEach(([mx, my, mz, mr]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(mr, 16, 12), MAT.sand);
    m.scale.set(1.15, 0.62, 1.15);
    m.position.set(mx, my, mz);
    m.userData.homeScale = m.scale.clone();
    g.add(m);
    zone1.sandMounds.push(m);
  });

  // Glossy Yellow Rubber Ducky (appears & spins when waterway fills!)
  const duck = new THREE.Group();
  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 16), MAT.duckYellow);
  dBody.scale.set(1.05, 0.84, 1.22);
  dBody.position.y = 0.38;
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), MAT.duckYellow);
  dHead.position.set(0, 0.85, 0.34);
  const dBeak = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), MAT.duckBeak);
  dBeak.scale.set(1.15, 0.55, 1.2);
  dBeak.position.set(0, 0.78, 0.68);
  const dTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.36, 12), MAT.duckYellow);
  dTail.rotation.x = -0.7;
  dTail.position.set(0, 0.58, -0.52);
  const dEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), MAT.eyeDark); dEyeL.position.set(-0.16, 0.93, 0.61);
  const dEyeR = dEyeL.clone(); dEyeR.position.x = 0.16;
  const dWingL = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), MAT.duckYellow);
  dWingL.scale.set(0.45, 0.75, 1.1); dWingL.position.set(-0.48, 0.44, -0.05);
  const dWingR = dWingL.clone(); dWingR.position.x = 0.48;
  duck.add(dBody, dHead, dBeak, dTail, dEyeL, dEyeR, dWingL, dWingR);
  duck.position.set(1.2, 0.3, 0.2);
  duck.scale.setScalar(0.001);
  duck.visible = false;
  g.add(duck);
  zone1.duck = duck;
  zone1.duckBounce = 0;

  clickableRegistry.push({
    root: duck,
    type: 'duck',
    onTap: () => {
      if (zone1.state !== 'filled') return;
      zone1.duckBounce = 1.0;
      audio.playDuckQuack();
      vibe(20);
      const wp = new THREE.Vector3();
      duck.getWorldPosition(wp);
      spawnWaterSplash(wp.x, wp.y + 0.4, wp.z, 10);
    }
  });

  enableShadow(g);
  scene.add(g);
  // Soft obstacle around the western half of sandbox so trucks drive smoothly along east side
  staticObstacles.push({ x: -16.8, z: 2.8, r: 3.4 });
  staticObstacles.push({ x: -15.2, z: -0.6, r: 2.2 });
}
buildSandboxZone();

// ---------- ZONE 2: ORCHARD & FLOWERBED ----------
const zone2 = {
  center: new THREE.Vector3(-1.5, 0, -14.2),
  state: 'blocked', // 'blocked' -> 'cleared' -> 'bloomed'
  boulders: [],
  sunflowers: [],
  butterflies: [],
  cue: createWaterCue(-0.5, 2.3, -13.6),
  awayTimer: 0
};

function createMossyBoulder(x, z, r = 0.9) {
  const g = new THREE.Group();
  g.position.set(x, r * 0.55, z);
  const base = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 2), MAT.rock);
  base.scale.set(1.12, 0.78, 0.96);
  const moss1 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 14, 12), MAT.moss);
  moss1.scale.set(1.1, 0.42, 0.9);
  moss1.position.set(0.15, r * 0.46, -0.05);
  const moss2 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.4, 12, 10), MAT.moss);
  moss2.scale.set(1, 0.45, 1);
  moss2.position.set(-r * 0.45, r * 0.15, r * 0.35);
  g.add(base, moss1, moss2);
  enableShadow(g);
  scene.add(g);
  return {
    group: g,
    homeX: x, homeZ: z,
    x, z, vx: 0, vz: 0,
    r, pushed: false
  };
}

function createSunflower(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0.35, z);
  g.rotation.y = rotY;

  const stemMat = new THREE.MeshStandardMaterial({ color: '#6ea354', roughness: 0.78 });
  const petalMat = new THREE.MeshStandardMaterial({ color: '#f7c952', roughness: 0.52 });
  const centerMat = new THREE.MeshStandardMaterial({ color: '#784e30', roughness: 0.84 });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.85, 10), stemMat);
  stem.position.y = 0.92;
  const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), stemMat);
  leafL.scale.set(1.4, 0.35, 0.75); leafL.position.set(-0.32, 0.65, 0); leafL.rotation.z = 0.35;
  const leafR = leafL.clone(); leafR.position.x = 0.32; leafR.rotation.z = -0.35;

  const head = new THREE.Group();
  head.position.set(0, 1.88, 0.08);
  head.rotation.x = 0.25;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 16), centerMat);
  disc.rotation.x = Math.PI / 2;
  head.add(disc);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), petalMat);
    p.scale.set(0.75, 1.45, 0.45);
    p.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, -0.02);
    p.rotation.z = a - Math.PI / 2;
    head.add(p);
  }
  g.add(stem, leafL, leafR, head);
  enableShadow(g);
  // Start as small bud
  g.scale.set(0.45, 0.32, 0.45);
  scene.add(g);
  return { group: g, head, progress: 0, target: 0, phase: Math.random() * 6.28 };
}

function createButterfly(cx, cz, colorHex) {
  const g = new THREE.Group();
  const wingMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 8), MAT.acornCap);
  body.rotation.x = Math.PI / 2;
  const wL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), wingMat);
  wL.scale.set(1.2, 0.12, 1.35); wL.position.set(-0.24, 0, 0);
  const wR = wL.clone(); wR.position.x = 0.24;
  g.add(body, wL, wR);
  g.position.set(cx, 2.5, cz);
  g.visible = false;
  scene.add(g);
  return { group: g, wL, wR, cx, cz, angle: Math.random() * Math.PI * 2, speed: 1.4 + Math.random() * 0.6 };
}

function buildOrchardZone() {
  // Raised wooden flowerbed box
  const bed = new THREE.Group();
  bed.position.set(-6.0, 0, -16.2);
  bed.rotation.y = 0.18;
  const frame = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.72, 3.6, 4, 0.18), MAT.plankWood);
  frame.position.y = 0.34;
  const dirt = new THREE.Mesh(new RoundedBoxGeometry(5.0, 0.62, 3.0, 3, 0.12), MAT.soil);
  dirt.position.y = 0.44;
  bed.add(frame, dirt);
  enableShadow(bed);
  scene.add(bed);
  staticObstacles.push({ x: -6.0, z: -16.2, r: 2.5 });

  // Sunflowers in raised bed & soil patch
  const sfCoords = [
    [-7.3, -16.4], [-5.9, -16.8], [-4.5, -16.0],
    [-1.4, -13.9], [-0.1, -14.3], [0.6, -13.1]
  ];
  sfCoords.forEach(([sx, sz]) => zone2.sunflowers.push(createSunflower(sx, sz, (Math.random() - 0.5) * 0.6)));

  // Mossy boulders blocking the soil patch (pushable by Excavator!)
  zone2.boulders.push(
    createMossyBoulder(-1.5, -12.6, 0.92),
    createMossyBoulder(0.4, -12.9, 0.86),
    createMossyBoulder(-0.6, -14.1, 0.8)
  );

  // Butterflies
  zone2.butterflies.push(
    createButterfly(-4.5, -15.5, '#f9b4c4'),
    createButterfly(-0.5, -13.5, '#ffe082'),
    createButterfly(-2.5, -15.2, '#a7e0f7')
  );

  // Apple tree & decorative trees
  createToyTree(4.6, -16.4, 1.15, true);
  createToyTree(-15.5, -11.5, 1.05, false);
}
buildOrchardZone();

// ---------- ZONE 3: MUD PUDDLE & WOODEN BRIDGE ----------
const mudZone = { x: -4.2, z: 13.0, r: 4.1 };
const bridgeZone = { x: 4.4, z: 12.6, rotY: -0.22, length: 6.4, width: 5.2, height: 0.78 };

function buildMudAndBridgeZone() {
  // Glossy-wet mud puddle
  const mudGroup = new THREE.Group();
  mudGroup.position.set(mudZone.x, 0.04, mudZone.z);
  const mainPuddle = new THREE.Mesh(new THREE.CylinderGeometry(mudZone.r, mudZone.r * 1.04, 0.1, 28), MAT.mud);
  mainPuddle.scale.set(1.12, 1, 0.88);
  const lobe1 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.09, 18), MAT.mud);
  lobe1.position.set(-2.5, 0, -1.6);
  const lobe2 = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.09, 18), MAT.mud);
  lobe2.position.set(2.4, 0, 1.4);
  mudGroup.add(mainPuddle, lobe1, lobe2);
  enableShadow(mudGroup, false, true);
  scene.add(mudGroup);

  // Curved Wooden Plank Bridge
  const bGroup = new THREE.Group();
  bGroup.position.set(bridgeZone.x, 0, bridgeZone.z);
  bGroup.rotation.y = bridgeZone.rotY;

  const plankCount = 11;
  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1) - 0.5; // -0.5..0.5
    const xPos = t * bridgeZone.length;
    const archY = Math.cos(t * Math.PI) * bridgeZone.height;
    const slope = -Math.sin(t * Math.PI) * (bridgeZone.height * Math.PI / bridgeZone.length);
    const plank = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.24, bridgeZone.width, 3, 0.06), MAT.plankWood);
    plank.position.set(xPos, archY + 0.08, 0);
    plank.rotation.z = Math.atan(slope);
    bGroup.add(plank);
  }
  // Bridge side posts & arched rails (clear width >= 4.8)
  [-bridgeZone.width / 2 - 0.18, bridgeZone.width / 2 + 0.18].forEach((rz) => {
    [-bridgeZone.length / 2, 0, bridgeZone.length / 2].forEach((rx) => {
      const postY = rx === 0 ? bridgeZone.height : 0.06;
      const post = new THREE.Mesh(new RoundedBoxGeometry(0.42, 1.35, 0.42, 3, 0.12), MAT.darkWood);
      post.position.set(rx, postY + 0.62, rz);
      bGroup.add(post);
    });
    // Curved top handrail
    const railPts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12 - 0.5;
      railPts.push(new THREE.Vector3(u * bridgeZone.length, Math.cos(u * Math.PI) * bridgeZone.height + 1.15, rz));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 18, 0.16, 10, false), MAT.plankWood);
    bGroup.add(rail);
  });

  enableShadow(bGroup);
  scene.add(bGroup);

  // Soft obstacles only on the 2 side railings so vehicle smoothly guides across center
  const cosB = Math.cos(bridgeZone.rotY), sinB = Math.sin(bridgeZone.rotY);
  [-bridgeZone.width / 2 - 0.45, bridgeZone.width / 2 + 0.45].forEach((lz) => {
    [-1.8, 1.8].forEach((lx) => {
      staticObstacles.push({
        x: bridgeZone.x + lx * cosB + lz * sinB,
        z: bridgeZone.z - lx * sinB + lz * cosB,
        r: 0.72
      });
    });
  });
}
buildMudAndBridgeZone();

function getBridgeElevation(x, z) {
  const dx = x - bridgeZone.x;
  const dz = z - bridgeZone.z;
  const cos = Math.cos(-bridgeZone.rotY);
  const sin = Math.sin(-bridgeZone.rotY);
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  if (Math.abs(lx) < bridgeZone.length * 0.54 && Math.abs(lz) < bridgeZone.width * 0.52) {
    const t = Math.max(-0.5, Math.min(0.5, lx / bridgeZone.length));
    return { onBridge: true, y: Math.cos(t * Math.PI) * bridgeZone.height + 0.18 };
  }
  return { onBridge: false, y: 0 };
}

// ---------- ZONE 4: RAINBOW CAR WASH ARCH ----------
const carWash = {
  x: 11.4,
  z: -6.2,
  rotY: -0.68, // Straddles the road cleanly
  rollers: [],
  spinSpeed: 0.8,
  activeColorIdx: 0,
  bubbleColors: ['#ff9ec4', '#8ad8ff', '#ffe484'],
  inUseBy: new Set(),
  bubbleTimer: 0
};

function buildCarWashZone() {
  const g = new THREE.Group();
  g.position.set(carWash.x, 0, carWash.z);
  g.rotation.y = carWash.rotY;

  const blockCols = ['#c5aee8', '#99d9bc', '#f6e18b', '#f4a796', '#98d2f0'];
  const pillarHalfX = 3.15;

  // Stacked pastel rounded toy blocks on left & right pillars
  [-pillarHalfX, pillarHalfX].forEach((px) => {
    blockCols.forEach((col, i) => {
      const m = new THREE.Mesh(
        new RoundedBoxGeometry(1.15, 0.88, 1.45, 4, 0.24),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, metalness: 0.04 })
      );
      m.position.set(px, 0.44 + i * 0.86, 0);
      g.add(m);
    });
  });

  // Top lintel pastel blocks
  const topCols = ['#f6e18b', '#f4a796', '#98d2f0', '#c5aee8', '#99d9bc'];
  topCols.forEach((col, i) => {
    const m = new THREE.Mesh(
      new RoundedBoxGeometry(1.38, 0.92, 1.5, 4, 0.24),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, metalness: 0.04 })
    );
    m.position.set(-2.7 + i * 1.35, 4.72, 0);
    g.add(m);
  });

  // Rainbow Arc on top!
  const rainbowCols = ['#f48b84', '#f8cc6e', '#99d9b4', '#8acdf5', '#c5aef2'];
  rainbowCols.forEach((col, idx) => {
    const rad = 2.95 - idx * 0.3;
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.16, 12, 32, Math.PI),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.36, metalness: 0.04 })
    );
    arc.position.set(0, 5.05, 0);
    g.add(arc);
  });

  // Two spinning striped soft foam brush rollers
  const rollerMat = new THREE.MeshStandardMaterial({ map: texFoamStripe, roughness: 0.72, metalness: 0 });
  [-2.25, 2.25].forEach((rx) => {
    const rGroup = new THREE.Group();
    rGroup.position.set(rx, 2.35, 0);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 3.6, 20), rollerMat);
    const capT = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), rollerMat); capT.position.y = 1.8;
    const capB = capT.clone(); capB.position.y = -1.8;
    rGroup.add(cyl, capT, capB);
    g.add(rGroup);
    carWash.rollers.push(rGroup);
  });

  enableShadow(g);
  scene.add(g);

  // Obstacles ONLY for the 2 outer pillars (wide open gap in center)
  const cosC = Math.cos(carWash.rotY), sinC = Math.sin(carWash.rotY);
  [-pillarHalfX, pillarHalfX].forEach((lx) => {
    staticObstacles.push({
      x: carWash.x + lx * cosC,
      z: carWash.z - lx * sinC,
      r: 0.92
    });
  });

  clickableRegistry.push({
    root: g,
    type: 'carwash',
    onTap: () => {
      carWash.spinSpeed = 9.0;
      carWash.activeColorIdx = (carWash.activeColorIdx + 1) % carWash.bubbleColors.length;
      audio.playWaterSpray(0.5);
      audio.playBubblePop();
      vibe(20);
      spawnSoapBubbles(carWash.x, 2.4, carWash.z, 12, carWash.bubbleColors[carWash.activeColorIdx]);
    }
  });
}
buildCarWashZone();

// ---------- ZONE 5: CAMPFIRE, TREEHOUSE & INTERACTIVE ANIMALS ----------
const campfire = {
  x: 14.5, z: 8.2,
  flames: [],
  light: null,
  emberGlow: 1.0
};

const animals = [];
const duskLights = []; // Emissive materials & point lights controlled by Day/Sunset cycle

function createLittleBear(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.42, 10, 16), MAT.bearBrown);
  body.position.y = 0.68;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), MAT.bearCream);
  belly.scale.set(0.95, 1.05, 0.55); belly.position.set(0, 0.65, 0.3);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 16), MAT.bearBrown);
  head.position.set(0, 1.38, 0.04);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), MAT.bearCream);
  snout.scale.set(1.15, 0.85, 0.9); snout.position.set(0, 1.28, 0.44);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), MAT.eyeDark);
  nose.position.set(0, 1.34, 0.62);
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), MAT.bearBrown); earL.position.set(-0.36, 1.76, 0);
  const earR = earL.clone(); earR.position.x = 0.36;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), MAT.eyeDark); eyeL.position.set(-0.17, 1.46, 0.44);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.17;
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.24, 6, 10), MAT.bearBrown); legL.position.set(-0.22, 0.22, 0.14); legL.rotation.x = 0.5;
  const legR = legL.clone(); legR.position.x = 0.22;
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.28, 6, 10), MAT.bearBrown); armL.position.set(-0.48, 0.82, 0.08); armL.rotation.z = 0.45;
  const armR = armL.clone(); armR.position.x = 0.48; armR.rotation.z = -0.45;
  g.add(body, belly, head, snout, nose, earL, earR, eyeL, eyeR, legL, legR, armL, armR);
  enableShadow(g);
  scene.add(g);

  const aObj = {
    name: 'bear', group: g,
    homePos: new THREE.Vector3(x, 0, z),
    pos: new THREE.Vector3(x, 0, z),
    state: 'idle', // 'idle' | 'following'
    followingVehicle: null,
    followDistTraveled: 0,
    bounceT: 0, hopPhase: 0,
    isHighPitch: false
  };
  animals.push(aObj);
  clickableRegistry.push({
    root: g,
    type: 'animal',
    onTap: () => triggerAnimalTap(aObj)
  });
  return aObj;
}

function createLittleFox(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.44, 10, 16), MAT.foxOrange);
  body.position.y = 0.62;
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), MAT.foxCream);
  chest.scale.set(0.9, 1.1, 0.6); chest.position.set(0, 0.62, 0.26);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 16), MAT.foxOrange);
  head.scale.set(1.12, 0.92, 1.0); head.position.set(0, 1.28, 0.06);
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), MAT.foxCream); cheekL.position.set(-0.24, 1.16, 0.26);
  const cheekR = cheekL.clone(); cheekR.position.x = 0.24;
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 12), MAT.foxCream);
  snout.rotation.x = Math.PI / 2; snout.position.set(0, 1.2, 0.52);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), MAT.eyeDark); nose.position.set(0, 1.22, 0.68);
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.44, 12), MAT.foxOrange); earL.position.set(-0.28, 1.72, 0.02); earL.rotation.z = 0.22;
  const earR = earL.clone(); earR.position.x = 0.28; earR.rotation.z = -0.22;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), MAT.eyeDark); eyeL.position.set(-0.18, 1.34, 0.44);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.18;
  // Fluffy curved tail with cream tip
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.48, 8, 12), MAT.foxOrange);
  tail.position.set(0.25, 0.48, -0.45); tail.rotation.set(-0.7, 0, -0.4);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), MAT.foxCream);
  tailTip.position.set(0.38, 0.72, -0.66);
  g.add(body, chest, head, cheekL, cheekR, snout, nose, earL, earR, eyeL, eyeR, tail, tailTip);
  enableShadow(g);
  scene.add(g);

  const aObj = {
    name: 'fox', group: g,
    homePos: new THREE.Vector3(x, 0, z),
    pos: new THREE.Vector3(x, 0, z),
    state: 'idle',
    followingVehicle: null,
    followDistTraveled: 0,
    bounceT: 0, hopPhase: 0,
    isHighPitch: true
  };
  animals.push(aObj);
  clickableRegistry.push({
    root: g,
    type: 'animal',
    onTap: () => triggerAnimalTap(aObj)
  });
  return aObj;
}

function buildCampfireAndTreehouseZone() {
  // Big Treehouse Oak at (18.2, 4.2)
  const th = new THREE.Group();
  th.position.set(18.2, 0, 4.2);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.55, 4.2, 16), MAT.trunk);
  trunk.position.y = 2.0;
  th.add(trunk);
  // Hollow knot hole
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: '#452b19', roughness: 0.95 }));
  hole.position.set(-0.9, 1.3, 0.75);
  th.add(hole);
  // Wooden platform deck
  const deck = new THREE.Mesh(new RoundedBoxGeometry(3.8, 0.36, 3.8, 4, 0.1), MAT.plankWood);
  deck.position.y = 3.2;
  th.add(deck);
  // Cozy cabin house
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(2.3, 2.0, 2.3, 4, 0.16), MAT.satinWood);
  cabin.position.set(0, 4.3, 0);
  th.add(cabin);
  // Glowing cozy cabin window
  const winMat = new THREE.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffae3d', emissiveIntensity: 0.15, roughness: 0.3 });
  const win = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.88, 0.18, 3, 0.08), winMat);
  win.position.set(-0.7, 4.35, 1.15);
  th.add(win);
  duskLights.push({ mat: winMat, dayEmissive: 0.1, duskEmissive: 1.5 });
  // Pitched wooden roof
  const roofL = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.28, 2.9, 3, 0.08), MAT.darkWood);
  roofL.position.set(-0.72, 5.75, 0); roofL.rotation.z = 0.62;
  const roofR = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.28, 2.9, 3, 0.08), MAT.darkWood);
  roofR.position.set(0.72, 5.75, 0); roofR.rotation.z = -0.62;
  th.add(roofL, roofR);
  // Leafy canopy framing treehouse
  const crown = new THREE.Group();
  [[-1.6, 5.6, -1.0, 1.65], [1.6, 5.8, -0.8, 1.7], [0, 6.7, -1.2, 1.8], [1.9, 4.8, 1.0, 1.3]].forEach(([cx, cy, cz, cr], idx) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(cr, 18, 16), idx % 2 ? MAT.foliageB : MAT.foliageA);
    m.position.set(cx, cy, cz);
    crown.add(m);
  });
  th.add(crown);
  enableShadow(th);
  scene.add(th);
  staticObstacles.push({ x: 18.2, z: 4.2, r: 2.3 });
  const thTreeObj = { group: th, crown, shakeT: 0, x: 18.2, z: 4.2 };
  trees.push(thTreeObj);
  clickableRegistry.push({
    root: th,
    type: 'tree',
    onTap: () => {
      thTreeObj.shakeT = 1.0;
      audio.playXylophone(3);
      audio.playXylophone(5, 0.08);
      vibe(20);
      spawnFallingLeaves(18.2, 5.8, 4.2, 12);
    }
  });

  // Campfire at (14.5, 8.2)
  const cf = new THREE.Group();
  cf.position.set(campfire.x, 0, campfire.z);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), MAT.rock);
    st.scale.set(1.1, 0.7, 1.0);
    st.position.set(Math.cos(a) * 1.15, 0.16, Math.sin(a) * 1.15);
    cf.add(st);
  }
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.75, 10), MAT.darkWood);
    log.rotation.z = Math.PI / 2 - 0.18;
    log.rotation.y = (i / 4) * Math.PI;
    log.position.y = 0.24;
    cf.add(log);
  }
  const fOuterMat = new THREE.MeshStandardMaterial({ color: '#ff8a3d', emissive: '#ff6e24', emissiveIntensity: 1.1, roughness: 0.4 });
  const fInnerMat = new THREE.MeshStandardMaterial({ color: '#ffe169', emissive: '#ffcc33', emissiveIntensity: 1.3, roughness: 0.3 });
  const fOuter = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.35, 14), fOuterMat);
  fOuter.position.y = 0.85;
  const fInner = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 12), fInnerMat);
  fInner.position.y = 0.72;
  cf.add(fOuter, fInner);
  campfire.flames.push(fOuter, fInner);

  const cfLight = new THREE.PointLight('#ff9f43', 0.4, 13, 1.6);
  cfLight.position.set(0, 1.5, 0);
  cf.add(cfLight);
  campfire.light = cfLight;
  duskLights.push({ light: cfLight, dayIntensity: 0.5, duskIntensity: 4.5 });

  enableShadow(cf);
  scene.add(cf);
  staticObstacles.push({ x: campfire.x, z: campfire.z, r: 1.55 });
  clickableRegistry.push({
    root: cf,
    type: 'campfire',
    onTap: () => {
      campfire.emberGlow = 2.0;
      audio.playHappyArpeggio();
      vibe(20);
      spawnSparkles(campfire.x, 1.2, campfire.z, 12, '#ffd166');
    }
  });

  // Little Bear & Little Fox
  createLittleBear(12.2, 6.4);
  createLittleFox(16.6, 10.1);
}
buildCampfireAndTreehouseZone();

// ---------- PARK VINTAGE LAMP POSTS (Auto-glow at Dusk + Tap Easter Egg) ----------
function createLampPost(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.6, 12), MAT.lampPost); base.position.y = 0.3;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 2.4, 12), MAT.satinWood); pole.position.y = 1.75;
  const lanternGlassMat = new THREE.MeshStandardMaterial({
    color: '#d9ecf2',
    emissive: '#ffbe55',
    emissiveIntensity: 0.0,
    roughness: 0.25,
    metalness: 0.05
  });
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.56, 8), lanternGlassMat); lantern.position.y = 3.15;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.32, 8), MAT.lampPost); cap.position.y = 3.55;
  g.add(base, pole, lantern, cap);

  const pLight = new THREE.PointLight('#ffc86b', 0, 10, 1.8);
  pLight.position.y = 3.1;
  g.add(pLight);

  const entry = { mat: lanternGlassMat, light: pLight, dayEmissive: 0, duskEmissive: 1.9, dayIntensity: 0, duskIntensity: 3.2, tapBoost: 0 };
  duskLights.push(entry);

  enableShadow(g);
  scene.add(g);
  staticObstacles.push({ x, z, r: 0.52 });
  clickableRegistry.push({
    root: g,
    type: 'lamp',
    onTap: () => {
      entry.tapBoost = 1.0;
      audio.playXylophone(4);
      vibe(15);
      spawnSparkles(x, 3.2, z, 7, '#ffe082');
    }
  });
}

[[-8.2, -9.8], [6.2, -10.5], [14.2, -1.5], [10.0, 11.8], [-10.8, 9.8]].forEach(([lx, lz]) => createLampPost(lx, lz));

// Extra cozy decorative park trees & flower tufts
createToyTree(-18.2, -6.5, 0.92, false);
createToyTree(17.5, -13.5, 1.0, false);
createToyTree(-17.8, 13.5, 0.88, false);
createToyTree(18.5, 15.2, 0.95, false);

// Small ground flower tufts (zero collision)
function scatterDecorDaisies() {
  const petalCols = ['#ffffff', '#ffd97d', '#ffb5c8', '#b8e2f8'];
  const spots = [
    [-11, -13], [-3.5, -6.5], [5.5, -5.5], [15.8, -9.5], [8.5, 3.5],
    [-13.5, 12.2], [11.5, 15.5], [-16.2, -2.5], [19.2, -2.0], [1.5, -18.5]
  ];
  spots.forEach(([fx, fz], i) => {
    const g = new THREE.Group();
    g.position.set(fx, 0.08, fz);
    const col = petalCols[i % petalCols.length];
    const pMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 });
    const cMat = new THREE.MeshStandardMaterial({ color: '#f7c852', roughness: 0.5 });
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), cMat);
    g.add(center);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), pMat);
      pet.scale.set(1, 0.45, 1);
      pet.position.set(Math.cos(a) * 0.22, -0.02, Math.sin(a) * 0.22);
      g.add(pet);
    }
    scene.add(g);
  });
}
scatterDecorDaisies();

// ---------- KNOCKABLE ROAD PROPS (Leaf Piles, Rolling Acorns, Tiny Puddles) ----------
const knockables = [];

function createLeafPile(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.05, z);
  const cols = ['#df7b46', '#e8a64d', '#d96852', '#c78c44'];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + Math.random() * 0.5;
    const rad = i < 4 ? Math.random() * 0.4 : 0.45 + Math.random() * 0.5;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 8),
      new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.82 })
    );
    leaf.scale.set(1.25, 0.24, 0.85);
    leaf.position.set(Math.cos(a) * rad, 0.08 + (i < 4 ? 0.16 : 0), Math.sin(a) * rad);
    leaf.rotation.set((Math.random() - 0.5) * 0.5, Math.random() * 6, (Math.random() - 0.5) * 0.5);
    g.add(leaf);
  }
  enableShadow(g);
  scene.add(g);
  const kObj = { type: 'leaves', group: g, x, z, homeX: x, homeZ: z, active: true, respawnScale: 1 };
  knockables.push(kObj);
  return kObj;
}

function createRollingAcorn(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.34, z);
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), MAT.acornNut);
  nut.scale.set(1, 1.18, 1);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), MAT.acornCap);
  cap.position.y = 0.08;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 8), MAT.acornCap);
  stem.position.y = 0.45;
  g.add(nut, cap, stem);
  g.rotation.z = 0.5;
  enableShadow(g);
  scene.add(g);
  const kObj = { type: 'acorn', group: g, x, z, homeX: x, homeZ: z, vx: 0, vz: 0, active: true, cooldown: 0 };
  knockables.push(kObj);
  return kObj;
}

function createTinyPuddle(x, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.06, 18), MAT.water);
  m.position.set(x, 0.04, z);
  m.scale.set(1.15, 1, 0.85);
  m.receiveShadow = true;
  scene.add(m);
  knockables.push({ type: 'puddle', group: m, x, z, homeX: x, homeZ: z, active: true, cooldown: 0 });
}

[[11.0, 4.2], [-4.5, -8.8], [6.0, -9.8]].forEach(([x, z]) => createLeafPile(x, z));
[[13.5, 11.2], [11.8, 12.2], [-9.2, -5.5], [2.2, 3.8], [7.8, -1.5]].forEach(([x, z]) => createRollingAcorn(x, z));
[[-8.5, 8.8], [3.5, -5.8]].forEach(([x, z]) => createTinyPuddle(x, z));

/* ============================================================================
   6. VEHICLES (NON-ANTHROPOMORPHIC TOY CRAFTSMANSHIP)
   ============================================================================ */

function createRainbowHalo() {
  const g = new THREE.Group();
  const cols = ['#ff8e8e', '#ffcf6e', '#98e2a8', '#8ad6ff', '#c9aef7'];
  cols.forEach((col, i) => {
    const r = 1.15 - i * 0.1;
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 10, 28, Math.PI), mat);
    g.add(arc);
  });
  g.visible = false;
  return g;
}

function buildFireTruck() {
  const root = new THREE.Group();
  const bodyBounce = new THREE.Group();
  root.add(bodyBounce);

  // Clone material per vehicle so mud tint affects only this truck cleanly
  const paintMat = MAT.fireRed.clone();
  const trimMat = MAT.creamTrim.clone();

  // Lower cream bumper chassis
  const chassis = new THREE.Mesh(new RoundedBoxGeometry(1.96, 0.36, 3.32, 4, 0.14), trimMat);
  chassis.position.set(0, 0.56, 0);
  bodyBounce.add(chassis);

  // Main rear rounded coral-red body
  const rearBox = new THREE.Mesh(new RoundedBoxGeometry(1.88, 1.25, 1.72, 5, 0.26), paintMat);
  rearBox.position.set(0, 1.28, -0.68);
  bodyBounce.add(rearBox);

  // Chunky rounded front cab (NO eyes/face!)
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.84, 1.48, 1.48, 5, 0.3), paintMat);
  cab.position.set(0, 1.38, 0.8);
  bodyBounce.add(cab);

  // Clean sky-blue glass front windshield & side windows (strictly non-anthropomorphic)
  const windshield = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.68, 0.14, 4, 0.06), MAT.glass);
  windshield.position.set(0, 1.56, 1.5);
  windshield.rotation.x = -0.14;
  bodyBounce.add(windshield);

  const sideWin = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.58, 0.88, 4, 0.06), MAT.glass);
  sideWin.position.set(0, 1.58, 0.82);
  bodyBounce.add(sideWin);

  // Front grey rounded grille & glowing headlights
  const grille = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.32, 0.14, 3, 0.06), MAT.metalGrey);
  grille.position.set(0, 0.92, 1.53);
  bodyBounce.add(grille);

  const headLightMat = new THREE.MeshStandardMaterial({
    color: '#ffe07d',
    emissive: '#ffbe44',
    emissiveIntensity: 0.15,
    roughness: 0.2
  });
  [-0.6, 0.6].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), headLightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(hx, 0.94, 1.54);
    bodyBounce.add(hl);
  });
  const headSpot = new THREE.PointLight('#ffd88a', 0, 11, 1.6);
  headSpot.position.set(0, 1.0, 2.3);
  bodyBounce.add(headSpot);
  duskLights.push({ mat: headLightMat, light: headSpot, dayEmissive: 0.15, duskEmissive: 2.0, dayIntensity: 0, duskIntensity: 2.8 });

  // Blue roof beacon dome
  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#4ab8ff',
    emissive: '#2694f5',
    emissiveIntensity: 0.45,
    roughness: 0.15,
    transparent: true,
    opacity: 0.9
  });
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.12, 14), trimMat);
  beaconBase.position.set(0, 2.15, 0.96);
  const beaconDome = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), beaconMat);
  beaconDome.position.set(0, 2.19, 0.96);
  bodyBounce.add(beaconBase, beaconDome);

  // Side decorative mini ladder & coiled hose reel (matching turnaround sheet!)
  const hoseMat = new THREE.MeshStandardMaterial({ color: '#f2c98a', roughness: 0.68 });
  [-0.98, 0.98].forEach((sx) => {
    const reel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 10, 18), hoseMat);
    reel.rotation.y = Math.PI / 2;
    reel.position.set(sx, 1.38, -1.05);
    bodyBounce.add(reel);
    const sideLad = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.72, 0.42, 2, 0.03), trimMat);
    sideLad.position.set(sx, 1.32, -0.35);
    bodyBounce.add(sideLad);
  });

  // Pivoting Roof Ladder + Water Nozzle
  const ladderPivot = new THREE.Group();
  ladderPivot.position.set(0, 1.98, -1.25);
  const railL = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.16, 2.25, 3, 0.05), trimMat); railL.position.set(-0.32, 0.12, 1.0);
  const railR = railL.clone(); railR.position.x = 0.32;
  ladderPivot.add(railL, railR);
  for (let i = 0; i < 6; i++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.6, 10), paintMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.12, 0.12 + i * 0.36);
    ladderPivot.add(rung);
  }
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.42, 12), MAT.metalGrey);
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.set(0, 0.24, 2.18);
  ladderPivot.add(nozzle);
  ladderPivot.rotation.x = -0.22;
  bodyBounce.add(ladderPivot);

  // Rear taillights
  const tailMat = new THREE.MeshStandardMaterial({ color: '#ff6b52', emissive: '#e03e2d', emissiveIntensity: 0.35, roughness: 0.3 });
  [-0.65, 0.65].forEach((tx) => {
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.42, 0.12, 3, 0.06), tailMat);
    tl.position.set(tx, 1.08, -1.55);
    bodyBounce.add(tl);
  });

  // 4 Chunky Rounded Rubber Tires with Cream Hubcaps
  const wheels = [];
  [[-0.95, 0.5, 0.95], [0.95, 0.5, 0.95], [-0.95, 0.5, -0.92], [0.95, 0.5, -0.92]].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.38, 22), MAT.rubber);
    tire.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.41, 16), trimMat);
    hub.rotation.z = Math.PI / 2;
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.44, 12), MAT.rubber);
    nut.rotation.z = Math.PI / 2;
    wg.add(tire, hub, nut);
    bodyBounce.add(wg);
    wheels.push(wg);
  });

  // Mud Splatter Overlay Meshes (visible as dirtLevel increases)
  const mudOverlayMat = new THREE.MeshStandardMaterial({
    map: texMudSplatter,
    transparent: true,
    opacity: 0,
    roughness: 0.9,
    depthWrite: false
  });
  const mudSideL = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), mudOverlayMat);
  mudSideL.rotation.y = -Math.PI / 2; mudSideL.position.set(-0.99, 1.02, -0.05);
  const mudSideR = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), mudOverlayMat);
  mudSideR.rotation.y = Math.PI / 2; mudSideR.position.set(0.99, 1.02, -0.05);
  const mudFront = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.95), mudOverlayMat);
  mudFront.position.set(0, 0.92, 1.62);
  bodyBounce.add(mudSideL, mudSideR, mudFront);

  // Floating Rainbow Halo
  const halo = createRainbowHalo();
  halo.position.set(0, 3.05, 0.1);
  bodyBounce.add(halo);

  enableShadow(root);
  scene.add(root);

  return {
    id: 'firetruck',
    root, bodyBounce, wheels,
    paintMat, basePaintColor: new THREE.Color('#e25b4d'),
    mudOverlayMat, beaconMat, ladderPivot, nozzle, halo,
    pos: new THREE.Vector3(-1.5, 0, -2.5),
    heading: 0.45,
    speed: 0,
    targetPos: null,
    dirtLevel: 0,
    haloTimer: 0,
    hopTimer: 0,
    hornFlash: 0,
    actionTimer: 0,
    trackDist: 0,
    foleyTimer: 0
  };
}

function buildExcavator() {
  const root = new THREE.Group();
  const bodyBounce = new THREE.Group();
  root.add(bodyBounce);

  const paintMat = MAT.excYellow.clone();

  // Left & Right Chunky Crawler Tracks (dark matte rubber + yellow drive sprockets)
  const wheels = [];
  [-0.86, 0.86].forEach((tx) => {
    const track = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.72, 2.48, 5, 0.32), MAT.rubber);
    track.position.set(tx, 0.38, -0.05);
    bodyBounce.add(track);

    [-0.82, 0.78].forEach((sz) => {
      const sprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 16), paintMat);
      sprocket.rotation.z = Math.PI / 2;
      sprocket.position.set(tx, 0.38, sz);
      bodyBounce.add(sprocket);
      wheels.push(sprocket);
    });
    [-0.3, 0, 0.3].forEach((rz) => {
      const bogie = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.59, 10), MAT.metalGrey);
      bogie.rotation.z = Math.PI / 2;
      bogie.position.set(tx, 0.28, rz);
      bodyBounce.add(bogie);
    });
  });

  // Front Curved Wooden/Tan Bulldozer Blade (matching reference sheet!)
  const bladePivot = new THREE.Group();
  bladePivot.position.set(0, 0.42, 1.15);
  const armL = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.18, 0.75, 3, 0.06), MAT.rubber); armL.position.set(-0.58, -0.05, 0.25);
  const armR = armL.clone(); armR.position.x = 0.58;
  const blade = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.66, 0.26, 4, 0.1), MAT.satinWood);
  blade.position.set(0, 0.04, 0.64);
  blade.rotation.x = -0.22;
  bladePivot.add(armL, armR, blade);
  bodyBounce.add(bladePivot);

  // Satin Wood Turntable Deck
  const deck = new THREE.Mesh(new RoundedBoxGeometry(1.96, 0.26, 2.08, 4, 0.12), MAT.satinWood);
  deck.position.set(0, 0.88, -0.1);
  bodyBounce.add(deck);

  // Rounded Butter-Yellow Cab (NON-anthropomorphic, clean sky-blue windows!)
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.48, 1.38, 1.32, 5, 0.28), paintMat);
  cab.position.set(-0.18, 1.62, 0.02);
  bodyBounce.add(cab);

  const rearEngine = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.82, 0.92, 5, 0.22), paintMat);
  rearEngine.position.set(0, 1.36, -0.78);
  bodyBounce.add(rearEngine);

  // Exhaust Pipe
  const exhaust = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.46, 6, 10), MAT.rubber);
  exhaust.position.set(0.55, 1.98, -0.78);
  bodyBounce.add(exhaust);

  // Clean Sky-Blue Windows (NO face/eyes!)
  const frontWin = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.72, 0.12, 4, 0.06), MAT.glass);
  frontWin.position.set(-0.18, 1.72, 0.66);
  const sideWin = new THREE.Mesh(new RoundedBoxGeometry(1.54, 0.68, 0.88, 4, 0.06), MAT.glass);
  sideWin.position.set(-0.18, 1.72, 0.04);
  bodyBounce.add(frontWin, sideWin);

  // Warm Cab Headlight + Amber Roof Beacon
  const headLightMat = new THREE.MeshStandardMaterial({
    color: '#ffe588',
    emissive: '#ffbe44',
    emissiveIntensity: 0.15,
    roughness: 0.2
  });
  const cabLight = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), headLightMat);
  cabLight.position.set(-0.62, 1.18, 0.72);
  bodyBounce.add(cabLight);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#ffae3b',
    emissive: '#ff8c1a',
    emissiveIntensity: 0.45,
    roughness: 0.2,
    transparent: true,
    opacity: 0.9
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), beaconMat);
  beacon.position.set(-0.18, 2.36, 0.1);
  bodyBounce.add(beacon);

  const headSpot = new THREE.PointLight('#ffd88a', 0, 11, 1.6);
  headSpot.position.set(0, 1.2, 2.2);
  bodyBounce.add(headSpot);
  duskLights.push({ mat: headLightMat, light: headSpot, dayEmissive: 0.15, duskEmissive: 2.0, dayIntensity: 0, duskIntensity: 2.8 });

  // Articulated Excavator Boom, Dipper Arm & Curved Scoop Bucket (mounted right side of cab)
  const boomPivot = new THREE.Group();
  boomPivot.position.set(0.62, 1.18, 0.42);
  const boom1 = new THREE.Mesh(new RoundedBoxGeometry(0.32, 1.55, 0.36, 4, 0.12), MAT.satinWood);
  boom1.position.set(0, 0.68, 0.34);
  boom1.rotation.x = 0.48;
  const pin1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), MAT.metalGrey);
  pin1.rotation.z = Math.PI / 2;
  boomPivot.add(boom1, pin1);

  const dipperPivot = new THREE.Group();
  dipperPivot.position.set(0, 1.32, 0.72);
  const dipper = new THREE.Mesh(new RoundedBoxGeometry(0.26, 1.28, 0.3, 4, 0.1), MAT.satinWood);
  dipper.position.set(0, -0.45, 0.42);
  dipper.rotation.x = -0.68;
  const pin2 = pin1.clone();
  dipperPivot.add(dipper, pin2);

  const bucketPivot = new THREE.Group();
  bucketPivot.position.set(0, -0.92, 0.85);
  const bucketBack = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.56, 0.68, 4, 0.18), paintMat);
  bucketBack.position.set(0, -0.18, 0.18);
  const bucketLip = new THREE.Mesh(new RoundedBoxGeometry(0.74, 0.14, 0.48, 3, 0.05), MAT.satinWood);
  bucketLip.position.set(0, -0.42, 0.36);
  bucketPivot.add(bucketBack, bucketLip);
  dipperPivot.add(bucketPivot);
  boomPivot.add(dipperPivot);
  bodyBounce.add(boomPivot);

  // Mud Splatter Overlay
  const mudOverlayMat = new THREE.MeshStandardMaterial({
    map: texMudSplatter,
    transparent: true,
    opacity: 0,
    roughness: 0.9,
    depthWrite: false
  });
  const mudL = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.9), mudOverlayMat);
  mudL.rotation.y = -Math.PI / 2; mudL.position.set(-1.18, 0.75, -0.05);
  const mudR = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.9), mudOverlayMat);
  mudR.rotation.y = Math.PI / 2; mudR.position.set(1.18, 0.75, -0.05);
  const mudF = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.65), mudOverlayMat);
  mudF.position.set(0, 0.55, 1.94);
  bodyBounce.add(mudL, mudR, mudF);

  // Floating Rainbow Halo
  const halo = createRainbowHalo();
  halo.position.set(0, 3.15, 0);
  bodyBounce.add(halo);

  enableShadow(root);
  scene.add(root);

  return {
    id: 'excavator',
    root, bodyBounce, wheels,
    paintMat, basePaintColor: new THREE.Color('#f4c759'),
    mudOverlayMat, beaconMat, boomPivot, dipperPivot, bucketPivot, bladePivot, halo,
    pos: new THREE.Vector3(-7.6, 0, 3.6),
    heading: -1.35,
    speed: 0,
    targetPos: null,
    dirtLevel: 0,
    haloTimer: 0,
    hopTimer: 0,
    hornFlash: 0,
    actionTimer: 0,
    trackDist: 0,
    foleyTimer: 0
  };
}

const fireTruck = buildFireTruck();
const excavator = buildExcavator();
const vehicles = [fireTruck, excavator];
let activeVehicle = fireTruck;

vehicles.forEach((v) => {
  v.root.position.copy(v.pos);
  v.root.rotation.y = v.heading;
  clickableRegistry.push({
    root: v.root,
    type: 'vehicle',
    onTap: () => {
      if (v !== activeVehicle) {
        switchActiveVehicle();
      } else {
        triggerHorn(v);
      }
    }
  });
});

/* ============================================================================
   7. PARTICLES, WATER STREAM, BUBBLES, SPARKLES & MUDDY TIRE TRACKS
   ============================================================================ */
const particles = [];
const geoSphereSm = new THREE.SphereGeometry(0.18, 10, 8);
const geoLeaf = new THREE.SphereGeometry(0.24, 8, 6);
const matWaterDrop = new THREE.MeshStandardMaterial({ color: '#78d5f7', emissive: '#38a7dc', emissiveIntensity: 0.25, roughness: 0.15, transparent: true, opacity: 0.88 });
const matMudDrop = new THREE.MeshStandardMaterial({ color: '#7c5539', roughness: 0.78 });
const matSandDrop = new THREE.MeshStandardMaterial({ color: '#e8cc99', roughness: 0.9 });

function spawnParticle(pos, vel, mat, scale = 1, life = 0.85, gravity = 9.5, isLeaf = false, isBubble = false) {
  if (particles.length > 260) {
    const oldest = particles.shift();
    scene.remove(oldest.mesh);
  }
  const mesh = new THREE.Mesh(isLeaf ? geoLeaf : geoSphereSm, mat);
  mesh.position.copy(pos);
  if (isLeaf) mesh.scale.set(scale * 1.2, scale * 0.22, scale * 0.85);
  else mesh.scale.setScalar(scale);
  scene.add(mesh);
  particles.push({ mesh, vel, life, maxLife: life, gravity, scale, isLeaf, isBubble, spin: (Math.random() - 0.5) * 8 });
}

function spawnWaterSplash(x, y, z, count = 8) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.4 + Math.random() * 2.5;
    spawnParticle(
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(Math.cos(a) * sp, 2.8 + Math.random() * 2.5, Math.sin(a) * sp),
      matWaterDrop, 0.7 + Math.random() * 0.6, 0.65 + Math.random() * 0.25, 10.5
    );
  }
}

function spawnMudSplash(x, y, z, count = 5) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.2 + Math.random() * 2.2;
    spawnParticle(
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(Math.cos(a) * sp, 2.2 + Math.random() * 2.0, Math.sin(a) * sp),
      matMudDrop, 0.65 + Math.random() * 0.55, 0.55 + Math.random() * 0.25, 11.5
    );
  }
}

function spawnSandBurst(x, y, z, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.6 + Math.random() * 3.0;
    spawnParticle(
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(Math.cos(a) * sp, 3.0 + Math.random() * 2.8, Math.sin(a) * sp),
      matSandDrop, 0.8 + Math.random() * 0.65, 0.7 + Math.random() * 0.3, 11.0
    );
  }
}

const bubbleMatCache = {};
function spawnSoapBubbles(x, y, z, count = 6, colorHex = '#ff9ec4') {
  if (!bubbleMatCache[colorHex]) {
    bubbleMatCache[colorHex] = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.22,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.68
    });
  }
  const mat = bubbleMatCache[colorHex];
  for (let i = 0; i < count; i++) {
    spawnParticle(
      new THREE.Vector3(x + (Math.random() - 0.5) * 3.2, y + Math.random() * 1.4, z + (Math.random() - 0.5) * 3.2),
      new THREE.Vector3((Math.random() - 0.5) * 1.4, 1.6 + Math.random() * 1.6, (Math.random() - 0.5) * 1.4),
      mat, 1.1 + Math.random() * 1.2, 1.3 + Math.random() * 0.7, -0.6, false, true
    );
  }
}

const leafColors = ['#e37c46', '#f2b149', '#dc644d', '#98bd62'];
const leafMatPool = leafColors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82 }));
function spawnFallingLeaves(x, y, z, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.0 + Math.random() * 2.6;
    spawnParticle(
      new THREE.Vector3(x + (Math.random() - 0.5) * 1.8, y, z + (Math.random() - 0.5) * 1.8),
      new THREE.Vector3(Math.cos(a) * sp, 1.6 + Math.random() * 1.8, Math.sin(a) * sp),
      leafMatPool[i % leafMatPool.length], 1.1 + Math.random() * 0.5, 1.4 + Math.random() * 0.6, 2.8, true
    );
  }
}

function spawnSparkles(x, y, z, count = 8, colorHex = '#ffe27a') {
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.85, roughness: 0.2 });
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.0 + Math.random() * 2.2;
    spawnParticle(
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(Math.cos(a) * sp, 2.2 + Math.random() * 2.4, Math.sin(a) * sp),
      mat, 0.55 + Math.random() * 0.45, 0.85 + Math.random() * 0.3, 1.5
    );
  }
}

// Muddy Tire-Track Decals
const tireTracks = [];
const tireTrackGeo = new THREE.PlaneGeometry(1.75, 2.2);
tireTrackGeo.rotateX(-Math.PI / 2);

function spawnTireTrack(x, y, z, heading, dirtStrength) {
  if (tireTracks.length > 48) {
    const old = tireTracks.shift();
    scene.remove(old.mesh);
    old.mat.dispose();
  }
  const mat = new THREE.MeshBasicMaterial({
    map: texTireTrack,
    transparent: true,
    opacity: Math.min(0.75, dirtStrength * 0.8),
    depthWrite: false
  });
  const mesh = new THREE.Mesh(tireTrackGeo, mat);
  mesh.position.set(x, y + 0.055, z);
  mesh.rotation.y = heading;
  scene.add(mesh);
  tireTracks.push({ mesh, mat, life: 7.5, maxLife: 7.5, initOpacity: mat.opacity });
}

// Animated Ground Target Ring Marker
const ringGroup = new THREE.Group();
const ringMat = new THREE.MeshBasicMaterial({ color: '#fff9e8', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
const ringOuter = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.12, 32), ringMat);
ringOuter.rotation.x = -Math.PI / 2;
const ringInner = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), ringMat);
ringInner.rotation.x = -Math.PI / 2;
ringGroup.add(ringOuter, ringInner);
ringGroup.position.y = 0.09;
ringGroup.visible = false;
scene.add(ringGroup);
let ringPulse = 0;

/* ============================================================================
   8. GAMEPLAY ACTIONS, CHAIN REACTIONS & NATURAL DAY RESET
   ============================================================================ */
const btnSwitch = document.getElementById('btn-switch');
const btnAction = document.getElementById('btn-action');
const btnHorn = document.getElementById('btn-horn');
const btnSound = document.getElementById('btn-sound');
const btnTime = document.getElementById('btn-time');
const offscreenInd = document.getElementById('offscreen-indicator');
const offscreenArrow = document.getElementById('offscreen-arrow');

function syncUIForActiveVehicle() {
  const isFire = activeVehicle === fireTruck;
  document.getElementById('icon-switch-exc').style.display = isFire ? 'block' : 'none';
  document.getElementById('icon-switch-fire').style.display = isFire ? 'none' : 'block';
  document.getElementById('icon-act-water').style.display = isFire ? 'block' : 'none';
  document.getElementById('icon-act-dig').style.display = isFire ? 'none' : 'block';
  btnAction.classList.toggle('dig-mode', !isFire);
  btnSwitch.classList.remove('pulse-hint');
  document.getElementById('offscreen-fire').style.display = isFire ? 'none' : 'block';
  document.getElementById('offscreen-exc').style.display = isFire ? 'block' : 'none';
}
syncUIForActiveVehicle();

function switchActiveVehicle() {
  audio.unlock();
  activeVehicle = activeVehicle === fireTruck ? excavator : fireTruck;
  activeVehicle.hopTimer = 1.0;
  activeVehicle.hornFlash = 0.7;
  audio.playHorn(activeVehicle === fireTruck);
  vibe(28);
  syncUIForActiveVehicle();
}

function triggerHorn(v) {
  audio.unlock();
  v.hopTimer = 1.0;
  v.hornFlash = 1.0;
  audio.playHorn(v === fireTruck);
  vibe(25);
  spawnSparkles(v.pos.x, v.pos.y + 2.4, v.pos.z, 6, v === fireTruck ? '#80d4ff' : '#ffd86b');

  // If near campfire, make campfire twinkle & animals cheer!
  if (v.pos.distanceTo(new THREE.Vector3(campfire.x, 0, campfire.z)) < 9.0) {
    campfire.emberGlow = 2.2;
    spawnSparkles(campfire.x, 1.4, campfire.z, 12, '#ffe082');
    animals.forEach((a) => {
      if (a.pos.distanceTo(v.pos) < 10) {
        a.bounceT = 1.0;
        audio.playAnimalChirp(a.isHighPitch);
      }
    });
  }
}

function triggerPrimaryAction() {
  audio.unlock();
  vibe(26);
  const v = activeVehicle;
  v.actionTimer = v === fireTruck ? 1.85 : 0.95;
  v.hopTimer = 0.55;

  if (v === excavator) {
    audio.playDigSwoosh();
    const fwdX = Math.sin(v.heading);
    const fwdZ = Math.cos(v.heading);
    const scoopX = v.pos.x + fwdX * 2.2;
    const scoopZ = v.pos.z + fwdZ * 2.2;
    spawnSandBurst(scoopX, 0.5, scoopZ, 8);

    // 1) Check Zone 1: Sandbox & Waterway digging
    if (zone1.state === 'blocked' && v.pos.distanceTo(zone1.center) < 9.5) {
      zone1.state = 'dug';
      zone1.cue.group.visible = true;
      zone1.sandMounds.forEach((m) => {
        const wp = new THREE.Vector3();
        m.getWorldPosition(wp);
        spawnSandBurst(wp.x, 0.6, wp.z, 10);
      });
      audio.playHappyArpeggio();
      btnSwitch.classList.add('pulse-hint');
    }

    // 2) Check Zone 2: Push aside mossy boulders
    let pushedAny = false;
    zone2.boulders.forEach((b) => {
      const dist = Math.hypot(b.x - scoopX, b.z - scoopZ);
      const distV = Math.hypot(b.x - v.pos.x, b.z - v.pos.z);
      if (dist < 4.5 || distV < 5.5) {
        const dx = b.x - v.pos.x || fwdX;
        const dz = b.z - v.pos.z || fwdZ;
        const len = Math.hypot(dx, dz) || 1;
        b.vx += (dx / len) * 6.8;
        b.vz += (dz / len) * 6.8;
        b.pushed = true;
        pushedAny = true;
        spawnSandBurst(b.x, 0.5, b.z, 6);
      }
    });
    if (pushedAny) {
      audio.playXylophone(2);
      checkOrchardCleared();
    }

    // Also playfully knock nearby acorns/leaves
    knockables.forEach((k) => {
      if (Math.hypot(k.x - scoopX, k.z - scoopZ) < 3.4) bumpKnockable(k, fwdX, fwdZ);
    });
  } else {
    // Fire Truck: Water Spray!
    audio.playWaterSpray(1.5);
    const sprayCenter = new THREE.Vector3(
      v.pos.x + Math.sin(v.heading) * 3.8,
      0,
      v.pos.z + Math.cos(v.heading) * 3.8
    );

    // 1) Fill Waterway if near Zone 1
    if (v.pos.distanceTo(zone1.center) < 10.5 || sprayCenter.distanceTo(zone1.center) < 8.5) {
      if (zone1.state === 'dug') {
        zone1.state = 'filled';
        zone1.cue.group.visible = false;
        zone1.waterMesh.visible = true;
        zone1.pumpStream.visible = true;
        zone1.duck.visible = true;
        zone1.duckBounce = 1.0;
        audio.playHappyArpeggio();
        setTimeout(() => audio.playDuckQuack(), 320);
      } else if (zone1.state === 'filled') {
        zone1.duckBounce = 1.0;
        audio.playDuckQuack();
      } else {
        // Gentle hint that excavator can dig first
        btnSwitch.classList.add('pulse-hint');
      }
    }

    // 2) Water Flowerbed if near Zone 2
    if (v.pos.distanceTo(zone2.center) < 10.5 || sprayCenter.distanceTo(zone2.center) < 8.5) {
      if (zone2.state === 'cleared') {
        zone2.state = 'bloomed';
        zone2.cue.group.visible = false;
        zone2.sunflowers.forEach((sf, i) => {
          sf.target = 1;
          audio.playXylophone(i, i * 0.08, 0.22);
        });
        zone2.butterflies.forEach((bf) => { bf.group.visible = true; });
      } else if (zone2.state === 'bloomed') {
        zone2.sunflowers.forEach((sf, i) => {
          sf.progress = 0.68;
          audio.playXylophone(i, i * 0.06, 0.16);
        });
      } else {
        btnSwitch.classList.add('pulse-hint');
      }
    }

    // 3) Campfire & Treehouse sparkle magic
    if (v.pos.distanceTo(new THREE.Vector3(campfire.x, 0, campfire.z)) < 10.0) {
      campfire.emberGlow = 2.4;
      spawnSparkles(campfire.x, 1.4, campfire.z, 14, '#ffe175');
      audio.playHappyArpeggio();
      animals.forEach((a) => { a.bounceT = 1.0; });
    }

    // 4) Friendly clean if spraying the Excavator!
    if (sprayCenter.distanceTo(excavator.pos) < 5.0 && excavator.dirtLevel > 0.05) {
      excavator.dirtLevel = Math.max(0, excavator.dirtLevel - 0.5);
      spawnSoapBubbles(excavator.pos.x, 1.4, excavator.pos.z, 8, '#8ad8ff');
      audio.playBubblePop();
    }
  }
}

function checkOrchardCleared() {
  if (zone2.state !== 'blocked') return;
  const clearedCount = zone2.boulders.filter((b) => Math.hypot(b.x - b.homeX, b.z - b.homeZ) > 1.7 || b.pushed).length;
  if (clearedCount >= 2) {
    zone2.state = 'cleared';
    zone2.cue.group.visible = true;
    audio.playHappyArpeggio();
    btnSwitch.classList.add('pulse-hint');
  }
}

function triggerAnimalTap(aObj) {
  audio.unlock();
  aObj.bounceT = 1.0;
  audio.playAnimalChirp(aObj.isHighPitch);
  vibe(20);
  spawnSparkles(aObj.pos.x, 1.5, aObj.pos.z, 6, '#ffe596');

  if (aObj.state === 'idle') {
    // Hop along with active vehicle!
    animals.forEach((other) => { if (other !== aObj) other.state = 'idle'; });
    aObj.state = 'following';
    aObj.followingVehicle = activeVehicle;
    aObj.followDistTraveled = 0;
  } else {
    aObj.state = 'idle';
    aObj.followingVehicle = null;
  }
}

function bumpKnockable(k, dirX, dirZ) {
  if (!k.active) return;
  if (k.type === 'leaves') {
    k.active = false;
    k.group.visible = false;
    spawnFallingLeaves(k.x, 0.6, k.z, 14);
    audio.playXylophone(Math.floor(Math.random() * 5));
    vibe(16);
  } else if (k.type === 'acorn' && k.cooldown <= 0) {
    k.vx = dirX * 7.5 + (Math.random() - 0.5) * 2.5;
    k.vz = dirZ * 7.5 + (Math.random() - 0.5) * 2.5;
    k.cooldown = 0.35;
    audio.playWoodClack();
    vibe(12);
  } else if (k.type === 'puddle' && k.cooldown <= 0) {
    k.cooldown = 0.5;
    spawnWaterSplash(k.x, 0.25, k.z, 9);
    audio.playWaterSpray(0.24);
    vibe(12);
  }
}

// Day-Linked Natural Reset (only gently resets zones far from player or on new morning)
function performDayReset(forceFarOnly = false) {
  // Zone 1 reset
  if (!forceFarOnly || activeVehicle.pos.distanceTo(zone1.center) > 15) {
    if (zone1.state === 'filled') {
      zone1.state = 'blocked';
      zone1.waterLevel = 0;
      zone1.waterMesh.visible = false;
      zone1.pumpStream.visible = false;
      zone1.duck.visible = false;
      zone1.duck.scale.setScalar(0.001);
      zone1.cue.group.visible = false;
      zone1.sandMounds.forEach((m) => { m.visible = true; m.scale.copy(m.userData.homeScale); });
    }
  }
  // Zone 2 reset
  if (!forceFarOnly || activeVehicle.pos.distanceTo(zone2.center) > 15) {
    if (zone2.state === 'bloomed') {
      zone2.state = 'blocked';
      zone2.cue.group.visible = false;
      zone2.boulders.forEach((b) => {
        b.x = b.homeX; b.z = b.homeZ; b.vx = 0; b.vz = 0; b.pushed = false;
        b.group.position.set(b.x, b.r * 0.55, b.z);
      });
      zone2.sunflowers.forEach((sf) => { sf.target = 0; });
      zone2.butterflies.forEach((bf) => { bf.group.visible = false; });
    }
  }
  // Respawn leaf piles & acorns
  knockables.forEach((k) => {
    if (k.type === 'leaves' && !k.active && activeVehicle.pos.distanceTo(new THREE.Vector3(k.homeX, 0, k.homeZ)) > 8) {
      k.active = true;
      k.group.visible = true;
      k.respawnScale = 0.05;
      k.group.scale.setScalar(0.05);
    } else if (k.type === 'acorn' && !forceFarOnly) {
      k.x = k.homeX; k.z = k.homeZ; k.vx = 0; k.vz = 0;
      k.group.position.set(k.x, 0.34, k.z);
    }
  });
}

/* ============================================================================
   9. DAY-TO-GOLDEN-SUNSET CYCLE
   ============================================================================ */
let targetDayPhase = 0; // 0 = Bright Morning, 1 = Golden Sunset / Cozy Dusk
let currentDayPhase = 0;
let autoCycleTimer = 0;

function toggleDaySunset() {
  audio.unlock();
  const wasDusk = targetDayPhase > 0.5;
  targetDayPhase = wasDusk ? 0 : 1;
  autoCycleTimer = 0;
  audio.playXylophone(wasDusk ? 5 : 2);
  vibe(20);
  updateTimeButtonUI();
  // Switching Dusk -> Morning gently refreshes the park for a brand new day!
  if (wasDusk) {
    performDayReset(false);
  }
}

function updateTimeButtonUI() {
  const isDusk = targetDayPhase > 0.5;
  document.getElementById('icon-sun').style.display = isDusk ? 'none' : 'block';
  document.getElementById('icon-moon').style.display = isDusk ? 'block' : 'none';
  btnTime.classList.toggle('dusk-active', isDusk);
}

const tmpSky = new THREE.Color();
const tmpFog = new THREE.Color();
const sunColorDay = new THREE.Color('#fff6e5');
const sunColorDusk = new THREE.Color('#ff9d5c');
const hemiSkyDay = new THREE.Color('#f2fbff');
const hemiSkyDusk = new THREE.Color('#f7b186');
const hemiGroundDay = new THREE.Color('#b59d78');
const hemiGroundDusk = new THREE.Color('#474575');
const tableDay = new THREE.Color('#f5efe2');
const tableDusk = new THREE.Color('#6a637c');

function updateDayCycle(dt) {
  autoCycleTimer += dt;
  // Gentle automatic shift every ~95 seconds so the park feels alive
  if (autoCycleTimer > 95) {
    autoCycleTimer = 0;
    const wasDusk = targetDayPhase > 0.5;
    targetDayPhase = wasDusk ? 0 : 1;
    updateTimeButtonUI();
    if (wasDusk) performDayReset(true);
  }

  currentDayPhase += (targetDayPhase - currentDayPhase) * Math.min(1, dt * 1.6);
  const p = currentDayPhase;

  tmpSky.copy(skyColorDay).lerp(skyColorDusk, p);
  tmpFog.copy(fogColorDay).lerp(fogColorDusk, p);
  scene.background.copy(tmpSky);
  scene.fog.color.copy(tmpFog);
  document.body.style.background = '#' + tmpSky.getHexString();

  sunLight.color.copy(sunColorDay).lerp(sunColorDusk, p);
  sunLight.intensity = THREE.MathUtils.lerp(1.85, 1.05, p);
  sunLight.position.set(
    THREE.MathUtils.lerp(18, -22, p),
    THREE.MathUtils.lerp(32, 13, p),
    THREE.MathUtils.lerp(16, 18, p)
  );

  hemiLight.color.copy(hemiSkyDay).lerp(hemiSkyDusk, p);
  hemiLight.groundColor.copy(hemiGroundDay).lerp(hemiGroundDusk, p);
  hemiLight.intensity = THREE.MathUtils.lerp(1.05, 0.72, p);
  scene.environmentIntensity = THREE.MathUtils.lerp(0.58, 0.28, p);
  tableMat.color.copy(tableDay).lerp(tableDusk, p);

  const glowFactor = THREE.MathUtils.smoothstep(p, 0.35, 0.85);
  duskLights.forEach((entry) => {
    if (entry.tapBoost > 0) entry.tapBoost = Math.max(0, entry.tapBoost - dt * 0.7);
    const f = Math.min(1, glowFactor + (entry.tapBoost || 0));
    if (entry.mat) {
      entry.mat.emissiveIntensity = THREE.MathUtils.lerp(entry.dayEmissive, entry.duskEmissive, f);
    }
    if (entry.light) {
      let baseI = THREE.MathUtils.lerp(entry.dayIntensity, entry.duskIntensity, f);
      if (entry.light === campfire.light) {
        baseI *= (0.88 + Math.sin(performance.now() * 0.014) * 0.14) * campfire.emberGlow;
      }
      entry.light.intensity = baseI;
    }
  });
}

/* ============================================================================
   10. POINTER / TOUCH CONTROLS (Mobile-First, Zero Scroll/Zoom)
   ============================================================================ */
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let isDragging = false;
let activePointerId = null;

function setNDCFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function clampToIsland(pt) {
  const limit = ISLAND_HALF - 1.6;
  pt.x = Math.max(-limit, Math.min(limit, pt.x));
  pt.z = Math.max(-limit, Math.min(limit, pt.z));
  // Soft rounded corners
  const cornerStart = limit - 5.2;
  if (Math.abs(pt.x) > cornerStart && Math.abs(pt.z) > cornerStart) {
    const cx = Math.sign(pt.x) * cornerStart;
    const cz = Math.sign(pt.z) * cornerStart;
    const dx = pt.x - cx, dz = pt.z - cz;
    const d = Math.hypot(dx, dz);
    if (d > 5.2) {
      pt.x = cx + (dx / d) * 5.2;
      pt.z = cz + (dz / d) * 5.2;
    }
  }
  return pt;
}

function setSteerTargetFromPointer(e) {
  setNDCFromEvent(e);
  raycaster.setFromCamera(pointerNDC, camera);
  const hitPt = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
    clampToIsland(hitPt);
    activeVehicle.targetPos = hitPt.clone();
    ringGroup.position.set(hitPt.x, 0.1, hitPt.z);
    ringGroup.visible = true;
    ringPulse = 1.0;
  }
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  audio.unlock();
  if (activePointerId !== null) return;
  activePointerId = e.pointerId;
  setNDCFromEvent(e);
  raycaster.setFromCamera(pointerNDC, camera);

  // Check clickable Easter eggs first
  const clickRoots = clickableRegistry.map((c) => c.root);
  const hits = raycaster.intersectObjects(clickRoots, true);
  if (hits.length > 0) {
    let obj = hits[0].object;
    while (obj) {
      const found = clickableRegistry.find((c) => c.root === obj);
      if (found) {
        found.onTap();
        isDragging = false;
        return;
      }
      obj = obj.parent;
    }
  }

  // Otherwise steer active vehicle toward touch
  isDragging = true;
  setSteerTargetFromPointer(e);
}, { passive: false });

canvas.addEventListener('pointermove', (e) => {
  e.preventDefault();
  if (!isDragging || e.pointerId !== activePointerId) return;
  setSteerTargetFromPointer(e);
}, { passive: false });

const endPointer = (e) => {
  if (e.pointerId === activePointerId) {
    isDragging = false;
    activePointerId = null;
  }
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

// Prevent accidental iOS gestures
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

// Wire Bottom & Top SVG Buttons cleanly
function bindToyButton(el, fn) {
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    el.classList.add('pressed');
    fn();
  }, { passive: false });
  const release = () => el.classList.remove('pressed');
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('pointerleave', release);
}

bindToyButton(btnSwitch, switchActiveVehicle);
bindToyButton(btnAction, triggerPrimaryAction);
bindToyButton(btnHorn, () => triggerHorn(activeVehicle));
bindToyButton(btnTime, toggleDaySunset);
bindToyButton(btnSound, () => {
  audio.unlock();
  const nextMuted = !audio.muted;
  audio.setMuted(nextMuted);
  document.getElementById('icon-sound-on').style.display = nextMuted ? 'none' : 'block';
  document.getElementById('icon-sound-off').style.display = nextMuted ? 'block' : 'none';
  vibe(15);
});
bindToyButton(offscreenInd, switchActiveVehicle);

/* ============================================================================
   11. MAIN SIMULATION & ANIMATION LOOP
   ============================================================================ */
const clock = new THREE.Clock();
const tmpVec = new THREE.Vector3();
const mudTintColor = new THREE.Color('#825d42');

function updateVehicle(v, dt, time) {
  const isActive = v === activeVehicle;
  const maxSpeed = v === fireTruck ? 8.8 : 7.4;

  // Steering & Acceleration toward targetPos
  if (v.targetPos) {
    const dx = v.targetPos.x - v.pos.x;
    const dz = v.targetPos.z - v.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.75) {
      v.targetPos = null;
      if (isActive) ringGroup.visible = false;
    } else {
      const desiredAngle = Math.atan2(dx, dz);
      let diff = desiredAngle - v.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.heading += Math.sign(diff) * Math.min(Math.abs(diff), dt * 6.2);

      const alignFactor = Math.max(0.28, Math.cos(diff * 0.7));
      const desiredSpeed = Math.min(maxSpeed, dist * 3.0) * alignFactor;
      v.speed += (desiredSpeed - v.speed) * Math.min(1, dt * 7.5);
    }
  } else {
    v.speed *= Math.max(0, 1 - dt * 7.5);
    if (v.speed < 0.04) v.speed = 0;
  }

  // Move forward
  const stepX = Math.sin(v.heading) * v.speed * dt;
  const stepZ = Math.cos(v.heading) * v.speed * dt;
  v.pos.x += stepX;
  v.pos.z += stepZ;

  // Soft Sliding Collision against static obstacles (never wedges!)
  const vehR = 1.35;
  for (let i = 0; i < staticObstacles.length; i++) {
    const ob = staticObstacles[i];
    const dx = v.pos.x - ob.x;
    const dz = v.pos.z - ob.z;
    const minDist = vehR + ob.r;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDist * minDist && dSq > 0.0001) {
      const d = Math.sqrt(dSq);
      const push = minDist - d;
      v.pos.x += (dx / d) * push;
      v.pos.z += (dz / d) * push;
    }
  }

  // Soft separation between the two vehicles
  const other = v === fireTruck ? excavator : fireTruck;
  const vdx = v.pos.x - other.pos.x;
  const vdz = v.pos.z - other.pos.z;
  const vd = Math.hypot(vdx, vdz);
  if (vd < 2.85 && vd > 0.01) {
    const push = (2.85 - vd) * 0.5;
    v.pos.x += (vdx / vd) * push;
    v.pos.z += (vdz / vd) * push;
  }

  // Soft island perimeter sliding clamp
  clampToIsland(v.pos);

  // Bridge Elevation & Surface Foley
  const bridgeInfo = getBridgeElevation(v.pos.x, v.pos.z);
  v.pos.y += (bridgeInfo.y - v.pos.y) * Math.min(1, dt * 14);

  const distMud = Math.hypot((v.pos.x - mudZone.x) / 1.12, (v.pos.z - mudZone.z) / 0.88);
  const inMud = distMud < mudZone.r;

  if (v.speed > 0.6) {
    v.foleyTimer -= dt;
    if (bridgeInfo.onBridge && v.foleyTimer <= 0) {
      v.foleyTimer = 0.22;
      if (isActive) audio.playWoodClack();
    } else if (inMud && v.foleyTimer <= 0) {
      v.foleyTimer = 0.24;
      if (isActive) audio.playMudSquelch();
      spawnMudSplash(v.pos.x, v.pos.y + 0.35, v.pos.z, 3);
    }
  }

  // Progressive Mud Dirt Accumulation & Muddy Tire Tracks
  if (inMud && v.speed > 0.25) {
    v.dirtLevel = Math.min(1, v.dirtLevel + dt * 0.42);
  } else if (v.dirtLevel > 0.2 && v.speed > 0.8 && !inMud) {
    v.trackDist += v.speed * dt;
    if (v.trackDist > 1.75) {
      v.trackDist = 0;
      const bx = v.pos.x - Math.sin(v.heading) * 1.1;
      const bz = v.pos.z - Math.cos(v.heading) * 1.1;
      spawnTireTrack(bx, v.pos.y, bz, v.heading, v.dirtLevel);
      v.dirtLevel = Math.max(0.18, v.dirtLevel - 0.012);
    }
  }

  // Rainbow Car Wash Detection & Auto-Cleaning
  const cwDx = v.pos.x - carWash.x;
  const cwDz = v.pos.z - carWash.z;
  const cwDist = Math.hypot(cwDx, cwDz);
  if (cwDist < 2.55) {
    if (!carWash.inUseBy.has(v.id)) {
      carWash.inUseBy.add(v.id);
      carWash.activeColorIdx = (carWash.activeColorIdx + 1) % carWash.bubbleColors.length;
      audio.playWaterSpray(0.75);
      vibe(20);
    }
    carWash.spinSpeed = Math.max(carWash.spinSpeed, 9.5);
    carWash.bubbleTimer -= dt;
    if (carWash.bubbleTimer <= 0) {
      carWash.bubbleTimer = 0.14;
      spawnSoapBubbles(carWash.x, 1.9, carWash.z, 3, carWash.bubbleColors[carWash.activeColorIdx]);
      if (Math.random() < 0.55) audio.playBubblePop();
    }
    if (v.dirtLevel > 0) {
      v.dirtLevel = Math.max(0, v.dirtLevel - dt * 1.25);
    }
    v.haloTimer = 10.5;
  } else if (carWash.inUseBy.has(v.id)) {
    carWash.inUseBy.delete(v.id);
    audio.playHappyArpeggio();
    spawnSparkles(v.pos.x, v.pos.y + 2.6, v.pos.z, 10, '#fff099');
  }

  // Update visual mud tint & splatter decals
  v.mudOverlayMat.opacity = v.dirtLevel * 0.92;
  v.paintMat.color.copy(v.basePaintColor).lerp(mudTintColor, v.dirtLevel * 0.42);
  v.paintMat.roughness = THREE.MathUtils.lerp(0.28, 0.82, v.dirtLevel);

  // Update Rainbow Halo
  if (v.haloTimer > 0) {
    v.haloTimer = Math.max(0, v.haloTimer - dt);
    v.halo.visible = true;
    const fade = v.haloTimer < 1.2 ? v.haloTimer / 1.2 : 1;
    v.halo.scale.setScalar(fade * (1 + Math.sin(time * 4.5) * 0.05));
    v.halo.position.y = 3.05 + Math.sin(time * 3.5) * 0.14;
    v.halo.rotation.y = Math.sin(time * 1.4) * 0.3;
  } else {
    v.halo.visible = false;
  }

  // Wheel rotation
  const wheelSpin = v.speed * dt * 2.1;
  v.wheels.forEach((w) => { w.rotation.x += wheelSpin; });

  // Squash & Stretch Hop + Engine Idle Wobble
  let sx = 1, sy = 1, sz = 1, hopY = 0;
  if (v.hopTimer > 0) {
    v.hopTimer = Math.max(0, v.hopTimer - dt * 2.3);
    const p = 1 - v.hopTimer;
    hopY = Math.sin(p * Math.PI) * 0.52;
    const squash = Math.sin(p * Math.PI * 2) * 0.12;
    sy = 1 + squash;
    sx = sz = 1 - squash * 0.5;
  } else if (v.speed > 0.2) {
    hopY = Math.abs(Math.sin(time * 14)) * 0.045;
  }
  v.bodyBounce.position.y = hopY;
  v.bodyBounce.scale.set(sx, sy, sz);

  // Beacon Flash
  if (v.hornFlash > 0) {
    v.hornFlash = Math.max(0, v.hornFlash - dt * 1.4);
    v.beaconMat.emissiveIntensity = 0.6 + Math.abs(Math.sin(time * 22)) * 2.4;
  } else {
    v.beaconMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 1.4, currentDayPhase);
  }

  // Vehicle-Specific Action Animations
  if (v.actionTimer > 0) {
    v.actionTimer = Math.max(0, v.actionTimer - dt);
    if (v === fireTruck) {
      // Elevate ladder & spray continuous curved water arc!
      v.ladderPivot.rotation.x = THREE.MathUtils.lerp(v.ladderPivot.rotation.x, -0.45, dt * 8);
      const tipWorld = new THREE.Vector3(0, 0.24, 2.3);
      v.ladderPivot.localToWorld(tipWorld);
      const fwdX = Math.sin(v.heading);
      const fwdZ = Math.cos(v.heading);
      for (let k = 0; k < 2; k++) {
        spawnParticle(
          tipWorld.clone(),
          new THREE.Vector3(
            fwdX * (6.2 + Math.random() * 1.4) + (Math.random() - 0.5) * 0.8,
            3.2 + Math.random() * 0.8,
            fwdZ * (6.2 + Math.random() * 1.4) + (Math.random() - 0.5) * 0.8
          ),
          matWaterDrop, 0.72 + Math.random() * 0.4, 0.78, 10.5
        );
      }
    } else {
      // Excavator scoop & front blade push animation
      const p = 1 - v.actionTimer / 0.95;
      const swing = Math.sin(p * Math.PI);
      v.boomPivot.rotation.x = swing * 0.58;
      v.dipperPivot.rotation.x = -swing * 0.62;
      v.bucketPivot.rotation.x = swing * 0.95;
      v.bladePivot.position.z = 1.15 + swing * 0.35;
    }
  } else {
    if (v === fireTruck) {
      v.ladderPivot.rotation.x = THREE.MathUtils.lerp(v.ladderPivot.rotation.x, -0.22, dt * 5);
    } else {
      v.boomPivot.rotation.x = THREE.MathUtils.lerp(v.boomPivot.rotation.x, 0, dt * 6);
      v.dipperPivot.rotation.x = THREE.MathUtils.lerp(v.dipperPivot.rotation.x, 0, dt * 6);
      v.bucketPivot.rotation.x = THREE.MathUtils.lerp(v.bucketPivot.rotation.x, 0, dt * 6);
      v.bladePivot.position.z = THREE.MathUtils.lerp(v.bladePivot.position.z, 1.15, dt * 6);
    }
  }

  // Excavator automatically nudges mossy boulders when driving into them!
  if (v === excavator && v.speed > 0.6) {
    zone2.boulders.forEach((b) => {
      const dx = b.x - v.pos.x;
      const dz = b.z - v.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 2.25 && d > 0.01) {
        b.vx += (dx / d) * 5.2;
        b.vz += (dz / d) * 5.2;
        b.pushed = true;
        spawnSandBurst(b.x, 0.4, b.z, 4);
        audio.playWoodClack();
        checkOrchardCleared();
      }
    });
  }

  // Check knockable road props
  if (v.speed > 0.4) {
    const fx = Math.sin(v.heading), fz = Math.cos(v.heading);
    knockables.forEach((k) => {
      if (Math.hypot(k.x - v.pos.x, k.z - v.pos.z) < 2.05) {
        bumpKnockable(k, fx, fz);
      }
    });
  }

  v.root.position.copy(v.pos);
  v.root.rotation.y = v.heading;

  if (isActive) {
    audio.updateEngine(v.speed / maxSpeed, v === excavator);
  }
}

function updateZonesAndWorld(dt, time) {
  // Zone 1 animations (sand shrink, water fill, floating ducky)
  if (zone1.state !== 'blocked') {
    zone1.sandMounds.forEach((m) => {
      if (m.visible) {
        m.scale.multiplyScalar(Math.max(0.01, 1 - dt * 5.5));
        if (m.scale.x < 0.05) m.visible = false;
      }
    });
  }
  if (zone1.state === 'filled') {
    zone1.waterLevel = Math.min(1, zone1.waterLevel + dt * 1.4);
    zone1.waterMesh.scale.y = zone1.waterLevel;
    zone1.waterMesh.position.y = 0.08 + zone1.waterLevel * 0.24 + Math.sin(time * 3.2) * 0.025;

    zone1.duckAngle += dt * 1.1;
    const t = Math.sin(zone1.duckAngle) * 2.2;
    zone1.duck.position.set(1.2 + Math.sin(0.42) * t, 0.34 + Math.sin(time * 4.5) * 0.06, 0.2 + Math.cos(0.42) * t);
    zone1.duck.rotation.y = zone1.duckAngle * 1.5;
    let ds = Math.min(1, zone1.waterLevel * 1.25);
    if (zone1.duckBounce > 0) {
      zone1.duckBounce = Math.max(0, zone1.duckBounce - dt * 2.4);
      const p = 1 - zone1.duckBounce;
      zone1.duck.position.y += Math.sin(p * Math.PI) * 0.7;
      ds *= 1 + Math.sin(p * Math.PI * 2) * 0.18;
    }
    zone1.duck.scale.setScalar(Math.max(0.001, ds));

    // Gentle away-reset timer
    if (activeVehicle.pos.distanceTo(zone1.center) > 19) {
      zone1.awayTimer += dt;
      if (zone1.awayTimer > 28) { zone1.awayTimer = 0; performDayReset(true); }
    } else zone1.awayTimer = 0;
  }

  // Zone 2 animations (boulder roll physics, sunflower bloom, fluttering butterflies)
  zone2.boulders.forEach((b) => {
    if (Math.abs(b.vx) > 0.02 || Math.abs(b.vz) > 0.02) {
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.vx *= Math.max(0, 1 - dt * 4.2);
      b.vz *= Math.max(0, 1 - dt * 4.2);
      b.group.position.set(b.x, b.r * 0.55, b.z);
      b.group.rotation.z -= b.vx * dt * 0.9;
      b.group.rotation.x += b.vz * dt * 0.9;
    }
  });
  zone2.sunflowers.forEach((sf) => {
    sf.progress += (sf.target - sf.progress) * Math.min(1, dt * 4.5);
    const s = 0.4 + sf.progress * 0.68;
    const bounce = sf.target > 0.5 && sf.progress < 0.98 ? Math.sin(sf.progress * Math.PI * 3) * 0.12 : 0;
    sf.group.scale.set(s - bounce * 0.5, s + bounce, s - bounce * 0.5);
    sf.head.rotation.z = Math.sin(time * 2.2 + sf.phase) * 0.08;
  });
  zone2.butterflies.forEach((bf) => {
    if (!bf.group.visible) return;
    bf.angle += dt * bf.speed;
    bf.group.position.set(
      bf.cx + Math.cos(bf.angle) * 2.1,
      2.35 + Math.sin(bf.angle * 2.4) * 0.45,
      bf.cz + Math.sin(bf.angle * 2) * 1.4
    );
    bf.group.rotation.y = -bf.angle + Math.PI / 2;
    const flap = Math.sin(time * 22 + bf.angle) * 0.72;
    bf.wL.rotation.z = flap;
    bf.wR.rotation.z = -flap;
  });
  if (zone2.state === 'bloomed') {
    if (activeVehicle.pos.distanceTo(zone2.center) > 19) {
      zone2.awayTimer += dt;
      if (zone2.awayTimer > 28) { zone2.awayTimer = 0; performDayReset(true); }
    } else zone2.awayTimer = 0;
  }

  // Water Droplet Cues Bobbing
  [zone1.cue, zone2.cue].forEach((c) => {
    if (c.group.visible) {
      c.group.position.y = c.baseY + Math.sin(time * 3.8) * 0.32;
      c.group.rotation.y += dt * 1.4;
    }
  });

  // Car Wash Brush Rollers
  carWash.spinSpeed = THREE.MathUtils.lerp(carWash.spinSpeed, 0.85, dt * 1.6);
  carWash.rollers[0].rotation.y += carWash.spinSpeed * dt;
  carWash.rollers[1].rotation.y -= carWash.spinSpeed * dt;

  // Campfire Flames Flicker
  campfire.emberGlow = THREE.MathUtils.lerp(campfire.emberGlow, 1.0, dt * 1.5);
  campfire.flames.forEach((f, idx) => {
    const flick = 1 + Math.sin(time * (11 + idx * 4)) * 0.14;
    f.scale.set(flick * 0.95, flick * campfire.emberGlow, flick * 0.95);
    f.rotation.y += dt * (idx === 0 ? 1.2 : -1.8);
  });

  // Trees Shake Decay
  trees.forEach((t) => {
    if (t.shakeT > 0) {
      t.shakeT = Math.max(0, t.shakeT - dt * 2.2);
      t.crown.rotation.z = Math.sin(t.shakeT * Math.PI * 5) * 0.16 * t.shakeT;
      t.crown.rotation.x = Math.cos(t.shakeT * Math.PI * 4) * 0.1 * t.shakeT;
    } else {
      t.crown.rotation.z = Math.sin(time * 1.3 + t.x) * 0.025;
    }
  });

  // Interactive Animals (Idle bob OR Cheerful Ride-Along / Follow!)
  animals.forEach((a) => {
    if (a.state === 'following' && a.followingVehicle) {
      const fv = a.followingVehicle;
      const behindX = fv.pos.x - Math.sin(fv.heading) * 2.65;
      const behindZ = fv.pos.z - Math.cos(fv.heading) * 2.65;
      const dx = behindX - a.pos.x;
      const dz = behindZ - a.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        const move = Math.min(dist, dt * 8.2);
        a.pos.x += (dx / dist) * move;
        a.pos.z += (dz / dist) * move;
        a.followDistTraveled += move;
        a.group.rotation.y = Math.atan2(dx, dz);
        a.hopPhase += dt * 13;
        a.pos.y = Math.abs(Math.sin(a.hopPhase)) * 0.55;
      } else {
        a.pos.y = Math.abs(Math.sin(time * 5)) * 0.1;
      }
      // Happily hops off at another zone after traveling > 16 units!
      if (a.followDistTraveled > 16 && fv.speed < 1.2) {
        a.state = 'idle';
        a.followingVehicle = null;
        a.bounceT = 1.0;
        audio.playAnimalChirp(a.isHighPitch);
        spawnSparkles(a.pos.x, 1.4, a.pos.z, 7, '#ffe082');
      }
    } else {
      a.pos.y = 0;
      // Gently face toward active vehicle when nearby
      const dx = activeVehicle.pos.x - a.pos.x;
      const dz = activeVehicle.pos.z - a.pos.z;
      if (Math.hypot(dx, dz) < 11) {
        const targetAng = Math.atan2(dx, dz);
        let diff = targetAng - a.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        a.group.rotation.y += diff * Math.min(1, dt * 4);
      }
    }

    let hop = a.pos.y;
    let scY = 1, scXZ = 1;
    if (a.bounceT > 0) {
      a.bounceT = Math.max(0, a.bounceT - dt * 2.2);
      const p = 1 - a.bounceT;
      hop += Math.sin(p * Math.PI) * 0.85;
      scY = 1 + Math.sin(p * Math.PI * 2) * 0.16;
      scXZ = 1 - Math.sin(p * Math.PI * 2) * 0.08;
    }
    a.group.position.set(a.pos.x, hop, a.pos.z);
    a.group.scale.set(scXZ, scY, scXZ);
  });

  // Knockable Props Physics
  knockables.forEach((k) => {
    if (k.cooldown > 0) k.cooldown = Math.max(0, k.cooldown - dt);
    if (k.type === 'leaves' && k.active && k.respawnScale < 1) {
      k.respawnScale = Math.min(1, k.respawnScale + dt * 2.5);
      k.group.scale.setScalar(k.respawnScale);
    }
    if (k.type === 'acorn' && (Math.abs(k.vx) > 0.03 || Math.abs(k.vz) > 0.03)) {
      k.x += k.vx * dt;
      k.z += k.vz * dt;
      const pt = clampToIsland(new THREE.Vector3(k.x, 0, k.z));
      k.x = pt.x; k.z = pt.z;
      k.vx *= Math.max(0, 1 - dt * 3.0);
      k.vz *= Math.max(0, 1 - dt * 3.0);
      k.group.position.set(k.x, 0.34, k.z);
      k.group.rotation.x += k.vz * dt * 2.2;
      k.group.rotation.z -= k.vx * dt * 2.2;
    }
  });

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
      continue;
    }
    p.vel.y -= p.gravity * dt;
    if (p.isLeaf) {
      p.vel.x += Math.sin(time * 5 + i) * dt * 1.4;
      p.mesh.rotation.x += p.spin * dt * 0.4;
      p.mesh.rotation.y += p.spin * dt * 0.5;
    }
    p.mesh.position.addScaledVector(p.vel, dt);
    if (p.mesh.position.y < 0.12 && !p.isBubble) {
      p.mesh.position.y = 0.12;
      p.vel.y *= -0.25;
      p.vel.x *= 0.6;
      p.vel.z *= 0.6;
    }
    const r = Math.min(1, p.life / (p.maxLife * 0.35));
    if (p.isLeaf) p.mesh.scale.set(p.scale * 1.2 * r, p.scale * 0.22 * r, p.scale * 0.85 * r);
    else p.mesh.scale.setScalar(p.scale * r);
  }

  // Fading Muddy Tire Tracks
  for (let i = tireTracks.length - 1; i >= 0; i--) {
    const tr = tireTracks[i];
    tr.life -= dt;
    if (tr.life <= 0) {
      scene.remove(tr.mesh);
      tr.mat.dispose();
      tireTracks.splice(i, 1);
    } else {
      tr.mat.opacity = tr.initOpacity * Math.min(1, tr.life / 2.5);
    }
  }

  // Ground Target Ring Animation
  if (ringGroup.visible) {
    ringPulse = (ringPulse + dt * 2.4) % 1;
    const s = 0.88 + Math.sin(time * 6) * 0.14;
    ringOuter.scale.setScalar(s);
    ringMat.opacity = 0.65 + Math.sin(time * 6) * 0.22;
  }
}

function updateOffscreenIndicator() {
  const other = activeVehicle === fireTruck ? excavator : fireTruck;
  tmpVec.copy(other.pos);
  tmpVec.y += 1.2;
  tmpVec.project(camera);

  const inFront = tmpVec.z < 1;
  const onScreen = inFront && Math.abs(tmpVec.x) <= 0.92 && Math.abs(tmpVec.y) <= 0.85;
  if (onScreen) {
    offscreenInd.classList.remove('visible');
    return;
  }

  let nx = tmpVec.x;
  let ny = tmpVec.y;
  if (!inFront) { nx = -nx; ny = -ny; }
  const angle = Math.atan2(ny, nx);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const padX = 48;
  const padTop = 94;
  const padBot = 136;

  // Project onto safe screen edge rectangle
  const cx = w * 0.5;
  const cy = (padTop + (h - padBot)) * 0.5;
  const rx = w * 0.5 - padX;
  const ry = (h - padTop - padBot) * 0.5;
  const cos = Math.cos(angle);
  const sin = -Math.sin(angle); // screen Y down
  const t = Math.min(
    Math.abs(cos) > 0.001 ? rx / Math.abs(cos) : 9999,
    Math.abs(sin) > 0.001 ? ry / Math.abs(sin) : 9999
  );

  offscreenInd.style.left = `${cx + cos * t}px`;
  offscreenInd.style.top = `${cy + sin * t}px`;
  const deg = (Math.atan2(sin, cos) * 180) / Math.PI + 90;
  offscreenArrow.style.transform = `rotate(${deg}deg)`;
  offscreenInd.classList.add('visible');
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  updateDayCycle(dt);
  updateVehicle(fireTruck, dt, time);
  updateVehicle(excavator, dt, time);
  updateZonesAndWorld(dt, time);

  // Smooth isometric follow camera (keeps bottom 30% clean for big buttons)
  const lookAheadX = Math.sin(activeVehicle.heading) * 1.4;
  const lookAheadZ = Math.cos(activeVehicle.heading) * 1.4;
  const targetCamLook = new THREE.Vector3(
    activeVehicle.pos.x + lookAheadX,
    0.4,
    activeVehicle.pos.z + lookAheadZ + 1.8
  );
  camLookTarget.lerp(targetCamLook, Math.min(1, dt * 4.2));
  const desiredCamPos = camLookTarget.clone().add(camOffset);
  camera.position.lerp(desiredCamPos, Math.min(1, dt * 4.2));
  camera.lookAt(camLookTarget);

  updateOffscreenIndicator();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  // Slightly zoom back on narrow portrait phones so the island feels spacious
  const portrait = window.innerHeight > window.innerWidth;
  camOffset.set(0, portrait ? 24.5 : 20.5, portrait ? 25.0 : 21.5);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
});
window.dispatchEvent(new Event('resize'));

animate();
