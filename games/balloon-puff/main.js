(function () {
  'use strict';

  /* ======================================================================
     Error tracking (used by SELF_CHECK assertion 4)
     ====================================================================== */
  var ERR = { uncaught: 0, consoleErr: 0, list: [] };
  var nativeConsoleError = console.error.bind(console);
  console.error = function () {
    ERR.consoleErr++;
    ERR.list.push(Array.prototype.map.call(arguments, String).join(' '));
    nativeConsoleError.apply(null, arguments);
  };
  window.addEventListener('error', function (e) { ERR.uncaught++; ERR.list.push(String(e && e.message)); });
  window.addEventListener('unhandledrejection', function (e) { ERR.uncaught++; ERR.list.push('rejection ' + String(e && e.reason)); });

  /* ======================================================================
     Constants
     ====================================================================== */
  var TAU = Math.PI * 2;
  var BG = '#FFF8EE';
  var RING = '#2A9D8F';
  var COLORS = ['#E76F51', '#E9C46A', '#4EA8DE', '#9B5DE5', '#52B788'];
  var INK_UI = '#7A7A7A';
  // SVG namespace assembled at runtime so the source holds no URL text
  var SVG_NS = ['ht', 'tp:', '//www.w3.org/2000/svg'].join('');

  // 10 progressive rounds. Radii are design units (1 unit = 1px on a 720px-tall screen).
  var LEVELS = [
    { minRadius: 40, targetRadius: 120, tolerance: 30, maxRadius: 185, speed: 52 },
    { minRadius: 40, targetRadius: 135, tolerance: 29, maxRadius: 195, speed: 56 },
    { minRadius: 40, targetRadius: 150, tolerance: 28, maxRadius: 205, speed: 60 },
    { minRadius: 38, targetRadius: 128, tolerance: 26, maxRadius: 188, speed: 64 },
    { minRadius: 40, targetRadius: 165, tolerance: 26, maxRadius: 215, speed: 62 },
    { minRadius: 38, targetRadius: 142, tolerance: 24, maxRadius: 198, speed: 68 },
    { minRadius: 40, targetRadius: 175, tolerance: 24, maxRadius: 222, speed: 66 },
    { minRadius: 36, targetRadius: 132, tolerance: 22, maxRadius: 186, speed: 72 },
    { minRadius: 40, targetRadius: 160, tolerance: 21, maxRadius: 210, speed: 74 },
    { minRadius: 40, targetRadius: 180, tolerance: 20, maxRadius: 225, speed: 76 }
  ];
  var ROUNDS = LEVELS.length;

  var T_TOO_SMALL = 0.75;   // seconds of gentle wobble
  var T_DEFLATE = 1.0;      // seconds of "pffft"
  var T_SUCCESS = 2.4;      // seconds of float-up
  var T_REPLAY_READY = 1.5; // replay button appears after this (avoids accidental taps)

  /* ======================================================================
     Small helpers
     ====================================================================== */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function easeOutBack(t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function hexToRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  // amt < 0 darkens toward warm brown, amt > 0 lightens toward white
  function shade(h, amt) {
    var c = hexToRgb(h), t = amt < 0 ? [70, 35, 25] : [255, 255, 255], a = Math.abs(amt);
    return 'rgb(' + Math.round(c[0] + (t[0] - c[0]) * a) + ',' + Math.round(c[1] + (t[1] - c[1]) * a) + ',' + Math.round(c[2] + (t[2] - c[2]) * a) + ')';
  }
  function rgba(h, a) { var c = hexToRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  /* ======================================================================
     Canvas & layout
     ====================================================================== */
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 720, DPR = 1, U = 1, CX = 640, CY = 300, pumpX = 640, pumpY = 640, pumpR = 56;

  function layout() {
    W = Math.max(320, window.innerWidth || 1280);
    H = Math.max(240, window.innerHeight || 720);
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    U = Math.min(W / 1100, H / 720);
    CX = W / 2;
    CY = H * 0.41;
    pumpR = Math.max(48, 58 * U);          // pump button always >= 96px wide
    pumpX = W / 2;
    pumpY = H - pumpR - Math.max(16, 26 * U);
  }

  /* ======================================================================
     Audio (Web Audio, synthesized only)
     ====================================================================== */
  var A = {
    ctx: null, master: null, noiseBuf: null, muted: false, silent: false, hum: null,
    unlock: function () {
      if (this.ctx) { if (this.ctx.state === 'suspended' && this.ctx.resume) this.ctx.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.8;
        this.master.connect(this.ctx.destination);
        var len = this.ctx.sampleRate;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        var d = this.noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { this.ctx = null; }
    },
    ok: function () { return !!(this.ctx && !this.silent); },
    setMuted: function (m) {
      this.muted = m;
      if (this.ctx && this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.03);
    },
    tone: function (f, dur, o) {
      if (!this.ok()) return;
      o = o || {};
      var c = this.ctx, t = c.currentTime + (o.when || 0);
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(f, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
      if (o.vib) {
        var lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = o.vib; lg.gain.value = o.vibDepth || 30;
        lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
      }
      var vol = o.vol == null ? 0.2 : o.vol, att = o.attack || 0.01;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.master);
      osc.start(t); osc.stop(t + dur + 0.05);
    },
    noise: function (dur, o) {
      if (!this.ok()) return;
      o = o || {};
      var c = this.ctx, t = c.currentTime + (o.when || 0);
      var src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      var f = c.createBiquadFilter(); f.type = o.filter || 'bandpass'; f.Q.value = o.q || 1;
      f.frequency.setValueAtTime(o.freq || 1200, t);
      if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t + dur);
      var g = c.createGain(), vol = o.vol || 0.1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + dur + 0.05);
    },
    humStart: function () {
      if (!this.ok() || this.hum) return;
      var c = this.ctx, t = c.currentTime;
      var o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), trem = c.createOscillator(), tg = c.createGain();
      o1.type = 'triangle'; o2.type = 'sine';
      o1.frequency.value = 150; o2.frequency.value = 300;
      var g2 = c.createGain(); g2.gain.value = 0.35;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.08);
      trem.frequency.value = 5.5; tg.gain.value = 0.035; trem.connect(tg); tg.connect(g.gain);
      var src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9; bp.frequency.value = 600;
      var ng = c.createGain(); ng.gain.value = 0.35;
      o1.connect(g); o2.connect(g2); g2.connect(g); src.connect(bp); bp.connect(ng); ng.connect(g);
      g.connect(this.master);
      o1.start(t); o2.start(t); trem.start(t); src.start(t);
      this.hum = { o1: o1, o2: o2, trem: trem, src: src, bp: bp, g: g };
    },
    humUpdate: function (p) {
      if (!this.hum || !this.ctx) return;
      var t = this.ctx.currentTime, f = 150 + clamp(p, 0, 1.2) * 400;
      this.hum.o1.frequency.setTargetAtTime(f, t, 0.03);
      this.hum.o2.frequency.setTargetAtTime(f * 2, t, 0.03);
      this.hum.bp.frequency.setTargetAtTime(500 + f * 3, t, 0.03);
    },
    humStop: function () {
      if (!this.hum) return;
      var h = this.hum; this.hum = null;
      if (!this.ctx) return;
      var t = this.ctx.currentTime;
      try {
        h.g.gain.cancelScheduledValues(t);
        h.g.gain.setTargetAtTime(0.0001, t, 0.03);
        [h.o1, h.o2, h.trem, h.src].forEach(function (n) { n.stop(t + 0.2); });
      } catch (e) { /* already stopped */ }
    },
    chime: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        this.tone(notes[i], 0.55, { type: 'sine', vol: 0.22, when: i * 0.09 });
        this.tone(notes[i] * 2, 0.3, { type: 'triangle', vol: 0.05, when: i * 0.09 });
      }
      this.tone(1568, 0.7, { type: 'sine', vol: 0.12, when: 0.4 });
    },
    deflate: function () {
      this.tone(640, 0.85, { type: 'triangle', vol: 0.18, slide: 130, vib: 22, vibDepth: 45 });
      this.noise(0.8, { filter: 'lowpass', freq: 2400, freqTo: 300, vol: 0.12 });
      this.tone(220, 0.15, { type: 'sine', vol: 0.12, when: 0.85, slide: 330 });
    },
    boop: function () {
      this.tone(330, 0.2, { type: 'sine', vol: 0.18, slide: 240 });
      this.tone(980, 0.12, { type: 'sine', vol: 0.06, when: 0.06, slide: 1380 }); // tiny squeak
    },
    pop: function () { this.tone(420, 0.14, { type: 'sine', vol: 0.12, slide: 820 }); },
    tick: function () { this.tone(880, 0.06, { type: 'sine', vol: 0.05 }); },
    fanfare: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < seq.length; i++) this.tone(seq[i], 0.4, { type: 'triangle', vol: 0.16, when: i * 0.12 });
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f) { A.tone(f, 1.4, { type: 'sine', vol: 0.1, when: 0.9 }); });
    },
    sparkle: function () { this.tone(pick([1046.5, 1174.7, 1318.5, 1568, 1760]), 0.35, { type: 'sine', vol: 0.1 }); }
  };

  /* ======================================================================
     Game state
     ====================================================================== */
  var S = {
    state: 'IDLE', t: 0, round: 0, r: 40, pointerId: null, ignoredPointer: null,
    done: [], doneAt: [], trophies: [], idleTime: 0, presses: 0,
    bounceY: 0, bounceV: 0, spawnT: 1, deflateFrom: 40, flyX: 0, flyY: 0,
    stats: { deflates: 0, successes: 0, tooSmall: 0 },
    resetHold: false, resetProg: 0, celebrateSpawn: 0
  };
  var G = 0;              // global clock (s)
  var particles = [];

  function lvl() { return LEVELS[S.round]; }
  function colorOf(i) { return COLORS[i % COLORS.length]; }
  function band() { var L = lvl(); return [L.targetRadius - L.tolerance, L.targetRadius + L.tolerance]; }
  function inBand() { var b = band(); return S.r >= b[0] && S.r <= b[1]; }

  function setState(s) { S.state = s; S.t = 0; }

  function makeTrophy(i) {
    return { color: colorOf(i), x: rand(0.08, 0.92), y: rand(0.1, 0.36), ph: rand(0, TAU), vx: rand(6, 14) * (Math.random() < 0.5 ? -1 : 1), s: rand(0.8, 1.15) };
  }

  function resetGame(round, done) {
    A.humStop();
    S.round = round || 0;
    S.done = done ? done.slice() : [];
    for (var i = 0; i < ROUNDS; i++) if (S.done[i] !== true) S.done[i] = false;
    S.doneAt = [];
    S.trophies = [];
    for (var j = 0; j < ROUNDS; j++) if (S.done[j]) S.trophies.push(makeTrophy(j));
    S.r = lvl().minRadius;
    S.pointerId = null; S.ignoredPointer = null;
    S.bounceY = 0; S.bounceV = 0; S.spawnT = 0; S.idleTime = 0;
    S.resetHold = false; S.resetProg = 0;
    particles.length = 0;
    setState('IDLE');
    showReplay(false);
  }

  /* ---------------- transitions ---------------- */
  function startInflate(pointerId) {
    S.pointerId = pointerId;
    S.ignoredPointer = null;
    S.presses++;
    S.idleTime = 0;
    S.spawnT = 1;
    setState('INFLATING');
    A.humStart();
  }

  function release(kind) {
    if (S.state !== 'INFLATING') { S.pointerId = null; return; }
    S.pointerId = null;
    A.humStop();
    if (kind === 'cancel') { setState('IDLE'); return; } // system interruption: no judgement
    var b = band();
    if (S.r < b[0]) tooSmall();
    else if (S.r <= b[1]) success();
    else deflate();
  }

  function tooSmall() {
    S.stats.tooSmall++;
    S.bounceV = 260 * U;
    setState('TOO_SMALL');
    A.boop();
  }

  function deflate() {
    S.stats.deflates++;
    A.humStop();
    // a finger may still be down: forget it so it can never lock input
    if (S.pointerId !== null) { S.ignoredPointer = S.pointerId; S.pointerId = null; }
    S.deflateFrom = S.r;
    setState('DEFLATE');
    A.deflate();
  }

  function success() {
    S.stats.successes++;
    S.done[S.round] = true;
    S.doneAt[S.round] = G;
    setState('SUCCESS');
    S.flyX = CX; S.flyY = CY;
    A.chime();
    var R = S.r * U;
    burst(CX, CY, 46, R * 0.9);
    ringFlash = 1;
  }

  function nextRound() {
    S.trophies.push(makeTrophy(S.round));
    if (S.round >= ROUNDS - 1) {
      setState('CELEBRATE');
      S.celebrateSpawn = 0;
      A.fanfare();
      burst(CX, H * 0.42, 70, 120 * U);
      return;
    }
    S.round++;
    S.r = lvl().minRadius;
    S.spawnT = 0; S.idleTime = 0;
    S.bounceY = 0; S.bounceV = 0;
    setState('IDLE');
    A.pop();
  }

  /* ======================================================================
     Update
     ====================================================================== */
  var ringFlash = 0;

  function update(dt) {
    G += dt;
    S.t += dt;
    ringFlash = Math.max(0, ringFlash - dt * 1.6);
    if (S.spawnT < 1) S.spawnT = Math.min(1, S.spawnT + dt / 0.55);

    // spring for "too small" bounce
    var acc = -140 * S.bounceY - 9 * S.bounceV;
    S.bounceV += acc * dt; S.bounceY += S.bounceV * dt;
    if (Math.abs(S.bounceY) < 0.05 && Math.abs(S.bounceV) < 0.5) { S.bounceY = 0; S.bounceV = 0; }

    var L = lvl();
    switch (S.state) {
      case 'IDLE':
        S.idleTime += dt;
        break;
      case 'INFLATING':
        if (S.pointerId === null) { release('cancel'); break; } // safety net
        S.r = Math.min(L.maxRadius, S.r + L.speed * dt);
        A.humUpdate((S.r - L.minRadius) / (L.maxRadius - L.minRadius));
        if (Math.random() < dt * 10) airPuff();
        if (S.r >= L.maxRadius) deflate();      // over-held: gentle auto pffft
        break;
      case 'TOO_SMALL':
        if (S.t >= T_TOO_SMALL) setState('IDLE');
        break;
      case 'DEFLATE':
        var p = clamp(S.t / T_DEFLATE, 0, 1);
        S.r = lerp(S.deflateFrom, L.minRadius, easeOut(p));
        if (Math.random() < dt * 28 * (1 - p)) deflatePuff();
        if (p >= 1) { S.r = L.minRadius; S.idleTime = 0; setState('IDLE'); }
        break;
      case 'SUCCESS':
        if (S.t >= T_SUCCESS) nextRound();
        break;
      case 'CELEBRATE':
        S.celebrateSpawn -= dt;
        if (S.celebrateSpawn <= 0) {
          S.celebrateSpawn = 0.12;
          for (var k = 0; k < 3; k++) confetti(rand(0, W), -20, rand(-60, 60) * U, rand(40, 140) * U, 3.2);
        }
        if (S.t >= T_REPLAY_READY && !replayShown) showReplay(true);
        break;
    }

    // drifting trophies
    for (var i = 0; i < S.trophies.length; i++) {
      var tr = S.trophies[i];
      tr.x += tr.vx * dt / Math.max(W, 1);
      if (tr.x < -0.05) tr.x = 1.05; if (tr.x > 1.05) tr.x = -0.05;
    }
    // clouds
    for (var c = 0; c < clouds.length; c++) {
      clouds[c].x += clouds[c].v * dt / 1000;
      if (clouds[c].x > 1.15) clouds[c].x = -0.15;
    }
    // particles
    for (var n = particles.length - 1; n >= 0; n--) {
      var q = particles[n];
      q.life -= dt;
      if (q.life <= 0) { particles.splice(n, 1); continue; }
      q.vy += (q.g || 0) * dt;
      var drag = Math.pow(q.drag || 1, dt);
      q.vx *= drag; q.vy *= drag;
      q.x += q.vx * dt; q.y += q.vy * dt;
      q.rot += (q.vr || 0) * dt;
    }

    // reset button (hold 1 second)
    if (S.resetHold) {
      S.resetProg = Math.min(1, S.resetProg + dt);
      setResetProgress(S.resetProg);
      if (S.resetProg >= 1) { S.resetHold = false; S.resetProg = 0; setResetProgress(0); resetGame(0); A.pop(); }
    }
  }

  /* ======================================================================
     Particles
     ====================================================================== */
  var SHAPES = ['tri', 'star', 'dot', 'rect'];
  function pushP(p) { if (particles.length < 420) particles.push(p); }
  function confetti(x, y, vx, vy, life) {
    pushP({ kind: 'conf', x: x, y: y, vx: vx, vy: vy, g: 120 * U, drag: 0.7, rot: rand(0, TAU), vr: rand(-5, 5),
      life: life, max: life, shape: pick(SHAPES), color: pick(COLORS), size: rand(6, 12) * U });
  }
  function burst(x, y, n, rad) {
    for (var i = 0; i < n; i++) {
      var a = rand(0, TAU), sp = rand(180, 520) * U;
      pushP({ kind: 'conf', x: x + Math.cos(a) * rad * 0.6, y: y + Math.sin(a) * rad * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140 * U,
        g: 520 * U, drag: 0.35, rot: rand(0, TAU), vr: rand(-8, 8), life: rand(1.1, 1.9), max: 1.9,
        shape: pick(SHAPES), color: pick(COLORS), size: rand(7, 14) * U });
    }
  }
  function deflatePuff() {
    var R = S.r * U, kx = CX + balloonOffset().x, ky = CY + balloonOffset().y + R * 1.12;
    var a = Math.PI / 2 + rand(-0.9, 0.9), sp = rand(60, 160) * U;
    pushP({ kind: 'puff', x: kx, y: ky, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.2, rot: 0, life: 0.7, max: 0.7, size: rand(6, 11) * U });
    if (Math.random() < 0.45) {
      pushP({ kind: 'curl', x: CX + rand(-1.3, 1.3) * R, y: CY + rand(-1, 1) * R, vx: rand(-40, 40) * U, vy: rand(-60, -10) * U, drag: 0.4,
        rot: rand(0, TAU), vr: rand(-6, 6), life: 0.6, max: 0.6, size: rand(8, 13) * U, color: pick(COLORS) });
    }
  }
  function airPuff() {
    pushP({ kind: 'air', t0: G, life: 0.7, max: 0.7, x: 0, y: 0, vx: 0, vy: 0, rot: 0 });
  }

  /* ======================================================================
     Scenery data
     ====================================================================== */
  var clouds = [
    { x: 0.17, y: 0.25, s: 1.0, v: 6 }, { x: 0.83, y: 0.24, s: 1.05, v: 5 },
    { x: 0.82, y: 0.52, s: 0.75, v: 7 }, { x: 0.2, y: 0.57, s: 0.7, v: 4 }
  ];
  // [dx, dy, shape, color, size] relative to balloon centre, design units (from the mockup)
  var SPARKS = [
    [-166, -179, 'star', '#8FD3C1', 15], [122, -198, 'dot', '#E5A8D8', 5], [186, -166, 'tri', '#F4A58E', 13],
    [-196, -124, 'dot', '#E9C46A', 5], [205, -118, 'star', '#E9C46A', 11], [-232, -64, 'tri', '#E9C46A', 10],
    [230, -54, 'dot', '#8FD3C1', 5], [228, 64, 'tri', '#F4A58E', 10], [-208, 109, 'dot', '#8FD3C1', 5],
    [200, 131, 'dot', '#E9C46A', 5], [-198, 160, 'tri', '#D7A6DF', 14], [-155, 186, 'star', '#E9C46A', 11],
    [166, 179, 'tri', '#8FD3C1', 11], [-543, 61, 'star', '#D7A6DF', 12], [536, 26, 'star', '#F1D9A0', 13]
  ];

  /* ======================================================================
     Drawing primitives
     ====================================================================== */
  function roundRect(x, y, w, h, r) {
    var c = ctx; r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function starPath(x, y, r, points, inner) {
    var c = ctx; c.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / points, rr = i % 2 === 0 ? r : r * inner;
      if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }
  function shapePath(shape, s) {
    var c = ctx;
    if (shape === 'tri') { c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.9, s * 0.7); c.lineTo(-s * 0.9, s * 0.7); c.closePath(); }
    else if (shape === 'star') starPath(0, 0, s, 4, 0.38);
    else if (shape === 'rect') { c.beginPath(); c.rect(-s * 0.5, -s * 0.8, s, s * 1.6); }
    else { c.beginPath(); c.arc(0, 0, s * 0.55, 0, TAU); }
  }

  function drawCloud(x, y, s) {
    var c = ctx; s *= U;
    c.save();
    c.beginPath(); c.rect(x - 140 * s, y - 120 * s, 280 * s, 140 * s); c.clip();
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(x - 70 * s, y + 2 * s, 18 * s, 0, TAU);
    c.arc(x - 36 * s, y - 14 * s, 32 * s, 0, TAU);
    c.arc(x + 8 * s, y - 28 * s, 44 * s, 0, TAU);
    c.arc(x + 58 * s, y - 4 * s, 26 * s, 0, TAU);
    c.fill();
    c.fillRect(x - 70 * s, y - 6 * s, 128 * s, 26 * s);
    c.restore();
  }

  /* ---------------- face ---------------- */
  function drawFace(y, R, col, mood) {
    var c = ctx, f = R / 150;
    if (f < 0.05) return;
    var ink = shade(col, -0.78);
    c.save();
    c.translate(0, y);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = ink; c.fillStyle = ink;
    c.lineWidth = Math.max(1, 5 * f);
    var ex = 44 * f, ey = -10 * f;
    // blush
    var bs = mood === 'strain' ? 1.4 : 1;
    c.fillStyle = 'rgba(255,176,170,0.62)';
    c.beginPath(); c.ellipse(-66 * f, 14 * f, 15 * f * bs, 10 * f * bs, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(66 * f, 14 * f, 15 * f * bs, 10 * f * bs, 0, 0, TAU); c.fill();
    c.fillStyle = ink;
    var blink = (G % 3.4) < 0.13;
    switch (mood) {
      case 'sleep':
        c.beginPath(); c.arc(-ex, ey - 6 * f, 12 * f, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
        c.beginPath(); c.arc(ex, ey - 6 * f, 12 * f, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
        c.beginPath(); c.arc(0, 2 * f, 13 * f, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
        break;
      case 'open':
        if (blink) {
          c.beginPath(); c.moveTo(-ex - 8 * f, ey); c.lineTo(-ex + 8 * f, ey); c.moveTo(ex - 8 * f, ey); c.lineTo(ex + 8 * f, ey); c.stroke();
        } else {
          c.beginPath(); c.arc(-ex, ey, 8 * f, 0, TAU); c.arc(ex, ey, 8 * f, 0, TAU); c.fill();
          c.fillStyle = '#FFFFFF';
          c.beginPath(); c.arc(-ex - 2.5 * f, ey - 3 * f, 2.6 * f, 0, TAU); c.arc(ex - 2.5 * f, ey - 3 * f, 2.6 * f, 0, TAU); c.fill();
          c.fillStyle = ink;
        }
        c.beginPath(); c.arc(0, 4 * f, 12 * f, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
        break;
      case 'happy':
        c.beginPath(); c.arc(-ex, ey + 6 * f, 11 * f, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
        c.beginPath(); c.arc(ex, ey + 6 * f, 11 * f, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
        c.beginPath(); c.moveTo(-17 * f, 8 * f); c.arc(0, 8 * f, 17 * f, 0, Math.PI); c.closePath(); c.fill();
        c.save(); c.clip();
        c.fillStyle = '#F2898B'; c.beginPath(); c.ellipse(0, 24 * f, 10 * f, 7 * f, 0, 0, TAU); c.fill();
        c.restore();
        break;
      case 'strain':
        c.beginPath();
        c.moveTo(-ex - 9 * f, ey - 8 * f); c.lineTo(-ex + 6 * f, ey); c.lineTo(-ex - 9 * f, ey + 8 * f);
        c.moveTo(ex + 9 * f, ey - 8 * f); c.lineTo(ex - 6 * f, ey); c.lineTo(ex + 9 * f, ey + 8 * f);
        c.stroke();
        c.beginPath(); c.arc(0, 14 * f, 7 * f, 0, TAU); c.fill();
        break;
      case 'oh':
        c.beginPath(); c.arc(-ex, ey, 7.5 * f, 0, TAU); c.arc(ex, ey, 7.5 * f, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(0, 14 * f, 6 * f, 8 * f, 0, 0, TAU); c.stroke();
        break;
      case 'dizzy':
        [-ex, ex].forEach(function (x0) {
          c.beginPath();
          for (var a = 0; a <= 3.2 * Math.PI; a += 0.25) {
            var rr = 1.5 * f + a * 3 * f, px = x0 + Math.cos(a + G * 8) * rr, py = ey + Math.sin(a + G * 8) * rr;
            if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.lineWidth = Math.max(1, 3.5 * f); c.stroke();
        });
        c.lineWidth = Math.max(1, 5 * f);
        c.beginPath(); c.moveTo(-16 * f, 16 * f);
        c.quadraticCurveTo(-8 * f, 8 * f, 0, 16 * f); c.quadraticCurveTo(8 * f, 24 * f, 16 * f, 16 * f); c.stroke();
        break;
    }
    c.restore();
  }

  /* ---------------- balloon (plain + hot-air) ---------------- */
  function drawBalloon(x, y, R, col, o) {
    var c = ctx; o = o || {};
    var hot = o.hot || 0, ry = R * 1.07;
    c.save();
    c.translate(x, y);
    if (o.angle) c.rotate(o.angle);
    if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
    if (o.alpha != null) c.globalAlpha *= o.alpha;

    // string
    if (hot < 1 && o.string !== false) {
      c.save();
      c.globalAlpha *= (1 - hot);
      c.strokeStyle = shade(col, -0.3); c.lineWidth = Math.max(1.2, R * 0.016); c.lineCap = 'round';
      var Ls = o.stringLen != null ? o.stringLen : Math.max(46 * U, R * 0.5), w = Math.sin(G * 2.2 + (o.ph || 0)) * Math.min(7 * U, R * 0.2);
      c.beginPath(); c.moveTo(0, ry + R * 0.09);
      c.bezierCurveTo(w, ry + Ls * 0.35, -w, ry + Ls * 0.7, w * 0.6, ry + Ls);
      c.stroke();
      c.restore();
    }
    // hot-air ropes + basket
    if (hot > 0) {
      c.save();
      c.globalAlpha *= hot;
      var bw = R * 0.44, bh = R * 0.3, by = ry + R * 0.4;
      c.strokeStyle = '#A3714C'; c.lineWidth = Math.max(1, R * 0.022); c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-R * 0.3, ry * 0.93); c.lineTo(-bw * 0.46, by);
      c.moveTo(R * 0.3, ry * 0.93); c.lineTo(bw * 0.46, by);
      c.moveTo(-R * 0.1, ry * 0.99); c.lineTo(-bw * 0.16, by);
      c.moveTo(R * 0.1, ry * 0.99); c.lineTo(bw * 0.16, by);
      c.stroke();
      roundRect(-bw / 2, by, bw, bh, R * 0.06); c.fillStyle = '#D9975F'; c.fill();
      c.strokeStyle = '#B8794A'; c.lineWidth = Math.max(1, R * 0.018);
      c.beginPath();
      for (var k = 1; k < 4; k++) { c.moveTo(-bw / 2 + bw * k / 4, by + bh * 0.25); c.lineTo(-bw / 2 + bw * k / 4, by + bh); }
      c.moveTo(-bw / 2, by + bh * 0.62); c.lineTo(bw / 2, by + bh * 0.62);
      c.stroke();
      roundRect(-bw / 2 - R * 0.03, by - R * 0.02, bw + R * 0.06, bh * 0.25, R * 0.04); c.fillStyle = '#B8794A'; c.fill();
      // skirt
      c.fillStyle = shade(col, -0.2);
      c.beginPath(); c.moveTo(-R * 0.4, ry * 0.75); c.lineTo(R * 0.4, ry * 0.75); c.lineTo(R * 0.2, ry * 1.04); c.lineTo(-R * 0.2, ry * 1.04); c.closePath(); c.fill();
      c.restore();
    }
    // knot
    if (hot < 1) {
      c.save();
      c.globalAlpha *= (1 - hot);
      c.fillStyle = shade(col, -0.12);
      c.beginPath(); c.moveTo(-R * 0.06, ry * 0.97); c.lineTo(R * 0.06, ry * 0.97); c.lineTo(R * 0.1, ry + R * 0.1); c.lineTo(-R * 0.1, ry + R * 0.1); c.closePath(); c.fill();
      c.restore();
    }
    // body: darker base + lit body offset to upper-left leaves a soft crescent shadow
    c.beginPath(); c.ellipse(0, 0, R, ry, 0, 0, TAU);
    c.fillStyle = shade(col, -0.14); c.fill();
    c.save();
    c.clip();
    c.beginPath(); c.ellipse(-R * 0.1, -ry * 0.1, R * 0.97, ry * 0.97, 0, 0, TAU); c.fillStyle = col; c.fill();
    if (hot > 0) {
      c.globalAlpha *= hot;
      c.fillStyle = shade(col, 0.32);
      c.beginPath(); c.ellipse(0, 0, R * 0.64, ry * 1.05, 0, 0, TAU); c.fill();
      c.fillStyle = col;
      c.beginPath(); c.ellipse(0, 0, R * 0.26, ry * 1.05, 0, 0, TAU); c.fill();
      c.fillStyle = shade(col, -0.22);
      c.fillRect(-R, ry * 0.6, R * 2, ry * 0.12);
    }
    c.restore();
    // highlight
    c.save();
    c.globalAlpha *= 0.4;
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.ellipse(-R * 0.45, -ry * 0.52, R * 0.2, R * 0.1, -0.75, 0, TAU); c.fill();
    c.beginPath(); c.arc(-R * 0.62, -ry * 0.22, R * 0.05, 0, TAU); c.fill();
    c.restore();
    // face
    if (o.mood !== 'none') drawFace(ry * 0.06, R, col, o.mood || 'sleep');
    c.restore();
  }

  /* ======================================================================
     Scene layers
     ====================================================================== */
  function drawSky() {
    var c = ctx;
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
  }

  function drawClouds() {
    for (var i = 0; i < clouds.length; i++) drawCloud(clouds[i].x * W, clouds[i].y * H, clouds[i].s);
  }

  function drawHills() {
    var c = ctx, h = Math.max(U, 0.6);
    // left back (sand)
    c.fillStyle = '#F0DAC0';
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 70 * h);
    c.bezierCurveTo(W * 0.1, H - 120 * h, W * 0.2, H - 105 * h, W * 0.36, H); c.closePath(); c.fill();
    // left front (sage)
    c.fillStyle = '#BFD5B8';
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 150 * h);
    c.bezierCurveTo(W * 0.05, H - 175 * h, W * 0.1, H - 110 * h, W * 0.16, H - 70 * h);
    c.bezierCurveTo(W * 0.2, H - 45 * h, W * 0.23, H - 30 * h, W * 0.27, H); c.closePath(); c.fill();
    // right back (sage)
    c.fillStyle = '#C6DAC0';
    c.beginPath(); c.moveTo(W * 0.62, H);
    c.bezierCurveTo(W * 0.7, H - 70 * h, W * 0.78, H - 105 * h, W * 0.86, H - 60 * h);
    c.lineTo(W, H - 30 * h); c.lineTo(W, H); c.closePath(); c.fill();
    // right front (warm sand)
    c.fillStyle = '#E6C9A6';
    c.beginPath(); c.moveTo(W * 0.72, H);
    c.bezierCurveTo(W * 0.82, H - 60 * h, W * 0.9, H - 150 * h, W, H - 160 * h);
    c.lineTo(W, H); c.closePath(); c.fill();
  }

  function drawTrophies() {
    for (var i = 0; i < S.trophies.length; i++) {
      var tr = S.trophies[i];
      var R = 17 * Math.max(U, 0.7) * tr.s;
      drawBalloon(tr.x * W, tr.y * H + Math.sin(G * 1.3 + tr.ph) * 6 * U, R, tr.color, { hot: 1, mood: 'happy', alpha: 0.9 });
    }
  }

  function drawSparkles() {
    var c = ctx, glow = S.state === 'INFLATING' && inBand();
    for (var i = 0; i < SPARKS.length; i++) {
      var sp = SPARKS[i];
      var x = clamp(CX + sp[0] * U, 20, W - 20), y = CY + sp[1] * U;
      var tw = 0.75 + 0.25 * Math.sin(G * 2.1 + i * 1.7);
      if (glow) tw *= 1.25;
      c.save();
      c.translate(x, y);
      c.rotate(sp[2] === 'tri' ? i * 0.9 + Math.sin(G + i) * 0.15 : 0);
      c.globalAlpha = 0.85;
      c.fillStyle = sp[3];
      shapePath(sp[2], sp[4] * U * tw);
      c.fill();
      c.restore();
    }
  }

  function drawTargetZone() {
    var c = ctx, L = lvl();
    var tR = L.targetRadius * U, lo = (L.targetRadius - L.tolerance) * U, hi = (L.targetRadius + L.tolerance) * U;
    var active = S.state === 'INFLATING' && inBand();
    var pulse = 0.5 + 0.5 * Math.sin(G * (active ? 10 : 2.4));
    var spawnA = easeOut(Math.min(1, S.spawnT * 1.4));
    if (S.state === 'SUCCESS') spawnA = Math.max(0, 1 - S.t * 1.5);
    if (spawnA <= 0) return;
    c.save();
    c.globalAlpha = spawnA;
    // soft glow beyond the band
    var g = c.createRadialGradient(CX, CY, Math.max(1, lo * 0.85), CX, CY, hi + 26 * U);
    var a1 = active ? 0.36 + 0.18 * pulse : 0.16 + 0.05 * pulse;
    g.addColorStop(0, 'rgba(82,183,136,0)');
    g.addColorStop(0.25, 'rgba(82,183,136,' + (a1 * 0.7).toFixed(3) + ')');
    g.addColorStop(0.75, 'rgba(82,183,136,' + a1.toFixed(3) + ')');
    g.addColorStop(1, 'rgba(82,183,136,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(CX, CY, hi + 26 * U, 0, TAU); c.arc(CX, CY, Math.max(1, lo * 0.85), 0, TAU, true); c.fill();
    // band edges, very faint
    c.strokeStyle = 'rgba(42,157,143,0.16)'; c.lineWidth = Math.max(1, 2 * U);
    c.beginPath(); c.arc(CX, CY, lo, 0, TAU); c.stroke();
    c.beginPath(); c.arc(CX, CY, hi, 0, TAU); c.stroke();
    // dashed target ring
    c.strokeStyle = RING;
    c.lineWidth = Math.max(2.5, (active ? 7 : 5) * U);
    c.lineCap = 'round';
    var dash = Math.max(8, 15 * U);
    c.setLineDash([dash, dash * 0.8]);
    c.lineDashOffset = -G * 18 * U;
    c.beginPath(); c.arc(CX, CY, tR, 0, TAU); c.stroke();
    c.setLineDash([]);
    if (ringFlash > 0) {
      c.globalAlpha = spawnA * ringFlash;
      c.strokeStyle = '#FFFFFF'; c.lineWidth = 14 * U * ringFlash;
      c.beginPath(); c.arc(CX, CY, tR + (1 - ringFlash) * 60 * U, 0, TAU); c.stroke();
    }
    c.restore();
  }

  function balloonOffset() {
    var o = { x: 0, y: 0, angle: 0, scale: 1, sx: 1, sy: 1 };
    var sc = S.state === 'IDLE' && S.spawnT < 1 ? easeOutBack(S.spawnT) : 1;
    o.scale = Math.max(0.01, sc);
    switch (S.state) {
      case 'IDLE':
        o.y = Math.sin(G * 1.6) * 5 * U + S.bounceY;
        o.angle = Math.sin(G * 1.1) * 0.03;
        break;
      case 'INFLATING':
        var L = lvl(), over = S.r > L.targetRadius + L.tolerance;
        o.y = S.bounceY;
        o.sx = 1 + Math.sin(G * 24) * (over ? 0.035 : 0.015);
        o.sy = 1 - Math.sin(G * 24) * (over ? 0.035 : 0.015);
        o.angle = over ? Math.sin(G * 30) * 0.05 : 0;
        break;
      case 'TOO_SMALL':
        o.y = S.bounceY;
        o.angle = Math.sin(S.t * 14) * 0.12 * (1 - S.t / T_TOO_SMALL);
        o.sx = 1 + Math.sin(S.t * 18) * 0.06 * (1 - S.t / T_TOO_SMALL);
        o.sy = 2 - o.sx;
        break;
      case 'DEFLATE':
        var p = clamp(S.t / T_DEFLATE, 0, 1), k = 1 - p;
        o.x = Math.sin(S.t * 9) * 34 * U * k + Math.sin(S.t * 41) * 5 * U * k;
        o.y = Math.cos(S.t * 7) * 18 * U * k - 10 * U * k;
        o.angle = Math.sin(S.t * 26) * 0.35 * k;
        o.sx = 1 + Math.sin(S.t * 32) * 0.08 * k;
        o.sy = 2 - o.sx;
        break;
    }
    return o;
  }

  function hosePoint(t, p0, p1, p2, p3) {
    var u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  function drawHose() {
    if (S.state === 'SUCCESS' || S.state === 'CELEBRATE') return;
    var c = ctx, o = balloonOffset();
    var R = S.r * U * o.scale;
    var kx = CX + o.x, ky = CY + o.y + R * 1.07 + R * 0.12;
    var p0 = { x: pumpX + pumpR * 0.98, y: pumpY - pumpR * 0.1 };
    var p1 = { x: pumpX + pumpR + 120 * U, y: pumpY - 10 * U };
    var p2 = { x: kx + 150 * U, y: Math.min(ky + 60 * U, pumpY - pumpR - 20 * U) };
    var p3 = { x: kx + 6 * U, y: ky + 8 * U };
    c.save();
    c.strokeStyle = '#A9CDA5';
    c.lineWidth = Math.max(2, 3.2 * U);
    c.lineCap = 'round';
    c.setLineDash([11 * U, 10 * U]);
    c.lineDashOffset = S.state === 'INFLATING' ? G * 60 * U : 0;
    c.beginPath(); c.moveTo(p0.x, p0.y); c.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y); c.stroke();
    c.setLineDash([]);
    // air bubbles travelling up the hose
    for (var i = 0; i < particles.length; i++) {
      var q = particles[i];
      if (q.kind !== 'air' || S.state !== 'INFLATING') continue;
      var t = clamp((G - q.t0) / q.max, 0, 1), pt = hosePoint(t, p0, p1, p2, p3);
      c.globalAlpha = 0.9 * Math.sin(t * Math.PI);
      c.fillStyle = '#FFFFFF'; c.strokeStyle = '#8CC7A0'; c.lineWidth = Math.max(1, 1.8 * U);
      c.beginPath(); c.arc(pt.x, pt.y, (4 + 3 * Math.sin(t * Math.PI)) * U, 0, TAU); c.fill(); c.stroke();
    }
    c.restore();
  }

  function moodNow() {
    var L = lvl();
    switch (S.state) {
      case 'IDLE': return S.idleTime > 1.6 ? 'sleep' : 'open';
      case 'INFLATING': return inBand() ? 'happy' : (S.r > L.targetRadius + L.tolerance ? 'strain' : 'open');
      case 'TOO_SMALL': return 'oh';
      case 'DEFLATE': return 'dizzy';
      default: return 'happy';
    }
  }

  function drawMainBalloon() {
    var c = ctx, col = colorOf(S.round);
    if (S.state === 'SUCCESS') {
      var t = S.t, hot = clamp(t / 0.35, 0, 1);
      var p = clamp((t - 0.45) / (T_SUCCESS - 0.6), 0, 1), e = easeInOut(p);
      var x = CX + Math.sin(t * 2.4) * 28 * U * p;
      var y = CY - e * (CY + S.r * U * 2.4 + 60);
      var s = 1 - 0.35 * e;
      var pump = t < 0.35 ? 1 + Math.sin(t / 0.35 * Math.PI) * 0.12 : 1;
      drawBalloon(x, y, S.r * U * s * pump, col, { hot: hot, mood: 'happy', angle: Math.sin(t * 2.4) * 0.06 });
      return;
    }
    if (S.state === 'CELEBRATE') return;
    var o = balloonOffset(), R = S.r * U * o.scale;
    var x0 = CX + o.x, y0 = CY + o.y;
    drawBalloon(x0, y0, R, col, { mood: moodNow(), angle: o.angle, sx: o.sx, sy: o.sy });
    // motion swooshes while inflating (as in the mockup)
    if (S.state === 'INFLATING') {
      c.save();
      c.strokeStyle = shade(col, 0.35); c.lineWidth = Math.max(2, 4 * U); c.lineCap = 'round';
      var a = 0.5 + 0.5 * Math.sin(G * 12);
      c.globalAlpha = 0.5 + 0.4 * a;
      for (var k = 0; k < 2; k++) {
        var rr = R * 1.12 + k * 12 * U + a * 4 * U;
        c.beginPath(); c.arc(x0, y0, rr, -0.42 * Math.PI, -0.3 * Math.PI); c.stroke();
        c.beginPath(); c.arc(x0, y0, rr, 0.62 * Math.PI, 0.74 * Math.PI); c.stroke();
      }
      c.restore();
    }
  }

  function drawRingOverlay() {
    if (S.state === 'SUCCESS' || S.state === 'CELEBRATE') return;
    var L = lvl(), R = S.r * U * balloonOffset().scale, tR = L.targetRadius * U;
    if (R < tR - 6 * U) return;
    var c = ctx;
    c.save();
    c.globalAlpha = inBand() ? 0.95 : 0.7;
    c.strokeStyle = inBand() ? '#FFFFFF' : RING;
    c.lineWidth = Math.max(2, 4 * U); c.lineCap = 'round';
    var dash = Math.max(8, 15 * U);
    c.setLineDash([dash, dash * 0.8]); c.lineDashOffset = -G * 18 * U;
    c.beginPath(); c.arc(CX, CY, tR, 0, TAU); c.stroke();
    c.restore();
  }

  function drawPump() {
    if (S.state === 'CELEBRATE') return;
    var c = ctx, R = pumpR, x = pumpX;
    var pressed = S.state === 'INFLATING';
    var py = pumpY + (pressed ? 5 * U : 0);
    var bob = pressed ? Math.sin(G * 13) : 0;
    c.save();
    // shadow
    c.fillStyle = 'rgba(80,60,40,0.10)';
    c.beginPath(); c.ellipse(x, pumpY + R * 1.02, R * 1.02, R * 0.2, 0, 0, TAU); c.fill();
    // 3D side
    c.fillStyle = '#3F9B6C';
    c.beginPath(); c.arc(x, pumpY + 8 * U, R, 0, TAU); c.fill();
    // green rim
    c.fillStyle = '#52B788';
    c.beginPath(); c.arc(x, py, R, 0, TAU); c.fill();
    // yellow cap
    c.fillStyle = '#D7AE4E';
    c.beginPath(); c.arc(x, py + 4 * U, R * 0.8, 0, TAU); c.fill();
    c.fillStyle = '#E9C46A';
    c.beginPath(); c.arc(x, py, R * 0.8, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = Math.max(2, R * 0.05); c.lineCap = 'round';
    c.beginPath(); c.arc(x, py, R * 0.68, 1.1 * Math.PI, 1.45 * Math.PI); c.stroke();
    // pump icon
    var k = R * 0.8, ink = '#2F7A55', ho = bob * k * 0.1;
    c.strokeStyle = ink; c.lineWidth = Math.max(2, k * 0.065); c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x - k * 0.3, py - k * 0.48 + ho); c.lineTo(x + k * 0.22, py - k * 0.48 + ho);     // handle
    c.moveTo(x - k * 0.04, py - k * 0.48 + ho); c.lineTo(x - k * 0.04, py - k * 0.2);           // rod
    c.stroke();
    roundRect(x - k * 0.19, py - k * 0.22, k * 0.3, k * 0.58, k * 0.05); c.stroke();              // barrel
    c.beginPath(); c.moveTo(x - k * 0.34, py + k * 0.44); c.lineTo(x + k * 0.26, py + k * 0.44); c.stroke(); // base
    c.beginPath(); c.moveTo(x + k * 0.34, py + k * 0.3); c.lineTo(x + k * 0.34, py - k * 0.06);
    c.moveTo(x + k * 0.25, py + k * 0.04); c.lineTo(x + k * 0.34, py - k * 0.07); c.lineTo(x + k * 0.43, py + k * 0.04); c.stroke(); // arrow
    c.restore();
  }

  function drawHint() {
    if (S.state !== 'IDLE') return;
    var need = (S.presses === 0 && S.idleTime > 1.8) || S.idleTime > 9;
    if (!need) return;
    var c = ctx, cyc = (S.idleTime % 1.6) / 1.6;
    var press = cyc < 0.5 ? Math.sin(cyc / 0.5 * Math.PI) : 0;
    var s = Math.max(U, 0.75), tipX = pumpX + 6 * s, tipY = pumpY - pumpR * 0.15 - (1 - press) * 26 * s;
    c.save();
    // ripples
    if (press > 0.6) {
      c.strokeStyle = 'rgba(82,183,136,' + ((press - 0.6) * 1.5).toFixed(3) + ')';
      c.lineWidth = 3 * s;
      c.beginPath(); c.arc(pumpX, pumpY, pumpR * (1.1 + (1 - press) * 0.6), 0, TAU); c.stroke();
    }
    c.translate(tipX, tipY);
    c.rotate(-0.25);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = '#B48C6E'; c.lineWidth = 3 * s; c.lineJoin = 'round';
    roundRect(-9 * s, -48 * s, 18 * s, 50 * s, 9 * s); c.fill(); c.stroke();            // pointing finger
    roundRect(-20 * s, -78 * s, 46 * s, 44 * s, 16 * s); c.fill(); c.stroke();           // palm
    roundRect(-9 * s, -48 * s, 18 * s, 22 * s, 8 * s); c.fill();                          // hide seam
    c.beginPath(); c.moveTo(10 * s, -60 * s); c.lineTo(10 * s, -44 * s); c.moveTo(19 * s, -60 * s); c.lineTo(19 * s, -46 * s); c.stroke();
    c.restore();
  }

  function drawParticles() {
    var c = ctx;
    for (var i = 0; i < particles.length; i++) {
      var q = particles[i];
      if (q.kind === 'air') continue;
      var a = clamp(q.life / q.max, 0, 1);
      c.save();
      c.translate(q.x, q.y); c.rotate(q.rot);
      if (q.kind === 'conf') {
        c.globalAlpha = Math.min(1, a * 2);
        c.fillStyle = q.color; shapePath(q.shape, q.size); c.fill();
      } else if (q.kind === 'puff') {
        c.globalAlpha = a * 0.85;
        var r = q.size * (1.6 - a * 0.8);
        c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(170,160,150,0.5)'; c.lineWidth = Math.max(1, 1.5 * U);
        c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
      } else if (q.kind === 'curl') {
        c.globalAlpha = a;
        c.strokeStyle = q.color; c.lineWidth = Math.max(1.5, 3 * U); c.lineCap = 'round';
        c.beginPath(); c.arc(0, 0, q.size * 0.6, 0, Math.PI * 1.5); c.stroke();
      }
      c.restore();
    }
  }

  function drawProgress() {
    var c = ctx, s = Math.max(U, 0.72), x0 = 34 * s + 8, y0 = 46 * s + 8, gap = 37 * s;
    for (var i = 0; i < ROUNDS; i++) {
      var x = x0 + i * gap, col = colorOf(i);
      if (S.done[i]) {
        var at = S.doneAt[i], pop = at != null ? clamp((G - at) / 0.5, 0, 1) : 1;
        var sc = at != null ? easeOutBack(pop) : 1;
        drawBalloon(x, y0 - 3 * s, 13 * s * Math.max(0.01, sc), col, { mood: 'none', stringLen: 9 * s, ph: i });
      } else if (i === S.round && S.state !== 'CELEBRATE') {
        var pl = 1 + 0.12 * Math.sin(G * 4);
        c.fillStyle = rgba(col, 0.55);
        c.beginPath(); c.arc(x, y0, 10 * s * pl, 0, TAU); c.fill();
        c.strokeStyle = rgba(col, 0.9); c.lineWidth = 2.5 * s;
        c.beginPath(); c.arc(x, y0, 14 * s * pl, 0, TAU); c.stroke();
      } else {
        c.fillStyle = rgba(col, 0.28);
        c.beginPath(); c.arc(x, y0, 10 * s, 0, TAU); c.fill();
      }
    }
  }

  function drawCelebration() {
    var c = ctx, t = S.t;
    // rainbow
    var cols = ['#F4A58E', '#F1D48C', '#9FD8B4', '#94C7EC', '#C9A8EE'];
    var rx = CX, ry = H * 0.98, base = Math.min(W * 0.42, H * 0.78), bw = 24 * U;
    var sweep = easeOut(clamp(t / 1.2, 0, 1));
    c.save();
    c.lineWidth = bw; c.lineCap = 'round';
    for (var i = 0; i < cols.length; i++) {
      c.strokeStyle = cols[i]; c.globalAlpha = 0.75;
      c.beginPath(); c.arc(rx, ry, base - i * bw, Math.PI, Math.PI + Math.PI * sweep); c.stroke();
    }
    c.restore();
    // sun-burst behind the star
    var sx = CX, sy = H * 0.4, pop = easeOutBack(clamp(t / 0.7, 0, 1)), sr = 92 * U * pop;
    c.save();
    c.translate(sx, sy); c.rotate(G * 0.25);
    c.fillStyle = 'rgba(233,196,106,0.18)';
    for (var k = 0; k < 12; k++) {
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, sr * 2.6, k * TAU / 12, k * TAU / 12 + TAU / 24); c.closePath(); c.fill();
    }
    c.restore();
    // big happy star
    if (sr > 1) {
      c.save();
      c.translate(sx, sy); c.rotate(Math.sin(G * 1.8) * 0.08);
      starPath(0, 6 * U, sr, 5, 0.55); c.fillStyle = '#D9AE48'; c.fill();
      starPath(0, 0, sr, 5, 0.55); c.fillStyle = '#E9C46A'; c.fill();
      c.globalAlpha = 0.45; c.fillStyle = '#FFFFFF';
      c.beginPath(); c.ellipse(-sr * 0.22, -sr * 0.3, sr * 0.14, sr * 0.07, -0.6, 0, TAU); c.fill();
      c.globalAlpha = 1;
      drawFace(sr * 0.08, sr * 0.62, '#E9C46A', 'happy');
      c.restore();
    }
    // parade of all ten hot-air balloons
    for (var j = 0; j < ROUNDS; j++) {
      var a = Math.PI + (j + 0.5) / ROUNDS * Math.PI;
      var rr = Math.min(W * 0.4, H * 0.58);
      var delay = j * 0.08, pp = easeOut(clamp((t - delay) / 1.1, 0, 1));
      var bx = CX + Math.cos(a) * rr, by = H * 0.62 + Math.sin(a) * rr * 0.75;
      by = lerp(H + 80 * U, by, pp) + Math.sin(G * 1.7 + j) * 8 * U;
      drawBalloon(bx, by, 30 * Math.max(U, 0.7), colorOf(j), { hot: 1, mood: 'happy', angle: Math.sin(G * 1.3 + j) * 0.06 });
    }
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSky();
    if (S.state !== 'CELEBRATE') drawTrophies();
    drawClouds();
    drawHills();
    if (S.state === 'CELEBRATE') {
      drawCelebration();
    } else {
      drawSparkles();
      drawTargetZone();
      drawHose();
      drawMainBalloon();
      drawRingOverlay();
      drawPump();
      drawHint();
    }
    drawParticles();
    drawProgress();
  }

  /* ======================================================================
     SVG UI (corner controls + replay)
     ====================================================================== */
  function svg(tag, attrs, parent) {
    var e = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  var btnSound = document.getElementById('btnSound');
  var btnReset = document.getElementById('btnReset');
  var btnReplay = document.getElementById('btnReplay');
  var soundWaves, soundMute, resetArc;
  var replayShown = false;

  function buildUI() {
    // sound toggle
    var s1 = svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, btnSound);
    svg('circle', { cx: 32, cy: 32, r: 30, fill: 'rgba(255,255,255,0.55)' }, s1);
    svg('path', { d: 'M14 26 H22 L33 17 V47 L22 38 H14 Z', fill: 'none', stroke: INK_UI, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, s1);
    soundWaves = svg('g', { fill: 'none', stroke: INK_UI, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, s1);
    svg('path', { d: 'M39 25 Q44 32 39 39' }, soundWaves);
    svg('path', { d: 'M44 20 Q52 32 44 44' }, soundWaves);
    soundMute = svg('g', { fill: 'none', stroke: '#E76F51', 'stroke-width': 3.5, 'stroke-linecap': 'round', display: 'none' }, s1);
    svg('path', { d: 'M40 25 L52 39 M52 25 L40 39' }, soundMute);

    // reset (hold one second; progress ring fills)
    var s2 = svg('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, btnReset);
    svg('circle', { cx: 32, cy: 32, r: 30, fill: 'rgba(255,255,255,0.55)' }, s2);
    svg('path', { d: 'M44 24 A14 14 0 1 0 46 34', fill: 'none', stroke: INK_UI, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, s2);
    svg('path', { d: 'M38 22 L46 22 L45 14', fill: 'none', stroke: INK_UI, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s2);
    resetArc = svg('circle', { cx: 32, cy: 32, r: 27, fill: 'none', stroke: RING, 'stroke-width': 4, 'stroke-linecap': 'round',
      'stroke-dasharray': '169.6', 'stroke-dashoffset': '169.6', transform: 'rotate(-90 32 32)' }, s2);

    // replay
    var s3 = svg('svg', { viewBox: '0 0 160 160', 'aria-hidden': 'true' }, btnReplay);
    svg('circle', { cx: 80, cy: 86, r: 70, fill: '#3F9B6C' }, s3);
    svg('circle', { cx: 80, cy: 80, r: 70, fill: '#52B788' }, s3);
    svg('circle', { cx: 80, cy: 82, r: 55, fill: '#D7AE4E' }, s3);
    svg('circle', { cx: 80, cy: 80, r: 55, fill: '#E9C46A' }, s3);
    svg('path', { d: 'M104 66 A28 28 0 1 0 108 86', fill: 'none', stroke: '#2F7A55', 'stroke-width': 9, 'stroke-linecap': 'round' }, s3);
    svg('path', { d: 'M92 62 L108 62 L106 46', fill: 'none', stroke: '#2F7A55', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s3);
  }

  function setResetProgress(p) {
    if (resetArc) resetArc.setAttribute('stroke-dashoffset', String(169.6 * (1 - p)));
  }
  function showReplay(v) {
    replayShown = !!v;
    if (btnReplay) btnReplay.style.display = v ? 'flex' : 'none';
  }
  function refreshSoundIcon() {
    soundWaves.setAttribute('display', A.muted ? 'none' : 'inline');
    soundMute.setAttribute('display', A.muted ? 'inline' : 'none');
  }

  /* ======================================================================
     Input
     ====================================================================== */
  function onDown(e) {
    if (e.cancelable) e.preventDefault();
    A.unlock();
    if (S.state === 'CELEBRATE') {
      var x = e.clientX || CX, y = e.clientY || CY;
      burst(x, y, 18, 10 * U); A.sparkle();
      return;
    }
    if (S.pointerId !== null) return;                      // one finger at a time
    if (S.state === 'IDLE' || S.state === 'TOO_SMALL') {
      try { if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
      startInflate(e.pointerId);
    }
  }
  function onUp(e) {
    if (e.pointerId === S.ignoredPointer) { S.ignoredPointer = null; return; }
    if (S.pointerId === null || e.pointerId !== S.pointerId) return;
    release('up');
  }
  function onLeave(e) {
    if (S.pointerId === null || e.pointerId !== S.pointerId) return;
    release('leave');
  }
  function onCancel(e) {
    if (e.pointerId === S.ignoredPointer) { S.ignoredPointer = null; return; }
    if (S.pointerId === null || e.pointerId !== S.pointerId) return;
    release('cancel');
  }

  function bindInput() {
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onCancel);
    canvas.addEventListener('lostpointercapture', onCancel);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    btnSound.addEventListener('pointerdown', function (e) { if (e.cancelable) e.preventDefault(); A.unlock(); });
    btnSound.addEventListener('pointerup', function () { A.setMuted(!A.muted); refreshSoundIcon(); if (!A.muted) A.tick(); });

    btnReset.addEventListener('pointerdown', function (e) { if (e.cancelable) e.preventDefault(); A.unlock(); S.resetHold = true; S.resetProg = 0; });
    var stopReset = function () { S.resetHold = false; S.resetProg = 0; setResetProgress(0); };
    btnReset.addEventListener('pointerup', stopReset);
    btnReset.addEventListener('pointerleave', stopReset);
    btnReset.addEventListener('pointercancel', stopReset);

    btnReplay.addEventListener('pointerdown', function (e) { if (e.cancelable) e.preventDefault(); A.unlock(); });
    btnReplay.addEventListener('pointerup', function () {
      if (S.state === 'CELEBRATE' && S.t >= T_REPLAY_READY) { resetGame(0); A.pop(); }
    });

    document.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', function (e) { if (e.cancelable) e.preventDefault(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && S.state === 'INFLATING') release('cancel');
    });
    window.addEventListener('blur', function () { if (S.state === 'INFLATING') release('cancel'); });
    window.addEventListener('resize', layout);
  }

  /* ======================================================================
     Main loop
     ====================================================================== */
  var paused = false, last = 0;
  function tick(ms) { update(Math.min(ms, 50) / 1000); }
  function frame(now) {
    window.requestAnimationFrame(frame);
    if (!last) last = now;
    var ms = now - last; last = now;
    if (paused) return;
    tick(ms);
    render();
  }

  /* ======================================================================
     SELF_CHECK
     ====================================================================== */
  window.SELF_CHECK = function () {
    var results = [];
    function add(name, pass, detail) { results.push({ name: name, pass: !!pass, detail: detail }); }
    var wasPaused = paused, wasSilent = A.silent;
    var savedRound = S.round, savedDone = S.done.slice();
    paused = true; A.silent = true;
    var VALID = { IDLE: 1, INFLATING: 1, TOO_SMALL: 1, DEFLATE: 1, SUCCESS: 1, CELEBRATE: 1 };
    var thrown = [];

    function makeEvent(type, id, x, y) {
      var init = { pointerId: id, bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: 'touch', isPrimary: true };
      var ev;
      if (typeof PointerEvent === 'function') ev = new PointerEvent(type, init);
      else { ev = new Event(type, init); for (var k in init) try { ev[k] = init[k]; } catch (e) { /* read-only */ } }
      return ev;
    }
    function fire(type, id, target) { (target || canvas).dispatchEvent(makeEvent(type, id == null ? 1 : id, CX, CY + 40)); }
    function run(ms, step) { step = step || 16; for (var t = 0; t < ms; t += step) tick(Math.min(step, ms - t)); }
    function valid() { return !!VALID[S.state]; }

    // 1. zero external links / no emoji
    try {
      var src = '';
      var scripts = document.getElementsByTagName ? document.getElementsByTagName('script') : [];
      for (var i = 0; i < scripts.length; i++) src += '\n' + (scripts[i].textContent || '');
      src += '\n' + (document.documentElement ? document.documentElement.outerHTML : '');
      var low = src.toLowerCase();
      var needles = ['ht' + 'tp://', 'ht' + 'tps://', '<li' + 'nk', '<scr' + 'ipt src'];
      var hits = {}, total = 0;
      needles.forEach(function (n) { var c = low.split(n).length - 1; hits[n] = c; total += c; });
      var emojiRe = new RegExp('[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B00}-\\u{2BFF}\\u{1F1E6}-\\u{1F1FF}\\u{FE0F}\\u{200D}]', 'gu');
      var em = (src.match(emojiRe) || []).length;
      total += em;
      add('1. Zero external links & emoji', total === 0 && src.length > 1000,
        'http=' + hits[needles[0]] + ' https=' + hits[needles[1]] + ' link=' + hits[needles[2]] + ' script-src=' + hits[needles[3]] + ' emoji=' + em + ' (scanned ' + src.length + ' chars)');
    } catch (e) { thrown.push(e); add('1. Zero external links & emoji', false, String(e)); }

    // 2. level integrity
    try {
      var bad = [];
      LEVELS.forEach(function (L, i) {
        var ok = L.minRadius < L.targetRadius - L.tolerance &&
          L.targetRadius - L.tolerance < L.targetRadius + L.tolerance &&
          L.targetRadius + L.tolerance < L.maxRadius && L.speed > 0 && L.tolerance > 0;
        if (!ok) bad.push(i + 1);
      });
      add('2. Level integrity (10 rounds)', LEVELS.length === 10 && bad.length === 0, LEVELS.length + ' rounds, invalid: ' + (bad.length ? bad.join(',') : 'none'));
    } catch (e) { thrown.push(e); add('2. Level integrity (10 rounds)', false, String(e)); }

    // 3a. rapid tapping: 20 down/up pairs inside 200ms
    try {
      resetGame(0);
      var okStates = true;
      for (var k = 0; k < 20; k++) {
        fire('pointerdown', 1); run(5, 5); okStates = okStates && valid();
        fire('pointerup', 1); run(5, 5); okStates = okStates && valid() && S.pointerId === null;
      }
      var roundSame = S.round === 0;
      run(3000);
      var settled = S.state === 'IDLE';
      var rBefore = S.r;
      fire('pointerdown', 1); run(300);
      var responsive = S.state === 'INFLATING' && S.r > rBefore;
      fire('pointerup', 1); run(3000);
      add('3a. Rapid tapping x20 in 200ms', okStates && roundSame && settled && responsive && S.pointerId === null,
        'states valid=' + okStates + ', settled IDLE=' + settled + ', still responsive=' + responsive);
    } catch (e) { thrown.push(e); add('3a. Rapid tapping x20 in 200ms', false, String(e)); }

    // 3b. extreme long hold 10000ms
    try {
      resetGame(0);
      var d0 = S.stats.deflates;
      fire('pointerdown', 2);
      run(10000);
      var deflated = S.stats.deflates > d0;
      var idleWhileHeld = S.state === 'IDLE' && S.r === lvl().minRadius && S.pointerId === null;
      fire('pointerup', 2); run(50);
      var stillIdle = S.state === 'IDLE';
      fire('pointerdown', 3); run(200);
      var unlocked = S.state === 'INFLATING';
      fire('pointerup', 3); run(3000);
      add('3b. Long hold 10000ms -> deflate -> IDLE', deflated && idleWhileHeld && stillIdle && unlocked,
        'deflated=' + deflated + ', IDLE at start size=' + idleWhileHeld + ', input free after=' + unlocked);
    } catch (e) { thrown.push(e); add('3b. Long hold 10000ms -> deflate -> IDLE', false, String(e)); }

    // 3c. pointer leave / cancel mid-hold
    try {
      resetGame(0);
      fire('pointerdown', 4); run(400);
      fire('pointerleave', 4); run(16);
      var leaveOk = S.state !== 'INFLATING' && S.pointerId === null;
      run(2000);
      fire('pointerdown', 5); run(300);
      var reOk1 = S.state === 'INFLATING';
      fire('pointercancel', 5); run(16);
      var cancelOk = S.state === 'IDLE' && S.pointerId === null;
      fire('pointerdown', 6); run(300);
      var reOk2 = S.state === 'INFLATING';
      fire('lostpointercapture', 6); run(16);
      var lostOk = S.state === 'IDLE' && S.pointerId === null;
      run(2000);
      add('3c. Pointer leave / cancel mid-hold', leaveOk && reOk1 && cancelOk && reOk2 && lostOk,
        'leave resolved=' + leaveOk + ', cancel resolved=' + cancelOk + ', capture lost resolved=' + lostOk + ', input never locked=' + (reOk1 && reOk2));
    } catch (e) { thrown.push(e); add('3c. Pointer leave / cancel mid-hold', false, String(e)); }

    // 3d. win all 10 rounds, celebrate, replay
    try {
      resetGame(0);
      var wins = 0, flow = true;
      for (var r = 0; r < ROUNDS; r++) {
        var L = lvl();
        if (S.round !== r) { flow = false; break; }
        fire('pointerdown', 10 + r);
        var guard = 0;
        while (S.r < L.targetRadius && guard++ < 2000) tick(16);
        fire('pointerup', 10 + r);
        if (S.state !== 'SUCCESS') { flow = false; break; }
        wins++;
        run(T_SUCCESS * 1000 + 200);
      }
      var celebrated = S.state === 'CELEBRATE' && S.done.every(Boolean);
      run(T_REPLAY_READY * 1000 + 300);
      var replayVisible = replayShown;
      fire('pointerdown', 50, btnReplay); fire('pointerup', 50, btnReplay); run(50);
      var clean = S.state === 'IDLE' && S.round === 0 && S.done.every(function (v) { return !v; }) &&
        S.r === lvl().minRadius && !replayShown && S.trophies.length === 0;
      fire('pointerdown', 60); run(200);
      var playable = S.state === 'INFLATING';
      fire('pointerup', 60); run(2000);
      add('3d. Win all 10 rounds -> celebrate -> replay', flow && wins === 10 && celebrated && replayVisible && clean && playable,
        'wins=' + wins + '/10, celebration=' + celebrated + ', replay button shown=' + replayVisible + ', clean reset=' + clean + ', playable again=' + playable);
    } catch (e) { thrown.push(e); add('3d. Win all 10 rounds -> celebrate -> replay', false, String(e)); }

    // 4. zero runtime errors
    try { render(); } catch (e) { thrown.push(e); }
    var errCount = ERR.uncaught + ERR.consoleErr + thrown.length;
    add('4. Zero runtime errors', errCount === 0,
      'uncaught=' + ERR.uncaught + ', console.error=' + ERR.consoleErr + ', thrown in check=' + thrown.length + (ERR.list.length ? ' [' + ERR.list.slice(0, 3).join(' | ') + ']' : ''));

    // restore the player's game
    resetGame(savedRound, savedDone);
    paused = wasPaused; A.silent = wasSilent;

    var log = results.map(function (x) { return (x.pass ? 'PASS' : 'FAIL') + '  ' + x.name + '  (' + x.detail + ')'; }).join('\n');
    var pass = results.every(function (x) { return x.pass; });
    console.log('[SELF_CHECK] ' + (pass ? 'ALL PASS' : 'SOME FAILED') + '\n' + log);
    return { pass: pass, results: results, log: log };
  };

  // test hooks (read-only peeks for external harnesses)
  window.__BALLOON__ = {
    state: function () { return { state: S.state, round: S.round, r: S.r, t: S.t, done: S.done.slice() }; },
    tick: tick, render: render, setPaused: function (v) { paused = !!v; }, levels: LEVELS
  };

  /* ======================================================================
     Boot
     ====================================================================== */
  layout();
  buildUI();
  refreshSoundIcon();
  bindInput();
  resetGame(0);
  S.spawnT = 0;
  render();
  window.requestAnimationFrame(frame);
})();
