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

    // ==================== 3. 3D 模型建構器 (Low-Poly Tomica 玩具風格) ====================
    function createWheel(radius = 0.62, width = 0.42) {
      const wheelGroup = new THREE.Group();
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.35, metalness: 0.2 });
      const hubMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 });

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.04, 12), rimMat);
      rim.rotation.z = Math.PI / 2;
      wheelGroup.add(rim);

      // 加入輻條，讓輪胎轉動時視覺更明顯
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(width + 0.07, radius * 0.95, 0.12), hubMat);
      wheelGroup.add(spoke);
      const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(width + 0.07, 0.12, radius * 0.95), hubMat);
      wheelGroup.add(spoke2);

      return wheelGroup;
    }

    function buildVehicleModel(type) {
      const root = new THREE.Group();
      const wheels = [];
      const brakeLights = [];
      const beacons = [];
      let mixerDrum = null;

      // 共用材質
      const windowMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.15, metalness: 0.3 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
      const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.6 });
      const headLightMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.6 });

      const addBrakeLight = (x, y, z) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x991b1b,
          emissive: 0xff0000,
          emissiveIntensity: 0.15
        });
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.12), mat);
        mesh.position.set(x, y, z);
        root.add(mesh);
        brakeLights.push(mat);
      };

      if (type === 'bulldozer') {
        // ---------- 1. 推土機 (黃色車身、大型前鏟、旋轉橘色警示燈) ----------
        const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
        const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 });

        // 底盤
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.9, 3.6), yellowMat);
        chassis.position.set(0, 1.0, 0.2);
        chassis.castShadow = true;
        root.add(chassis);

        // 引擎蓋 (前方)
        const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 1.8), yellowMat);
        hood.position.set(0, 1.75, -0.75);
        hood.castShadow = true;
        root.add(hood);

        // 排氣管
        const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 8), darkMat);
        exhaust.position.set(0.65, 2.55, -1.1);
        root.add(exhaust);

        // 駕駛艙 (後方)
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 1.7), yellowMat);
        cab.position.set(0, 2.15, 0.95);
        cab.castShadow = true;
        root.add(cab);

        // 駕駛艙窗戶
        const frontWin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 1.78), windowMat);
        frontWin.position.set(0, 2.25, 0.95);
        root.add(frontWin);
        const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.85, 1.25), windowMat);
        sideWin.position.set(0, 2.25, 0.95);
        root.add(sideWin);

        // 車頂旋轉橘色警示燈
        const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.15, 12), darkMat);
        beaconBase.position.set(0, 2.95, 0.95);
        root.add(beaconBase);

        const beaconGroup = new THREE.Group();
        beaconGroup.position.set(0, 3.22, 0.95);
        const beaconDomeMat = new THREE.MeshStandardMaterial({
          color: 0xff8c00,
          emissive: 0xff6b00,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0.9
        });
        const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.4, 12), beaconDomeMat);
        beaconGroup.add(beaconDome);
        // 內部旋轉反光片
        const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.08), chromeMat);
        beaconGroup.add(reflector);
        root.add(beaconGroup);
        beacons.push({ group: beaconGroup, mat: beaconDomeMat, mode: 'spin' });

        // 前方大型推土鏟與支撐臂
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.25, 1.4), orangeMat);
        armL.position.set(-1.15, 0.85, -1.85);
        root.add(armL);
        const armR = armL.clone();
        armR.position.x = 1.15;
        root.add(armR);

        const blade = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.35, 0.35), orangeMat);
        blade.position.set(0, 1.0, -2.55);
        blade.rotation.x = 0.22;
        blade.castShadow = true;
        root.add(blade);

        const bladeEdge = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.22, 0.42), chromeMat);
        bladeEdge.position.set(0, 0.35, -2.68);
        root.add(bladeEdge);

        // 頭燈與尾燈
        const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.1), headLightMat);
        hlL.position.set(-0.65, 1.65, -1.67);
        root.add(hlL);
        const hlR = hlL.clone();
        hlR.position.x = 0.65;
        root.add(hlR);

        addBrakeLight(-0.78, 1.15, 2.02);
        addBrakeLight(0.78, 1.15, 2.02);

        // 4 顆大輪胎
        [[-1.32, 0.65, -1.0], [1.32, 0.65, -1.0], [-1.32, 0.65, 1.2], [1.32, 0.65, 1.2]].forEach(([x, y, z]) => {
          const w = createWheel(0.68, 0.48);
          w.position.set(x, y, z);
          root.add(w);
          wheels.push(w);
        });

      } else if (type === 'mixer') {
        // ---------- 2. 水泥攪拌車 (亮橘藍車頭、斜條紋旋轉水泥滾筒) ----------
        const cabMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 });
        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
        const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });

        // 底盤
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 4.6), darkMat);
        chassis.position.set(0, 0.85, 0.0);
        chassis.castShadow = true;
        root.add(chassis);

        // 亮藍色圓潤車頭
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.85, 1.65), cabMat);
        cab.position.set(0, 1.95, -1.45);
        cab.castShadow = true;
        root.add(cab);

        const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.82, 0.12), windowMat);
        windshield.position.set(0, 2.25, -2.26);
        root.add(windshield);

        const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.78, 1.05), windowMat);
        sideWin.position.set(0, 2.25, -1.55);
        root.add(sideWin);

        // 頭燈與前保險桿
        const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.38, 0.25), chromeMat);
        bumper.position.set(0, 0.9, -2.35);
        root.add(bumper);

        const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.1), headLightMat);
        hlL.position.set(-0.72, 1.32, -2.28);
        root.add(hlL);
        const hlR = hlL.clone();
        hlR.position.x = 0.72;
        root.add(hlR);

        // 旋轉橘色小警示燈
        const beaconGroup = new THREE.Group();
        beaconGroup.position.set(0, 3.08, -1.45);
        const beaconMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.95 });
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 12), beaconMat);
        beaconGroup.add(dome);
        root.add(beaconGroup);
        beacons.push({ group: beaconGroup, mat: beaconMat, mode: 'spin' });

        // 後方傾斜水泥攪拌滾筒（多節分段 + 立體彩條讓旋轉超清楚）
        const drumPivot = new THREE.Group();
        drumPivot.position.set(0, 2.15, 0.85);
        drumPivot.rotation.x = 0.24; // 微向上傾

        mixerDrum = new THREE.Group();
        const drumFront = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 0.65, 0.85, 16), whiteMat);
        drumFront.rotation.x = Math.PI / 2;
        drumFront.position.z = -1.1;
        drumFront.castShadow = true;
        mixerDrum.add(drumFront);

        const drumMid = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 1.45, 16), whiteMat);
        drumMid.rotation.x = Math.PI / 2;
        drumMid.castShadow = true;
        mixerDrum.add(drumMid);

        const drumBack = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.08, 0.85, 16), stripeMat);
        drumBack.rotation.x = Math.PI / 2;
        drumBack.position.z = 1.1;
        drumBack.castShadow = true;
        mixerDrum.add(drumBack);

        // 滾筒外圈螺旋彩色條紋（旋轉時超吸睛）
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 1.5), i % 2 === 0 ? stripeMat : cabMat);
          rib.position.set(Math.cos(angle) * 1.08, Math.sin(angle) * 1.08, 0);
          rib.rotation.z = angle;
          mixerDrum.add(rib);
        }

        drumPivot.add(mixerDrum);
        root.add(drumPivot);

        // 尾燈
        addBrakeLight(-0.82, 0.95, 2.32);
        addBrakeLight(0.82, 0.95, 2.32);

        // 6 顆輪胎
        [
          [-1.25, 0.6, -1.45], [1.25, 0.6, -1.45],
          [-1.25, 0.6, 0.55], [1.25, 0.6, 0.55],
          [-1.25, 0.6, 1.75], [1.25, 0.6, 1.75]
        ].forEach(([x, y, z]) => {
          const w = createWheel(0.6, 0.42);
          w.position.set(x, y, z);
          root.add(w);
          wheels.push(w);
        });

      } else {
        // ---------- 3. 消防雲梯車 (紅色車身、白色雲梯、紅藍閃爍警示燈) ----------
        const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28 });
        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
        const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.45 });

        // 車身主體
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.65, 4.7), redMat);
        body.position.set(0, 1.6, 0.0);
        body.castShadow = true;
        root.add(body);

        // 白色裝飾條紋
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 4.72), whiteMat);
        stripe.position.set(0, 1.25, 0.0);
        root.add(stripe);

        // 側面銀色捲門裝備箱
        const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.85, 2.3), silverMat);
        shutter.position.set(0, 1.65, 0.8);
        root.add(shutter);

        // 駕駛艙擋風玻璃
        const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.78, 0.12), windowMat);
        windshield.position.set(0, 1.98, -2.35);
        root.add(windshield);

        const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 1.15), windowMat);
        sideWin.position.set(0, 1.98, -1.55);
        root.add(sideWin);

        // 頭燈
        const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.1), headLightMat);
        hlL.position.set(-0.75, 1.15, -2.38);
        root.add(hlL);
        const hlR = hlL.clone();
        hlR.position.x = 0.75;
        root.add(hlR);

        // 白色雲梯
        const ladderGroup = new THREE.Group();
        ladderGroup.position.set(0, 2.7, 0.3);
        ladderGroup.rotation.x = 0.14;

        const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 3.8), whiteMat);
        railL.position.x = -0.45;
        railL.castShadow = true;
        ladderGroup.add(railL);
        const railR = railL.clone();
        railR.position.x = 0.45;
        ladderGroup.add(railR);

        for (let z = -1.6; z <= 1.6; z += 0.45) {
          const rung = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.1), silverMat);
          rung.position.z = z;
          ladderGroup.add(rung);
        }
        root.add(ladderGroup);

        // 車頂紅藍閃爍警示燈
        const redBeaconMat = new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff0000, emissiveIntensity: 1.0 });
        const blueBeaconMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 1.0 });

        const bL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.3, 0.35), redBeaconMat);
        bL.position.set(-0.62, 2.6, -1.75);
        root.add(bL);
        const bR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.3, 0.35), blueBeaconMat);
        bR.position.set(0.62, 2.6, -1.75);
        root.add(bR);

        beacons.push({ mat: redBeaconMat, mode: 'flashA' });
        beacons.push({ mat: blueBeaconMat, mode: 'flashB' });

        // 尾燈
        addBrakeLight(-0.82, 1.15, 2.38);
        addBrakeLight(0.82, 1.15, 2.38);

        // 4 顆輪胎
        [[-1.25, 0.62, -1.35], [1.25, 0.62, -1.35], [-1.25, 0.62, 1.35], [1.25, 0.62, 1.35]].forEach(([x, y, z]) => {
          const w = createWheel(0.62, 0.44);
          w.position.set(x, y, z);
          root.add(w);
          wheels.push(w);
        });
      }

      return { root, wheels, brakeLights, beacons, mixerDrum };
    }

    // ==================== 4. 場景裝飾物建構器 ====================
    function createTree() {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.45, 1.8, 7),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 })
      );
      trunk.position.y = 0.9;
      trunk.castShadow = true;
      g.add(trunk);

      const leafColors = [0x22c55e, 0x16a34a, 0x4ade80];
      const leafColor = leafColors[Math.floor(Math.random() * leafColors.length)];
      const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.75 });

      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.5, 7), leafMat);
      cone1.position.y = 2.6;
      cone1.castShadow = true;
      g.add(cone1);

      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.0, 7), leafMat);
      cone2.position.y = 4.0;
      cone2.castShadow = true;
      g.add(cone2);
      return g;
    }

    function createHouse() {
      const g = new THREE.Group();
      const wallColors = [0xfef3c7, 0xe0f2fe, 0xfce7f3, 0xdcfce7];
      const roofColors = [0xef4444, 0xf97316, 0x3b82f6, 0xa855f7];
      const wallMat = new THREE.MeshStandardMaterial({ color: wallColors[Math.floor(Math.random() * wallColors.length)], roughness: 0.7 });
      const roofMat = new THREE.MeshStandardMaterial({ color: roofColors[Math.floor(Math.random() * roofColors.length)], roughness: 0.6 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 3.8), wallMat);
      base.position.y = 1.5;
      base.castShadow = true;
      g.add(base);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.2, 4), roofMat);
      roof.position.y = 4.1;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      g.add(roof);

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.5, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x92400e })
      );
      door.position.set(0, 0.75, 1.92);
      g.add(door);

      const winMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.2 });
      const winL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.12), winMat);
      winL.position.set(-1.15, 1.85, 1.92);
      g.add(winL);
      const winR = winL.clone();
      winR.position.x = 1.15;
      g.add(winR);

      return g;
    }

    function createCloud() {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      [
        [0, 0, 0, 1.9],
        [-1.6, -0.3, 0.2, 1.4],
        [1.6, -0.25, -0.1, 1.5],
        [0.4, 0.7, 0.2, 1.3]
      ].forEach(([x, y, z, r]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
        puff.position.set(x, y, z);
        g.add(puff);
      });
      return g;
    }

    // ==================== 5. 三大核心事件 3D 模型建構器 ====================
    function createStopLineMesh() {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(8.6, 0.95),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 })
      );
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.04, 0);
      return line;
    }

    // 事件一：施工紅綠燈
    function createTrafficLightEvent() {
      const group = new THREE.Group();
      group.add(createStopLineMesh());

      // 可愛橘白交通錐
      const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
      [-4.6, 4.6].forEach((x) => {
        const cone = new THREE.Group();
        const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 10), coneMat);
        c1.position.y = 0.58;
        cone.add(c1);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.25, 10), whiteMat);
        stripe.position.y = 0.55;
        cone.add(stripe);
        cone.position.set(x, 0, -1.2);
        group.add(cone);
      });

      // 大型紅綠燈門架
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 7.2, 10), poleMat);
      pole.position.set(5.2, 3.6, -2.5);
      pole.castShadow = true;
      group.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.32, 0.32), poleMat);
      arm.position.set(2.0, 6.9, -2.5);
      group.add(arm);

      // 燈箱 (懸掛在道路上方偏右，視角最清楚)
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.55, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
      );
      box.position.set(0.6, 6.65, -2.5);
      box.castShadow = true;
      group.add(box);

      const makeLamp = (x, offColor) => {
        const mat = new THREE.MeshStandardMaterial({
          color: offColor,
          emissive: offColor,
          emissiveIntensity: 0.1
        });
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 16), mat);
        lamp.position.set(x, 6.65, -2.02);
        group.add(lamp);
        return mat;
      };

      const redMat = makeLamp(-0.65, 0x450a0a);
      const yellowMat = makeLamp(0.6, 0x422006);
      const greenMat = makeLamp(1.85, 0x052e16);

      const setColor = (state) => {
        redMat.color.setHex(state === 'red' ? 0xff2222 : 0x450a0a);
        redMat.emissive.setHex(state === 'red' ? 0xff1111 : 0x000000);
        redMat.emissiveIntensity = state === 'red' ? 1.8 : 0.05;

        yellowMat.color.setHex(state === 'yellow' ? 0xfacc15 : 0x422006);
        yellowMat.emissive.setHex(state === 'yellow' ? 0xfacc15 : 0x000000);
        yellowMat.emissiveIntensity = state === 'yellow' ? 1.8 : 0.05;

        greenMat.color.setHex(state === 'green' ? 0x22c55e : 0x052e16);
        greenMat.emissive.setHex(state === 'green' ? 0x22c55e : 0x000000);
        greenMat.emissiveIntensity = state === 'green' ? 1.8 : 0.05;
      };
      setColor('green');

      return { group, type: 'traffic', setColor };
    }

    // 事件二：平交道與 3D 玩具火車
    function createTrainEvent() {
      const group = new THREE.Group();
      group.add(createStopLineMesh());

      // 鐵軌枕木與鋼軌
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
      const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });

      for (let x = -48; x <= 48; x += 2.0) {
        const tie = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 3.2), woodMat);
        tie.position.set(x, 0.06, -5.2);
        group.add(tie);
      }
      [-4.1, -6.3].forEach((z) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(96, 0.18, 0.22), railMat);
        rail.position.set(0, 0.16, z);
        group.add(rail);
      });

      // 左右平交道號誌桿 + 遮斷桿
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
      const redLightA = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xff0000, emissiveIntensity: 0.05 });
      const redLightB = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xff0000, emissiveIntensity: 0.05 });

      const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 5.2, 10), darkMat);
      poleR.position.set(5.1, 2.6, -2.4);
      group.add(poleR);

      // 交叉標誌
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 0.12), yellowMat);
      cross1.position.set(5.1, 4.6, -2.2);
      cross1.rotation.z = 0.65;
      group.add(cross1);
      const cross2 = cross1.clone();
      cross2.rotation.z = -0.65;
      group.add(cross2);

      // 雙閃紅燈
      const lampA = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), redLightA);
      lampA.position.set(4.65, 3.55, -2.15);
      group.add(lampA);
      const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), redLightB);
      lampB.position.set(5.55, 3.55, -2.15);
      group.add(lampB);

      // 黃黑遮斷桿 (樞軸在右側)
      const barrierPivot = new THREE.Group();
      barrierPivot.position.set(4.85, 1.8, -2.4);
      for (let i = 0; i < 8; i++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.24, 0.16),
          i % 2 === 0 ? yellowMat : darkMat
        );
        seg.position.x = -0.6 - i * 1.15;
        barrierPivot.add(seg);
      }
      barrierPivot.rotation.z = -Math.PI / 2.2; // 初始升起
      group.add(barrierPivot);

      // 可愛彩色 3D 玩具火車
      const train = new THREE.Group();
      train.position.set(-54, 0.25, -5.2);

      // 火車頭 (紅色 + 藍色煙囪)
      const locoMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
      const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
      const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 });
      const winMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe });

      const locoBoiler = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.8, 14), locoMat);
      locoBoiler.rotation.z = Math.PI / 2;
      locoBoiler.position.set(1.2, 1.65, 0);
      locoBoiler.castShadow = true;
      train.add(locoBoiler);

      const locoCab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.9, 2.3), blueMat);
      locoCab.position.set(-1.3, 2.0, 0);
      locoCab.castShadow = true;
      train.add(locoCab);

      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 1.35, 10), darkMat);
      chimney.position.set(2.2, 2.95, 0);
      train.add(chimney);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), yellowMat);
      nose.position.set(3.15, 1.65, 0);
      train.add(nose);

      // 三節彩色車廂
      [
        { x: -6.8, c: yellowMat },
        { x: -12.6, c: greenMat },
        { x: -18.4, c: blueMat }
      ].forEach((car) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.4, 2.2), car.c);
        box.position.set(car.x, 1.85, 0);
        box.castShadow = true;
        train.add(box);
        const w = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 2.28), winMat);
        w.position.set(car.x, 2.1, 0);
        train.add(w);
      });

      group.add(train);

      return {
        group,
        type: 'train',
        barrierPivot,
        redLightA,
        redLightB,
        train,
        barrierTargetAngle: -Math.PI / 2.2,
        flashing: false
      };
    }

    // 事件三：小鴨子過馬路
    function createDuckMesh(scale = 1.0) {
      const duck = new THREE.Group();
      const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 });
      const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), yellowMat);
      body.scale.set(1.25, 0.9, 0.95);
      body.position.set(0, 0.58, 0);
      body.castShadow = true;
      duck.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), yellowMat);
      head.position.set(0.45, 1.08, 0);
      head.castShadow = true;
      duck.add(head);

      const beak = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.24), orangeMat);
      beak.position.set(0.82, 1.02, 0);
      duck.add(beak);

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      eyeL.position.set(0.62, 1.18, 0.24);
      duck.add(eyeL);
      const eyeR = eyeL.clone();
      eyeR.position.z = -0.24;
      duck.add(eyeR);

      const footL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.2), orangeMat);
      footL.position.set(0.05, 0.08, 0.22);
      duck.add(footL);
      const footR = footL.clone();
      footR.position.z = -0.22;
      duck.add(footR);

      duck.scale.setScalar(scale);
      return duck;
    }

    function createDucksEvent() {
      const group = new THREE.Group();
      group.add(createStopLineMesh());

      // 斑馬線
      const zebraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
      for (let x = -3.6; x <= 3.6; x += 1.45) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.8), zebraMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(x, 0.04, -3.2);
        group.add(stripe);
      }

      // 路邊黃色菱形「注意小鴨」警告牌
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x64748b })
      );
      pole.position.set(5.1, 1.8, -2.5);
      group.add(pole);

      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.45, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
      );
      signBoard.position.set(5.1, 3.85, -2.5);
      signBoard.rotation.z = Math.PI / 4;
      group.add(signBoard);

      // 鴨媽媽 + 4 隻小鴨子排隊
      const ducksGroup = new THREE.Group();
      ducksGroup.position.set(0, 0, -3.2);
      const ducks = [];

      const mama = createDuckMesh(1.15);
      mama.position.set(-6.5, 0, 0);
      ducksGroup.add(mama);
      ducks.push({ mesh: mama, offset: 0 });

      for (let i = 1; i <= 4; i++) {
        const baby = createDuckMesh(0.68);
        baby.position.set(-6.5 - i * 1.45, 0, (i % 2 === 0 ? 0.25 : -0.25));
        ducksGroup.add(baby);
        ducks.push({ mesh: baby, offset: i * 1.45 });
      }
      group.add(ducksGroup);

      return { group, type: 'ducks', ducks, progressX: -6.5, quackTimer: 0 };
    }

    // ==================== 6. 主遊戲控制器 ====================
    class GameApp {
      constructor() {
        this.sound = new SoundEngine();
        this.fireworks = new FireworksOverlay(document.getElementById('fireworks-canvas'));

        // 遊戲設定與狀態
        this.selectedVehicle = 'bulldozer'; // 'bulldozer' | 'mixer' | 'firetruck'
        this.controlMode = 'dual'; // 'dual' | 'single'
        this.isPlaying = false;
        this.isVictoryOpen = false;
        this.stars = 0;

        // 車輛物理狀態
        this.speed = 0;
        this.maxSpeed = 24;
        this.isGasPressed = false;
        this.isBraking = false;
        this.brakeTapLatched = false; // 幼兒按一下空白鍵即自動煞停

        // 事件狀態機
        // 'IDLE_DRIVING' | 'APPROACHING' | 'MUST_STOP' | 'AUTO_BRAKE' | 'EVENT_PLAYING' | 'CLEARED'
        this.eventState = 'IDLE_DRIVING';
        this.activeEvent = null;
        this.lastEventType = '';
        this.distToNextEvent = 24;
        this.eventTimer = 0;
        this.autoBrakeWaitTimer = 0;

        // 攝影機滑鼠微調互動
        this.camYawOffset = 0;
        this.camPitchOffset = 0;
        this.isDraggingCam = false;
        this.dragStartX = 0;
        this.dragStartY = 0;

        // 煙霧粒子陣列
        this.smokeParticles = [];
        this.smokeSpawnTimer = 0;

        // 場景物件容器
        this.roadDashes = [];
        this.curbs = [];
        this.sceneryObjects = [];
        this.clouds = [];

        this.clock = new THREE.Clock();
        this.elapsed = 0;

        this.initThree();
        this.buildEnvironment();
        this.loadVehicle(this.selectedVehicle);
        this.bindUI();
        this.bindInputs();
      }

      initThree() {
        this.canvas = document.getElementById('three-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x7dd3fc);
        this.scene.fog = new THREE.Fog(0xbae6fd, 58, 145);

        this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.5, 220);
        this.camera.position.set(3.4, 5.2, 9.6);
        this.camera.lookAt(0, 1.5, -8);

        // 明亮溫暖的玩具世界光照
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x86efac, 0.85);
        hemiLight.position.set(0, 40, 0);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.95);
        dirLight.position.set(18, 32, 16);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        dirLight.shadow.camera.near = 5;
        dirLight.shadow.camera.far = 90;
        dirLight.shadow.camera.left = -25;
        dirLight.shadow.camera.right = 25;
        dirLight.shadow.camera.top = 25;
        dirLight.shadow.camera.bottom = -25;
        this.scene.add(dirLight);

        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
      }

      handleResize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
        this.fireworks.resize();
      }

      buildEnvironment() {
        // 綠地草皮
        const grass = new THREE.Mesh(
          new THREE.PlaneGeometry(320, 320),
          new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.95 })
        );
        grass.rotation.x = -Math.PI / 2;
        grass.position.set(0, -0.05, -60);
        grass.receiveShadow = true;
        this.scene.add(grass);

        // 柏油公路
        const road = new THREE.Mesh(
          new THREE.PlaneGeometry(9.6, 260),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 })
        );
        road.rotation.x = -Math.PI / 2;
        road.position.set(0, 0.0, -70);
        road.receiveShadow = true;
        this.scene.add(road);

        // 公路中央白色虛線（循環捲動）
        const dashMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
        for (let z = 18; z > -145; z -= 8) {
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 4.0), dashMat);
          dash.rotation.x = -Math.PI / 2;
          dash.position.set(0, 0.02, z);
          this.scene.add(dash);
          this.roadDashes.push(dash);
        }

        // 紅白／黃黑相間路緣石（循環捲動）
        const curbYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
        const curbDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
        let toggle = false;
        for (let z = 18; z > -145; z -= 4) {
          const mat = toggle ? curbYellow : curbDark;
          toggle = !toggle;
          [-5.05, 5.05].forEach((x) => {
            const curb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 4.0), mat);
            curb.position.set(x, 0.14, z);
            curb.receiveShadow = true;
            this.scene.add(curb);
            this.curbs.push(curb);
          });
        }

        // 路旁低多邊形樹木與小房子（循環捲動）
        for (let z = 15; z > -145; z -= 13) {
          [-1, 1].forEach((side) => {
            const isHouse = Math.random() < 0.28;
            const obj = isHouse ? createHouse() : createTree();
            const offsetX = side * (isHouse ? 12.5 + Math.random() * 5 : 8.5 + Math.random() * 11);
            obj.position.set(offsetX, 0, z + (Math.random() * 4 - 2));
            if (isHouse) obj.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
            this.scene.add(obj);
            this.sceneryObjects.push(obj);
          });
        }

        // 遠山背景（靜態遠景）
        const mtnColors = [0x34d399, 0x10b981, 0x6ee7b7];
        for (let i = 0; i < 11; i++) {
          const r = 16 + Math.random() * 14;
          const h = 18 + Math.random() * 20;
          const mtn = new THREE.Mesh(
            new THREE.ConeGeometry(r, h, 6),
            new THREE.MeshStandardMaterial({ color: mtnColors[i % mtnColors.length], roughness: 0.95 })
          );
          mtn.position.set(-95 + i * 20 + Math.random() * 5, h / 2 - 1, -130 - Math.random() * 15);
          this.scene.add(mtn);
        }

        // 藍天白雲
        for (let i = 0; i < 10; i++) {
          const cloud = createCloud();
          cloud.position.set(
            (Math.random() - 0.5) * 90,
            16 + Math.random() * 10,
            -20 - Math.random() * 105
          );
          this.scene.add(cloud);
          this.clouds.push(cloud);
        }
      }

      loadVehicle(type) {
        this.selectedVehicle = type;
        if (this.vehicleObj) {
          this.scene.remove(this.vehicleObj.root);
        }
        this.vehicleObj = buildVehicleModel(type);
        this.vehicleObj.root.position.set(0, 0, 0);
        this.scene.add(this.vehicleObj.root);

        const emojiMap = { bulldozer: '🚜', mixer: '🚛', firetruck: '🚒' };
        document.getElementById('hud-vehicle-emoji').textContent = emojiMap[type];
      }

      spawnBrakeSmoke() {
        const geo = new THREE.DodecahedronGeometry(0.28 + Math.random() * 0.22, 0);
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.85,
          roughness: 1
        });
        [-1.1, 1.1].forEach((sideX) => {
          const mesh = new THREE.Mesh(geo, mat.clone());
          mesh.position.set(sideX + (Math.random() - 0.5) * 0.3, 0.35, 1.85 + Math.random() * 0.4);
          this.scene.add(mesh);
          this.smokeParticles.push({
            mesh,
            vy: 1.2 + Math.random() * 0.9,
            vz: 2.2 + Math.random() * 1.5,
            life: 1.0
          });
        });
      }

      // ==================== 事件流程邏輯 ====================
      spawnNextEvent() {
        const types = ['traffic', 'train', 'ducks'].filter((t) => t !== this.lastEventType);
        const chosen = types[Math.floor(Math.random() * types.length)];
        this.lastEventType = chosen;

        if (chosen === 'traffic') this.activeEvent = createTrafficLightEvent();
        else if (chosen === 'train') this.activeEvent = createTrainEvent();
        else this.activeEvent = createDucksEvent();

        this.activeEvent.group.position.z = -92;
        this.scene.add(this.activeEvent.group);
        this.eventState = 'APPROACHING';
        this.eventTimer = 0;
        this.autoBrakeWaitTimer = 0;
      }

      updateSignalBanner(icon, title, sub, theme) {
        const iconWrap = document.getElementById('signal-icon-wrap');
        const titleEl = document.getElementById('signal-title');
        const subEl = document.getElementById('signal-sub');

        iconWrap.textContent = icon;
        titleEl.textContent = title;
        subEl.textContent = sub;

        const themes = {
          green: { bg: 'bg-emerald-500 border-emerald-200', text: 'text-emerald-700' },
          yellow: { bg: 'bg-amber-400 border-amber-200', text: 'text-amber-700' },
          red: { bg: 'bg-rose-500 border-rose-200', text: 'text-rose-600' },
          train: { bg: 'bg-sky-500 border-sky-200', text: 'text-sky-700' },
          ducks: { bg: 'bg-yellow-400 border-yellow-200', text: 'text-amber-700' }
        };
        const t = themes[theme] || themes.green;
        iconWrap.className = `w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-3xl sm:text-4xl shadow-inner text-white shrink-0 border-4 ${t.bg}`;
        titleEl.className = `text-lg sm:text-2xl font-black ${t.text}`;
      }

      showToast(emoji, text, duration = 1800) {
        const el = document.getElementById('center-toast');
        document.getElementById('toast-emoji').textContent = emoji;
        document.getElementById('toast-text').textContent = text;
        el.classList.remove('hidden', 'bounce-in');
        void el.offsetWidth;
        el.classList.add('bounce-in');

        clearTimeout(this.toastTimeout);
        this.toastTimeout = setTimeout(() => {
          el.classList.add('hidden');
        }, duration);
      }

      awardStar() {
        this.stars = Math.min(5, this.stars + 1);
        this.sound.playStarDing();
        this.renderStars();

        if (this.stars >= 5) {
          // 稍等目前事件結束或直接慶祝（等 0.9 秒讓小孩先看到星星跳出）
          setTimeout(() => this.openVictoryModal(), 1000);
        } else {
          const praises = ['好棒喔！煞車成功！', '太厲害了！送你一顆星星！', '小駕駛反應真快！'];
          const msg = praises[Math.floor(Math.random() * praises.length)];
          this.showToast('⭐', msg, 1800);
          this.sound.speak(msg, true);
        }
      }

      renderStars() {
        const slots = document.querySelectorAll('#stars-container .star-slot');
        slots.forEach((slot, idx) => {
          if (idx < this.stars) {
            const wasEmpty = slot.classList.contains('grayscale');
            slot.classList.remove('opacity-30', 'grayscale');
            if (wasEmpty) {
              slot.classList.remove('star-pop');
              void slot.offsetWidth;
              slot.classList.add('star-pop');
            }
          } else {
            slot.classList.add('opacity-30', 'grayscale');
          }
        });
      }

      openVictoryModal() {
        this.isVictoryOpen = true;
        this.sound.stopRailroadBell();
        this.sound.playVictoryFanfare();
        this.sound.speak('恭喜你收集五顆星星！獲得金色工程車小駕駛獎章！', true);
        this.fireworks.start();
        document.getElementById('victory-modal').classList.remove('hidden');
      }

      closeVictoryModal() {
        this.isVictoryOpen = false;
        this.stars = 0;
        this.renderStars();
        this.fireworks.stop();
        document.getElementById('victory-modal').classList.add('hidden');
        this.sound.speak('我們再出發吧！', true);
      }

      setBrakeButtonHighlight(urgent) {
        const btn = document.getElementById('btn-brake');
        if (urgent) btn.classList.add('pulse-urgent');
        else btn.classList.remove('pulse-urgent');
      }

      updateEvents(dt) {
        if (this.eventState === 'IDLE_DRIVING') {
          this.distToNextEvent -= this.speed * dt;
          if (this.distToNextEvent <= 0) {
            this.spawnNextEvent();
          }
          return;
        }

        const ev = this.activeEvent;
        if (!ev) return;

        // 事件隨道路前進
        ev.group.position.z += this.speed * dt;
        const z = ev.group.position.z;

        // 平交道紅燈與遮斷桿持續動畫
        if (ev.type === 'train') {
          ev.barrierPivot.rotation.z += (ev.barrierTargetAngle - ev.barrierPivot.rotation.z) * Math.min(1, dt * 5);
          if (ev.flashing) {
            const flashOn = Math.floor(this.elapsed * 5) % 2 === 0;
            ev.redLightA.color.setHex(flashOn ? 0xff2222 : 0x450a0a);
            ev.redLightA.emissiveIntensity = flashOn ? 1.8 : 0.05;
            ev.redLightB.color.setHex(!flashOn ? 0xff2222 : 0x450a0a);
            ev.redLightB.emissiveIntensity = !flashOn ? 1.8 : 0.05;
          } else {
            ev.redLightA.color.setHex(0x450a0a);
            ev.redLightA.emissiveIntensity = 0.05;
            ev.redLightB.color.setHex(0x450a0a);
            ev.redLightB.emissiveIntensity = 0.05;
          }
        }

        // 階段 1：接近中
        if (this.eventState === 'APPROACHING') {
          if (ev.type === 'traffic') {
            if (z > -62 && !ev.yellowTriggered) {
              ev.yellowTriggered = true;
              ev.setColor('yellow');
              this.updateSignalBanner('🟡', '黃燈注意！', '準備按空白鍵煞車', 'yellow');
              this.sound.speak('黃燈注意囉！');
            }
            if (z > -44) {
              ev.setColor('red');
              this.eventState = 'MUST_STOP';
              this.setBrakeButtonHighlight(true);
              this.updateSignalBanner('🔴', '紅燈停！快煞車！', '按下【空白鍵】停車', 'red');
              this.sound.speak('紅燈停，快煞車！', true);
            }
          } else if (ev.type === 'train') {
            if (z > -54) {
              ev.flashing = true;
              ev.barrierTargetAngle = 0; // 放下遮斷桿
              this.sound.startRailroadBell();
              this.eventState = 'MUST_STOP';
              this.setBrakeButtonHighlight(true);
              this.updateSignalBanner('🚂', '火車來囉！快煞車！', '按下【空白鍵】看火車', 'train');
              this.sound.speak('火車來囉，停下來看火車！', true);
            }
          } else if (ev.type === 'ducks') {
            if (z > -54) {
              this.sound.playDuckQuack();
              this.eventState = 'MUST_STOP';
              this.setBrakeButtonHighlight(true);
              this.updateSignalBanner('🦆', '小鴨子過馬路！', '按下【空白鍵】讓小鴨先過', 'ducks');
              this.sound.speak('小鴨子要過馬路囉，快煞車！', true);
            }
          }
        }

        // 階段 2：必須在停止線前煞車
        if (this.eventState === 'MUST_STOP') {
          // 玩家成功自行煞停！
          if (this.speed <= 0.05 && (this.isBraking || this.brakeTapLatched) && z > -50 && z < -3.0) {
            this.speed = 0;
            this.setBrakeButtonHighlight(false);
            this.eventState = 'EVENT_PLAYING';
            this.eventTimer = 0;
            this.awardStar();
            if (ev.type === 'train') this.sound.playTrainWhistle();
            return;
          }

          // 防挫折安全機制：開到停止線前自動安全煞車，絕不撞車
          if (z >= -4.8) {
            ev.group.position.z = -4.8;
            this.speed = 0;
            this.sound.playBrake();
            this.spawnBrakeSmoke();
            this.eventState = 'AUTO_BRAKE';
            this.autoBrakeWaitTimer = 0;
            this.showToast('🛡️', '哎呀！要按空白鍵煞車喔！', 3200);
            this.sound.speak('哎呀！紅燈要按空白鍵煞車喔！', true);
          }
        }

        // 階段 2.5：安全自動煞車等待中（按一下空白鍵或等 3.5 秒自動繼續，不會卡關）
        if (this.eventState === 'AUTO_BRAKE') {
          this.autoBrakeWaitTimer += dt;
          if (this.isBraking || this.brakeTapLatched || this.autoBrakeWaitTimer > 3.5) {
            this.setBrakeButtonHighlight(false);
            this.eventState = 'EVENT_PLAYING';
            this.eventTimer = 0;
            if (ev.type === 'train') this.sound.playTrainWhistle();
          }
        }

        // 階段 3：事件演出（等紅燈 / 火車經過 / 小鴨子走過去）
        if (this.eventState === 'EVENT_PLAYING') {
          this.eventTimer += dt;

          if (ev.type === 'traffic') {
            if (this.eventTimer >= 3.0) {
              ev.setColor('green');
              this.finishEvent('綠燈了，出發囉！');
            }
          } else if (ev.type === 'train') {
            ev.train.position.x += 34 * dt;
            if (ev.train.position.x > 46) {
              ev.barrierTargetAngle = -Math.PI / 2.2;
              ev.flashing = false;
              this.sound.stopRailroadBell();
              this.finishEvent('火車過了，出發囉！');
            }
          } else if (ev.type === 'ducks') {
            ev.progressX += 4.6 * dt;
            ev.quackTimer += dt;
            if (ev.quackTimer > 1.35) {
              ev.quackTimer = 0;
              this.sound.playDuckQuack();
            }
            ev.ducks.forEach((d, idx) => {
              d.mesh.position.x = ev.progressX - d.offset;
              // 可愛的左右搖擺走路
              d.mesh.rotation.z = Math.sin(this.elapsed * 12 + idx) * 0.16;
              d.mesh.position.y = Math.abs(Math.sin(this.elapsed * 12 + idx)) * 0.18;
            });
            if (ev.progressX > 13.5) {
              this.finishEvent('小鴨子過完馬路了，出發囉！');
            }
          }
        }

        // 階段 4：放行通過後清理
        if (this.eventState === 'CLEARED') {
          if (z > 20) {
            this.scene.remove(ev.group);
            this.activeEvent = null;
            this.eventState = 'IDLE_DRIVING';
            this.distToNextEvent = 34 + Math.random() * 20;
          }
        }
      }

      finishEvent(voiceMsg) {
        this.eventState = 'CLEARED';
        this.brakeTapLatched = false;
        const subText = this.controlMode === 'dual' ? '按住右方向鍵開車' : '自動出發囉！';
        this.updateSignalBanner('🟢', '綠燈前進！', subText, 'green');
        if (!this.isVictoryOpen) {
          this.sound.speak(voiceMsg, true);
        }
      }

      // ==================== 主動畫迴圈 ====================
      animate() {
        requestAnimationFrame(() => this.animate());
        const dt = Math.min(this.clock.getDelta(), 0.05);
        this.elapsed += dt;

        this.fireworks.update(dt);

        if (!this.isPlaying || this.isVictoryOpen) {
          // 待機展示：車子微微上下呼吸、警示燈閃爍
          if (this.vehicleObj) {
            this.updateVehicleDetails(dt, 0, false);
          }
          this.sound.updateEngine(0, false);
          this.renderer.render(this.scene, this.camera);
          return;
        }

        // 計算車輛加減速
        const isLockedStopped = (this.eventState === 'EVENT_PLAYING' || this.eventState === 'AUTO_BRAKE');
        const wantBrake = this.isBraking || this.brakeTapLatched;
        const wantDrive = !isLockedStopped && !wantBrake && (this.controlMode === 'single' || this.isGasPressed);

        const prevSpeed = this.speed;
        if (isLockedStopped) {
          this.speed = 0;
        } else if (wantBrake) {
          this.speed = Math.max(0, this.speed - 42 * dt);
          if (prevSpeed > 1.5) {
            this.smokeSpawnTimer += dt;
            if (this.smokeSpawnTimer > 0.06) {
              this.smokeSpawnTimer = 0;
              this.spawnBrakeSmoke();
            }
          }
        } else if (wantDrive) {
          const targetSpd = this.controlMode === 'single' ? 18.5 : this.maxSpeed;
          this.speed = Math.min(targetSpd, this.speed + 18 * dt);
        } else {
          // 放開油門自然滑行減速
          this.speed = Math.max(0, this.speed - 14 * dt);
        }

        this.sound.updateEngine(this.speed / this.maxSpeed, this.isPlaying);

        // 捲動道路、路緣、風景、白雲
        const moveZ = this.speed * dt;
        this.roadDashes.forEach((d) => {
          d.position.z += moveZ;
          if (d.position.z > 22) d.position.z -= 160;
        });
        this.curbs.forEach((c) => {
          c.position.z += moveZ;
          if (c.position.z > 22) c.position.z -= 160;
        });
        this.sceneryObjects.forEach((obj) => {
          obj.position.z += moveZ;
          if (obj.position.z > 22) obj.position.z -= 162;
        });
        this.clouds.forEach((c) => {
          c.position.x += 0.6 * dt;
          if (c.position.x > 55) c.position.x = -55;
        });

        // 更新事件邏輯
        this.updateEvents(dt);

        // 更新車輛細節（輪胎、攪拌筒、警示燈、煞車燈、車身彈跳）
        this.updateVehicleDetails(dt, this.speed, wantBrake || isLockedStopped);

        // 更新煞車煙霧粒子
        for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
          const p = this.smokeParticles[i];
          p.life -= dt * 1.9;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.scale.addScalar(dt * 1.6);
          p.mesh.material.opacity = Math.max(0, p.life * 0.8);
          if (p.life <= 0) {
            this.scene.remove(p.mesh);
            this.smokeParticles.splice(i, 1);
          }
        }

        // 攝影機平滑跟隨（支援滑鼠拖曳微調視角）
        const targetCamX = 3.2 + Math.sin(this.camYawOffset) * 5.5;
        const targetCamY = 5.1 + this.camPitchOffset * 2.2;
        const targetCamZ = 9.4 + (this.speed / this.maxSpeed) * 0.7;
        this.camera.position.x += (targetCamX - this.camera.position.x) * Math.min(1, dt * 6);
        this.camera.position.y += (targetCamY - this.camera.position.y) * Math.min(1, dt * 6);
        this.camera.position.z += (targetCamZ - this.camera.position.z) * Math.min(1, dt * 6);
        this.camera.lookAt(0, 1.5, -8.5);

        this.renderer.render(this.scene, this.camera);
      }

      updateVehicleDetails(dt, speed, brakeLightsOn) {
        const v = this.vehicleObj;
        // 輪胎轉動
        v.wheels.forEach((w) => {
          w.rotation.x -= speed * dt * 1.45;
        });

        // 水泥攪拌筒旋轉
        if (v.mixerDrum) {
          v.mixerDrum.rotation.z += (0.8 + speed * 0.16) * dt;
        }

        // 車頂警示燈旋轉或紅藍閃爍
        v.beacons.forEach((b) => {
          if (b.mode === 'spin' && b.group) {
            b.group.rotation.y += dt * 7.5;
          } else if (b.mode === 'flashA') {
            const on = Math.floor(this.elapsed * 7) % 2 === 0;
            b.mat.emissiveIntensity = on ? 2.0 : 0.1;
          } else if (b.mode === 'flashB') {
            const on = Math.floor(this.elapsed * 7) % 2 === 1;
            b.mat.emissiveIntensity = on ? 2.0 : 0.1;
          }
        });

        // 車尾煞車燈紅光
        v.brakeLights.forEach((mat) => {
          mat.color.setHex(brakeLightsOn ? 0xff2222 : 0x7f1d1d);
          mat.emissiveIntensity = brakeLightsOn ? 2.2 : 0.12;
        });

        // 可愛的引擎震動與煞車點頭效果
        const bounce = speed > 0.2 ? Math.sin(this.elapsed * 22) * 0.045 : Math.sin(this.elapsed * 6) * 0.015;
        v.root.position.y = bounce;
        const targetPitch = (brakeLightsOn && speed > 1.0) ? -0.08 : (speed > 2 ? 0.02 : 0);
        v.root.rotation.x += (targetPitch - v.root.rotation.x) * Math.min(1, dt * 10);
      }

      // ==================== UI 與按鍵綁定 ====================
      bindUI() {
        // 開始畫面：車輛選擇
        document.querySelectorAll('.vehicle-card').forEach((card) => {
          card.addEventListener('click', () => {
            this.sound.init();
            const v = card.dataset.vehicle;
            this.loadVehicle(v);
            this.sound.playHorn(v);
            document.querySelectorAll('.vehicle-card').forEach((c) => {
              c.classList.remove('border-amber-400', 'bg-amber-50', 'shadow-md');
              c.classList.add('border-slate-200', 'bg-slate-50');
            });
            card.classList.remove('border-slate-200', 'bg-slate-50');
            card.classList.add('border-amber-400', 'bg-amber-50', 'shadow-md');
          });
        });

        // 開始畫面：模式選擇
        document.querySelectorAll('.mode-card').forEach((card) => {
          card.addEventListener('click', () => {
            this.setMode(card.dataset.mode);
            document.querySelectorAll('.mode-card').forEach((c) => {
              c.classList.remove('border-emerald-500', 'bg-emerald-50');
              c.classList.add('border-slate-200', 'bg-slate-50');
            });
            card.classList.remove('border-slate-200', 'bg-slate-50');
            card.classList.add('border-emerald-500', 'bg-emerald-50');
          });
        });

        // 開始遊戲按鈕
        document.getElementById('btn-start-game').addEventListener('click', () => {
          this.sound.init();
          document.getElementById('start-screen').classList.add('hidden');
          document.getElementById('hud').classList.remove('hidden');
          this.isPlaying = true;
          this.setMode(this.controlMode);
          this.sound.playHorn(this.selectedVehicle);
          this.sound.speak('出發囉！注意看前面的燈號喔！', true);
        });

        // 獎章彈窗：再玩一次
        document.getElementById('btn-continue-play').addEventListener('click', () => {
          this.closeVictoryModal();
        });

        // HUD 右上：快速換車
        document.getElementById('btn-switch-vehicle').addEventListener('click', () => {
          const order = ['bulldozer', 'mixer', 'firetruck'];
          const next = order[(order.indexOf(this.selectedVehicle) + 1) % order.length];
          this.loadVehicle(next);
          this.sound.playHorn(next);
          const names = { bulldozer: '換成推土機囉！', mixer: '換成水泥攪拌車囉！', firetruck: '換成消防車囉！' };
          this.sound.speak(names[next], true);
        });

        // HUD 右上：快速切換雙鍵/單鍵模式
        document.getElementById('btn-toggle-mode').addEventListener('click', () => {
          const nextMode = this.controlMode === 'dual' ? 'single' : 'dual';
          this.setMode(nextMode);
          this.sound.speak(nextMode === 'dual' ? '雙鍵模式' : '單鍵自動開車模式', true);
        });

        // HUD 右上：靜音開關
        document.getElementById('btn-mute').addEventListener('click', (e) => {
          const muted = this.sound.toggleMute();
          e.currentTarget.textContent = muted ? '🔇' : '🔊';
        });

        // HUD 底部：喇叭按鈕
        document.getElementById('btn-horn').addEventListener('click', () => {
          this.sound.init();
          this.sound.playHorn(this.selectedVehicle);
        });
      }

      setMode(mode) {
        this.controlMode = mode;
        document.getElementById('hud-mode-label').textContent = mode === 'dual' ? '雙鍵' : '單鍵';
        const btnDrive = document.getElementById('btn-drive');
        const autoBadge = document.getElementById('auto-drive-badge');
        if (mode === 'dual') {
          btnDrive.classList.remove('hidden');
          autoBadge.classList.add('hidden');
          autoBadge.classList.remove('flex');
        } else {
          btnDrive.classList.add('hidden');
          autoBadge.classList.remove('hidden');
          autoBadge.classList.add('flex');
        }
        if (this.eventState === 'IDLE_DRIVING' || this.eventState === 'CLEARED') {
          this.updateSignalBanner('🟢', '綠燈前進！', mode === 'dual' ? '按住右方向鍵開車' : '自動開車中，遇紅燈按空白鍵', 'green');
        }
      }

      triggerDriveDown() {
        if (!this.isPlaying || this.isVictoryOpen) return;
        this.sound.init();
        this.isGasPressed = true;
        this.brakeTapLatched = false;
        document.getElementById('btn-drive').classList.add('pressed');
      }

      triggerDriveUp() {
        this.isGasPressed = false;
        document.getElementById('btn-drive').classList.remove('pressed');
      }

      triggerBrakeDown() {
        if (this.isVictoryOpen) {
          this.closeVictoryModal();
          return;
        }
        if (!this.isPlaying) return;
        this.sound.init();
        this.isBraking = true;
        // 在需要停車的階段，按一下空白鍵即鎖定煞停，對三歲幼兒超友善
        if (this.eventState === 'MUST_STOP' || this.eventState === 'AUTO_BRAKE') {
          this.brakeTapLatched = true;
        }
        if (this.speed > 1.0) {
          this.sound.playBrake();
          this.spawnBrakeSmoke();
        }
        document.getElementById('btn-brake').classList.add('pressed');
      }

      triggerBrakeUp() {
        this.isBraking = false;
        document.getElementById('btn-brake').classList.remove('pressed');
      }

      bindInputs() {
        // 鍵盤事件（防止空白鍵與方向鍵捲動頁面）
        window.addEventListener('keydown', (e) => {
          if (e.code === 'ArrowRight' || e.code === 'Space') {
            e.preventDefault();
          }
          if (e.repeat) return;
          if (e.code === 'ArrowRight') this.triggerDriveDown();
          if (e.code === 'Space') this.triggerBrakeDown();
        });

        window.addEventListener('keyup', (e) => {
          if (e.code === 'ArrowRight') this.triggerDriveUp();
          if (e.code === 'Space') this.triggerBrakeUp();
        });

        // 螢幕大型按鈕：支援滑鼠與多點觸控 (Pointer Events)
        const btnDrive = document.getElementById('btn-drive');
        const btnBrake = document.getElementById('btn-brake');

        btnDrive.addEventListener('pointerdown', (e) => { e.preventDefault(); this.triggerDriveDown(); });
        btnDrive.addEventListener('pointerup', () => this.triggerDriveUp());
        btnDrive.addEventListener('pointerleave', () => this.triggerDriveUp());
        btnDrive.addEventListener('pointercancel', () => this.triggerDriveUp());

        btnBrake.addEventListener('pointerdown', (e) => { e.preventDefault(); this.triggerBrakeDown(); });
        btnBrake.addEventListener('pointerup', () => this.triggerBrakeUp());
        btnBrake.addEventListener('pointerleave', () => this.triggerBrakeUp());
        btnBrake.addEventListener('pointercancel', () => this.triggerBrakeUp());

        // 滑鼠拖曳微調 3D 攝影機角度（方便欣賞玩具小車）
        this.canvas.addEventListener('mousedown', (e) => {
          this.isDraggingCam = true;
          this.dragStartX = e.clientX;
          this.dragStartY = e.clientY;
        });
        window.addEventListener('mousemove', (e) => {
          if (!this.isDraggingCam) return;
          const dx = (e.clientX - this.dragStartX) * 0.005;
          const dy = (e.clientY - this.dragStartY) * 0.005;
          this.camYawOffset = Math.max(-0.85, Math.min(0.85, this.camYawOffset + dx));
          this.camPitchOffset = Math.max(-0.5, Math.min(0.8, this.camPitchOffset + dy));
          this.dragStartX = e.clientX;
          this.dragStartY = e.clientY;
        });
        window.addEventListener('mouseup', () => {
          this.isDraggingCam = false;
        });
      }
    }

    // 確保在 window.onload 後啟動 3D 遊戲與動畫迴圈
    window.onload = function () {
      const app = new GameApp();
      app.animate();
    };
