/**
     * ============================================================================
     * 工程車紅綠燈大冒險 - 3D 幼兒互動遊戲
     * 技術架構：Three.js (r128) + Web Audio API 合成音效 + Web Speech API 中文語音
     * ============================================================================
     */

    // ==================== 1. 音效與中文語音引擎 ====================
    class SoundEngine {
      constructor() {
        this.ctx = null;
        this.muted = false;
        this.engineOsc = null;
        this.engineGain = null;
        this.engineLfo = null;
        this.bellTimer = null;
        this.lastVoiceTime = 0;
        this.lastBrakeSoundTime = 0;
        this.lastHornTime = 0;
      }

      init() {
        try {
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
          }
          if (this.ctx.state === 'suspended') {
            this.ctx.resume();
          }
          this.setupEngineSound();
        } catch (err) {
          console.warn('Web Audio 初始化略過:', err);
        }
      }

      setupEngineSound() {
        if (!this.ctx || this.engineOsc) return;
        // 溫和可愛的卡車引擎嗡嗡聲
        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.value = 55;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 210;

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.0;

        this.engineOsc.connect(filter);
        filter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);
        this.engineOsc.start();
      }

      updateEngine(speedRatio, isRunning) {
        if (!this.ctx || !this.engineOsc || !this.engineGain) return;
        const now = this.ctx.currentTime;
        if (this.muted || !isRunning) {
          this.engineGain.gain.setTargetAtTime(0, now, 0.08);
          return;
        }
        // 根據速度平滑調整音高與音量
        const targetFreq = 48 + speedRatio * 58;
        const targetVol = 0.03 + speedRatio * 0.065;
        this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
        this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
      }

      toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
          this.stopRailroadBell();
          if (window.speechSynthesis) window.speechSynthesis.cancel();
        }
        return this.muted;
      }

      // 煞車氣壓嘶聲
      playBrake() {
        if (this.muted || !this.ctx) return;
        const nowMs = Date.now();
        if (nowMs - this.lastBrakeSoundTime < 450) return;
        this.lastBrakeSoundTime = nowMs;

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(550, now + 0.32);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
      }

      // 可愛喇叭叭叭聲
      playHorn(vehicleType = 'bulldozer') {
        if (this.muted || !this.ctx) return;
        const nowMs = Date.now();
        if (nowMs - this.lastHornTime < 350) return;
        this.lastHornTime = nowMs;

        const now = this.ctx.currentTime;
        if (vehicleType === 'firetruck') {
          // 消防車「喔咿喔咿」警笛
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.linearRampToValueAtTime(920, now + 0.2);
          osc.frequency.linearRampToValueAtTime(660, now + 0.4);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.46);
        } else {
          // 雙音叭叭！
          [0, 0.18].forEach((offset) => {
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc1.type = 'triangle';
            osc2.type = 'sawtooth';
            osc1.frequency.value = 340;
            osc2.frequency.value = 425;
            gain.gain.setValueAtTime(0.12, now + offset);
            gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.ctx.destination);
            osc1.start(now + offset);
            osc2.start(now + offset);
            osc1.stop(now + offset + 0.15);
            osc2.stop(now + offset + 0.15);
          });
        }
      }

      // 平交道「噹、噹、噹」鈴聲
      startRailroadBell() {
        this.stopRailroadBell();
        const ring = () => {
          if (this.muted || !this.ctx) return;
          const now = this.ctx.currentTime;
          [880, 1320].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.45);
          });
        };
        ring();
        this.bellTimer = setInterval(ring, 560);
      }

      stopRailroadBell() {
        if (this.bellTimer) {
          clearInterval(this.bellTimer);
          this.bellTimer = null;
        }
      }

      // 火車汽笛鳴笛 + 呼嘯聲
      playTrainWhistle() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        // 復古火車和弦汽笛
        [370, 466, 554].forEach((freq) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.setValueAtTime(freq * 0.98, now + 0.55);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
          gain.gain.setValueAtTime(0.09, now + 0.55);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.95);
        });
      }

      // 小鴨子呱呱聲
      playDuckQuack() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        [0, 0.22].forEach((offset) => {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(520, now + offset);
          osc.frequency.exponentialRampToValueAtTime(290, now + offset + 0.14);
          filter.type = 'bandpass';
          filter.frequency.value = 1100;
          filter.Q.value = 3;
          gain.gain.setValueAtTime(0.16, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.17);
        });
      }

      // 得分叮咚歡呼音效
      playStarDing() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const t = now + i * 0.085;
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.38);
        });
      }

      // 集滿 5 顆星慶祝音樂
      playVictoryFanfare() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const melody = [
          { f: 523.25, t: 0.0, d: 0.15 },
          { f: 659.25, t: 0.15, d: 0.15 },
          { f: 783.99, t: 0.30, d: 0.15 },
          { f: 1046.5, t: 0.46, d: 0.35 },
          { f: 783.99, t: 0.85, d: 0.15 },
          { f: 1046.5, t: 1.02, d: 0.65 }
        ];
        melody.forEach((n) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = n.f;
          gain.gain.setValueAtTime(0.18, now + n.t);
          gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.02);
        });
      }

      // 溫柔中文語音提示 (zh-TW)
      speak(text, priority = false) {
        if (this.muted || !('speechSynthesis' in window)) return;
        const now = Date.now();
        if (!priority && now - this.lastVoiceTime < 900) return;
        this.lastVoiceTime = now;

        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = 'zh-TW';
          utter.rate = 1.02;
          utter.pitch = 1.15; // 親切活潑一點的語調
          const voices = window.speechSynthesis.getVoices();
          const twVoice = voices.find((v) => v.lang.includes('zh-TW') || v.lang.includes('zh_TW'));
          if (twVoice) utter.voice = twVoice;
          window.speechSynthesis.speak(utter);
        } catch (err) {
          console.warn('語音播放略過:', err);
        }
      }
    }

    // ==================== 2. 慶祝煙火系統 (2D Canvas Overlay) ====================
    class FireworksOverlay {
      constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.active = false;
        this.spawnTimer = 0;
        this.resize();
      }

      resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      }

      start() {
        this.active = true;
        this.particles = [];
        this.burst();
        this.burst();
      }

      stop() {
        this.active = false;
        this.particles = [];
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }

      burst() {
        const cx = this.canvas.width * (0.2 + Math.random() * 0.6);
        const cy = this.canvas.height * (0.18 + Math.random() * 0.42);
        const colors = ['#facc15', '#fb7185', '#38bdf8', '#4ade80', '#c084fc', '#fb923c'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        for (let i = 0; i < 42; i++) {
          const angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.15;
          const speed = 2.5 + Math.random() * 5.5;
          this.particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1.0,
            color,
            size: 4 + Math.random() * 4
          });
        }
      }

      update(dt) {
        if (!this.active && this.particles.length === 0) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        if (this.active) {
          this.spawnTimer += dt;
          if (this.spawnTimer > 0.55) {
            this.spawnTimer = 0;
            this.burst();
          }
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.12;
          p.life -= dt * 0.9;
          if (p.life <= 0) {
            this.particles.splice(i, 1);
            continue;
          }
          this.ctx.globalAlpha = Math.max(0, p.life);
          this.ctx.fillStyle = p.color;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
      }
    }

