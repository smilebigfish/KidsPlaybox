/**
     * ============================================================================
     * 消防車救火大冒險 (Fire Truck Rescue Adventure)
     * 專為三歲幼童打造的 Three.js 積木風 3D 互動網頁遊戲
     * 特色：零失敗感、固定 45 度俯視防迷路視角、智慧輔助瞄準、拋物線水柱、純 Web Audio 音效
     * ============================================================================
     */

    // ============================================================================
    // 1. 純 Web Audio API 音效引擎（零外部音檔，專為幼童耳朵調校的柔和音量）
    // ============================================================================
    class SoundEngine {
      constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.isInitialized = false;

        // 持續音效節點
        this.engineOsc = null;
        this.engineGain = null;
        this.waterSource = null;
        this.waterGain = null;
        this.sirenInterval = null;
        this.sirenTimeout = null;
        this.sirenActive = false;
      }

      /** 必須在點擊事件中呼叫，解鎖 iOS / Safari 音效播放 */
      init() {
        try {
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
          }
          if (this.ctx.state === 'suspended') {
            this.ctx.resume();
          }
          if (!this.isInitialized) {
            this._setupContinuousNodes();
            this.isInitialized = true;
          }
        } catch (err) {
          console.warn('Web Audio 初始化略過:', err);
        }
      }

      /** 建立引擎低頻聲與噴水白噪音濾波器 */
      _setupContinuousNodes() {
        if (!this.ctx) return;

        // 1) 柔和引擎嚕嚕聲 (Triangle 92Hz -> Lowpass 240Hz)
        const engineOsc = this.ctx.createOscillator();
        const engineFilter = this.ctx.createBiquadFilter();
        const engineGain = this.ctx.createGain();
        engineOsc.type = 'triangle';
        engineOsc.frequency.value = 90;
        engineFilter.type = 'lowpass';
        engineFilter.frequency.value = 230;
        engineGain.gain.value = 0.0001;

        engineOsc.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(this.ctx.destination);
        engineOsc.start();
        this.engineOsc = engineOsc;
        this.engineGain = engineGain;

        // 2) 高壓水柱沙沙聲 (循環白噪音 -> Lowpass 1200Hz)
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const waterSource = this.ctx.createBufferSource();
        waterSource.buffer = noiseBuffer;
        waterSource.loop = true;

        const waterFilter = this.ctx.createBiquadFilter();
        waterFilter.type = 'lowpass';
        waterFilter.frequency.value = 1200;
        waterFilter.Q.value = 1.2;

        const waterGain = this.ctx.createGain();
        waterGain.gain.value = 0.0001;

        waterSource.connect(waterFilter);
        waterFilter.connect(waterGain);
        waterGain.connect(this.ctx.destination);
        waterSource.start();
        this.waterSource = waterSource;
        this.waterGain = waterGain;
      }

      /** 切換靜音狀態 */
      toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
          this.setDriving(false);
          this.setSpraying(false);
        }
        return this.isMuted;
      }

      /** 控制引擎聲開關與微幅音高變化 */
      setDriving(isMoving) {
        if (!this.ctx || !this.engineGain || !this.engineOsc) return;
        try {
          const now = this.ctx.currentTime;
          const targetGain = (isMoving && !this.isMuted) ? 0.085 : 0.0001;
          const targetFreq = isMoving ? 96 + Math.sin(now * 14) * 6 : 78;
          this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
          this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
        } catch (e) {}
      }

      /** 控制噴水沙沙聲開關 */
      setSpraying(isSpraying) {
        if (!this.ctx || !this.waterGain) return;
        try {
          const now = this.ctx.currentTime;
          const targetGain = (isSpraying && !this.isMuted) ? 0.13 : 0.0001;
          this.waterGain.gain.setTargetAtTime(targetGain, now, 0.04);
        } catch (e) {}
      }

      /** 播放柔和的「喔伊～喔伊～」消防警鈴聲 */
      playSiren(durationSec = 2.0, onStateChange = null) {
        if (onStateChange) onStateChange(true);
        this.sirenActive = true;

        if (this.sirenTimeout) clearTimeout(this.sirenTimeout);
        this.sirenTimeout = setTimeout(() => {
          this.sirenActive = false;
          if (onStateChange) onStateChange(false);
        }, durationSec * 1000);

        if (!this.ctx || this.isMuted) return;
        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(650, now);

          // 在 650Hz 與 850Hz 之間平順交替
          const cycles = Math.max(2, Math.round(durationSec * 2));
          const step = durationSec / cycles;
          for (let i = 0; i < cycles; i++) {
            const t = now + i * step;
            const highFreq = (i % 2 === 0) ? 850 : 650;
            osc.frequency.linearRampToValueAtTime(highFreq, t + step * 0.85);
          }

          // 柔和淡入與淡出，保護幼兒耳朵
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.10, now + 0.12);
          gain.gain.setValueAtTime(0.10, now + Math.max(0.2, durationSec - 0.25));
          gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + durationSec + 0.05);
        } catch (e) {}
      }

      /** 播放雲梯機械「喀喀喀」轉動聲 + 瞄準鎖定提示音 */
      playAimSound(isLocked) {
        if (!this.ctx || this.isMuted) return;
        try {
          const now = this.ctx.currentTime;
          // 3 聲清脆積木齒輪喀喀聲
          for (let i = 0; i < 3; i++) {
            const t = now + i * 0.055;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(320 + i * 70, t);
            osc.frequency.exponentialRampToValueAtTime(140, t + 0.035);
            g.gain.setValueAtTime(0.09, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.05);
          }

          // 若成功鎖定火源，加上愉快的「叮咚！」鎖定聲
          if (isLocked) {
            const notes = [880, 1318.5];
            notes.forEach((freq, idx) => {
              const t = now + 0.16 + idx * 0.09;
              const osc = this.ctx.createOscillator();
              const g = this.ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, t);
              g.gain.setValueAtTime(0.11, t);
              g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
              osc.connect(g);
              g.connect(this.ctx.destination);
              osc.start(t);
              osc.stop(t + 0.26);
            });
          }
        } catch (e) {}
      }

      /** 播放滅火成功歡樂音階 (C5 - E5 - G5 - C6) */
      playVictory() {
        if (!this.ctx || this.isMuted) return;
        try {
          const now = this.ctx.currentTime;
          const melody = [
            { f: 523.25, t: 0.00, d: 0.22 }, // Do
            { f: 659.25, t: 0.14, d: 0.22 }, // Mi
            { f: 783.99, t: 0.28, d: 0.22 }, // Sol
            { f: 1046.50, t: 0.44, d: 0.55 } // 高音 Do
          ];
          melody.forEach((n) => {
            const osc = this.ctx.createOscillator();
            const overtone = this.ctx.createOscillator();
            const g = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(n.f, now + n.t);
            overtone.type = 'triangle';
            overtone.frequency.setValueAtTime(n.f * 2, now + n.t);

            g.gain.setValueAtTime(0.001, now + n.t);
            g.gain.linearRampToValueAtTime(0.14, now + n.t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);

            const og = this.ctx.createGain();
            og.gain.value = 0.25;

            osc.connect(g);
            overtone.connect(og);
            og.connect(g);
            g.connect(this.ctx.destination);

            osc.start(now + n.t);
            overtone.start(now + n.t);
            osc.stop(now + n.t + n.d + 0.05);
            overtone.stop(now + n.t + n.d + 0.05);
          });
        } catch (e) {}
      }

      /** 可愛按鈕啵啵聲 */
      playPop() {
        if (!this.ctx || this.isMuted) return;
        try {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
          g.gain.setValueAtTime(0.08, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
        } catch (e) {}
      }
    }

    // ============================================================================
    // 2. 全域遊戲狀態與常數設定
    // ============================================================================
    const sound = new SoundEngine();
    const store = window.KPBStorage('fire-truck');
    const DIFFS = {
      easy: { label: '簡單', drain: 0.0115, zone: 5.2 },
      normal: { label: '普通', drain: 0.008, zone: 4.6 },
      hard: { label: '困難', drain: 0.006, zone: 4.0 }
    };
    let diff = DIFFS[store.get('diff')] ? store.get('diff') : 'easy';

    let scene, camera, renderer, clock;
    let gameStarted = false;
    let rescuedCount = 0;

    // 場地邊界（確保消防車永遠不會掉出積木世界）
    const WORLD_BOUNDS = { minX: -32.5, maxX: 32.5, minZ: -24.5, maxZ: 24.5 };

    // 玩家輸入狀態（同時支援多點觸控與鍵盤）
    const input = {
      up: false,
      down: false,
      left: false,
      right: false,
      spray: false
    };

    // 消防車狀態與物件參考
    const truck = {
      group: null,
      bodyGroup: null,
      wheels: [],
      turntable: null,
      ladderPivot: null,
      nozzleTip: null,
      redLightMat: null,
      blueLightMat: null,
      redHalo: null,
      blueHalo: null,
      x: 0,
      z: 0,
      rotationY: 0,
      speed: 14.5,
      radius: 1.85,
      targetTurntableYaw: 0,
      targetLadderPitch: 0.05,
      isAimedAtFire: false,
      freeLiftToggle: false,
      hopTimer: 0
    };

    // 導引箭頭
    let guideArrowGroup = null;

    // 房子與碰撞清單
    const houses = [];
    const houseColliders = [];

    // 當前火警任務狀態
    const fireState = {
      activeHouseIndex: -1,
      lastHouseIndex: -1,
      health: 1.0,        // 1.0 = 大火, 0.0 = 熄滅
      isActive: false,
      inZone: false,
      nextMissionTimer: 0,
      flameGroup: null,
      flameMeshes: [],
      smokeMeshes: [],
      lightBeam: null,
      parkingRing: null,
      parkingDisc: null,
      reticleGroup: null,
      firePos: new THREE.Vector3()
    };

    // 粒子陣列（水柱、水花、白煙、煙火紙花、花朵動畫）
    const waterParticles = [];
    const splashParticles = [];
    const confettiParticles = [];
    const bloomingFlowers = [];
    let waterSpawnAccumulator = 0;

    // 共用幾何體與材質（確保在平板上也能保持流暢 60fps）
    const sharedGeo = {};
    const sharedMat = {};

    // UI DOM 參考
    const ui = {
      startOverlay: document.getElementById('start-overlay'),
      btnStart: document.getElementById('btn-start'),
      scorePill: document.getElementById('score-pill'),
      diffLabel: document.getElementById('diff-label'),
      scoreCount: document.getElementById('score-count'),
      btnSiren: document.getElementById('btn-siren'),
      btnMute: document.getElementById('btn-mute'),
      btnAim: document.getElementById('btn-aim'),
      btnSpray: document.getElementById('btn-spray'),
      toastBanner: document.getElementById('toast-banner'),
      progressWrap: document.getElementById('water-progress-wrap'),
      progressFill: document.getElementById('water-progress-fill')
    };

    let toastTimer = null;
    function showToast(text, isAlert = false, duration = 2400) {
      ui.toastBanner.textContent = text;
      ui.toastBanner.classList.toggle('alert-style', isAlert);
      ui.toastBanner.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        ui.toastBanner.classList.remove('show');
      }, duration);
    }

    // ============================================================================
    // 3. 建立 Three.js 場景與光影
    // ============================================================================
    function initScene() {
      const container = document.getElementById('game-container');

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x93d5ff);
      scene.fog = new THREE.Fog(0x93d5ff, 58, 125);

      // 固定 45 度等距感透視相機（絕不隨車頭旋轉，讓三歲幼童方向感最直覺）
      camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 220);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      clock = new THREE.Clock();

      // 柔和明亮的玩具箱光影
      const hemiLight = new THREE.HemisphereLight(0xffffff, 0x7bc96f, 0.85);
      hemiLight.position.set(0, 50, 0);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
      sunLight.position.set(28, 48, 24);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 130;
      const d = 46;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      scene.add(sunLight);

      // 初始化共用粒子資源
      sharedGeo.waterDrop = new THREE.SphereGeometry(0.28, 7, 7);
      sharedGeo.splashDrop = new THREE.SphereGeometry(0.18, 6, 6);
      sharedGeo.confetti = new THREE.BoxGeometry(0.36, 0.36, 0.1);

      sharedMat.waterBlue = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 });
      sharedMat.waterWhite = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92 });
      sharedMat.steam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });

      // 建構積木世界元件
      buildToyTown();
      buildFireTruck();
      buildGuideArrow();
      buildFireVisuals();

      // 初始相機位置
      updateCamera(1.0);
    }

    // ============================================================================
    // 4. 建構 TOMICA / 樂高積木風小鎮（超寬馬路、6 棟彩色小屋、圍欄、積木樹）
    // ============================================================================
    function buildToyTown() {
      // 1) 翠綠積木草地底板
      const grassGeo = new THREE.PlaneGeometry(180, 180);
      const grassMat = new THREE.MeshLambertMaterial({ color: 0x76d36b });
      const grass = new THREE.Mesh(grassGeo, grassMat);
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      scene.add(grass);

      // 內圍小鎮淺綠底板（增加層次感）
      const townBase = new THREE.Mesh(
        new THREE.BoxGeometry(74, 0.2, 56),
        new THREE.MeshLambertMaterial({ color: 0x8be27e })
      );
      townBase.position.set(0, -0.09, 0);
      townBase.receiveShadow = true;
      scene.add(townBase);

      // 2) 超寬敞馬路（車寬的 3~4 倍，完全不卡車！）
      const roadMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const curbMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const crosswalkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      function addRoad(x, z, w, h) {
        // 淺米色路緣
        const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.08, h + 0.9), curbMat);
        curb.position.set(x, 0.04, z);
        curb.receiveShadow = true;
        scene.add(curb);

        // 柏油路面
        const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, h), roadMat);
        road.position.set(x, 0.06, z);
        road.receiveShadow = true;
        scene.add(road);
      }

      // 中央主幹道（超寬 11 單位）
      addRoad(0, 0, 68, 11);
      // 上下環繞道
      addRoad(0, -21, 68, 7.5);
      addRoad(0, 21, 68, 7.5);
      // 四條縱向連接道
      addRoad(-30.5, 0, 7.5, 49.5);
      addRoad(-10.5, 0, 8.2, 49.5);
      addRoad(10.5, 0, 8.2, 49.5);
      addRoad(30.5, 0, 7.5, 49.5);

      // 中央主幹道黃色虛線
      for (let x = -28; x <= 28; x += 4.2) {
        if (Math.abs(x - -10.5) < 4 || Math.abs(x - 10.5) < 4) continue;
        const dash = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.03, 0.35), stripeMat);
        dash.position.set(x, 0.13, 0);
        scene.add(dash);
      }

      // 可愛白色斑馬線
      const crosswalkLocations = [
        { x: -15.5, z: 0, vertical: true },
        { x: -5.5, z: 0, vertical: true },
        { x: 5.5, z: 0, vertical: true },
        { x: 15.5, z: 0, vertical: true }
      ];
      crosswalkLocations.forEach(cw => {
        for (let i = -3.6; i <= 3.6; i += 1.45) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.03, 0.65), crosswalkMat);
          bar.position.set(cw.x, 0.13, cw.z + i);
          scene.add(bar);
        }
      });

      // 3) 6 棟不同顏色的積木小屋
      const houseSpecs = [
        { name: '黃色小屋', x: -20.5, z: -12, wall: 0xfde047, roof: 0xf97316, door: 0x92400e, parkX: -20.5, parkZ: -2.8 },
        { name: '藍色小屋', x: 0,     z: -12, wall: 0x7dd3fc, roof: 0x2563eb, door: 0x1e3a8a, parkX: 0,     parkZ: -2.8 },
        { name: '粉紅小屋', x: 20.5,  z: -12, wall: 0xf9a8d4, roof: 0xdb2777, door: 0x831843, parkX: 20.5,  parkZ: -2.8 },
        { name: '薄荷小屋', x: -20.5, z: 12,  wall: 0x6ee7b7, roof: 0x059669, door: 0x064e3b, parkX: -20.5, parkZ: 2.8  },
        { name: '橘色小屋', x: 0,     z: 12,  wall: 0xfdba74, roof: 0xea580c, door: 0x7c2d12, parkX: 0,     parkZ: 2.8  },
        { name: '紫色小屋', x: 20.5,  z: 12,  wall: 0xd8b4fe, roof: 0x7c3aed, door: 0x4c1d95, parkX: 20.5,  parkZ: 2.8  }
      ];

      houseSpecs.forEach((spec, idx) => {
        const houseObj = createToyHouse(spec, idx);
        houses.push(houseObj);
        // 加入平滑滑動碰撞箱 (AABB)
        houseColliders.push({
          minX: spec.x - 4.1,
          maxX: spec.x + 4.1,
          minZ: spec.z - 3.6,
          maxZ: spec.z + 3.6
        });
      });

      // 4) 外圍彩色積木圍欄（視覺邊界，確保車子不開出世界）
      buildPerimeterFences();

      // 5) 積木小樹點綴小鎮四周與草皮
      const treeSpots = [
        [-38, -28], [-25, -30], [-10, -30], [8, -30], [24, -30], [38, -28],
        [-38, 28],  [-24, 30],  [-8, 30],   [10, 30], [26, 30],  [38, 28],
        [-39, -12], [-39, 0],   [-39, 12],
        [39, -12],  [39, 0],    [39, 12],
        [-25.5, -12], [25.5, -12], [-25.5, 12], [25.5, 12]
      ];
      treeSpots.forEach(([tx, tz], i) => {
        createToyTree(tx, tz, 0.95 + (i % 3) * 0.18);
      });
    }

    /** 建立單棟可愛積木風小屋 */
    function createToyHouse(spec, index) {
      const group = new THREE.Group();
      group.position.set(spec.x, 0, spec.z);

      // 白色底座地基
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 0.5, 6.6),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc })
      );
      base.position.y = 0.25;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);

      // 主屋牆身
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 4.4, 5.8),
        new THREE.MeshLambertMaterial({ color: spec.wall })
      );
      body.position.y = 2.7;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      // 斜頂積木屋頂（4面圓錐旋轉 45 度形成經典玩具小屋頂）
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(5.5, 3.2, 4),
        new THREE.MeshLambertMaterial({ color: spec.roof })
      );
      roof.position.y = 6.5;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      roof.receiveShadow = true;
      group.add(roof);

      // 小煙囪
      const chimney = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 2.0, 1.0),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      chimney.position.set(1.8, 6.6, -1.0);
      chimney.castShadow = true;
      group.add(chimney);

      // 前後兩面都加上可愛的門與窗戶（從 45 度視角看每一排房子都很可愛）
      const doorMat = new THREE.MeshLambertMaterial({ color: spec.door });
      const winFrameMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const winGlassMat = new THREE.MeshLambertMaterial({ color: 0xe0f2fe });

      [1, -1].forEach(side => {
        const zPos = side * 2.95;
        // 小門
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, 0.16), doorMat);
        door.position.set(0, 1.65, zPos);
        group.add(door);

        // 門把
        const knob = new THREE.Mesh(
          new THREE.SphereGeometry(0.12, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
        knob.position.set(0.45, 1.6, zPos + side * 0.12);
        group.add(knob);

        // 左右兩扇小窗
        [-2.05, 2.05].forEach(wx => {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.15), winFrameMat);
          frame.position.set(wx, 3.0, zPos);
          group.add(frame);

          const glass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.18), winGlassMat);
          glass.position.set(wx, 3.0, zPos + side * 0.02);
          group.add(glass);
        });
      });

      // 花朵容器（滅火成功時會開滿鮮花）
      const flowersGroup = new THREE.Group();
      group.add(flowersGroup);

      scene.add(group);

      return {
        index,
        name: spec.name,
        x: spec.x,
        z: spec.z,
        parkX: spec.parkX,
        parkZ: spec.parkZ,
        fireY: 6.4,
        group,
        flowersGroup,
        hasBloomed: false
      };
    }

    /** 建立外圍彩色積木圍欄 */
    function buildPerimeterFences() {
      const postColors = [0xfef08a, 0x93c5fd, 0xf9a8d4, 0x86efac, 0xfdba74];
      const railMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const postGeo = new THREE.BoxGeometry(0.65, 1.8, 0.65);

      const minX = -35.5, maxX = 35.5, minZ = -27.2, maxZ = 27.2;

      // 上下兩側圍欄
      [minZ, maxZ].forEach(z => {
        const rail1 = new THREE.Mesh(new THREE.BoxGeometry(maxX - minX, 0.28, 0.22), railMat);
        rail1.position.set(0, 1.25, z);
        scene.add(rail1);
        const rail2 = new THREE.Mesh(new THREE.BoxGeometry(maxX - minX, 0.28, 0.22), railMat);
        rail2.position.set(0, 0.65, z);
        scene.add(rail2);

        let idx = 0;
        for (let x = minX; x <= maxX; x += 3.55) {
          const post = new THREE.Mesh(
            postGeo,
            new THREE.MeshLambertMaterial({ color: postColors[idx++ % postColors.length] })
          );
          post.position.set(x, 0.9, z);
          post.castShadow = true;
          scene.add(post);
        }
      });

      // 左右兩側圍欄
      [minX, maxX].forEach(x => {
        const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, maxZ - minZ), railMat);
        rail1.position.set(x, 1.25, 0);
        scene.add(rail1);
        const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, maxZ - minZ), railMat);
        rail2.position.set(x, 0.65, 0);
        scene.add(rail2);

        let idx = 0;
        for (let z = minZ + 3.4; z < maxZ; z += 3.4) {
          const post = new THREE.Mesh(
            postGeo,
            new THREE.MeshLambertMaterial({ color: postColors[idx++ % postColors.length] })
          );
          post.position.set(x, 0.9, z);
          post.castShadow = true;
          scene.add(post);
        }
      });
    }

    /** 建立可愛 Low-Poly 積木樹 */
    function createToyTree(x, z, scale = 1.0) {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.6, 1.8, 7),
        new THREE.MeshLambertMaterial({ color: 0x92400e })
      );
      trunk.position.y = 0.9;
      trunk.castShadow = true;
      tree.add(trunk);

      const leafMat1 = new THREE.MeshLambertMaterial({ color: 0x22c55e });
      const leafMat2 = new THREE.MeshLambertMaterial({ color: 0x4ade80 });

      const layer1 = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.5, 7), leafMat1);
      layer1.position.y = 2.6;
      layer1.castShadow = true;
      tree.add(layer1);

      const layer2 = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.1, 7), leafMat2);
      layer2.position.y = 4.1;
      layer2.castShadow = true;
      tree.add(layer2);

      scene.add(tree);
    }

    // ============================================================================
    // 5. 建構 TOMICA 風格紅色 3D 雲梯消防車
    // ============================================================================
    function buildFireTruck() {
      const group = new THREE.Group();
      const bodyGroup = new THREE.Group();
      group.add(bodyGroup);

      const redMat = new THREE.MeshStandardMaterial({ color: 0xe52521, roughness: 0.28, metalness: 0.08 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
      const silverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.45 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.15, metalness: 0.2 });
      const darkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });

      // 1) 車體底盤（本地座標 +Z 為車頭方向）
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 4.7), darkMat);
      chassis.position.set(0, 0.65, 0);
      chassis.castShadow = true;
      bodyGroup.add(chassis);

      // 2) 後部紅色車身
      const rearBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.35, 2.8), redMat);
      rearBody.position.set(0, 1.5, -0.85);
      rearBody.castShadow = true;
      bodyGroup.add(rearBody);

      // 後部車身側邊白條紋（TOMICA 經典塗裝）
      const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.28, 2.82), whiteMat);
      sideStripe.position.set(0, 1.48, -0.85);
      bodyGroup.add(sideStripe);

      // 後部兩側裝備捲門
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 1.5), silverMat);
      shutter.position.set(0, 1.45, -1.05);
      bodyGroup.add(shutter);

      // 3) 前方駕駛室 (Cab)
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.32, 1.85, 1.75), redMat);
      cab.position.set(0, 1.75, 1.4);
      cab.castShadow = true;
      bodyGroup.add(cab);

      // 駕駛室前白條紋
      const cabStripe = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.28, 1.8), whiteMat);
      cabStripe.position.set(0, 1.48, 1.4);
      bodyGroup.add(cabStripe);

      // 擋風玻璃與側窗
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.78, 0.12), glassMat);
      windshield.position.set(0, 2.08, 2.26);
      bodyGroup.add(windshield);

      const sideWindow = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 1.05), glassMat);
      sideWindow.position.set(0, 2.08, 1.45);
      bodyGroup.add(sideWindow);

      // 銀色前水箱護罩與前後保險桿
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.12), silverMat);
      grille.position.set(0, 1.15, 2.28);
      bodyGroup.add(grille);

      const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.36, 0.36), silverMat);
      frontBumper.position.set(0, 0.68, 2.38);
      frontBumper.castShadow = true;
      bodyGroup.add(frontBumper);

      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.36, 0.3), silverMat);
      rearBumper.position.set(0, 0.68, -2.35);
      bodyGroup.add(rearBumper);

      // 發亮大車燈（溫暖黃光）
      const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      [-0.85, 0.85].forEach(hx => {
        const light = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), headlightMat);
        light.rotation.x = Math.PI / 2;
        light.position.set(hx, 1.12, 2.28);
        bodyGroup.add(light);
      });

      // 4) 車頂紅藍交替閃爍警示燈排
      const lightBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.45), whiteMat);
      lightBase.position.set(0, 2.74, 1.45);
      bodyGroup.add(lightBase);

      truck.redLightMat = new THREE.MeshStandardMaterial({
        color: 0xff2222,
        emissive: 0xff0000,
        emissiveIntensity: 1.5,
        roughness: 0.2
      });
      truck.blueLightMat = new THREE.MeshStandardMaterial({
        color: 0x2288ff,
        emissive: 0x0066ff,
        emissiveIntensity: 0.2,
        roughness: 0.2
      });

      const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.38), truck.redLightMat);
      redBeacon.position.set(-0.42, 2.95, 1.45);
      bodyGroup.add(redBeacon);

      const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.38), truck.blueLightMat);
      blueBeacon.position.set(0.42, 2.95, 1.45);
      bodyGroup.add(blueBeacon);

      // 柔和閃爍光暈球（加強視覺回饋）
      truck.redHalo = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xff4444, transparent: true, opacity: 0.45 })
      );
      truck.redHalo.position.copy(redBeacon.position);
      bodyGroup.add(truck.redHalo);

      truck.blueHalo = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 })
      );
      truck.blueHalo.position.copy(blueBeacon.position);
      bodyGroup.add(truck.blueHalo);

      // 5) 四顆會滾動的黑白 TOMICA 輪胎
      const wheelPositions = [
        [-1.18, 0.56, 1.45],
        [ 1.18, 0.56, 1.45],
        [-1.18, 0.56, -1.35],
        [ 1.18, 0.56, -1.35]
      ];
      const tireGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.46, 16);
      const hubGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.49, 12);
      const dotGeo = new THREE.BoxGeometry(0.52, 0.14, 0.14);

      wheelPositions.forEach(([wx, wy, wz]) => {
        const wGroup = new THREE.Group();
        wGroup.position.set(wx, wy, wz);

        const tire = new THREE.Mesh(tireGeo, darkMat);
        tire.rotation.z = Math.PI / 2;
        tire.castShadow = true;
        wGroup.add(tire);

        const hub = new THREE.Mesh(hubGeo, whiteMat);
        hub.rotation.z = Math.PI / 2;
        wGroup.add(hub);

        // 輪框小橫條，讓車輪滾動時一眼就能看出在旋轉
        const spoke = new THREE.Mesh(dotGeo, redMat);
        wGroup.add(spoke);

        bodyGroup.add(wGroup);
        truck.wheels.push(wGroup);
      });

      // 6) 車背旋轉雲梯座 + 白色雲梯 + 銀色高壓水砲
      const turntable = new THREE.Group();
      turntable.position.set(0, 2.22, -1.15);
      bodyGroup.add(turntable);

      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.85, 0.32, 16), silverMat);
      baseRing.position.y = 0.16;
      turntable.add(baseRing);

      // 雲梯仰角轉軸（沿本地 +Z 延伸，rotation.x 為負值代表往上抬高！）
      const ladderPivot = new THREE.Group();
      ladderPivot.position.set(0, 0.42, 0);
      turntable.add(ladderPivot);

      // 兩條白色主梯軌
      const railGeo = new THREE.BoxGeometry(0.16, 0.24, 3.8);
      const leftRail = new THREE.Mesh(railGeo, whiteMat);
      leftRail.position.set(-0.42, 0.12, 1.55);
      leftRail.castShadow = true;
      ladderPivot.add(leftRail);

      const rightRail = new THREE.Mesh(railGeo, whiteMat);
      rightRail.position.set(0.42, 0.12, 1.55);
      rightRail.castShadow = true;
      ladderPivot.add(rightRail);

      // 7 階橫桿
      const rungGeo = new THREE.BoxGeometry(0.84, 0.11, 0.14);
      for (let i = 0; i < 7; i++) {
        const rung = new THREE.Mesh(rungGeo, whiteMat);
        rung.position.set(0, 0.12, -0.05 + i * 0.56);
        ladderPivot.add(rung);
      }

      // 雲梯頂端的銀色水砲與藍色噴口
      const cannonBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.45), silverMat);
      cannonBase.position.set(0, 0.3, 3.35);
      ladderPivot.add(cannonBase);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.72, 12), silverMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.36, 3.72);
      ladderPivot.add(barrel);

      const tipRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.19, 0.16, 12),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
      );
      tipRing.rotation.x = Math.PI / 2;
      tipRing.position.set(0, 0.36, 4.05);
      ladderPivot.add(tipRing);

      // 噴水口世界座標錨點
      const nozzleTip = new THREE.Object3D();
      nozzleTip.position.set(0, 0.36, 4.18);
      ladderPivot.add(nozzleTip);

      truck.group = group;
      truck.bodyGroup = bodyGroup;
      truck.turntable = turntable;
      truck.ladderPivot = ladderPivot;
      truck.nozzleTip = nozzleTip;

      scene.add(group);
    }

    // ============================================================================
    // 6. 防迷路：環繞消防車腳下的亮紅色導引箭頭
    // ============================================================================
    function buildGuideArrow() {
      guideArrowGroup = new THREE.Group();

      const arrowPivot = new THREE.Group();
      arrowPivot.position.set(0, 0.42, 3.7); // 位於消防車周圍半徑 3.7 處，指向 +Z

      const arrowMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
      const borderMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      // 可愛粗壯三角形箭頭
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.2, 3), arrowMat);
      cone.rotation.x = Math.PI / 2;
      cone.scale.set(1.0, 1.0, 0.35);
      arrowPivot.add(cone);

      const halo = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.38, 3), borderMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = -0.06;
      halo.scale.set(1.0, 1.0, 0.25);
      arrowPivot.add(halo);

      guideArrowGroup.add(arrowPivot);
      scene.add(guideArrowGroup);
    }

    // ============================================================================
    // 7. 建構火焰、煙霧、指引光柱、發光停車光圈與鎖定紅準心
    // ============================================================================
    function buildFireVisuals() {
      // 1) 卡通火焰與白煙群組
      const flameGroup = new THREE.Group();
      const flameColors = [0xff4500, 0xff8c00, 0xfde047, 0xef4444];
      const flameGeo = new THREE.DodecahedronGeometry(0.72, 0);

      for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: flameColors[i % flameColors.length],
          transparent: true,
          opacity: 0.92
        });
        const m = new THREE.Mesh(flameGeo, mat);
        m.userData = {
          angle: (i / 14) * Math.PI * 2,
          radius: (i % 3) * 0.65,
          speed: 3.2 + (i % 4) * 0.7,
          phase: i * 0.65,
          baseScale: 0.75 + (i % 3) * 0.35
        };
        flameGroup.add(m);
        fireState.flameMeshes.push(m);
      }

      // 飄浮煙霧球
      const smokeGeo = new THREE.SphereGeometry(0.65, 8, 8);
      for (let i = 0; i < 6; i++) {
        const sMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 });
        const sm = new THREE.Mesh(smokeGeo, sMat);
        sm.userData = { phase: i * (Math.PI / 3), offsetX: (i % 2 === 0 ? 0.5 : -0.5) };
        flameGroup.add(sm);
        fireState.smokeMeshes.push(sm);
      }

      flameGroup.visible = false;
      scene.add(flameGroup);
      fireState.flameGroup = flameGroup;

      // 2) 直衝天際的柔和金色指引光柱
      const beamGeo = new THREE.CylinderGeometry(1.1, 2.2, 26, 16, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.visible = false;
      scene.add(beam);
      fireState.lightBeam = beam;

      // 3) 房子前方超大型發光停車光圈
      const ringGeo = new THREE.RingGeometry(4.1, 4.95, 36);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92
      });
      const parkingRing = new THREE.Mesh(ringGeo, ringMat);
      parkingRing.rotation.x = -Math.PI / 2;
      parkingRing.position.y = 0.19;
      parkingRing.visible = false;
      scene.add(parkingRing);
      fireState.parkingRing = parkingRing;

      const discGeo = new THREE.CircleGeometry(4.1, 36);
      const discMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.25,
        depthWrite: false
      });
      const parkingDisc = new THREE.Mesh(discGeo, discMat);
      parkingDisc.rotation.x = -Math.PI / 2;
      parkingDisc.position.y = 0.17;
      parkingDisc.visible = false;
      scene.add(parkingDisc);
      fireState.parkingDisc = parkingDisc;

      // 4) 瞄準鎖定時的可愛旋轉紅色準心
      const reticleGroup = new THREE.Group();
      const retMat = new THREE.MeshBasicMaterial({ color: 0xff2222, depthTest: false });
      const retOutlineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false });

      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 10, 28), retMat);
      const whiteRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.06, 8, 28), retOutlineMat);
      reticleGroup.add(outerRing, whiteRing);

      // 四個十字刻度線
      for (let i = 0; i < 4; i++) {
        const tick = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.14), retMat);
        const angle = (i * Math.PI) / 2;
        tick.position.set(Math.cos(angle) * 1.55, Math.sin(angle) * 1.55, 0);
        tick.rotation.z = angle + Math.PI / 2;
        reticleGroup.add(tick);
      }

      reticleGroup.renderOrder = 999;
      reticleGroup.visible = false;
      scene.add(reticleGroup);
      fireState.reticleGroup = reticleGroup;
    }

    // ============================================================================
    // 8. 任務循環：啟動新火警、瞄準、灑水、滅火開花慶祝
    // ============================================================================
    function startNewFireMission() {
      // 隨機挑選一棟與上次不同的小屋
      const candidates = houses.filter(h => h.index !== fireState.lastHouseIndex);
      const picked = candidates[Math.floor(Math.random() * candidates.length)];

      fireState.activeHouseIndex = picked.index;
      fireState.lastHouseIndex = picked.index;
      fireState.health = 1.0;
      fireState.isActive = true;
      fireState.inZone = false;
      truck.isAimedAtFire = false;

      fireState.firePos.set(picked.x, picked.fireY, picked.z);

      // 定位火焰、光柱、停車光圈與準心
      fireState.flameGroup.position.copy(fireState.firePos);
      fireState.flameGroup.visible = true;

      fireState.lightBeam.position.set(picked.x, 13, picked.z);
      fireState.lightBeam.visible = true;

      fireState.parkingRing.position.set(picked.parkX, 0.19, picked.parkZ);
      fireState.parkingRing.visible = true;

      fireState.parkingDisc.position.set(picked.parkX, 0.17, picked.parkZ);
      fireState.parkingDisc.visible = true;

      fireState.reticleGroup.position.set(picked.x, picked.fireY + 0.8, picked.z);
      fireState.reticleGroup.visible = false;

      ui.progressFill.style.width = '0%';
      ui.progressWrap.classList.remove('visible');

      // 播放柔和警鈴與溫馨提示
      triggerSirenButtonEffect(2.0);
      showToast(`🔥 ${picked.name}著火了！快出動！`, true, 2300);
    }

    /** 觸發瞄準動作（按鈕或空白鍵） */
    function triggerAimAction() {
      sound.init();
      if (fireState.isActive && fireState.inZone) {
        truck.isAimedAtFire = true;
        fireState.reticleGroup.visible = true;
        sound.playAimSound(true);
        ui.btnAim.classList.remove('invite-pulse');
        ui.btnSpray.classList.add('ready-glow');
      } else {
        // 不在光圈內也能好玩地抬起/放下雲梯瞄準正前方！
        truck.isAimedAtFire = false;
        truck.freeLiftToggle = !truck.freeLiftToggle;
        truck.targetTurntableYaw = 0;
        truck.targetLadderPitch = truck.freeLiftToggle ? -0.45 : -0.05;
        sound.playAimSound(false);
      }
    }

    /** 滅火成功！開滿鮮花、放煙火、消防車開心跳躍 */
    function handleFireExtinguished() {
      const house = houses[fireState.activeHouseIndex];
      fireState.isActive = false;
      fireState.health = 0;
      truck.isAimedAtFire = false;

      fireState.flameGroup.visible = false;
      fireState.lightBeam.visible = false;
      fireState.parkingRing.visible = false;
      fireState.parkingDisc.visible = false;
      fireState.reticleGroup.visible = false;

      ui.btnAim.classList.remove('invite-pulse');
      ui.btnSpray.classList.remove('ready-glow');
      ui.progressFill.style.width = '100%';
      setTimeout(() => ui.progressWrap.classList.remove('visible'), 600);

      // 計分加一 + 彈跳動畫
      rescuedCount++;
      ui.scoreCount.textContent = rescuedCount;
      ui.scorePill.classList.add('bump');
      setTimeout(() => ui.scorePill.classList.remove('bump'), 260);

      // 播放歡樂勝利音效與提示橫幅
      sound.playVictory();
      showToast('🎉 救火成功！好棒喔！ 🌈', false, 2800);

      // 消防車開心跳兩下！
      truck.hopTimer = 1.0;

      // 在房子周圍開滿彩色 3D 花朵
      bloomFlowersAroundHouse(house);

      // 施放慶祝 3D 煙火紙花
      spawnCelebrationConfetti(house.x, house.fireY + 1.0, house.z);

      // 3.5 秒後自動開啟下一個救火任務（無限歡樂循環）
      fireState.nextMissionTimer = 3.5;
    }

    /** 在被救下的房子周圍「蹦」地長出彩色 3D 花朵 */
    function bloomFlowersAroundHouse(house) {
      if (house.hasBloomed) {
        // 若這棟房子之前已經開花，讓現有花朵再開心彈跳一次
        house.flowersGroup.children.forEach(f => {
          f.scale.setScalar(0.01);
          bloomingFlowers.push({ mesh: f, progress: 0 });
        });
        return;
      }
      house.hasBloomed = true;

      const petalColors = [0xff6b9d, 0xfde047, 0x38bdf8, 0xc084fc, 0xfb923c];
      const stemMat = new THREE.MeshLambertMaterial({ color: 0x16a34a });
      const centerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

      const flowerCoords = [
        [-4.2, -3.5], [-4.4, 0], [-4.2, 3.5],
        [4.2, -3.5],  [4.4, 0],  [4.2, 3.5],
        [-2.2, 3.8],  [2.2, 3.8], [-2.2, -3.8], [2.2, -3.8]
      ];

      flowerCoords.forEach(([fx, fz], idx) => {
        const flower = new THREE.Group();
        flower.position.set(fx, 0, fz);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 6), stemMat);
        stem.position.y = 0.42;
        flower.add(stem);

        const center = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), centerMat);
        center.position.y = 0.9;
        flower.add(center);

        const pMat = new THREE.MeshLambertMaterial({ color: petalColors[idx % petalColors.length] });
        const pGeo = new THREE.SphereGeometry(0.2, 7, 7);
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          const petal = new THREE.Mesh(pGeo, pMat);
          petal.position.set(Math.cos(a) * 0.28, 0.9, Math.sin(a) * 0.28);
          flower.add(petal);
        }

        flower.scale.setScalar(0.01);
        house.flowersGroup.add(flower);
        bloomingFlowers.push({ mesh: flower, progress: -idx * 0.05 });
      });
    }

    /** 產生歡樂煙火紙花粒子 */
    function spawnCelebrationConfetti(x, y, z) {
      const colors = [0xff4d4f, 0xfacc15, 0x38bdf8, 0x4ade80, 0xf472b6, 0xa855f7];
      for (let i = 0; i < 48; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
        const m = new THREE.Mesh(sharedGeo.confetti, mat);
        m.position.set(x, y, z);

        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 7;
        const vy = 9 + Math.random() * 8;

        scene.add(m);
        confettiParticles.push({
          mesh: m,
          vx: Math.cos(angle) * speed,
          vy,
          vz: Math.sin(angle) * speed,
          rx: (Math.random() - 0.5) * 10,
          ry: (Math.random() - 0.5) * 10,
          life: 2.2 + Math.random() * 0.8
        });
      }
    }

    // ============================================================================
    // 9. 拋物線灑水粒子與水花/白煙物理系統
    // ============================================================================
    function spawnWaterDroplet() {
      if (waterParticles.length > 130) return;

      const startPos = new THREE.Vector3();
      truck.nozzleTip.getWorldPosition(startPos);

      const mat = Math.random() > 0.35 ? sharedMat.waterBlue : sharedMat.waterWhite;
      const drop = new THREE.Mesh(sharedGeo.waterDrop, mat);
      drop.position.copy(startPos);

      const gravity = -26;
      let vx, vy, vz;
      let aimedAtTarget = false;

      if (fireState.isActive && fireState.inZone && truck.isAimedAtFire) {
        // 精準拋物線計算：確保水柱呈現漂亮弧線並精準落入火焰中心！
        const target = fireState.firePos;
        const flightTime = 0.52;
        vx = (target.x - startPos.x) / flightTime + (Math.random() - 0.5) * 1.4;
        vz = (target.z - startPos.z) / flightTime + (Math.random() - 0.5) * 1.4;
        vy = (target.y + 0.5 - startPos.y - 0.5 * gravity * flightTime * flightTime) / flightTime
             + (Math.random() - 0.5) * 1.2;
        aimedAtTarget = true;
      } else {
        // 自由隨意噴水模式：順著水砲方向噴出弧線水柱
        const forward = new THREE.Vector3(0, 0, 1);
        const worldQuat = new THREE.Quaternion();
        truck.nozzleTip.getWorldQuaternion(worldQuat);
        forward.applyQuaternion(worldQuat).normalize();

        const speed = 15 + Math.random() * 2.5;
        vx = forward.x * speed + (Math.random() - 0.5) * 1.2;
        vy = Math.max(4.5, forward.y * speed + 4.0) + (Math.random() - 0.5) * 1.0;
        vz = forward.z * speed + (Math.random() - 0.5) * 1.2;
      }

      scene.add(drop);
      waterParticles.push({
        mesh: drop,
        vx, vy, vz,
        gravity,
        life: 1.15,
        aimedAtTarget
      });
    }

    /** 水滴撞擊火焰或地面時產生飛濺水花 / 白煙 */
    function spawnSplash(x, y, z, isSteam = false) {
      if (splashParticles.length > 90) return;
      const count = isSteam ? 2 : 2;
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(
          sharedGeo.splashDrop,
          isSteam ? sharedMat.steam : sharedMat.waterWhite
        );
        mesh.position.set(x, y, z);
        scene.add(mesh);
        splashParticles.push({
          mesh,
          vx: (Math.random() - 0.5) * (isSteam ? 2.5 : 5.5),
          vy: isSteam ? (2.5 + Math.random() * 2.5) : (3.0 + Math.random() * 3.5),
          vz: (Math.random() - 0.5) * (isSteam ? 2.5 : 5.5),
          isSteam,
          life: isSteam ? 0.55 : 0.35
        });
      }
    }

    // ============================================================================
    // 10. 物理移動與防卡牆平滑滑動碰撞 (Sliding Collision)
    // ============================================================================
    function resolveCollision(nextX, nextZ) {
      let x = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, nextX));
      let z = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.maxZ, nextZ));
      const r = truck.radius;

      // 分軸檢測 AABB，讓車子撞到房子時自然順暢滑開，永遠不會卡死
      for (let i = 0; i < houseColliders.length; i++) {
        const c = houseColliders[i];
        if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
          // 計算四方向推出距離，取最小推開量
          const pushLeft = (x + r) - c.minX;
          const pushRight = c.maxX - (x - r);
          const pushTop = (z + r) - c.minZ;
          const pushBottom = c.maxZ - (z - r);
          const minPush = Math.min(pushLeft, pushRight, pushTop, pushBottom);

          if (minPush === pushLeft) x = c.minX - r;
          else if (minPush === pushRight) x = c.maxX + r;
          else if (minPush === pushTop) z = c.minZ - r;
          else z = c.maxZ + r;
        }
      }
      return { x, z };
    }

    // ============================================================================
    // 11. 主遊戲更新迴圈 (Update & Render)
    // ============================================================================
    function updateGame(dt, elapsed) {
      // 1) 處理消防車上下左右移動（完全對應螢幕固定方向！）
      let moveX = 0;
      let moveZ = 0;
      if (input.left)  moveX -= 1;
      if (input.right) moveX += 1;
      if (input.up)    moveZ -= 1;
      if (input.down)  moveZ += 1;

      const isMoving = (moveX !== 0 || moveZ !== 0);
      sound.setDriving(gameStarted && isMoving);

      if (isMoving) {
        const len = Math.hypot(moveX, moveZ);
        moveX /= len;
        moveZ /= len;

        const nextPos = resolveCollision(
          truck.x + moveX * truck.speed * dt,
          truck.z + moveZ * truck.speed * dt
        );
        truck.x = nextPos.x;
        truck.z = nextPos.z;

        // 平滑旋轉車頭朝向行進方向
        const targetAngle = Math.atan2(moveX, moveZ);
        let diff = targetAngle - truck.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        truck.rotationY += diff * Math.min(1, dt * 11);

        // 車輪滾動
        const spin = truck.speed * dt * 1.75;
        for (let i = 0; i < truck.wheels.length; i++) {
          truck.wheels[i].rotation.x += spin;
        }
      }

      truck.group.position.set(truck.x, 0, truck.z);
      truck.group.rotation.y = truck.rotationY;

      // 消防車開心彈跳動畫
      if (truck.hopTimer > 0) {
        truck.hopTimer = Math.max(0, truck.hopTimer - dt * 1.4);
        const bounce = Math.abs(Math.sin(truck.hopTimer * Math.PI * 2)) * 1.15;
        truck.bodyGroup.position.y = bounce;
      } else {
        truck.bodyGroup.position.y = isMoving ? Math.abs(Math.sin(elapsed * 22)) * 0.05 : 0;
      }

      // 2) 車頂紅藍警示燈交替閃爍
      const lightsOn = fireState.isActive || isMoving || sound.sirenActive;
      if (lightsOn) {
        const flashRed = Math.floor(elapsed * 6.5) % 2 === 0;
        truck.redLightMat.emissiveIntensity = flashRed ? 2.2 : 0.15;
        truck.blueLightMat.emissiveIntensity = flashRed ? 0.15 : 2.2;
        truck.redHalo.material.opacity = flashRed ? 0.48 : 0.0;
        truck.blueHalo.material.opacity = flashRed ? 0.0 : 0.48;
      } else {
        truck.redLightMat.emissiveIntensity = 0.25;
        truck.blueLightMat.emissiveIntensity = 0.25;
        truck.redHalo.material.opacity = 0;
        truck.blueHalo.material.opacity = 0;
      }

      // 3) 檢查是否開進著火小屋前方的發光停車光圈
      if (fireState.isActive) {
        const house = houses[fireState.activeHouseIndex];
        const distToZone = Math.hypot(truck.x - house.parkX, truck.z - house.parkZ);
        const wasInZone = fireState.inZone;
        fireState.inZone = distToZone <= DIFFS[diff].zone;

        if (fireState.inZone && !wasInZone) {
          // 剛進入光圈！讓瞄準按鈕發光跳動邀請點擊
          if (!truck.isAimedAtFire) {
            ui.btnAim.classList.add('invite-pulse');
          }
          ui.progressWrap.classList.add('visible');
          sound.playPop();
        } else if (!fireState.inZone && wasInZone) {
          // 離開光圈
          ui.btnAim.classList.remove('invite-pulse');
          ui.btnSpray.classList.remove('ready-glow');
          truck.isAimedAtFire = false;
          fireState.reticleGroup.visible = false;
          ui.progressWrap.classList.remove('visible');
        }

        // 光圈顏色與呼吸縮放動畫（進入光圈時變亮綠色！）
        const pulse = 1.0 + Math.sin(elapsed * 5) * 0.06;
        fireState.parkingRing.scale.setScalar(pulse);
        fireState.parkingRing.material.color.setHex(fireState.inZone ? 0x22c55e : 0xfacc15);
        fireState.parkingDisc.material.color.setHex(fireState.inZone ? 0x86efac : 0xfef08a);

        // 防挫敗智慧輔助：若寶貝停在光圈裡直接按「噴水」，自動幫忙抬起雲梯瞄準火焰！
        if (fireState.inZone && input.spray && !truck.isAimedAtFire) {
          truck.isAimedAtFire = true;
          fireState.reticleGroup.visible = true;
          ui.btnAim.classList.remove('invite-pulse');
          sound.playAimSound(true);
        }

        // 更新雲梯瞄準角度
        if (fireState.inZone && truck.isAimedAtFire) {
          const dx = house.x - truck.x;
          const dz = house.z - truck.z;
          const worldYaw = Math.atan2(dx, dz);
          truck.targetTurntableYaw = worldYaw - truck.rotationY;
          truck.targetLadderPitch = -0.52; // 優雅仰角對準屋頂火焰
        } else if (!truck.freeLiftToggle) {
          truck.targetTurntableYaw = 0;
          truck.targetLadderPitch = -0.04;
        }

        // 4) 更新防迷路導引紅箭頭（永遠指向著火小屋）
        guideArrowGroup.visible = !fireState.inZone;
        guideArrowGroup.position.set(truck.x, 0, truck.z);
        const angleToHouse = Math.atan2(house.x - truck.x, house.z - truck.z);
        guideArrowGroup.rotation.y = angleToHouse;
        const arrowBounce = 1.0 + Math.sin(elapsed * 7) * 0.14;
        guideArrowGroup.scale.setScalar(arrowBounce);

        // 5) 卡通火焰、白煙、光柱與旋轉紅準心動畫
        const scaleFactor = Math.max(0.25, fireState.health);
        for (let i = 0; i < fireState.flameMeshes.length; i++) {
          const fm = fireState.flameMeshes[i];
          const u = fm.userData;
          const t = (elapsed * u.speed + u.phase) % (Math.PI * 2);
          const lift = (Math.sin(t) * 0.5 + 0.5) * 2.1 * scaleFactor;
          fm.position.set(
            Math.cos(u.angle + elapsed * 1.4) * u.radius * scaleFactor,
            lift,
            Math.sin(u.angle + elapsed * 1.4) * u.radius * scaleFactor
          );
          const s = u.baseScale * scaleFactor * (1.15 - lift * 0.22);
          fm.scale.setScalar(Math.max(0.1, s));
          fm.rotation.y = elapsed * 2;
        }

        for (let i = 0; i < fireState.smokeMeshes.length; i++) {
          const sm = fireState.smokeMeshes[i];
          const cyc = (elapsed * 0.9 + sm.userData.phase) % 2.4;
          sm.position.set(
            sm.userData.offsetX + Math.sin(elapsed * 2 + i) * 0.4,
            1.5 + cyc * 1.9,
            Math.cos(elapsed * 1.6 + i) * 0.35
          );
          sm.scale.setScalar((0.5 + cyc * 0.45) * scaleFactor);
          sm.material.opacity = Math.max(0, 0.5 - cyc * 0.2);
        }

        fireState.lightBeam.material.opacity = 0.15 + Math.sin(elapsed * 4) * 0.08;

        if (fireState.reticleGroup.visible) {
          fireState.reticleGroup.lookAt(camera.position);
          fireState.reticleGroup.children.forEach((child, idx) => {
            if (idx >= 2) {
              // 輕微旋轉效果
            }
          });
          fireState.reticleGroup.rotateZ(elapsed * 2.6);
          const rScale = 1.0 + Math.sin(elapsed * 8) * 0.1;
          fireState.reticleGroup.scale.setScalar(rScale);
        }
      } else {
        // 沒有火警時隱藏導引箭頭，慢慢收起雲梯並等待下一個任務
        guideArrowGroup.visible = false;
        if (!truck.freeLiftToggle) {
          truck.targetTurntableYaw = 0;
          truck.targetLadderPitch = -0.04;
        }
        if (gameStarted && fireState.nextMissionTimer > 0) {
          fireState.nextMissionTimer -= dt;
          if (fireState.nextMissionTimer <= 0) {
            startNewFireMission();
          }
        }
      }

      // 6) 平滑轉動雲梯轉盤與仰角
      let yawDiff = truck.targetTurntableYaw - truck.turntable.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      truck.turntable.rotation.y += yawDiff * Math.min(1, dt * 8);
      truck.ladderPivot.rotation.x += (truck.targetLadderPitch - truck.ladderPivot.rotation.x) * Math.min(1, dt * 8);

      // 7) 處理噴水輸入與產生拋物線水柱
      sound.setSpraying(gameStarted && input.spray);
      if (gameStarted && input.spray) {
        waterSpawnAccumulator += dt;
        const spawnInterval = 0.024;
        while (waterSpawnAccumulator >= spawnInterval) {
          waterSpawnAccumulator -= spawnInterval;
          spawnWaterDroplet();
        }
      } else {
        waterSpawnAccumulator = 0;
      }

      // 8) 更新水柱粒子物理與滅火判定
      for (let i = waterParticles.length - 1; i >= 0; i--) {
        const p = waterParticles[i];
        p.vy += p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.life -= dt;

        let remove = false;

        // 檢查是否命中火焰
        if (fireState.isActive) {
          const dFire = p.mesh.position.distanceTo(fireState.firePos);
          if (dFire < 2.6) {
            remove = true;
            spawnSplash(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, Math.random() > 0.45);

            // 約噴水 2.5 秒即可開心撲滅火焰！
            fireState.health = Math.max(0, fireState.health - DIFFS[diff].drain);
            const pct = Math.round((1 - fireState.health) * 100);
            ui.progressFill.style.width = pct + '%';

            if (fireState.health <= 0) {
              handleFireExtinguished();
            }
          }
        }

        // 落地水花
        if (!remove && p.mesh.position.y <= 0.25) {
          remove = true;
          spawnSplash(p.mesh.position.x, 0.25, p.mesh.position.z, false);
        }

        if (remove || p.life <= 0) {
          scene.remove(p.mesh);
          waterParticles.splice(i, 1);
        }
      }

      // 9) 更新水花與白煙粒子
      for (let i = splashParticles.length - 1; i >= 0; i--) {
        const sp = splashParticles[i];
        if (!sp.isSteam) sp.vy -= 18 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.life -= dt;
        sp.mesh.scale.setScalar(Math.max(0.01, sp.life * (sp.isSteam ? 2.4 : 2.6)));
        if (sp.life <= 0) {
          scene.remove(sp.mesh);
          splashParticles.splice(i, 1);
        }
      }

      // 10) 更新慶祝煙火紙花粒子
      for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const cf = confettiParticles[i];
        cf.vy -= 15 * dt;
        cf.mesh.position.x += cf.vx * dt;
        cf.mesh.position.y += cf.vy * dt;
        cf.mesh.position.z += cf.vz * dt;
        cf.mesh.rotation.x += cf.rx * dt;
        cf.mesh.rotation.y += cf.ry * dt;
        cf.life -= dt;
        if (cf.life <= 0 || cf.mesh.position.y < 0.1) {
          scene.remove(cf.mesh);
          cf.mesh.material.dispose();
          confettiParticles.splice(i, 1);
        }
      }

      // 11) 更新花朵彈出綻放動畫
      for (let i = bloomingFlowers.length - 1; i >= 0; i--) {
        const bf = bloomingFlowers[i];
        bf.progress += dt * 2.4;
        if (bf.progress > 0) {
          const t = Math.min(1, bf.progress);
          // 彈性放大曲線
          const elastic = t < 0.75
            ? (t / 0.75) * 1.22
            : 1.22 - ((t - 0.75) / 0.25) * 0.22;
          bf.mesh.scale.setScalar(Math.max(0.01, elastic));
          if (t >= 1) {
            bf.mesh.scale.setScalar(1);
            bloomingFlowers.splice(i, 1);
          }
        }
      }

      // 12) 平滑更新固定 45 度俯視相機
      updateCamera(dt);
    }

    /** 固定 45 度俯視相機：跟隨消防車平移，絕不旋轉角度 */
    function updateCamera(dt) {
      // 根據螢幕寬高比微調視距，讓手機直向與 iPad 橫向都有極佳視野
      const isPortrait = window.innerHeight > window.innerWidth;
      const distY = isPortrait ? 31 : 23;
      const distZ = isPortrait ? 29 : 21;

      const targetCamX = truck.x * 0.88;
      const targetCamZ = truck.z * 0.88 + distZ;

      const smooth = Math.min(1, dt * 6);
      camera.position.x += (targetCamX - camera.position.x) * smooth;
      camera.position.y += (distY - camera.position.y) * smooth;
      camera.position.z += (targetCamZ - camera.position.z) * smooth;

      camera.lookAt(camera.position.x, 0.5, camera.position.z - distZ);
    }

    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      updateGame(dt, elapsed);
      renderer.render(scene, camera);
    }

    // ============================================================================
    // 12. 警鈴按鈕連動效果與輸入綁定（支援多點觸控 + 鍵盤）
    // ============================================================================
    function triggerSirenButtonEffect(duration = 2.0) {
      sound.playSiren(duration, (active) => {
        ui.btnSiren.classList.toggle('siren-active', active);
      });
    }

    function setupControls() {
      // 禁止長按彈出右鍵選單
      document.addEventListener('contextmenu', (e) => e.preventDefault());

      // 開始遊戲按鈕（解鎖 Web Audio 並啟動第一場火警任務）
      const startHandler = (e) => {
        e.preventDefault();
        if (gameStarted) return;
        gameStarted = true;
        sound.init();
        sound.playPop();
        ui.startOverlay.classList.add('hidden');
        startNewFireMission();
      };
      ui.btnStart.addEventListener('pointerdown', startHandler);
      ui.btnStart.addEventListener('click', startHandler);

      // 頂部警鈴按鈕（隨時按隨時喔伊喔伊！）
      ui.btnSiren.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sound.init();
        triggerSirenButtonEffect(2.0);
      });

      // 頂部靜音開關
      function refreshDiffBar() {
        ui.diffLabel.textContent = DIFFS[diff].label;
        ui.scorePill.setAttribute('aria-label', '目前難度' + DIFFS[diff].label + '，點一下選擇難度');
        if (window.KPBDiffPicker) KPBDiffPicker.refresh();
      }
      function setDiff(key) {
        if (!DIFFS[key] || key === diff) return;
        diff = key;
        store.set('diff', key);
        refreshDiffBar();
        if (gameStarted) startNewFireMission();
      }
      ui.scorePill.addEventListener('click', () => {
        sound.init();
        if (window.KPBDiffPicker) KPBDiffPicker.open();
      });
      if (window.KPBDiffPicker) {
        KPBDiffPicker.mount({ getDiff: function () { return diff; }, setDiff: setDiff });
      }
      refreshDiffBar();

      ui.btnMute.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        sound.init();
        const muted = sound.toggleMute();
        ui.btnMute.textContent = muted ? '🔇' : '🔊';
      });

      // 多點觸控安全的方向鍵綁定工具
      function bindHoldButton(btnEl, onStateChange) {
        const activePointers = new Set();

        const update = () => {
          const isHeld = activePointers.size > 0;
          btnEl.classList.toggle('active', isHeld);
          onStateChange(isHeld);
        };

        btnEl.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          sound.init();
          activePointers.add(e.pointerId);
          try { btnEl.setPointerCapture(e.pointerId); } catch (err) {}
          update();
        });

        const release = (e) => {
          if (activePointers.has(e.pointerId)) {
            activePointers.delete(e.pointerId);
            update();
          }
        };

        btnEl.addEventListener('pointerup', release);
        btnEl.addEventListener('pointercancel', release);
        btnEl.addEventListener('lostpointercapture', release);
      }

      // 綁定四顆方向鍵
      document.querySelectorAll('.dpad-btn').forEach((btn) => {
        const dir = btn.getAttribute('data-dir');
        bindHoldButton(btn, (held) => {
          input[dir] = held;
        });
      });

      // 綁定超大藍色噴水鍵（支援長按噴水）
      bindHoldButton(ui.btnSpray, (held) => {
        input.spray = held;
      });

      // 綁定黃橘色瞄準鍵
      ui.btnAim.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        ui.btnAim.classList.add('active');
        triggerAimAction();
      });
      const releaseAim = () => ui.btnAim.classList.remove('active');
      ui.btnAim.addEventListener('pointerup', releaseAim);
      ui.btnAim.addEventListener('pointercancel', releaseAim);
      ui.btnAim.addEventListener('pointerleave', releaseAim);

      // 電腦鍵盤支援（大人陪玩或電腦測試超方便）
      const keyMap = {
        ArrowUp: 'up', KeyW: 'up',
        ArrowDown: 'down', KeyS: 'down',
        ArrowLeft: 'left', KeyA: 'left',
        ArrowRight: 'right', KeyD: 'right'
      };

      window.addEventListener('keydown', (e) => {
        if (!gameStarted && (e.code === 'Space' || e.code === 'Enter')) {
          startHandler(e);
          return;
        }
        if (keyMap[e.code]) {
          e.preventDefault();
          const dir = keyMap[e.code];
          input[dir] = true;
          const btn = document.querySelector(`.dpad-btn[data-dir="${dir}"]`);
          if (btn) btn.classList.add('active');
        } else if (e.code === 'Space') {
          e.preventDefault();
          if (!e.repeat) {
            ui.btnAim.classList.add('active');
            triggerAimAction();
          }
        } else if (e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyX') {
          e.preventDefault();
          input.spray = true;
          ui.btnSpray.classList.add('active');
        } else if (e.code === 'KeyH') {
          e.preventDefault();
          sound.init();
          triggerSirenButtonEffect(2.0);
        }
      });

      window.addEventListener('keyup', (e) => {
        if (keyMap[e.code]) {
          const dir = keyMap[e.code];
          input[dir] = false;
          const btn = document.querySelector(`.dpad-btn[data-dir="${dir}"]`);
          if (btn) btn.classList.remove('active');
        } else if (e.code === 'Space') {
          ui.btnAim.classList.remove('active');
        } else if (e.code === 'Enter' || e.code === 'KeyZ' || e.code === 'KeyX') {
          input.spray = false;
          ui.btnSpray.classList.remove('active');
        }
      });

      // 視窗失焦時自動釋放所有按鍵，避免聲音或移動卡住
      window.addEventListener('blur', () => {
        input.up = input.down = input.left = input.right = input.spray = false;
        document.querySelectorAll('.dpad-btn, .action-btn').forEach(el => el.classList.remove('active'));
        sound.setDriving(false);
        sound.setSpraying(false);
      });

      // 螢幕旋轉與視窗縮放自適應
      window.addEventListener('resize', () => {
        if (!camera || !renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });
    }

    // ============================================================================
    // 13. 視窗載入完成後啟動遊戲
    // ============================================================================
    window.onload = function () {
      initScene();
      setupControls();
      animate();
    };
