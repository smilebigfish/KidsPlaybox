(function () {
      'use strict';

      // =========================================================================
      // 1. 全域常數與模擬狀態
      // =========================================================================
      const CONFIG = {
        WORLD_SIZE: 60,
        RING_CENTER_R: 22.0,
        RING_IN_R: 20.65,        // 內側環道（順時針，靠右行駛）
        RING_OUT_R: 23.35,       // 外側環道（逆時針，靠右行駛）
        ROAD_WIDTH: 5.6,
        CROSS_LANE_OFFSET: 1.35, // 十字幹道靠右偏移量
        STOP_LINE_COORD: 5.7,    // 停止線距中心距離
        INITIAL_VEHICLE_COUNT: 14,
        RUSH_ADD_COUNT: 8,
        EV_CHARGE_THRESHOLD: 40,
        EV_CHARGE_DURATION: 4.0,
        GREEN_DURATION: 8.0,
        YELLOW_DURATION: 2.0,
        ALL_RED_DURATION: 1.0,
        SPEED_DISPLAY_FACTOR: 5.2
      };

      const STATE = {
        isNight: false,
        nightFactor: 0,
        isRaining: false,
        rainFactor: 0,
        soundEnabled: false,
        isRushHour: false,
        isFollowMode: false,
        isResettingCam: false,
        selectedVehicle: null,
        signalPhase: 'EW_GREEN', // EW_GREEN -> EW_YELLOW -> ALL_RED_TO_NS -> NS_GREEN -> NS_YELLOW -> ALL_RED_TO_EW
        signalTimer: CONFIG.GREEN_DURATION,
        simClock: 0,
        kpiAccum: 0,
        toastTimer: null,
        nextPlateSeq: 102,
        chase: {
          active: false,
          phase: 'IDLE', // IDLE | PURSUIT | ARRESTED
          thief: null,
          police: null,
          timer: 0,
          arrestTimer: 0
        },
        fire: {
          active: false,
          phase: 'IDLE', // IDLE | DISPATCH | EXTINGUISHING
          truck: null,
          siteIndex: 0,
          site: null,
          intensity: 0,
          extinguishProgress: 0
        }
      };

      const DOM = {};
      function cacheDOM() {
        DOM.container = document.getElementById('canvas-container');
        DOM.kpiVehicles = document.getElementById('kpi-vehicles');
        DOM.kpiSpeed = document.getElementById('kpi-speed');
        DOM.kpiChargers = document.getElementById('kpi-chargers');
        DOM.kpiFlow = document.getElementById('kpi-flow');
        DOM.btnSound = document.getElementById('btn-sound');
        DOM.soundIcon = document.getElementById('sound-icon');
        DOM.signalPill = document.getElementById('signal-pill');
        DOM.signalLabel = document.getElementById('signal-label');
        DOM.signalTimer = document.getElementById('signal-timer');
        DOM.lampNS = document.getElementById('lamp-ns');
        DOM.lampEW = document.getElementById('lamp-ew');
        DOM.logList = document.getElementById('event-log-list');
        DOM.btnDayNight = document.getElementById('btn-daynight');
        DOM.dayNightIcon = document.getElementById('daynight-icon');
        DOM.dayNightLabel = document.getElementById('daynight-label');
        DOM.btnWeather = document.getElementById('btn-weather');
        DOM.weatherIcon = document.getElementById('weather-icon');
        DOM.weatherLabel = document.getElementById('weather-label');
        DOM.btnChase = document.getElementById('btn-chase');
        DOM.btnFire = document.getElementById('btn-fire');
        DOM.btnFollow = document.getElementById('btn-follow');
        DOM.btnRush = document.getElementById('btn-rush');
        DOM.btnReset = document.getElementById('btn-reset');
        DOM.vehicleCard = document.getElementById('vehicle-card');
        DOM.vcIcon = document.getElementById('vc-icon');
        DOM.vcPlate = document.getElementById('vc-plate');
        DOM.vcType = document.getElementById('vc-type');
        DOM.vcStatusBadge = document.getElementById('vc-status-badge');
        DOM.vcSpeed = document.getElementById('vc-speed');
        DOM.vcEnergyLabel = document.getElementById('vc-energy-label');
        DOM.vcEnergyVal = document.getElementById('vc-energy-val');
        DOM.vcEnergyBar = document.getElementById('vc-energy-bar');
        DOM.vcZone = document.getElementById('vc-zone');
        DOM.vcFollowBtn = document.getElementById('vc-follow-btn');
        DOM.vcCloseBtn = document.getElementById('vc-close-btn');
        DOM.vcUnlockBtn = document.getElementById('vc-unlock-btn');
        DOM.toastBanner = document.getElementById('toast-banner');
        DOM.toastIcon = document.getElementById('toast-icon');
        DOM.toastText = document.getElementById('toast-text');
        DOM.fatalOverlay = document.getElementById('fatal-overlay');
        DOM.fatalMsg = document.getElementById('fatal-msg');
      }

      // 輕量級 Web Audio API 程式化玩具音效合成器（零外部資源、預設靜音）
      const SFX = {
        ctx: null,
        ensureCtx() {
          if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
          }
          if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
          return this.ctx;
        },
        beep(freq, duration = 0.1, type = 'sine', vol = 0.08, delay = 0) {
          if (!STATE.soundEnabled) return;
          const ctx = this.ensureCtx();
          if (!ctx) return;
          const now = ctx.currentTime + delay;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + duration + 0.02);
        },
        click() { this.beep(660, 0.07, 'triangle', 0.06); },
        siren() {
          this.beep(680, 0.2, 'sawtooth', 0.05, 0);
          this.beep(920, 0.22, 'sawtooth', 0.05, 0.22);
          this.beep(680, 0.2, 'sawtooth', 0.05, 0.46);
        },
        fireHorn() {
          this.beep(440, 0.26, 'square', 0.045, 0);
          this.beep(554, 0.28, 'square', 0.045, 0.28);
          this.beep(440, 0.26, 'square', 0.045, 0.58);
        },
        success() {
          this.beep(523, 0.14, 'triangle', 0.08, 0);
          this.beep(659, 0.14, 'triangle', 0.08, 0.13);
          this.beep(784, 0.26, 'triangle', 0.09, 0.26);
        }
      };

      // Three.js 核心參考
      let scene, camera, renderer, controls;
      let ambientLight, hemiLight, dirLight;
      let starField = null;
      let selectionRing = null;
      let arrestRing = null;
      let policePointLight = null;
      let firePointLight = null;
      let blimpGroup = null;
      let rainSystem = null;
      let fireFxGroup = null;
      let waterJetGroup = null;

      let defaultCamPos, defaultCamTarget;
      let dayBgColor, rainBgColor, nightBgColor, daySunColor, nightMoonColor, tempColor;
      let raycaster, pointerNDC, desiredCamPos, desiredTarget, tmpVecA, tmpVecB;
      let lastFrameTime = 0;

      // 動態場景清單
      const streetLights = [];         // 12 盞路燈 { bulbMat, haloMat }
      const nightZoneLights = [];      // 2 顆行動端安全分區夜間點光源
      const nightGlowItems = [];       // 夜間發光材質清單 { mat, day, night }
      const trafficLights = [];        // 4 座紅綠燈控制器
      const trafficHitTargets = [];    // 紅綠燈點擊目標
      const vehicleHitTargets = [];    // 車輛點擊目標
      const landmarkHitTargets = [];   // 旋轉停車場點擊目標
      const vehicles = [];             // 現役車輛陣列
      const eventLogs = [];            // 即時營運日誌（最多 6 筆）
      const skyClouds = [];            // 漂浮雲朵
      const parkDucks = [];            // 公園游泳小黃鴨
      const fountainDrops = [];        // 公園噴泉水花
      const townCitizens = [];         // 迷你小鎮居民
      const fireFlames = [];           // 火警火焰網格
      const fireSmokes = [];           // 火警濃煙粒子
      const waterDrops = [];           // 消防高壓水柱粒子
      const chaseDustPuffs = [];       // 警匪追逐揚塵粒子

      // 西北區 EV 極速超充站 3 個充電格（面臨西向幹道 z = -1.35）
      const CHARGER_BAYS = [
        { id: 0, x: -7.5,  parkZ: -6.8, entryX: -7.5,  occupiedBy: null, pillarLedMat: null, ringGlowMat: null },
        { id: 1, x: -10.5, parkZ: -6.8, entryX: -10.5, occupiedBy: null, pillarLedMat: null, ringGlowMat: null },
        { id: 2, x: -13.5, parkZ: -6.8, entryX: -13.5, occupiedBy: null, pillarLedMat: null, ringGlowMat: null }
      ];

      // 西南區「星光旋轉立體停車場」幾何與車位狀態
      const PARKING_TOWER = {
        cx: -11.4,
        cz: 9.2,
        spiralR: 2.35,
        deckY: 3.95,
        rampBusyBy: null,
        gateArm: null,
        gateOpenAngle: 0,
        statusLedMat: null,
        cooldown: 0,
        bays: [
          { id: 0, x: -6.0, z: 7.0,  occupiedBy: null, ledMat: null },
          { id: 1, x: -6.0, z: 9.3,  occupiedBy: null, ledMat: null },
          { id: 2, x: -6.0, z: 11.6, occupiedBy: null, ledMat: null }
        ]
      };

      // 消防滅火劇本起火點預設清單
      const FIRE_SITES = [
        {
          name: '24H 星光超商空調區',
          firePos: { x: 8.6, y: 0.35, z: -6.6 },
          stageSeg: 'cross_W',
          stageX: 8.4,
          stageZ: -1.35
        },
        {
          name: '星光旋轉停車場配電箱',
          firePos: { x: -4.9, y: 0.35, z: 5.5 },
          stageSeg: 'cross_E',
          stageX: -5.4,
          stageZ: 1.35
        },
        {
          name: '中央小公園休憩涼亭旁',
          firePos: { x: 7.4, y: 0.35, z: 6.2 },
          stageSeg: 'cross_E',
          stageX: 7.4,
          stageZ: 1.35
        }
      ];

      // 道路有向圖
      const ROAD_GRAPH = {};

      // =========================================================================
      // 2. 通用輔助函式
      // =========================================================================
      function registerNightGlow(mat, dayIntensity, nightIntensity) {
        nightGlowItems.push({ mat, day: dayIntensity, night: nightIntensity });
      }

      function lerpAngle(a, b, t) {
        let diff = b - a;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        return a + diff * t;
      }

      function getTimeStamp() {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
      }

      function showToast(message, icon = '✨') {
        if (!DOM.toastBanner) return;
        DOM.toastIcon.textContent = icon;
        DOM.toastText.textContent = message;
        DOM.toastBanner.classList.remove('opacity-0', '-translate-y-2');
        DOM.toastBanner.classList.add('opacity-100', 'translate-y-0');
        if (STATE.toastTimer) clearTimeout(STATE.toastTimer);
        STATE.toastTimer = setTimeout(() => {
          DOM.toastBanner.classList.remove('opacity-100', 'translate-y-0');
          DOM.toastBanner.classList.add('opacity-0', '-translate-y-2');
        }, 3000);
      }

      function addEventLog(text, kind = 'info') {
        if (!DOM.logList) return;
        const badgeColor = {
          ev: 'text-sky-300',
          signal: 'text-amber-300',
          police: 'text-indigo-300',
          rush: 'text-rose-300',
          night: 'text-violet-300',
          info: 'text-emerald-300'
        }[kind] || 'text-slate-200';

        eventLogs.unshift({ time: getTimeStamp(), text, badgeColor });
        if (eventLogs.length > 6) eventLogs.pop();

        DOM.logList.innerHTML = eventLogs.map(item => `
          <li class="flex items-start gap-1.5 leading-snug">
            <span class="font-mono text-slate-400 shrink-0">${item.time}</span>
            <span class="${item.badgeColor}">${item.text}</span>
          </li>
        `).join('');
      }

      function getViewportSize() {
        const w = Math.max(DOM.container ? DOM.container.clientWidth : 0, window.innerWidth || 0, 320);
        const h = Math.max(DOM.container ? DOM.container.clientHeight : 0, window.innerHeight || 0, 480);
        return { w, h };
      }

      /** 依據直式／橫式螢幕比例自動計算最佳取景距離與 FOV，避免手機端霧氣遮蔽或畫面過小 */
      function computeResponsiveFraming(w, h) {
        const aspect = w / Math.max(1, h);
        const isPortrait = aspect < 0.8;
        const fov = isPortrait ? 52 : 42;
        const scale = isPortrait ? Math.min(1.55, Math.max(1.12, 0.72 / aspect)) : 1.0;
        const pos = new THREE.Vector3(38 * scale, 42 * scale, 42 * scale);
        return { fov, pos, dist: pos.length() };
      }

      /** 內建輕量備援軌道控制器（若外部 OrbitControls CDN 無法載入時自動接管滑鼠與雙指觸控） */
      function createFallbackControls(cam, domEl) {
        const target = new THREE.Vector3(0, 0, 0);
        const sph = new THREE.Spherical();
        const offset = new THREE.Vector3();
        let dragging = false;
        let lastX = 0, lastY = 0;
        let pinchDist = 0;
        const listeners = { start: [] };

        function syncFromCamera() {
          offset.copy(cam.position).sub(target);
          sph.setFromVector3(offset);
        }
        syncFromCamera();

        function emitStart() {
          listeners.start.forEach(fn => fn());
        }

        domEl.addEventListener('pointerdown', (e) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
        });
        window.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          if (Math.hypot(dx, dy) > 2) emitStart();
          lastX = e.clientX;
          lastY = e.clientY;
          syncFromCamera();
          sph.theta -= dx * 0.006;
          sph.phi = Math.max(0.25, Math.min(Math.PI * 0.45, sph.phi - dy * 0.006));
          offset.setFromSpherical(sph);
          cam.position.copy(target).add(offset);
          cam.lookAt(target);
        });
        window.addEventListener('pointerup', () => { dragging = false; });

        domEl.addEventListener('wheel', (e) => {
          e.preventDefault();
          emitStart();
          syncFromCamera();
          sph.radius = Math.max(22, Math.min(130, sph.radius * (1 + e.deltaY * 0.001)));
          offset.setFromSpherical(sph);
          cam.position.copy(target).add(offset);
          cam.lookAt(target);
        }, { passive: false });

        domEl.addEventListener('touchstart', (e) => {
          if (e.touches.length === 2) {
            dragging = false;
            pinchDist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
          }
        }, { passive: true });

        domEl.addEventListener('touchmove', (e) => {
          if (e.touches.length === 2) {
            const d = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY
            );
            if (pinchDist > 0) {
              emitStart();
              syncFromCamera();
              sph.radius = Math.max(22, Math.min(130, sph.radius * (pinchDist / Math.max(10, d))));
              offset.setFromSpherical(sph);
              cam.position.copy(target).add(offset);
              cam.lookAt(target);
            }
            pinchDist = d;
          }
        }, { passive: true });

        return {
          target,
          enableDamping: true,
          update() { cam.lookAt(target); },
          addEventListener(evt, fn) { if (listeners[evt]) listeners[evt].push(fn); }
        };
      }

      // =========================================================================
      // 3. 初始化場景、相機、渲染器與燈光
      // =========================================================================
      function initThreeCore() {
        const { w, h } = getViewportSize();
        const framing = computeResponsiveFraming(w, h);

        defaultCamPos = framing.pos.clone();
        defaultCamTarget = new THREE.Vector3(0, 0, 0);
        dayBgColor = new THREE.Color(0xcfe4f7);
        rainBgColor = new THREE.Color(0x8ba2b8);
        nightBgColor = new THREE.Color(0x0b132b);
        daySunColor = new THREE.Color(0xfff7ed);
        nightMoonColor = new THREE.Color(0x93c5fd);
        tempColor = new THREE.Color();

        raycaster = new THREE.Raycaster();
        pointerNDC = new THREE.Vector2();
        desiredCamPos = new THREE.Vector3();
        desiredTarget = new THREE.Vector3();
        tmpVecA = new THREE.Vector3();
        tmpVecB = new THREE.Vector3();

        scene = new THREE.Scene();
        scene.background = dayBgColor.clone();
        // 寬裕的霧氣距離（永遠遠大於相機距離，絕不會在直式手機上遮住 3D 小鎮）
        scene.fog = new THREE.Fog(dayBgColor.getHex(), framing.dist * 2.4, framing.dist * 5.2);

        camera = new THREE.PerspectiveCamera(framing.fov, w / h, 0.5, 650);
        camera.position.copy(defaultCamPos);
        camera.lookAt(defaultCamTarget);

        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default', alpha: false });
        } catch (err) {
          renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        DOM.container.innerHTML = '';
        DOM.container.appendChild(renderer.domElement);

        if (typeof THREE.OrbitControls === 'function') {
          controls = new THREE.OrbitControls(camera, renderer.domElement);
          controls.enableDamping = true;
          controls.dampingFactor = 0.065;
          controls.maxPolarAngle = Math.PI * 0.455;
          controls.minPolarAngle = 0.22;
          controls.minDistance = 20;
          controls.maxDistance = 135;
          controls.target.copy(defaultCamTarget);
          controls.update();
        } else {
          controls = createFallbackControls(camera, renderer.domElement);
        }

        // 手動拖曳視角時自動解除跟拍與重置動畫
        controls.addEventListener('start', () => {
          STATE.isResettingCam = false;
          if (STATE.isFollowMode) {
            STATE.isFollowMode = false;
            updateFollowButtonUI();
            showToast('已手動操作視角，自動解除跟拍模式', '🎥');
          }
        });

        // 柔和環境補光 + 陰影太陽光
        ambientLight = new THREE.AmbientLight(0xffffff, 0.44);
        scene.add(ambientLight);

        hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x86efac, 0.62);
        hemiLight.position.set(0, 40, 0);
        scene.add(hemiLight);

        dirLight = new THREE.DirectionalLight(0xfff7ed, 1.15);
        dirLight.position.set(34, 48, 28);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        dirLight.shadow.camera.near = 10;
        dirLight.shadow.camera.far = 140;
        const d = 36;
        dirLight.shadow.camera.left = -d;
        dirLight.shadow.camera.right = d;
        dirLight.shadow.camera.top = d;
        dirLight.shadow.camera.bottom = -d;
        dirLight.shadow.bias = -0.0005;
        scene.add(dirLight);

        // 2 顆行動端安全分區夜間點光源（涵蓋全鎮暖黃路燈氛圍且不超過行動 GPU 著色器限制）
        [[-14, 9, -12], [14, 9, 12]].forEach(([x, y, z]) => {
          const pl = new THREE.PointLight(0xfde68a, 0, 56, 1.35);
          pl.position.set(x, y, z);
          scene.add(pl);
          nightZoneLights.push(pl);
        });

        // 夜間星空粒子
        const starCount = 240;
        const starPos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
          const r = 110 + Math.random() * 55;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI * 0.42;
          starPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
          starPos[i * 3 + 1] = 28 + r * Math.cos(phi);
          starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xe0f2fe, size: 1.15, transparent: true, opacity: 0 });
        starField = new THREE.Points(starGeo, starMat);
        scene.add(starField);

        // 車輛鎖定發光選取環
        selectionRing = new THREE.Mesh(
          new THREE.RingGeometry(1.55, 1.98, 32),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
        );
        selectionRing.rotation.x = -Math.PI / 2;
        selectionRing.position.y = 0.14;
        selectionRing.visible = false;
        scene.add(selectionRing);

        // 警匪逮捕閃爍光環
        arrestRing = new THREE.Mesh(
          new THREE.RingGeometry(1.8, 2.3, 32),
          new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        arrestRing.rotation.x = -Math.PI / 2;
        arrestRing.position.y = 0.16;
        arrestRing.visible = false;
        scene.add(arrestRing);
      }

      // =========================================================================
      // 4. 微縮沙盤底座、道路系統、斑馬線與 12 盞路燈
      // =========================================================================
      function buildWorldBaseAndRoads() {
        const S = CONFIG.WORLD_SIZE;

        // 1. 60x60 微縮沙盤三層立體切面底座
        const grassTop = new THREE.Mesh(
          new THREE.BoxGeometry(S, 0.6, S),
          new THREE.MeshStandardMaterial({ color: 0x86c97a, roughness: 0.9 })
        );
        grassTop.position.y = -0.3;
        grassTop.receiveShadow = true;
        scene.add(grassTop);

        const bevelSlab = new THREE.Mesh(
          new THREE.BoxGeometry(S + 0.5, 0.7, S + 0.5),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 })
        );
        bevelSlab.position.y = -0.95;
        bevelSlab.receiveShadow = true;
        scene.add(bevelSlab);

        const baseThickness = new THREE.Mesh(
          new THREE.BoxGeometry(S + 0.9, 2.4, S + 0.9),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 })
        );
        baseThickness.position.y = -2.5;
        scene.add(baseThickness);

        // 2. 柏油道路材質
        const roadMat = new THREE.MeshStandardMaterial({ color: 0x333c4a, roughness: 0.88 });
        const curbMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.82 });
        const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

        // 外圍環狀道路（含人行道淺灰邊框）
        const outerCurb = new THREE.Mesh(
          new THREE.RingGeometry(CONFIG.RING_CENTER_R - CONFIG.ROAD_WIDTH / 2 - 0.55, CONFIG.RING_CENTER_R + CONFIG.ROAD_WIDTH / 2 + 0.55, 72),
          curbMat
        );
        outerCurb.rotation.x = -Math.PI / 2;
        outerCurb.position.y = 0.025;
        outerCurb.receiveShadow = true;
        scene.add(outerCurb);

        const ringRoad = new THREE.Mesh(
          new THREE.RingGeometry(CONFIG.RING_CENTER_R - CONFIG.ROAD_WIDTH / 2, CONFIG.RING_CENTER_R + CONFIG.ROAD_WIDTH / 2, 72),
          roadMat
        );
        ringRoad.rotation.x = -Math.PI / 2;
        ringRoad.position.y = 0.04;
        ringRoad.receiveShadow = true;
        scene.add(ringRoad);

        // 環道中央白色虛線車道分隔線
        const dashCount = 48;
        const dashGeo = new THREE.PlaneGeometry(0.18, 1.35);
        for (let i = 0; i < dashCount; i++) {
          const a = (i / dashCount) * Math.PI * 2;
          const dash = new THREE.Mesh(dashGeo, dashMat);
          dash.rotation.x = -Math.PI / 2;
          dash.rotation.z = -a;
          dash.position.set(
            Math.cos(a) * CONFIG.RING_CENTER_R,
            0.055,
            Math.sin(a) * CONFIG.RING_CENTER_R
          );
          scene.add(dash);
        }

        // 中央十字幹道（東西向 + 南北向）
        const crossLen = CONFIG.RING_CENTER_R * 2;
        const ewCurb = new THREE.Mesh(new THREE.PlaneGeometry(crossLen, CONFIG.ROAD_WIDTH + 1.0), curbMat);
        ewCurb.rotation.x = -Math.PI / 2;
        ewCurb.position.y = 0.024;
        ewCurb.receiveShadow = true;
        scene.add(ewCurb);

        const nsCurb = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.ROAD_WIDTH + 1.0, crossLen), curbMat);
        nsCurb.rotation.x = -Math.PI / 2;
        nsCurb.position.y = 0.024;
        nsCurb.receiveShadow = true;
        scene.add(nsCurb);

        const ewRoad = new THREE.Mesh(new THREE.PlaneGeometry(crossLen, CONFIG.ROAD_WIDTH), roadMat);
        ewRoad.rotation.x = -Math.PI / 2;
        ewRoad.position.y = 0.045;
        ewRoad.receiveShadow = true;
        scene.add(ewRoad);

        const nsRoad = new THREE.Mesh(new THREE.PlaneGeometry(CONFIG.ROAD_WIDTH, crossLen), roadMat);
        nsRoad.rotation.x = -Math.PI / 2;
        nsRoad.position.y = 0.046;
        nsRoad.receiveShadow = true;
        scene.add(nsRoad);

        // 十字幹道虛線分隔線
        const straightDashGeoH = new THREE.PlaneGeometry(1.15, 0.16);
        const straightDashGeoV = new THREE.PlaneGeometry(0.16, 1.15);
        for (let p = -18.2; p <= 18.2; p += 2.4) {
          if (Math.abs(p) < 5.2) continue;
          const dh = new THREE.Mesh(straightDashGeoH, dashMat);
          dh.rotation.x = -Math.PI / 2;
          dh.position.set(p, 0.056, 0);
          scene.add(dh);

          const dv = new THREE.Mesh(straightDashGeoV, dashMat);
          dv.rotation.x = -Math.PI / 2;
          dv.position.set(0, 0.056, p);
          scene.add(dv);
        }

        // 中央十字路口四面斑馬線與停止線
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
        for (let s = -2.1; s <= 2.1; s += 0.84) {
          // 北、南斑馬線
          [-4.2, 4.2].forEach(zPos => {
            const zebra = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.45), stripeMat);
            zebra.rotation.x = -Math.PI / 2;
            zebra.position.set(s, 0.058, zPos);
            scene.add(zebra);
          });
          // 東、西斑馬線
          [-4.2, 4.2].forEach(xPos => {
            const zebra = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.42), stripeMat);
            zebra.rotation.x = -Math.PI / 2;
            zebra.position.set(xPos, 0.058, s);
            scene.add(zebra);
          });
        }

        // 四條白色停止線
        const stopLineMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const stopDefs = [
          { x: -5.45, z: 1.4,  w: 0.22, h: 2.5 },  // cross_E
          { x: 5.45,  z: -1.4, w: 0.22, h: 2.5 },  // cross_W
          { x: -1.4,  z: -5.45, w: 2.5, h: 0.22 }, // cross_S
          { x: 1.4,   z: 5.45,  w: 2.5, h: 0.22 }  // cross_N
        ];
        stopDefs.forEach(sl => {
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sl.w, sl.h), stopLineMat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.position.set(sl.x, 0.059, sl.z);
          scene.add(mesh);
        });

        // 3. 四角簡約紅綠燈桿（可點擊切換）
        buildTrafficLights();

        // 4. 沿路均勻設置 12 盞現代感路燈
        buildStreetLights();
      }

      function buildTrafficLights() {
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.3 });
        const headMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

        // axis 決定此燈面向哪個方向的車流
        const specs = [
          { x: 3.6,  z: 3.6,  rotY: 0,           axis: 'NS' }, // 面向北上車流
          { x: -3.6, z: -3.6, rotY: Math.PI,     axis: 'NS' }, // 面向南下車流
          { x: 3.6,  z: -3.6, rotY: Math.PI / 2, axis: 'EW' }, // 面向西行車流
          { x: -3.6, z: 3.6,  rotY: -Math.PI / 2, axis: 'EW' } // 面向東行車流
        ];

        specs.forEach(sp => {
          const group = new THREE.Group();
          group.position.set(sp.x, 0, sp.z);
          group.rotation.y = sp.rotY;

          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.24, 10), poleMat);
          base.position.y = 0.12;
          group.add(base);

          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.6, 10), poleMat);
          pole.position.y = 1.9;
          pole.castShadow = true;
          group.add(pole);

          const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.38, 0.44), headMat);
          head.position.set(0, 3.55, 0);
          head.castShadow = true;
          group.add(head);

          const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.1, roughness: 0.25 });
          const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.1, roughness: 0.25 });
          const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1, roughness: 0.25 });

          const bulbGeo = new THREE.SphereGeometry(0.15, 10, 10);
          const redBulb = new THREE.Mesh(bulbGeo, redMat);
          redBulb.position.set(0, 3.96, 0.22);
          group.add(redBulb);

          const yellowBulb = new THREE.Mesh(bulbGeo, yellowMat);
          yellowBulb.position.set(0, 3.55, 0.22);
          group.add(yellowBulb);

          const greenBulb = new THREE.Mesh(bulbGeo, greenMat);
          greenBulb.position.set(0, 3.14, 0.22);
          group.add(greenBulb);

          // 隱形擴大點擊感應區，手機端容易點擊切換號誌
          const hitMesh = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 4.6, 1.8),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.position.y = 2.3;
          hitMesh.userData = { interactType: 'trafficLight' };
          group.add(hitMesh);
          trafficHitTargets.push(hitMesh);

          scene.add(group);
          trafficLights.push({ axis: sp.axis, redMat, yellowMat, greenMat });
        });
      }

      function buildStreetLights() {
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.55, metalness: 0.35 });
        const haloGeo = new THREE.CircleGeometry(2.5, 18);

        // 8 盞均勻分布於外環道內緣 + 4 盞分布於十字幹道旁 = 12 盞路燈
        const positions = [];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const r = CONFIG.RING_CENTER_R - CONFIG.ROAD_WIDTH / 2 - 0.95;
          positions.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, rotY: Math.atan2(Math.cos(a), Math.sin(a)) });
        }
        positions.push({ x: 11.8,  z: 3.7,  rotY: Math.PI });
        positions.push({ x: -11.8, z: -3.7, rotY: 0 });
        positions.push({ x: 3.7,   z: -11.8, rotY: -Math.PI / 2 });
        positions.push({ x: -3.7,  z: 11.8,  rotY: Math.PI / 2 });

        positions.forEach(pos => {
          const g = new THREE.Group();
          g.position.set(pos.x, 0, pos.z);
          g.rotation.y = pos.rotY;

          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.85, 8), poleMat);
          pole.position.y = 1.92;
          pole.castShadow = true;
          g.add(pole);

          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.95), poleMat);
          arm.position.set(0, 3.82, 0.42);
          g.add(arm);

          const bulbMat = new THREE.MeshStandardMaterial({
            color: 0xfef3c7,
            emissive: 0xfde68a,
            emissiveIntensity: 0.12,
            roughness: 0.25
          });
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.48), bulbMat);
          lamp.position.set(0, 3.72, 0.78);
          g.add(lamp);

          const haloMat = new THREE.MeshBasicMaterial({
            color: 0xfde68a,
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const halo = new THREE.Mesh(haloGeo, haloMat);
          halo.rotation.x = -Math.PI / 2;
          halo.position.set(0, 0.07, 0.8);
          g.add(halo);

          scene.add(g);
          streetLights.push({ bulbMat, haloMat });
        });
      }

      // =========================================================================
      // 5. 四大主題建築與生氣場景（超商、EV超充、旋轉停車場、小公園、天空與居民）
      // =========================================================================
      function buildBuildingsAndPark() {
        buildConvenienceStoreNE();
        buildEVSuperchargerNW();
        buildSpiralParkingTowerSW();
        buildCentralParkSE();
        buildStreetPropsAndCitizens();
        buildSkyAndScenarioFX();
      }

      /** 東北區 (+X, -Z)：24H 星光超商（白藍綠配色屋頂、發光招牌、玻璃櫥窗、自動販賣機） */
      function buildConvenienceStoreNE() {
        const g = new THREE.Group();
        g.position.set(10.6, 0, -10.2);

        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(9.6, 0.16, 7.6),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.88 })
        );
        pad.position.y = 0.08;
        pad.receiveShadow = true;
        g.add(pad);

        // 主建築體
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(7.2, 3.1, 4.9),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 })
        );
        body.position.set(0, 1.7, -0.35);
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        // 藍綠白品牌屋簷三層飾條
        const roofBase = new THREE.Mesh(
          new THREE.BoxGeometry(7.9, 0.42, 5.8),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 })
        );
        roofBase.position.set(0, 3.42, -0.1);
        roofBase.castShadow = true;
        g.add(roofBase);

        const greenBand = new THREE.Mesh(
          new THREE.BoxGeometry(8.02, 0.24, 5.92),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45 })
        );
        greenBand.position.set(0, 3.68, -0.1);
        g.add(greenBand);

        const blueBand = new THREE.Mesh(
          new THREE.BoxGeometry(8.06, 0.22, 5.96),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
        );
        blueBand.position.set(0, 3.9, -0.1);
        g.add(blueBand);

        // 發光招牌燈箱
        const signGlowMat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.4,
          roughness: 0.25
        });
        registerNightGlow(signGlowMat, 0.4, 1.8);
        const signBox = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 0.34), signGlowMat);
        signBox.position.set(0, 4.35, 2.75);
        signBox.castShadow = true;
        g.add(signBox);

        // 透明感發光玻璃櫥窗（夜間轉為溫暖黃色自發光）
        const winMat = new THREE.MeshStandardMaterial({
          color: 0xbae6fd,
          emissive: 0xfde68a,
          emissiveIntensity: 0.14,
          roughness: 0.22,
          transparent: true,
          opacity: 0.82
        });
        registerNightGlow(winMat, 0.14, 1.45);
        const frontWin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.9, 0.14), winMat);
        frontWin.position.set(-0.35, 1.25, 2.12);
        g.add(frontWin);

        const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 3.1), winMat);
        sideWin.position.set(-3.62, 1.28, -0.35);
        g.add(sideWin);

        // 門口長椅
        const bench = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 0.42, 0.55),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.75 })
        );
        bench.position.set(-2.5, 0.35, 3.3);
        bench.castShadow = true;
        g.add(bench);

        // 兩台可愛發光自動販賣機
        [
          { x: 2.2, color: 0x0284c7, glow: 0xbae6fd },
          { x: 3.15, color: 0xef4444, glow: 0xfef08a }
        ].forEach(vm => {
          const bodyVM = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 1.5, 0.58),
            new THREE.MeshStandardMaterial({ color: vm.color, roughness: 0.55 })
          );
          bodyVM.position.set(vm.x, 0.9, 2.55);
          bodyVM.castShadow = true;
          g.add(bodyVM);

          const scrMat = new THREE.MeshStandardMaterial({
            color: vm.glow, emissive: vm.glow, emissiveIntensity: 0.25, roughness: 0.25
          });
          registerNightGlow(scrMat, 0.25, 1.4);
          const scr = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.78, 0.08), scrMat);
          scr.position.set(vm.x, 1.07, 2.83);
          g.add(scr);
        });

        // 屋頂空調機箱
        const acUnit = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.65, 1.1),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75 })
        );
        acUnit.position.set(-2.0, 4.32, -1.1);
        acUnit.castShadow = true;
        g.add(acUnit);

        scene.add(g);
      }

      /** 西北區 (-X, -Z)：EV 極速超充站（白色現代遮雨棚、3 個動態狀態充電樁、停車格） */
      function buildEVSuperchargerNW() {
        const g = new THREE.Group();

        const lot = new THREE.Mesh(
          new THREE.BoxGeometry(11.4, 0.14, 7.6),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 })
        );
        lot.position.set(-10.5, 0.07, -7.8);
        lot.receiveShadow = true;
        g.add(lot);

        // 連接西向幹道 (z = -1.35) 的入口柏油鋪面
        const apron = new THREE.Mesh(
          new THREE.PlaneGeometry(10.8, 2.8),
          new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.88 })
        );
        apron.rotation.x = -Math.PI / 2;
        apron.position.set(-10.5, 0.056, -3.9);
        apron.receiveShadow = true;
        g.add(apron);

        // 白色簡潔未來感遮雨棚與支撐柱
        const canopyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.38, 4.9), canopyMat);
        canopy.position.set(-10.5, 3.65, -7.8);
        canopy.castShadow = true;
        canopy.receiveShadow = true;
        g.add(canopy);

        const stripMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, roughness: 0.2
        });
        registerNightGlow(stripMat, 0.45, 1.8);
        const ledTrim = new THREE.Mesh(new THREE.BoxGeometry(10.74, 0.14, 5.04), stripMat);
        ledTrim.position.set(-10.5, 3.44, -7.8);
        g.add(ledTrim);

        [-14.8, -6.2].forEach(px => {
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.24, 0.28, 3.55, 12),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
          );
          pillar.position.set(px, 1.84, -9.2);
          pillar.castShadow = true;
          g.add(pillar);
        });

        // 3 個停車格線、發光充電樁與充電地面脈衝光環
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
        CHARGER_BAYS.forEach(bay => {
          [-1.08, 1.08].forEach(xOff => {
            const line = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 3.1), lineMat);
            line.rotation.x = -Math.PI / 2;
            line.position.set(bay.x + xOff, 0.148, bay.parkZ);
            g.add(line);
          });

          const pillarBody = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 1.65, 0.46),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
          );
          pillarBody.position.set(bay.x, 0.96, -9.35);
          pillarBody.castShadow = true;
          g.add(pillarBody);

          const ledMat = new THREE.MeshStandardMaterial({
            color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9, roughness: 0.2
          });
          const ledScreen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.78, 0.1), ledMat);
          ledScreen.position.set(bay.x, 1.15, -9.1);
          g.add(ledScreen);
          bay.pillarLedMat = ledMat;

          const ringGlowMat = new THREE.MeshBasicMaterial({
            color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0
          });
          const ringGlow = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.48, 24), ringGlowMat);
          ringGlow.rotation.x = -Math.PI / 2;
          ringGlow.position.set(bay.x, 0.155, bay.parkZ);
          g.add(ringGlow);
          bay.ringGlowMat = ringGlowMat;
        });

        scene.add(g);
      }

      /** 西南區 (-X, +Z)：星光旋轉立體停車場（360° 螺旋坡道 + 自動升降柵欄 + 頂樓 3 車位） */
      function buildSpiralParkingTowerSW() {
        const g = new THREE.Group();
        const { cx, cz, spiralR, deckY } = PARKING_TOWER;

        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(10.8, 0.14, 9.2),
          new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.88 })
        );
        pad.position.set(-9.8, 0.07, 9.1);
        pad.receiveShadow = true;
        g.add(pad);

        const driveway = new THREE.Mesh(
          new THREE.PlaneGeometry(8.8, 3.2),
          new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.88 })
        );
        driveway.rotation.x = -Math.PI / 2;
        driveway.position.set(-11.2, 0.058, 4.1);
        driveway.receiveShadow = true;
        g.add(driveway);

        // 螺旋核心圓柱與青藍玻璃電梯井
        const coreMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
        const accentMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 });
        const glassMat = new THREE.MeshStandardMaterial({
          color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.15,
          roughness: 0.22, transparent: true, opacity: 0.78
        });
        registerNightGlow(glassMat, 0.15, 1.15);

        const corePillar = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.48, deckY + 1.35, 20), coreMat);
        corePillar.position.set(cx, (deckY + 1.35) / 2 + 0.1, cz);
        corePillar.castShadow = true;
        corePillar.receiveShadow = true;
        g.add(corePillar);

        const coreGlassRing = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.44, 2.2, 16), glassMat);
        coreGlassRing.position.set(cx, deckY * 0.55, cz);
        g.add(coreGlassRing);

        // 塔頂發光「P」字招牌冠
        const crownDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.55, 0.35, 20), accentMat);
        crownDisk.position.set(cx, deckY + 1.55, cz);
        crownDisk.castShadow = true;
        g.add(crownDisk);

        const pGlowMat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.45, roughness: 0.25
        });
        registerNightGlow(pGlowMat, 0.45, 1.85);
        const signBox = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.25, 0.36), accentMat);
        signBox.position.set(cx, deckY + 2.32, cz);
        signBox.castShadow = true;
        g.add(signBox);

        [-0.2, 0.2].forEach(zOff => {
          const pStem = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.06), pGlowMat);
          pStem.position.set(cx - 0.24, deckY + 2.32, cz + zOff);
          g.add(pStem);
          const pTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.06), pGlowMat);
          pTop.position.set(cx - 0.05, deckY + 2.63, cz + zOff);
          g.add(pTop);
          const pMid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.06), pGlowMat);
          pMid.position.set(cx - 0.05, deckY + 2.34, cz + zOff);
          g.add(pMid);
          const pRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.06), pGlowMat);
          pRight.position.set(cx + 0.15, deckY + 2.49, cz + zOff);
          g.add(pRight);
        });

        // 48 段平滑 360° 螺旋坡道 + 外側護欄 + 導引燈條
        const rampSteps = 48;
        const rampDeckMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.84 });
        const railMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
        const ledStripMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35, roughness: 0.25
        });
        registerNightGlow(ledStripMat, 0.35, 1.55);

        const segLen = (Math.PI * 2 * spiralR) / rampSteps * 1.18;
        const slopePitch = Math.atan2(deckY - 0.14, Math.PI * 2 * spiralR);

        for (let i = 0; i < rampSteps; i++) {
          const t = (i + 0.5) / rampSteps;
          const theta = -Math.PI / 2 + t * Math.PI * 2.0;
          const x = cx + Math.cos(theta) * spiralR;
          const z = cz + Math.sin(theta) * spiralR;
          const y = 0.14 + t * (deckY - 0.14);

          const dx = -Math.sin(theta);
          const dz = Math.cos(theta);
          const yaw = Math.atan2(dx, dz);

          const stepGroup = new THREE.Group();
          stepGroup.position.set(x, y, z);
          stepGroup.rotation.order = 'YXZ';
          stepGroup.rotation.y = yaw;
          stepGroup.rotation.x = -slopePitch;

          const plank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.18, segLen), rampDeckMat);
          plank.position.y = -0.09;
          plank.castShadow = true;
          plank.receiveShadow = true;
          stepGroup.add(plank);

          const outerRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, segLen * 1.02), railMat);
          outerRail.position.set(-0.92, 0.22, 0);
          outerRail.castShadow = true;
          stepGroup.add(outerRail);

          const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, segLen * 1.02), ledStripMat);
          led.position.set(-0.99, 0.36, 0);
          stepGroup.add(led);

          if (i % 8 === 0 && y > 0.6) {
            const colH = y - 0.12;
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, colH, 8), coreMat);
            const ox = cx + Math.cos(theta) * (spiralR + 0.85);
            const oz = cz + Math.sin(theta) * (spiralR + 0.85);
            col.position.set(ox, colH / 2 + 0.08, oz);
            col.castShadow = true;
            g.add(col);
          }

          g.add(stepGroup);
        }

        // 東側兩層景觀停車主樓（頂樓 y = deckY）
        const deckW = 4.7;
        const deckD = 7.4;
        const deckCX = -6.85;
        const deckCZ = 9.3;

        const roofDeck = new THREE.Mesh(
          new THREE.BoxGeometry(deckW, 0.34, deckD),
          new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.85 })
        );
        roofDeck.position.set(deckCX, deckY - 0.17, deckCZ);
        roofDeck.castShadow = true;
        roofDeck.receiveShadow = true;
        g.add(roofDeck);

        const roofRim = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.22, 0.22, deckD + 0.22), coreMat);
        roofRim.position.set(deckCX, deckY - 0.28, deckCZ);
        g.add(roofRim);

        // 高空連通橋
        const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 1.95), rampDeckMat);
        skyBridge.position.set(-10.1, deckY - 0.12, 6.85);
        skyBridge.castShadow = true;
        skyBridge.receiveShadow = true;
        g.add(skyBridge);

        [
          [deckCX - 2.1, deckCZ - 3.4], [deckCX + 2.1, deckCZ - 3.4],
          [deckCX - 2.1, deckCZ],       [deckCX + 2.1, deckCZ],
          [deckCX - 2.1, deckCZ + 3.4], [deckCX + 2.1, deckCZ + 3.4]
        ].forEach(([px, pz]) => {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.36, deckY - 0.18, 0.36), coreMat);
          pillar.position.set(px, (deckY - 0.18) / 2 + 0.08, pz);
          pillar.castShadow = true;
          g.add(pillar);
        });

        const midDeck = new THREE.Mesh(
          new THREE.BoxGeometry(deckW - 0.1, 0.24, deckD - 0.1),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 })
        );
        midDeck.position.set(deckCX, deckY * 0.5, deckCZ);
        midDeck.receiveShadow = true;
        g.add(midDeck);

        const eastFacade = new THREE.Mesh(new THREE.BoxGeometry(0.12, deckY - 0.7, deckD - 0.9), glassMat);
        eastFacade.position.set(deckCX + deckW / 2 - 0.06, deckY * 0.5, deckCZ);
        g.add(eastFacade);

        const glassRailMat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe, roughness: 0.2, transparent: true, opacity: 0.45
        });
        const railN = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.45, 0.08), glassRailMat);
        railN.position.set(deckCX, deckY + 0.22, deckCZ - deckD / 2 + 0.06);
        g.add(railN);
        const railS = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.45, 0.08), glassRailMat);
        railS.position.set(deckCX, deckY + 0.22, deckCZ + deckD / 2 - 0.06);
        g.add(railS);
        const railE = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, deckD), glassRailMat);
        railE.position.set(deckCX + deckW / 2 - 0.06, deckY + 0.22, deckCZ);
        g.add(railE);

        // 頂樓 3 個景觀車位線與狀態指示燈
        const bayLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
        PARKING_TOWER.bays.forEach(bay => {
          const lineTop = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.09), bayLineMat);
          lineTop.rotation.x = -Math.PI / 2;
          lineTop.position.set(bay.x, deckY + 0.02, bay.z - 0.95);
          g.add(lineTop);

          const lineBot = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.09), bayLineMat);
          lineBot.rotation.x = -Math.PI / 2;
          lineBot.position.set(bay.x, deckY + 0.02, bay.z + 0.95);
          g.add(lineBot);

          const ledMat = new THREE.MeshStandardMaterial({
            color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.0, roughness: 0.25
          });
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), ledMat);
          lamp.position.set(bay.x + 1.38, deckY + 0.24, bay.z);
          g.add(lamp);
          bay.ledMat = ledMat;
        });

        // 地面進出口自動升降柵欄
        const gateBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 1.05, 0.45),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
        );
        gateBox.position.set(-15.1, 0.6, 4.4);
        gateBox.castShadow = true;
        g.add(gateBox);

        const gatePivot = new THREE.Group();
        gatePivot.position.set(-14.95, 0.92, 4.4);
        const armBar = new THREE.Mesh(
          new THREE.BoxGeometry(2.15, 0.1, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
        );
        armBar.position.set(1.05, 0, 0);
        gatePivot.add(armBar);
        const redStripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.11, 0.11),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
        );
        redStripe.position.set(0.95, 0, 0);
        gatePivot.add(redStripe);
        g.add(gatePivot);
        PARKING_TOWER.gateArm = gatePivot;

        const statusLedMat = new THREE.MeshStandardMaterial({
          color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.1, roughness: 0.25
        });
        const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), statusLedMat);
        statusLed.position.set(-15.1, 1.25, 4.4);
        g.add(statusLed);
        PARKING_TOWER.statusLedMat = statusLedMat;

        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(10.2, 6.2, 8.6),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitBox.position.set(-9.6, 3.1, 9.2);
        hitBox.userData = { interactType: 'parkingTower' };
        g.add(hitBox);
        landmarkHitTargets.push(hitBox);

        scene.add(g);
      }

      /** 東南區 (+X, +Z)：中央小公園（草地、噴泉圓水池、小黃鴨、長椅、9 棵低多邊形樹木） */
      function buildCentralParkSE() {
        const g = new THREE.Group();
        g.position.set(10.2, 0, 10.2);

        const lawn = new THREE.Mesh(
          new THREE.BoxGeometry(10.2, 0.14, 10.2),
          new THREE.MeshStandardMaterial({ color: 0x67be65, roughness: 0.92 })
        );
        lawn.position.y = 0.07;
        lawn.receiveShadow = true;
        g.add(lawn);

        // 十字石板小徑
        const pathMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
        const pathH = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.04, 1.15), pathMat);
        pathH.position.y = 0.15;
        pathH.receiveShadow = true;
        g.add(pathH);
        const pathV = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 9.2), pathMat);
        pathV.position.y = 0.15;
        pathV.receiveShadow = true;
        g.add(pathV);

        // 圓形水池（石質池緣 + 藍色半透明水面）
        const pondRim = new THREE.Mesh(
          new THREE.CylinderGeometry(2.75, 2.9, 0.36, 24),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 })
        );
        pondRim.position.y = 0.25;
        pondRim.receiveShadow = true;
        g.add(pondRim);

        const waterMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.14,
          roughness: 0.18,
          transparent: true,
          opacity: 0.82
        });
        registerNightGlow(waterMat, 0.14, 0.42);
        const water = new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.48, 0.08, 24), waterMat);
        water.position.y = 0.38;
        g.add(water);

        // 水池噴泉與 10 顆動態水花
        const fountainBase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.48, 0.65, 10),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
        );
        fountainBase.position.y = 0.56;
        fountainBase.castShadow = true;
        g.add(fountainBase);

        const dropGeo = new THREE.SphereGeometry(0.1, 6, 6);
        const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.88 });
        for (let i = 0; i < 10; i++) {
          const drop = new THREE.Mesh(dropGeo, dropMat);
          g.add(drop);
          fountainDrops.push({ mesh: drop, angle: (i / 10) * Math.PI * 2, phase: i / 10 });
        }

        // 2 隻悠遊繞圈小黃鴨
        const duckMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
        const beakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
        [0, Math.PI].forEach((startA, idx) => {
          const duck = new THREE.Group();
          const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), duckMat);
          body.scale.set(1, 0.78, 1.25);
          duck.add(body);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), duckMat);
          head.position.set(0, 0.14, 0.15);
          duck.add(head);
          const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.11, 6), beakMat);
          beak.rotation.x = Math.PI / 2;
          beak.position.set(0, 0.13, 0.27);
          duck.add(beak);
          g.add(duck);
          parkDucks.push({ group: duck, angle: startA, radius: 1.32 + idx * 0.42, speed: 0.46 + idx * 0.14 });
        });

        // 3 張木質長椅
        const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
        [
          { x: 0,    z: -3.5, rotY: 0 },
          { x: 3.5,  z: 0,    rotY: Math.PI / 2 },
          { x: -3.5, z: 0,    rotY: Math.PI / 2 }
        ].forEach(b => {
          const bench = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.35, 0.48), woodMat);
          bench.position.set(b.x, 0.34, b.z);
          bench.rotation.y = b.rotY;
          bench.castShadow = true;
          g.add(bench);
        });

        // 9 棵低多邊形樹木（球體與圓錐樹冠交替搭配）
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.88 });
        const leafMats = [
          new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.82 }),
          new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 }),
          new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8 })
        ];
        const treeDefs = [
          [-3.8, -3.8, 'cone', 1.1], [-1.9, -4.1, 'sphere', 0.95], [2.4, -3.9, 'cone', 1.15],
          [4.0, -2.1, 'sphere', 1.0], [3.9, 2.3, 'cone', 1.05], [2.2, 4.0, 'sphere', 1.1],
          [-2.1, 3.9, 'cone', 1.0], [-4.0, 2.4, 'sphere', 0.95], [-4.0, -1.7, 'cone', 0.9]
        ];
        treeDefs.forEach(([tx, tz, shape, sc], idx) => {
          const t = new THREE.Group();
          t.position.set(tx, 0.14, tz);
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.15 * sc, 7), trunkMat);
          trunk.position.y = 0.56 * sc;
          trunk.castShadow = true;
          t.add(trunk);

          const mat = leafMats[idx % leafMats.length];
          if (shape === 'cone') {
            const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.92 * sc, 1.75 * sc, 7), mat);
            c1.position.y = 1.68 * sc;
            c1.castShadow = true;
            t.add(c1);
            const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.66 * sc, 1.25 * sc, 7), mat);
            c2.position.y = 2.42 * sc;
            c2.castShadow = true;
            t.add(c2);
          } else {
            const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 * sc, 1), mat);
            crown.position.y = 1.72 * sc;
            crown.castShadow = true;
            t.add(crown);
          }
          g.add(t);
        });

        scene.add(g);
      }

      /** 街景生活小物（消防栓、雙色郵筒、迷你居民） */
      function buildStreetPropsAndCitizens() {
        const propGroup = new THREE.Group();
        const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });

        [[4.3, -4.4], [-4.3, 4.4], [14.8, -3.5], [-14.8, -3.5]].forEach(([x, z]) => {
          const h = new THREE.Group();
          h.position.set(x, 0, z);
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.55, 8), hydrantMat);
          body.position.y = 0.28;
          body.castShadow = true;
          h.add(body);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), hydrantMat);
          cap.position.y = 0.56;
          h.add(cap);
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 6), hydrantMat);
          arm.rotation.z = Math.PI / 2;
          arm.position.y = 0.42;
          h.add(arm);
          propGroup.add(h);
        });

        // 紅綠雙色郵筒
        [
          { x: 6.2, z: -6.4, color: 0x16a34a },
          { x: 6.65, z: -6.4, color: 0xdc2626 }
        ].forEach(mb => {
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.86, 0.3),
            new THREE.MeshStandardMaterial({ color: mb.color, roughness: 0.55 })
          );
          box.position.set(mb.x, 0.48, mb.z);
          box.castShadow = true;
          propGroup.add(box);
        });

        // 6 位迷你小鎮居民
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7 });
        [
          { x: 9.2,  z: -6.9, shirt: 0x38bdf8 },
          { x: 10.1, z: -7.1, shirt: 0xf472b6 },
          { x: 9.4,  z: 10.6, shirt: 0xfbbf24 },
          { x: 11.8, z: 7.4,  shirt: 0xa78bfa },
          { x: -6.2, z: -6.6, shirt: 0x34d399 },
          { x: -4.9, z: 8.2,  shirt: 0xfb923c }
        ].forEach((c, i) => {
          const p = new THREE.Group();
          p.position.set(c.x, 0.14, c.z);
          const torso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.18, 0.52, 8),
            new THREE.MeshStandardMaterial({ color: c.shirt, roughness: 0.7 })
          );
          torso.position.y = 0.26;
          torso.castShadow = true;
          p.add(torso);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skinMat);
          head.position.y = 0.64;
          head.castShadow = true;
          p.add(head);
          propGroup.add(p);
          townCitizens.push({ group: p, baseY: 0.14, phase: i * 1.1 });
        });

        scene.add(propGroup);
      }

      /** 高空星光飛船、飄浮雲朵、3D 雨絲、火警火焰與消防水柱粒子池 */
      function buildSkyAndScenarioFX() {
        // 1. 高空盤旋星光飛船
        blimpGroup = new THREE.Group();
        const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
        const stripeMat = new THREE.MeshStandardMaterial({
          color: 0x0ea5e9, emissive: 0x0ea5e9, emissiveIntensity: 0.2, roughness: 0.35
        });
        registerNightGlow(stripeMat, 0.2, 1.35);

        const hull = new THREE.Mesh(new THREE.SphereGeometry(1.55, 16, 12), hullMat);
        hull.scale.set(0.95, 0.9, 2.35);
        hull.castShadow = true;
        blimpGroup.add(hull);

        const bellyStripe = new THREE.Mesh(new THREE.SphereGeometry(1.58, 16, 12), stripeMat);
        bellyStripe.scale.set(0.96, 0.28, 2.15);
        blimpGroup.add(bellyStripe);

        const gondola = new THREE.Mesh(
          new THREE.BoxGeometry(0.82, 0.55, 1.65),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
        );
        gondola.position.set(0, -1.55, 0.15);
        blimpGroup.add(gondola);

        const finV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 1.1), stripeMat);
        finV.position.set(0, 0.2, -3.1);
        blimpGroup.add(finV);
        const finH = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.0), stripeMat);
        finH.position.set(0, 0, -3.1);
        blimpGroup.add(finH);

        blimpGroup.position.set(16, 19.5, 0);
        scene.add(blimpGroup);

        // 2. 5 朵低多邊形漂浮雲朵
        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, transparent: true, opacity: 0.88 });
        for (let i = 0; i < 5; i++) {
          const cg = new THREE.Group();
          [[0, 0, 0, 1.45], [1.25, -0.2, 0.2, 1.1], [-1.25, -0.22, -0.1, 1.05], [0.4, 0.52, -0.2, 0.95]].forEach(([x, y, z, r]) => {
            const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cloudMat);
            puff.position.set(x, y, z);
            cg.add(puff);
          });
          cg.position.set(-28 + i * 14, 17.5 + (i % 3) * 2.0, -24 + (i % 2) * 38);
          scene.add(cg);
          skyClouds.push({ group: cg, speed: 0.75 + (i % 3) * 0.35 });
        }

        // 3. 3D 下雨雨絲系統（320 道動態雨絲）
        const dropCount = 320;
        const rainPos = new Float32Array(dropCount * 6);
        for (let i = 0; i < dropCount; i++) {
          const x = (Math.random() - 0.5) * 64;
          const y = Math.random() * 28;
          const z = (Math.random() - 0.5) * 64;
          rainPos[i * 6]     = x;
          rainPos[i * 6 + 1] = y;
          rainPos[i * 6 + 2] = z;
          rainPos[i * 6 + 3] = x - 0.18;
          rainPos[i * 6 + 4] = y - 1.35;
          rainPos[i * 6 + 5] = z;
        }
        const rainGeo = new THREE.BufferGeometry();
        rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
        const rainMat = new THREE.LineBasicMaterial({ color: 0xcbe4ff, transparent: true, opacity: 0 });
        rainSystem = new THREE.LineSegments(rainGeo, rainMat);
        rainSystem.visible = false;
        scene.add(rainSystem);

        // 4. 火警火焰、濃煙與暖橘火光特效群組
        fireFxGroup = new THREE.Group();
        fireFxGroup.visible = false;

        [
          { x: 0,    z: 0,    r: 0.65, h: 1.8, color: 0xf97316 },
          { x: 0.45, z: 0.35, r: 0.48, h: 1.4, color: 0xef4444 },
          { x: -0.4, z: 0.28, r: 0.45, h: 1.35, color: 0xf59e0b },
          { x: 0.1,  z: -0.4, r: 0.42, h: 1.25, color: 0xfacc15 },
          { x: 0,    z: 0,    r: 0.36, h: 1.15, color: 0xfef08a }
        ].forEach((fc, idx) => {
          const fMesh = new THREE.Mesh(
            new THREE.ConeGeometry(fc.r, fc.h, 6),
            new THREE.MeshBasicMaterial({ color: fc.color, transparent: true, opacity: 0.92 })
          );
          fMesh.position.set(fc.x, fc.h * 0.5, fc.z);
          fireFxGroup.add(fMesh);
          fireFlames.push({ mesh: fMesh, baseH: fc.h, phase: idx * 1.3 });
        });

        const smokeGeo = new THREE.IcosahedronGeometry(0.42, 0);
        for (let i = 0; i < 12; i++) {
          const sMat = new THREE.MeshBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.6 });
          const sMesh = new THREE.Mesh(smokeGeo, sMat);
          fireFxGroup.add(sMesh);
          fireSmokes.push({ mesh: sMesh, mat: sMat, life: i / 12, driftX: (Math.random() - 0.5) * 0.9, driftZ: (Math.random() - 0.5) * 0.9 });
        }

        const fireRing = new THREE.Mesh(
          new THREE.RingGeometry(1.15, 1.48, 24),
          new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
        );
        fireRing.rotation.x = -Math.PI / 2;
        fireRing.position.y = 0.08;
        fireFxGroup.add(fireRing);

        firePointLight = new THREE.PointLight(0xf97316, 0, 16, 1.5);
        firePointLight.position.set(0, 2.2, 0);
        fireFxGroup.add(firePointLight);
        scene.add(fireFxGroup);

        // 5. 消防拋物線水柱粒子池
        waterJetGroup = new THREE.Group();
        waterJetGroup.visible = false;
        const wGeo = new THREE.SphereGeometry(0.16, 6, 6);
        const wMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.9 });
        for (let i = 0; i < 24; i++) {
          const wMesh = new THREE.Mesh(wGeo, wMat);
          waterJetGroup.add(wMesh);
          waterDrops.push({ mesh: wMesh, t: i / 24, jitterX: (Math.random() - 0.5) * 0.35, jitterZ: (Math.random() - 0.5) * 0.35 });
        }
        scene.add(waterJetGroup);

        // 6. 追逐揚塵粒子池
        const dustGeo = new THREE.IcosahedronGeometry(0.24, 0);
        for (let i = 0; i < 10; i++) {
          const dMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0 });
          const dMesh = new THREE.Mesh(dustGeo, dMat);
          dMesh.visible = false;
          scene.add(dMesh);
          chaseDustPuffs.push({ mesh: dMesh, mat: dMat, life: 0, vx: 0, vy: 0, vz: 0 });
        }
      }

      // =========================================================================
      // 6. 數學精準無斷點道路有向圖（靠右行駛、零瞬移、BFS 最短路徑導航）
      // =========================================================================
      function makeSegment(id, rawPoints, meta) {
        const cumDist = [0];
        let total = 0;
        for (let i = 1; i < rawPoints.length; i++) {
          total += rawPoints[i].distanceTo(rawPoints[i - 1]);
          cumDist.push(total);
        }

        // 若為十字路口幹道，自動尋找最接近停止線的精準弧長距離
        let stopDist = null;
        if (meta.stopTarget) {
          let bestSq = Infinity;
          for (let i = 0; i < rawPoints.length; i++) {
            const dx = rawPoints[i].x - meta.stopTarget.x;
            const dz = rawPoints[i].z - meta.stopTarget.z;
            const sq = dx * dx + dz * dz;
            if (sq < bestSq) {
              bestSq = sq;
              stopDist = cumDist[i];
            }
          }
        }

        ROAD_GRAPH[id] = {
          id,
          points: rawPoints,
          cumDist,
          totalLength: total,
          nextIds: meta.nextIds || [],
          stopAxis: meta.stopAxis || null,
          stopDist,
          isWestboundEVRoad: Boolean(meta.isWestboundEVRoad),
          zoneName: meta.zoneName || '小鎮幹道'
        };
      }

      function sampleArcPoints(radius, startTheta, endTheta, steps) {
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const th = startTheta + (endTheta - startTheta) * (i / steps);
          pts.push(new THREE.Vector3(Math.sin(th) * radius, 0, -Math.cos(th) * radius));
        }
        return pts;
      }

      function sampleCrossPoints(startPt, entryCtrl, lineStart, lineEnd, exitCtrl, endPt) {
        const c1 = new THREE.QuadraticBezierCurve3(startPt, entryCtrl, lineStart).getPoints(10);
        const mid = [];
        const midSteps = 28;
        for (let i = 1; i < midSteps; i++) {
          mid.push(new THREE.Vector3().lerpVectors(lineStart, lineEnd, i / midSteps));
        }
        const c2 = new THREE.QuadraticBezierCurve3(lineEnd, exitCtrl, endPt).getPoints(10);
        return c1.concat(mid, c2);
      }

      function buildRoadGraph() {
        const rIn = CONFIG.RING_IN_R;
        const rOut = CONFIG.RING_OUT_R;
        const off = CONFIG.CROSS_LANE_OFFSET;
        const stopC = CONFIG.STOP_LINE_COORD;

        // 內側環道（CW 順時針，精準銜接 N/E/S/W 四大節點）
        makeSegment('cw_NE', sampleArcPoints(rIn, 0, Math.PI * 0.5, 24), {
          nextIds: ['cw_SE', 'cross_W'], zoneName: '東北外環道'
        });
        makeSegment('cw_SE', sampleArcPoints(rIn, Math.PI * 0.5, Math.PI, 24), {
          nextIds: ['cw_SW', 'cross_N'], zoneName: '東南外環道'
        });
        makeSegment('cw_SW', sampleArcPoints(rIn, Math.PI, Math.PI * 1.5, 24), {
          nextIds: ['cw_NW', 'cross_E'], zoneName: '西南外環道'
        });
        makeSegment('cw_NW', sampleArcPoints(rIn, Math.PI * 1.5, Math.PI * 2.0, 24), {
          nextIds: ['cw_NE', 'cross_S'], zoneName: '西北外環道'
        });

        // 外側環道（CCW 逆時針，雙向分流）
        makeSegment('ccw_NE', sampleArcPoints(rOut, Math.PI * 0.5, 0, 24), {
          nextIds: ['ccw_NW'], zoneName: '東北外環道'
        });
        makeSegment('ccw_NW', sampleArcPoints(rOut, 0, -Math.PI * 0.5, 24), {
          nextIds: ['ccw_SW'], zoneName: '西北外環道'
        });
        makeSegment('ccw_SW', sampleArcPoints(rOut, -Math.PI * 0.5, -Math.PI, 24), {
          nextIds: ['ccw_SE'], zoneName: '西南外環道'
        });
        makeSegment('ccw_SE', sampleArcPoints(rOut, -Math.PI, -Math.PI * 1.5, 24), {
          nextIds: ['ccw_NE'], zoneName: '東南外環道'
        });

        // 四條中央十字路口靠右幹道（首尾精準對齊內環四節點，零瞬移！）
        makeSegment('cross_W', sampleCrossPoints(
          new THREE.Vector3(rIn, 0, 0),
          new THREE.Vector3(19.0, 0, -off),
          new THREE.Vector3(16.5, 0, -off),
          new THREE.Vector3(-16.5, 0, -off),
          new THREE.Vector3(-19.0, 0, -off),
          new THREE.Vector3(-rIn, 0, 0)
        ), {
          nextIds: ['cw_NW'],
          stopAxis: 'EW',
          stopTarget: { x: stopC, z: -off },
          isWestboundEVRoad: true,
          zoneName: '西行中央大道'
        });

        makeSegment('cross_E', sampleCrossPoints(
          new THREE.Vector3(-rIn, 0, 0),
          new THREE.Vector3(-19.0, 0, off),
          new THREE.Vector3(-16.5, 0, off),
          new THREE.Vector3(16.5, 0, off),
          new THREE.Vector3(19.0, 0, off),
          new THREE.Vector3(rIn, 0, 0)
        ), {
          nextIds: ['cw_SE'],
          stopAxis: 'EW',
          stopTarget: { x: -stopC, z: off },
          zoneName: '東行中央大道'
        });

        makeSegment('cross_S', sampleCrossPoints(
          new THREE.Vector3(0, 0, -rIn),
          new THREE.Vector3(-off, 0, -19.0),
          new THREE.Vector3(-off, 0, -16.5),
          new THREE.Vector3(-off, 0, 16.5),
          new THREE.Vector3(-off, 0, 19.0),
          new THREE.Vector3(0, 0, rIn)
        ), {
          nextIds: ['cw_SW'],
          stopAxis: 'NS',
          stopTarget: { x: -off, z: -stopC },
          zoneName: '南行中央大道'
        });

        makeSegment('cross_N', sampleCrossPoints(
          new THREE.Vector3(0, 0, rIn),
          new THREE.Vector3(off, 0, 19.0),
          new THREE.Vector3(off, 0, 16.5),
          new THREE.Vector3(off, 0, -16.5),
          new THREE.Vector3(off, 0, -19.0),
          new THREE.Vector3(0, 0, -rIn)
        ), {
          nextIds: ['cw_NE'],
          stopAxis: 'NS',
          stopTarget: { x: off, z: stopC },
          zoneName: '北行中央大道'
        });
      }

      /** 依弧長距離於路段折線取樣精準座標與車頭朝向角 */
      function sampleRoadPoint(seg, dist) {
        const d = Math.max(0, Math.min(seg.totalLength, dist));
        const pts = seg.points;
        const cum = seg.cumDist;
        let idx = 0;
        while (idx < cum.length - 2 && cum[idx + 1] < d) idx++;
        const segSpan = Math.max(0.0001, cum[idx + 1] - cum[idx]);
        const t = (d - cum[idx]) / segSpan;
        const pos = new THREE.Vector3().lerpVectors(pts[idx], pts[idx + 1], t);
        const dx = pts[idx + 1].x - pts[idx].x;
        const dz = pts[idx + 1].z - pts[idx].z;
        const heading = Math.atan2(dx, dz);
        return { pos, heading };
      }

      /** BFS 路網最短跳數導航（警匪追逐與消防出勤捷徑核心） */
      function getNextHopSegment(fromId, targetId) {
        if (fromId === targetId) return fromId;
        const queue = [[fromId]];
        const visited = new Set([fromId]);
        while (queue.length > 0) {
          const path = queue.shift();
          const cur = path[path.length - 1];
          const seg = ROAD_GRAPH[cur];
          if (!seg || !seg.nextIds) continue;
          for (let i = 0; i < seg.nextIds.length; i++) {
            const nxt = seg.nextIds[i];
            if (nxt === targetId) return path.length > 1 ? path[1] : nxt;
            if (!visited.has(nxt)) {
              visited.add(nxt);
              queue.push(path.concat(nxt));
            }
          }
        }
        return null;
      }

      // =========================================================================
      // 7. 七款可愛 Q 版車輛模型工廠
      // =========================================================================
      const VEHICLE_SPECS = {
        sedan:  { label: '紅色小轎車 (Sedan)',    icon: '🚗', prefix: 'SL', color: 0xef4444, baseSpeed: 7.4, isEV: false },
        taxi:   { label: '黃色計程車 (Taxi)',     icon: '🚕', prefix: 'TX', color: 0xfacc15, baseSpeed: 7.7, isEV: false },
        truck:  { label: '藍色小貨車 (Van)',      icon: '🚐', prefix: 'VN', color: 0x2563eb, baseSpeed: 6.5, isEV: false },
        ev:     { label: '白色電動車 (EV)',       icon: '⚡', prefix: 'EV', color: 0xf8fafc, baseSpeed: 7.8, isEV: true  },
        police: { label: '星光巡邏警車 (Police)', icon: '🚓', prefix: 'PD', color: 0x0f172a, baseSpeed: 8.3, isEV: false },
        fire:   { label: '星光雲梯消防車 (Fire)', icon: '🚒', prefix: 'FD', color: 0xdc2626, baseSpeed: 7.3, isEV: false },
        thief:  { label: '飛車大盜跑車 (Thief)',  icon: '😈', prefix: 'TH', color: 0x581c87, baseSpeed: 9.1, isEV: false }
      };

      function createVehicleMesh(type) {
        const spec = VEHICLE_SPECS[type];
        const root = new THREE.Group();
        root.rotation.order = 'YXZ';

        const bodyMat = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.42, metalness: 0.12 });
        const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.22, metalness: 0.2 });
        const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
        const hubMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4 });

        let bodyLen = 2.35;
        let bodyW = 1.18;
        let ladderGroup = null;
        let ladderBoom = null;
        let nozzleTip = null;

        if (type === 'truck') {
          bodyLen = 2.6;
          bodyW = 1.24;
          const cab = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.92, 0.95), bodyMat);
          cab.position.set(0, 0.68, 0.78);
          cab.castShadow = true;
          root.add(cab);

          const windshield = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.14, 0.42, 0.52), glassMat);
          windshield.position.set(0, 0.88, 0.95);
          root.add(windshield);

          const cargo = new THREE.Mesh(
            new THREE.BoxGeometry(bodyW + 0.06, 1.12, 1.56),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })
          );
          cargo.position.set(0, 0.84, -0.5);
          cargo.castShadow = true;
          root.add(cargo);
        } else if (type === 'fire') {
          bodyLen = 2.95;
          bodyW = 1.3;
          const fireBody = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.96, bodyLen), bodyMat);
          fireBody.position.set(0, 0.72, 0);
          fireBody.castShadow = true;
          root.add(fireBody);

          const whiteBelt = new THREE.Mesh(
            new THREE.BoxGeometry(bodyW + 0.04, 0.14, bodyLen + 0.02),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
          );
          whiteBelt.position.set(0, 0.62, 0);
          root.add(whiteBelt);

          const windshield = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.14, 0.44, 0.55), glassMat);
          windshield.position.set(0, 0.94, 1.18);
          root.add(windshield);

          const shutter = new THREE.Mesh(
            new THREE.BoxGeometry(bodyW + 0.05, 0.48, 1.45),
            new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5, metalness: 0.35 })
          );
          shutter.position.set(0, 0.68, -0.45);
          root.add(shutter);

          // 屋頂可旋轉舉升雲梯與水砲
          ladderGroup = new THREE.Group();
          ladderGroup.position.set(0, 1.24, -0.45);
          const turntable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.46, 0.16, 12),
            new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
          );
          ladderGroup.add(turntable);

          ladderBoom = new THREE.Group();
          ladderBoom.position.set(0, 0.12, 0);
          const ladderMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.35 });
          [-0.2, 0.2].forEach(lx => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 2.25), ladderMat);
            rail.position.set(lx, 0.06, 0.92);
            rail.castShadow = true;
            ladderBoom.add(rail);
          });
          for (let r = 0; r < 6; r++) {
            const rung = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.07), ladderMat);
            rung.position.set(0, 0.06, 0.1 + r * 0.36);
            ladderBoom.add(rung);
          }
          nozzleTip = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.1, 0.32, 8),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.4 })
          );
          nozzleTip.rotation.x = Math.PI / 2;
          nozzleTip.position.set(0, 0.16, 2.08);
          ladderBoom.add(nozzleTip);
          ladderGroup.add(ladderBoom);
          root.add(ladderGroup);
        } else {
          const chassis = new THREE.Mesh(new THREE.BoxGeometry(bodyW, 0.54, bodyLen), bodyMat);
          chassis.position.set(0, 0.48, 0);
          chassis.castShadow = true;
          root.add(chassis);

          const cabinColor = type === 'police' ? 0xf8fafc : spec.color;
          const cabinMat = new THREE.MeshStandardMaterial({ color: cabinColor, roughness: 0.42, metalness: 0.1 });
          const cabin = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.16, 0.46, 1.22), cabinMat);
          cabin.position.set(0, 0.94, -0.08);
          cabin.castShadow = true;
          root.add(cabin);

          const windowBand = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.12, 0.3, 1.26), glassMat);
          windowBand.position.set(0, 0.94, -0.08);
          root.add(windowBand);

          if (type === 'taxi') {
            const signMat = new THREE.MeshStandardMaterial({
              color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.8, roughness: 0.3
            });
            const sign = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.24), signMat);
            sign.position.set(0, 1.26, -0.05);
            root.add(sign);
          } else if (type === 'ev') {
            const stripeMat = new THREE.MeshStandardMaterial({
              color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.75, roughness: 0.25
            });
            const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.09, bodyLen - 0.22), stripeMat);
            sideStripe.position.set(0, 0.52, 0);
            root.add(sideStripe);
          } else if (type === 'police') {
            const whiteDoor = new THREE.Mesh(
              new THREE.BoxGeometry(bodyW + 0.03, 0.44, 0.96),
              new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
            );
            whiteDoor.position.set(0, 0.48, -0.05);
            root.add(whiteDoor);
          } else if (type === 'thief') {
            const neonMat = new THREE.MeshStandardMaterial({
              color: 0xe879f9, emissive: 0xd946ef, emissiveIntensity: 1.25, roughness: 0.2
            });
            const neonTrim = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.05, 0.08, bodyLen - 0.15), neonMat);
            neonTrim.position.set(0, 0.34, 0);
            root.add(neonTrim);

            const spoilerWing = new THREE.Mesh(
              new THREE.BoxGeometry(bodyW + 0.14, 0.08, 0.28),
              new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 })
            );
            spoilerWing.position.set(0, 0.96, -bodyLen * 0.45);
            root.add(spoilerWing);

            const lootBag = new THREE.Mesh(
              new THREE.DodecahedronGeometry(0.28, 0),
              new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.7 })
            );
            lootBag.position.set(0, 1.34, -0.08);
            lootBag.castShadow = true;
            root.add(lootBag);
          }
        }

        // 4 顆黑色輪胎與輪框
        const wheelGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.22, 12);
        const hubGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.24, 8);
        const wx = bodyW * 0.5 + 0.02;
        const wz = bodyLen * 0.32;
        [[-wx, wz], [wx, wz], [-wx, -wz], [wx, -wz]].forEach(([x, z]) => {
          const w = new THREE.Mesh(wheelGeo, tireMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(x, 0.27, z);
          w.castShadow = true;
          root.add(w);
          const h = new THREE.Mesh(hubGeo, hubMat);
          h.rotation.z = Math.PI / 2;
          h.position.set(x, 0.27, z);
          root.add(h);
        });

        // 2 顆白色車頭燈 + 夜間柔和頭燈光束 + 2 顆紅色尾燈
        const headLightMat = new THREE.MeshStandardMaterial({
          color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 0.35, roughness: 0.2
        });
        const tailLightMat = new THREE.MeshStandardMaterial({
          color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.35, roughness: 0.25
        });
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xfef3c7, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false
        });

        [-0.36, 0.36].forEach(lx => {
          const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), headLightMat);
          hl.position.set(lx, 0.5, bodyLen * 0.5 + 0.02);
          root.add(hl);

          const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.08), tailLightMat);
          tl.position.set(lx, 0.5, -bodyLen * 0.5 - 0.02);
          root.add(tl);
        });

        const beam = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.0, 10, 1, true), beamMat);
        beam.rotation.x = -Math.PI / 2;
        beam.position.set(0, 0.38, bodyLen * 0.5 + 1.5);
        root.add(beam);

        // 警車與消防車警示燈組
        let sirenRedMat = null;
        let sirenBlueMat = null;
        if (type === 'police' || type === 'fire') {
          const isFire = type === 'fire';
          const barY = isFire ? 1.24 : 1.21;
          const barZ = isFire ? 1.05 : -0.05;
          const barBase = new THREE.Mesh(
            new THREE.BoxGeometry(0.78, 0.07, 0.24),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
          );
          barBase.position.set(0, barY, barZ);
          root.add(barBase);

          sirenRedMat = new THREE.MeshStandardMaterial({
            color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5, roughness: 0.2
          });
          sirenBlueMat = new THREE.MeshStandardMaterial({
            color: isFire ? 0xfbbf24 : 0x3b82f6,
            emissive: isFire ? 0xf59e0b : 0x3b82f6,
            emissiveIntensity: 0.15,
            roughness: 0.2
          });

          const redBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.2), sirenRedMat);
          redBeacon.position.set(-0.2, barY + 0.09, barZ);
          root.add(redBeacon);

          const blueBeacon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.2), sirenBlueMat);
          blueBeacon.position.set(0.2, barY + 0.09, barZ);
          root.add(blueBeacon);

          if (type === 'police' && !policePointLight) {
            policePointLight = new THREE.PointLight(0xef4444, 0, 12, 1.6);
            policePointLight.position.set(0, 2.0, 0);
            root.add(policePointLight);
          }
        }

        // 擴大點擊感應盒，方便手機點擊選取
        const hitBox = new THREE.Mesh(
          new THREE.BoxGeometry(bodyW + 0.95, 1.95, bodyLen + 0.95),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        hitBox.position.set(0, 0.85, 0);
        root.add(hitBox);

        return { root, hitBox, headLightMat, tailLightMat, beamMat, sirenRedMat, sirenBlueMat, ladderGroup, ladderBoom, nozzleTip };
      }

      // =========================================================================
      // 8. 車輛管理、交通邏輯、旋轉停車場、警匪追逐與消防滅火
      // =========================================================================
      function spawnVehicle(type, segId, distOnSeg, isRushExtra = false, customPlate = null) {
        const spec = VEHICLE_SPECS[type];
        const seg = ROAD_GRAPH[segId];
        if (!seg) return null;

        const meshParts = createVehicleMesh(type);
        const plate = customPlate || `${spec.prefix}-${STATE.nextPlateSeq++}`;
        const sample = sampleRoadPoint(seg, distOnSeg);

        meshParts.root.position.copy(sample.pos);
        meshParts.root.rotation.y = sample.heading;
        scene.add(meshParts.root);

        const vehicle = {
          id: plate,
          plate,
          type,
          spec,
          mesh: meshParts.root,
          hitBox: meshParts.hitBox,
          headLightMat: meshParts.headLightMat,
          tailLightMat: meshParts.tailLightMat,
          beamMat: meshParts.beamMat,
          sirenRedMat: meshParts.sirenRedMat,
          sirenBlueMat: meshParts.sirenBlueMat,
          ladderGroup: meshParts.ladderGroup,
          ladderBoom: meshParts.ladderBoom,
          nozzleTip: meshParts.nozzleTip,
          segId,
          dist: distOnSeg,
          heading: sample.heading,
          speed: spec.baseSpeed * 0.72,
          maxSpeed: spec.baseSpeed * (0.94 + Math.random() * 0.14),
          energy: spec.isEV ? (46 + Math.random() * 44) : (62 + Math.random() * 35),
          status: '巡航中',
          isRushExtra,
          evState: 'DRIVING',
          targetBay: null,
          chargeTimer: 0,
          parkState: 'NONE',
          parkBay: null,
          parkTimer: 0,
          spiralT: 0,
          maneuverCurve: null,
          maneuverT: 0,
          sirenClock: Math.random() * 2
        };

        meshParts.hitBox.userData = { interactType: 'vehicle', vehicle };
        vehicleHitTargets.push(meshParts.hitBox);
        vehicles.push(vehicle);
        return vehicle;
      }

      function spawnInitialVehicles() {
        const roster = [
          { type: 'police', seg: 'cw_NE',   frac: 0.25, plate: 'PD-101' },
          { type: 'fire',   seg: 'cw_SE',   frac: 0.42, plate: 'FD-119' },
          { type: 'ev',     seg: 'cross_W', frac: 0.16 },
          { type: 'ev',     seg: 'cw_SW',   frac: 0.35 },
          { type: 'ev',     seg: 'cw_SE',   frac: 0.78 },
          { type: 'ev',     seg: 'cw_NW',   frac: 0.42 },
          { type: 'sedan',  seg: 'cross_E', frac: 0.10 }, // 很快駛入旋轉立體停車場
          { type: 'taxi',   seg: 'ccw_SW',  frac: 0.35 },
          { type: 'truck',  seg: 'ccw_SE',  frac: 0.52 },
          { type: 'sedan',  seg: 'ccw_NW',  frac: 0.45 },
          { type: 'taxi',   seg: 'ccw_NE',  frac: 0.22 },
          { type: 'truck',  seg: 'cross_N', frac: 0.22 },
          { type: 'sedan',  seg: 'cross_S', frac: 0.18 }
        ];

        roster.forEach((item, idx) => {
          const seg = ROAD_GRAPH[item.seg];
          const v = spawnVehicle(item.type, item.seg, seg.totalLength * item.frac, false, item.plate || null);
          if (idx === 2 && v) v.energy = 39.0; // 第一輛 EV 很快進入超充站示範充電
        });

        // 預停一輛計程車於旋轉停車場頂樓景觀車位
        const parkedDemo = spawnVehicle('taxi', 'cross_E', 10, false);
        if (parkedDemo) {
          const bay = PARKING_TOWER.bays[1];
          bay.occupiedBy = parkedDemo;
          parkedDemo.parkBay = bay;
          parkedDemo.parkState = 'PARKED_ROOF';
          parkedDemo.parkTimer = 3.5;
          parkedDemo.speed = 0;
          parkedDemo.status = '頂樓停車中';
          parkedDemo.heading = Math.PI / 2;
          parkedDemo.mesh.position.set(bay.x, PARKING_TOWER.deckY, bay.z);
          parkedDemo.mesh.rotation.set(0, parkedDemo.heading, 0);
        }

        addEventLog('警車 PD-101 與消防車 FD-119 已就位執勤', 'police');
        addEventLog('星光旋轉立體停車場啟用，車輛陸續螺旋上樓', 'info');
      }

      function removeVehicle(vehicle) {
        if (STATE.selectedVehicle === vehicle) clearSelectedVehicle();
        if (vehicle.targetBay && vehicle.targetBay.occupiedBy === vehicle) vehicle.targetBay.occupiedBy = null;
        if (vehicle.parkBay && vehicle.parkBay.occupiedBy === vehicle) vehicle.parkBay.occupiedBy = null;
        if (PARKING_TOWER.rampBusyBy === vehicle) PARKING_TOWER.rampBusyBy = null;

        scene.remove(vehicle.mesh);
        const hi = vehicleHitTargets.indexOf(vehicle.hitBox);
        if (hi >= 0) vehicleHitTargets.splice(hi, 1);
        const vi = vehicles.indexOf(vehicle);
        if (vi >= 0) vehicles.splice(vi, 1);
      }

      function toggleRushHour() {
        STATE.isRushHour = !STATE.isRushHour;
        if (STATE.isRushHour) {
          const types = ['sedan', 'taxi', 'ev', 'truck', 'sedan', 'ev', 'taxi', 'sedan'];
          const segs = ['cw_NE', 'cw_SE', 'cw_SW', 'cw_NW', 'ccw_NE', 'ccw_NW', 'ccw_SW', 'ccw_SE'];
          for (let i = 0; i < CONFIG.RUSH_ADD_COUNT; i++) {
            const sId = segs[i % segs.length];
            const seg = ROAD_GRAPH[sId];
            spawnVehicle(types[i], sId, seg.totalLength * (0.18 + (i % 3) * 0.25), true);
          }
          DOM.btnRush.className = 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-rose-500/45 hover:bg-rose-500/55 border border-rose-300/60 text-white transition active:scale-95 flex items-center gap-1';
          addEventLog(`進入尖峰時段：額外投入 ${CONFIG.RUSH_ADD_COUNT} 輛車加入路網`, 'rush');
          showToast(`尖峰時段開啟（+${CONFIG.RUSH_ADD_COUNT} 輛車）`, '🚗');
        } else {
          DOM.btnRush.className = 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 transition active:scale-95 flex items-center gap-1';
          addEventLog('尖峰時段結束：多餘車輛將陸續駛離小鎮', 'info');
          showToast('尖峰時段已關閉，車流逐步回穩', '✅');
        }
      }

      function triggerPoliceChase() {
        SFX.siren();
        if (STATE.chase.active) {
          if (STATE.chase.police) {
            selectVehicle(STATE.chase.police);
            STATE.isFollowMode = true;
            updateFollowButtonUI();
            showToast('警匪追逐進行中！已切換鏡頭緊跟警車 PD-101', '🚨');
          }
          return;
        }

        const police = vehicles.find(v => v.type === 'police');
        if (!police) return;

        const pSeg = ROAD_GRAPH[police.segId];
        let thiefSegId = police.segId;
        let thiefDist = police.dist + 13.5;
        if (thiefDist >= pSeg.totalLength - 1.0) {
          thiefSegId = pSeg.nextIds[0];
          thiefDist = Math.min(ROAD_GRAPH[thiefSegId].totalLength * 0.45, thiefDist - pSeg.totalLength + 2.5);
        }

        const thief = spawnVehicle('thief', thiefSegId, thiefDist, false, 'TH-999');
        if (!thief) return;

        STATE.chase.active = true;
        STATE.chase.phase = 'PURSUIT';
        STATE.chase.thief = thief;
        STATE.chase.police = police;
        STATE.chase.timer = 0;
        STATE.chase.arrestTimer = 0;
        updateScenarioButtonsUI();

        selectVehicle(police);
        addEventLog('🚨 飛車大盜 TH-999 闖紅燈逃逸，PD-101 高速追捕中！', 'police');
        showToast('🚨 警匪追逐開始！可點「🎥 跟拍」直擊現場', '🚨');
      }

      function triggerFireScenario() {
        SFX.fireHorn();
        if (STATE.fire.active) {
          if (STATE.fire.truck) {
            selectVehicle(STATE.fire.truck);
            STATE.isFollowMode = true;
            updateFollowButtonUI();
            showToast('消防滅火進行中！已跟拍雲梯消防車 FD-119', '🚒');
          }
          return;
        }

        const fireTruck = vehicles.find(v => v.type === 'fire');
        if (!fireTruck) return;

        const site = FIRE_SITES[STATE.fire.siteIndex % FIRE_SITES.length];
        STATE.fire.siteIndex++;
        STATE.fire.active = true;
        STATE.fire.phase = 'DISPATCH';
        STATE.fire.truck = fireTruck;
        STATE.fire.site = site;
        STATE.fire.intensity = 1.0;
        STATE.fire.extinguishProgress = 0;

        fireFxGroup.position.set(site.firePos.x, site.firePos.y, site.firePos.z);
        fireFxGroup.visible = true;
        waterJetGroup.visible = false;
        updateScenarioButtonsUI();

        selectVehicle(fireTruck);
        addEventLog(`🔥 「${site.name}」發生火警，FD-119 鳴笛馳援！`, 'rush');
        showToast(`🔥 ${site.name}起火！FD-119 緊急出動`, '🚒');
      }

      function updateScenarioButtonsUI() {
        if (DOM.btnChase) {
          DOM.btnChase.className = STATE.chase.active
            ? 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-indigo-500/55 hover:bg-indigo-500/65 border border-indigo-300 text-white transition active:scale-95 flex items-center gap-1 shadow-[0_0_12px_rgba(99,102,241,0.55)]'
            : 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/45 text-indigo-100 transition active:scale-95 flex items-center gap-1';
        }
        if (DOM.btnFire) {
          DOM.btnFire.className = STATE.fire.active
            ? 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-rose-500/55 hover:bg-rose-500/65 border border-rose-300 text-white transition active:scale-95 flex items-center gap-1 shadow-[0_0_12px_rgba(244,63,94,0.55)]'
            : 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/45 text-rose-100 transition active:scale-95 flex items-center gap-1';
        }
      }

      function chooseNextSegment(vehicle, curSeg) {
        const choices = curSeg.nextIds;
        if (!choices || choices.length === 0) return curSeg.id;
        if (choices.length === 1) return choices[0];

        if (STATE.chase.active && STATE.chase.phase === 'PURSUIT' && vehicle === STATE.chase.police && STATE.chase.thief) {
          const hop = getNextHopSegment(curSeg.id, STATE.chase.thief.segId);
          if (hop && choices.includes(hop)) return hop;
        }

        if (STATE.fire.active && STATE.fire.phase === 'DISPATCH' && vehicle === STATE.fire.truck && STATE.fire.site) {
          const hop = getNextHopSegment(curSeg.id, STATE.fire.site.stageSeg);
          if (hop && choices.includes(hop)) return hop;
        }

        if (vehicle.spec.isEV && vehicle.energy < CONFIG.EV_CHARGE_THRESHOLD && choices.includes('cross_W')) {
          return 'cross_W';
        }

        return choices[Math.random() < 0.48 ? 1 : 0];
      }

      function computeFollowingSpeedLimit(v) {
        const vPos = v.mesh.position;
        const fwdX = Math.sin(v.heading);
        const fwdZ = Math.cos(v.heading);
        const rightX = fwdZ;
        const rightZ = -fwdX;

        const isPursuingPolice = STATE.chase.active && STATE.chase.phase === 'PURSUIT' && v === STATE.chase.police;
        let minGap = Infinity;

        for (let i = 0; i < vehicles.length; i++) {
          const other = vehicles[i];
          if (other === v) continue;
          if (other.evState === 'CHARGING') continue;
          if (other.parkState !== 'NONE' && other.parkState !== 'PARK_EXIT') continue;
          if (Math.abs(other.mesh.position.y - vPos.y) > 1.2) continue;

          const dx = other.mesh.position.x - vPos.x;
          const dz = other.mesh.position.z - vPos.z;
          if (dx * dx + dz * dz > 42) continue;

          const oFwdX = Math.sin(other.heading);
          const oFwdZ = Math.cos(other.heading);
          if (fwdX * oFwdX + fwdZ * oFwdZ < 0.45) continue;

          const fwdDist = dx * fwdX + dz * fwdZ;
          if (fwdDist <= 0.2 || fwdDist > 6.0) continue;

          const latDist = Math.abs(dx * rightX + dz * rightZ);
          if (latDist < 1.32) {
            if (isPursuingPolice && other === STATE.chase.thief && fwdDist > 2.4) continue;
            if (fwdDist < minGap) minGap = fwdDist;
          }
        }

        if (minGap === Infinity) return v.maxSpeed;
        if (minGap < 3.15) return 0;
        const ratio = (minGap - 3.15) / (6.0 - 3.15);
        return v.maxSpeed * Math.max(0, Math.min(1, ratio));
      }

      function applySpiralPose(v, t, goingUp, dt) {
        const { cx, cz, spiralR, deckY } = PARKING_TOWER;
        const theta = -Math.PI / 2 + t * Math.PI * 2.0;
        const x = cx + Math.cos(theta) * spiralR;
        const z = cz + Math.sin(theta) * spiralR;
        const y = 0.14 + t * (deckY - 0.14);

        const dirSign = goingUp ? 1 : -1;
        const dx = -Math.sin(theta) * Math.PI * 2.0 * spiralR * dirSign;
        const dz = Math.cos(theta) * Math.PI * 2.0 * spiralR * dirSign;
        const dy = (deckY - 0.14) * dirSign;

        v.mesh.position.set(x, y, z);
        const targetYaw = Math.atan2(dx, dz);
        const targetPitch = -Math.atan2(dy, Math.hypot(dx, dz));
        v.heading = lerpAngle(v.heading, targetYaw, Math.min(1, dt * 12));
        v.mesh.rotation.y = v.heading;
        v.mesh.rotation.x += (targetPitch - v.mesh.rotation.x) * Math.min(1, dt * 10);
      }

      function updateParkingTowerVisuals(dt) {
        if (PARKING_TOWER.cooldown > 0) PARKING_TOWER.cooldown = Math.max(0, PARKING_TOWER.cooldown - dt);

        let needGateOpen = false;
        for (let i = 0; i < vehicles.length; i++) {
          const ps = vehicles[i].parkState;
          if (ps === 'PARK_ENTER' || ps === 'PARK_EXIT') {
            needGateOpen = true;
            break;
          }
        }
        const targetAngle = needGateOpen ? 1.25 : 0;
        PARKING_TOWER.gateOpenAngle += (targetAngle - PARKING_TOWER.gateOpenAngle) * Math.min(1, dt * 7);
        if (PARKING_TOWER.gateArm) PARKING_TOWER.gateArm.rotation.z = PARKING_TOWER.gateOpenAngle;

        PARKING_TOWER.bays.forEach(bay => {
          if (!bay.ledMat) return;
          const busy = Boolean(bay.occupiedBy);
          bay.ledMat.color.setHex(busy ? 0xf59e0b : 0x22c55e);
          bay.ledMat.emissive.setHex(busy ? 0xf59e0b : 0x22c55e);
          bay.ledMat.emissiveIntensity = busy ? 1.5 : 0.9;
        });

        if (PARKING_TOWER.statusLedMat) {
          const rampBusy = Boolean(PARKING_TOWER.rampBusyBy);
          PARKING_TOWER.statusLedMat.color.setHex(rampBusy ? 0xf97316 : 0x22c55e);
          PARKING_TOWER.statusLedMat.emissive.setHex(rampBusy ? 0xf97316 : 0x22c55e);
        }
      }

      function tryStartSpiralParking(v) {
        if (PARKING_TOWER.rampBusyBy || PARKING_TOWER.cooldown > 0) return false;
        const freeBay = PARKING_TOWER.bays.find(b => !b.occupiedBy);
        if (!freeBay) return false;

        freeBay.occupiedBy = v;
        PARKING_TOWER.rampBusyBy = v;
        PARKING_TOWER.cooldown = 5.5;
        v.parkBay = freeBay;
        v.parkState = 'PARK_ENTER';
        v.maneuverT = 0;
        v.maneuverCurve = new THREE.QuadraticBezierCurve3(
          v.mesh.position.clone(),
          new THREE.Vector3(-14.6, 0.1, 6.85),
          new THREE.Vector3(PARKING_TOWER.cx, 0.14, PARKING_TOWER.cz - PARKING_TOWER.spiralR)
        );
        addEventLog(`${v.plate} 駛入星光旋轉停車場，準備螺旋上樓`, 'info');
        return true;
      }

      function findNearestDistOnSeg(seg, pos) {
        let bestD = 0;
        let bestSq = Infinity;
        for (let k = 0; k < seg.points.length; k++) {
          const ds = seg.points[k].distanceToSquared(pos);
          if (ds < bestSq) {
            bestSq = ds;
            bestD = seg.cumDist[k];
          }
        }
        return bestD;
      }

      function updateVehicles(dt) {
        const nf = STATE.nightFactor;
        updateParkingTowerVisuals(dt);

        // 更新 EV 超充樁 LED 與地面脈衝光環
        CHARGER_BAYS.forEach(bay => {
          const isBusy = Boolean(bay.occupiedBy && bay.occupiedBy.evState === 'CHARGING');
          if (bay.pillarLedMat) {
            if (isBusy) {
              bay.pillarLedMat.color.setHex(0x38bdf8);
              bay.pillarLedMat.emissive.setHex(0x0ea5e9);
              bay.pillarLedMat.emissiveIntensity = 1.6 + Math.sin(STATE.simClock * 6) * 0.45;
            } else {
              bay.pillarLedMat.color.setHex(0x22c55e);
              bay.pillarLedMat.emissive.setHex(0x22c55e);
              bay.pillarLedMat.emissiveIntensity = 0.85 + nf * 0.5;
            }
          }
          if (bay.ringGlowMat) {
            bay.ringGlowMat.opacity = isBusy ? (0.45 + Math.sin(STATE.simClock * 5) * 0.2) : 0;
          }
        });

        for (let i = vehicles.length - 1; i >= 0; i--) {
          const v = vehicles[i];

          // 車燈隨日夜自動調整
          v.headLightMat.emissiveIntensity = 0.35 + nf * 2.2;
          v.tailLightMat.emissiveIntensity = 0.35 + nf * 1.85 + (v.speed < 0.8 ? 0.8 : 0);
          v.beamMat.opacity = nf * 0.24;

          // 警車與消防車警示燈交替閃爍
          if ((v.type === 'police' || v.type === 'fire') && v.sirenRedMat && v.sirenBlueMat) {
            const emergencyBoost = (v === STATE.chase.police && STATE.chase.active) || (v === STATE.fire.truck && STATE.fire.active);
            v.sirenClock += dt * (emergencyBoost ? 13.0 : 7.2);
            const redActive = Math.floor(v.sirenClock) % 2 === 0;
            v.sirenRedMat.emissiveIntensity = redActive ? 2.6 : 0.12;
            v.sirenBlueMat.emissiveIntensity = redActive ? 0.12 : 2.6;
            if (v.type === 'police' && policePointLight) {
              policePointLight.color.setHex(redActive ? 0xef4444 : 0x3b82f6);
              policePointLight.intensity = emergencyBoost ? 2.1 : (nf * 1.45 + 0.15);
            }
          }

          // --- A. 旋轉立體停車場狀態機 ---
          if (v.parkState !== 'NONE') {
            if (v.parkState === 'PARK_ENTER') {
              v.status = '進入停車場';
              v.maneuverT += dt * 0.55;
              const p = v.maneuverCurve.getPoint(Math.min(1, v.maneuverT));
              const tan = v.maneuverCurve.getTangent(Math.min(1, v.maneuverT));
              v.mesh.position.copy(p);
              v.heading = lerpAngle(v.heading, Math.atan2(tan.x, tan.z), Math.min(1, dt * 10));
              v.mesh.rotation.y = v.heading;
              v.mesh.rotation.x = 0;
              v.speed = 3.6;
              if (v.maneuverT >= 1) {
                v.parkState = 'PARK_SPIRAL_UP';
                v.spiralT = 0;
              }
              continue;
            }
            if (v.parkState === 'PARK_SPIRAL_UP') {
              v.status = '螺旋上坡中';
              v.spiralT += dt * 0.27;
              applySpiralPose(v, Math.min(1, v.spiralT), true, dt);
              v.speed = 4.2;
              if (v.spiralT >= 1) {
                v.parkState = 'PARK_TO_BAY';
                v.maneuverT = 0;
                const bay = v.parkBay;
                v.maneuverCurve = new THREE.QuadraticBezierCurve3(
                  new THREE.Vector3(PARKING_TOWER.cx, PARKING_TOWER.deckY, PARKING_TOWER.cz - PARKING_TOWER.spiralR),
                  new THREE.Vector3(-8.5, PARKING_TOWER.deckY, bay.z),
                  new THREE.Vector3(bay.x, PARKING_TOWER.deckY, bay.z)
                );
              }
              continue;
            }
            if (v.parkState === 'PARK_TO_BAY') {
              v.status = '駛入頂樓車位';
              v.maneuverT += dt * 0.65;
              if (v.maneuverT > 0.35 && PARKING_TOWER.rampBusyBy === v) PARKING_TOWER.rampBusyBy = null;
              const p = v.maneuverCurve.getPoint(Math.min(1, v.maneuverT));
              const tan = v.maneuverCurve.getTangent(Math.min(1, v.maneuverT));
              v.mesh.position.copy(p);
              v.heading = lerpAngle(v.heading, Math.atan2(tan.x, tan.z), Math.min(1, dt * 10));
              v.mesh.rotation.y = v.heading;
              v.mesh.rotation.x *= Math.max(0, 1 - dt * 10);
              v.speed = 3.0;
              if (v.maneuverT >= 1) {
                v.mesh.rotation.x = 0;
                v.parkState = 'PARKED_ROOF';
                v.parkTimer = 0;
                v.speed = 0;
                v.status = '頂樓停車中';
                addEventLog(`${v.plate} 已停妥於旋轉停車場頂樓 ${v.parkBay.id + 1} 號位`, 'info');
              }
              continue;
            }
            if (v.parkState === 'PARKED_ROOF') {
              v.status = '頂樓停車中';
              v.speed = 0;
              v.mesh.rotation.x = 0;
              v.parkTimer += dt;
              if (v.parkTimer >= 7.0 && !PARKING_TOWER.rampBusyBy) {
                PARKING_TOWER.rampBusyBy = v;
                v.parkState = 'PARK_LEAVE_BAY';
                v.maneuverT = 0;
                const bay = v.parkBay;
                v.maneuverCurve = new THREE.QuadraticBezierCurve3(
                  new THREE.Vector3(bay.x, PARKING_TOWER.deckY, bay.z),
                  new THREE.Vector3(-8.5, PARKING_TOWER.deckY, PARKING_TOWER.cz - PARKING_TOWER.spiralR),
                  new THREE.Vector3(PARKING_TOWER.cx, PARKING_TOWER.deckY, PARKING_TOWER.cz - PARKING_TOWER.spiralR)
                );
              }
              continue;
            }
            if (v.parkState === 'PARK_LEAVE_BAY') {
              v.status = '離開頂樓車位';
              v.maneuverT += dt * 0.65;
              const p = v.maneuverCurve.getPoint(Math.min(1, v.maneuverT));
              const tan = v.maneuverCurve.getTangent(Math.min(1, v.maneuverT));
              v.mesh.position.copy(p);
              v.heading = lerpAngle(v.heading, Math.atan2(tan.x, tan.z), Math.min(1, dt * 10));
              v.mesh.rotation.y = v.heading;
              v.speed = 3.0;
              if (v.maneuverT >= 1) {
                if (v.parkBay && v.parkBay.occupiedBy === v) v.parkBay.occupiedBy = null;
                v.parkBay = null;
                v.parkState = 'PARK_SPIRAL_DOWN';
                v.spiralT = 1;
              }
              continue;
            }
            if (v.parkState === 'PARK_SPIRAL_DOWN') {
              v.status = '螺旋下坡中';
              v.spiralT -= dt * 0.28;
              applySpiralPose(v, Math.max(0, v.spiralT), false, dt);
              v.speed = 4.0;
              if (v.spiralT <= 0) {
                v.parkState = 'PARK_EXIT';
                v.maneuverT = 0;
                v.maneuverCurve = new THREE.CubicBezierCurve3(
                  new THREE.Vector3(PARKING_TOWER.cx, 0.14, PARKING_TOWER.cz - PARKING_TOWER.spiralR),
                  new THREE.Vector3(-13.4, 0.1, 5.4),
                  new THREE.Vector3(-10.8, 0.04, CONFIG.CROSS_LANE_OFFSET),
                  new THREE.Vector3(-7.4, 0.0, CONFIG.CROSS_LANE_OFFSET)
                );
              }
              continue;
            }
            if (v.parkState === 'PARK_EXIT') {
              v.status = '駛離停車場';
              v.maneuverT += dt * 0.55;
              if (v.maneuverT > 0.3 && PARKING_TOWER.rampBusyBy === v) PARKING_TOWER.rampBusyBy = null;
              const p = v.maneuverCurve.getPoint(Math.min(1, v.maneuverT));
              const tan = v.maneuverCurve.getTangent(Math.min(1, v.maneuverT));
              v.mesh.position.copy(p);
              v.heading = lerpAngle(v.heading, Math.atan2(tan.x, tan.z), Math.min(1, dt * 10));
              v.mesh.rotation.y = v.heading;
              v.mesh.rotation.x *= Math.max(0, 1 - dt * 10);
              v.speed = 3.8;

              if (v.maneuverT >= 1) {
                v.mesh.rotation.x = 0;
                v.mesh.position.y = 0;
                v.parkState = 'NONE';
                v.segId = 'cross_E';
                v.dist = findNearestDistOnSeg(ROAD_GRAPH['cross_E'], v.mesh.position);
              }
              continue;
            }
          }

          // --- B. 消防車停靠滅火中 ---
          if (STATE.fire.active && STATE.fire.phase === 'EXTINGUISHING' && v === STATE.fire.truck) {
            v.speed *= Math.max(0, 1 - dt * 8);
            v.status = `滅火作業 ${Math.round(STATE.fire.extinguishProgress * 100)}%`;
            continue;
          }

          // --- C. 警匪逮捕完成短暫靜止 ---
          if (STATE.chase.active && STATE.chase.phase === 'ARRESTED' && (v === STATE.chase.thief || v === STATE.chase.police)) {
            v.speed *= Math.max(0, 1 - dt * 8);
            v.status = v === STATE.chase.thief ? '已被攔截逮捕' : '逮捕歸案中';
            continue;
          }

          // --- D. EV 超充站進出與充電狀態機 ---
          if (v.evState === 'ENTERING_BAY') {
            v.status = '切入超充格';
            v.maneuverT += dt * 0.72;
            const p = v.maneuverCurve.getPoint(Math.min(1, v.maneuverT));
            const tan = v.maneuverCurve.getTangent(Math.min(1, v.maneuverT));
            v.mesh.position.copy(p);
            v.heading = lerpAngle(v.heading, Math.atan2(tan.x, tan.z), Math.min(1, dt * 10));
            v.mesh.rotation.y = v.heading;
            v.speed = 3.4;
            if (v.maneuverT >= 1) {
              v.evState = 'CHARGING';
              v.chargeTimer = 0;
              v.speed = 0;
              v.status = '充電中';
              addEventLog(`${v.plate} 進入超充站 ${v.targetBay.id + 1} 號樁補電`, 'ev');
            }
            continue;
          }

          if (v.evState === 'CHARGING') {
            v.status = '充電中';
            v.speed = 0;
            v.chargeTimer += dt;
            const prog = Math.min(1, v.chargeTimer / CONFIG.EV_CHARGE_DURATION);
            v.energy = Math.min(100, v.energy + (100 - v.energy) * Math.min(1, dt * 1.45) + dt * 14);
            if (prog >= 1) {
              v.energy = 100;
              v.evState = 'EXITING_BAY';
              v.maneuverT = 0;
              const bay = v.targetBay;
              v.maneuverCurve = new THREE.QuadraticBezierCurve3(
                v.mesh.position.clone(),
                new THREE.Vector3(bay.x - 1.2, 0, -3.2),
                new THREE.Vector3(bay.x - 2.6, 0, -CONFIG.CROSS_LANE_OFFSET)
              );
              addEventLog(`${v.plate} 補電至 100%，駛離超充站`, 'ev');
            }
            continue;
          }

          if (v.evState === 'EXITING_BAY') {
            v.status = '駛回幹道';
            v.maneuverT += dt * 0.75;
            const p = v.maneuverCurve.getPoint(Math.min(1, v.maneuverT));
            const tan = v.maneuverCurve.getTangent(Math.min(1, v.maneuverT));
            v.mesh.position.copy(p);
            v.heading = lerpAngle(v.heading, Math.atan2(tan.x, tan.z), Math.min(1, dt * 10));
            v.mesh.rotation.y = v.heading;
            v.speed = 3.8;
            if (v.maneuverT >= 1) {
              if (v.targetBay && v.targetBay.occupiedBy === v) v.targetBay.occupiedBy = null;
              v.targetBay = null;
              v.evState = 'DRIVING';
              v.segId = 'cross_W';
              v.dist = findNearestDistOnSeg(ROAD_GRAPH['cross_W'], v.mesh.position);
            }
            continue;
          }

          // --- E. 一般道路行駛、紅綠燈控制與防追撞 ---
          const seg = ROAD_GRAPH[v.segId];
          const isThiefEscaping = STATE.chase.active && STATE.chase.phase === 'PURSUIT' && v === STATE.chase.thief;
          const isPoliceChasing = STATE.chase.active && STATE.chase.phase === 'PURSUIT' && v === STATE.chase.police;
          const isFireDispatch  = STATE.fire.active && STATE.fire.phase === 'DISPATCH' && v === STATE.fire.truck;
          const ignoreSignals   = isThiefEscaping || isPoliceChasing || isFireDispatch;

          let targetSpeed = v.maxSpeed;
          let statusText = '巡航中';

          if (isThiefEscaping) {
            targetSpeed = v.maxSpeed * 1.28;
            statusText = '高速逃逸中';
          } else if (isPoliceChasing) {
            targetSpeed = v.maxSpeed * 1.48;
            statusText = '緊急追捕中';
          } else if (isFireDispatch) {
            targetSpeed = v.maxSpeed * 1.55;
            statusText = '火警馳援中';
          }

          // 1) 檢查紅綠燈停止線
          if (!ignoreSignals && seg.stopAxis && seg.stopDist !== null) {
            const isGreen = (seg.stopAxis === 'EW' && STATE.signalPhase === 'EW_GREEN')
                         || (seg.stopAxis === 'NS' && STATE.signalPhase === 'NS_GREEN');
            const distToStop = seg.stopDist - v.dist;
            if (!isGreen && distToStop > -0.35 && distToStop < 7.2) {
              if (distToStop <= 0.65) {
                targetSpeed = 0;
              } else {
                targetSpeed = Math.min(targetSpeed, v.maxSpeed * ((distToStop - 0.65) / 6.55));
              }
              statusText = '等紅燈';
            }
          }

          // 2) 同車道前車防追撞
          const followLimit = computeFollowingSpeedLimit(v);
          if (followLimit < targetSpeed) {
            targetSpeed = followLimit;
            if (followLimit < 1.2 && statusText !== '等紅燈') statusText = '排隊中';
          }

          // 3) 平滑加減速
          const accel = targetSpeed > v.speed ? 6.8 : 11.5;
          v.speed += (targetSpeed - v.speed) * Math.min(1, dt * accel);
          if (v.speed < 0.04 && targetSpeed === 0) v.speed = 0;
          v.dist += v.speed * dt;
          v.status = statusText;

          // 4) 電量／油量自然消耗
          if (v.speed > 0.5) {
            if (v.spec.isEV) {
              v.energy = Math.max(12, v.energy - dt * 0.78);
            } else {
              v.energy -= dt * 0.16;
              if (v.energy < 18) v.energy = 95;
            }
          }

          // 5) 低電量 EV 經過西北超充站旁自動切入充電格
          if (v.spec.isEV && v.energy < CONFIG.EV_CHARGE_THRESHOLD && seg.isWestboundEVRoad) {
            const curX = v.mesh.position.x;
            for (let b = 0; b < CHARGER_BAYS.length; b++) {
              const bay = CHARGER_BAYS[b];
              if (!bay.occupiedBy && curX > bay.entryX + 0.6 && curX < bay.entryX + 2.8) {
                bay.occupiedBy = v;
                v.targetBay = bay;
                v.evState = 'ENTERING_BAY';
                v.maneuverT = 0;
                v.maneuverCurve = new THREE.QuadraticBezierCurve3(
                  v.mesh.position.clone(),
                  new THREE.Vector3(bay.x, 0, -2.6),
                  new THREE.Vector3(bay.x, 0, bay.parkZ)
                );
                break;
              }
            }
            if (v.evState === 'ENTERING_BAY') continue;
          }

          // 6) 一般車輛經過西南區旋轉立體停車場入口自動切入螺旋停車
          if ((v.type === 'sedan' || v.type === 'taxi' || v.type === 'truck') && v.segId === 'cross_E') {
            const curX = v.mesh.position.x;
            if (curX > -15.2 && curX < -13.0 && tryStartSpiralParking(v)) continue;
          }

          // 7) 消防車抵達火場停靠點
          if (isFireDispatch && STATE.fire.site && v.segId === STATE.fire.site.stageSeg) {
            const sx = STATE.fire.site.stageX;
            const sz = STATE.fire.site.stageZ;
            if (Math.hypot(v.mesh.position.x - sx, v.mesh.position.z - sz) < 2.2) {
              STATE.fire.phase = 'EXTINGUISHING';
              STATE.fire.extinguishProgress = 0;
              waterJetGroup.visible = true;
              addEventLog(`🚒 FD-119 抵達「${STATE.fire.site.name}」，展開雲梯射水！`, 'ev');
              showToast('🚒 消防車就位！高壓雲梯射水滅火中', '💧');
              continue;
            }
          }

          // 8) 抵達路段末端：切換下一段或收回尖峰加派車輛
          if (v.dist >= seg.totalLength) {
            if (!STATE.isRushHour && v.isRushExtra && vehicles.length > CONFIG.INITIAL_VEHICLE_COUNT) {
              removeVehicle(v);
              continue;
            }
            const overflow = v.dist - seg.totalLength;
            v.segId = chooseNextSegment(v, seg);
            v.dist = Math.min(overflow, ROAD_GRAPH[v.segId].totalLength * 0.25);
          }

          // 9) 更新位置與平滑旋轉車頭方向
          const curSeg = ROAD_GRAPH[v.segId];
          const pose = sampleRoadPoint(curSeg, v.dist);
          v.mesh.position.copy(pose.pos);
          v.heading = lerpAngle(v.heading, pose.heading, Math.min(1, dt * 10));
          v.mesh.rotation.y = v.heading;
          v.mesh.rotation.x = 0;
        }
      }

      // =========================================================================
      // 9. 紅綠燈狀態機、情境劇本動畫、大氣與日夜切換
      // =========================================================================
      function updateTrafficSignals(dt) {
        STATE.signalTimer -= dt;
        if (STATE.signalTimer <= 0) {
          switch (STATE.signalPhase) {
            case 'EW_GREEN':
              STATE.signalPhase = 'EW_YELLOW';
              STATE.signalTimer = CONFIG.YELLOW_DURATION;
              break;
            case 'EW_YELLOW':
              STATE.signalPhase = 'ALL_RED_TO_NS';
              STATE.signalTimer = CONFIG.ALL_RED_DURATION;
              break;
            case 'ALL_RED_TO_NS':
              STATE.signalPhase = 'NS_GREEN';
              STATE.signalTimer = CONFIG.GREEN_DURATION;
              break;
            case 'NS_GREEN':
              STATE.signalPhase = 'NS_YELLOW';
              STATE.signalTimer = CONFIG.YELLOW_DURATION;
              break;
            case 'NS_YELLOW':
              STATE.signalPhase = 'ALL_RED_TO_EW';
              STATE.signalTimer = CONFIG.ALL_RED_DURATION;
              break;
            default:
              STATE.signalPhase = 'EW_GREEN';
              STATE.signalTimer = CONFIG.GREEN_DURATION;
              break;
          }
        }
        applyTrafficLightVisuals();
      }

      function applyTrafficLightVisuals() {
        const phase = STATE.signalPhase;
        const ewState = phase === 'EW_GREEN' ? 'G' : (phase === 'EW_YELLOW' ? 'Y' : 'R');
        const nsState = phase === 'NS_GREEN' ? 'G' : (phase === 'NS_YELLOW' ? 'Y' : 'R');

        trafficLights.forEach(tl => {
          const st = tl.axis === 'EW' ? ewState : nsState;
          tl.redMat.emissiveIntensity    = st === 'R' ? 2.4 : 0.08;
          tl.yellowMat.emissiveIntensity = st === 'Y' ? 2.4 : 0.08;
          tl.greenMat.emissiveIntensity  = st === 'G' ? 2.4 : 0.08;
        });

        const sec = Math.max(1, Math.ceil(STATE.signalTimer));
        DOM.signalTimer.textContent = `剩餘 ${sec}s · 點擊切換`;

        if (ewState === 'G') {
          DOM.signalLabel.textContent = '東西向綠燈';
          DOM.signalLabel.className = 'text-[11px] sm:text-sm font-bold text-emerald-300 leading-tight mt-0.5';
        } else if (ewState === 'Y') {
          DOM.signalLabel.textContent = '東西向黃燈';
          DOM.signalLabel.className = 'text-[11px] sm:text-sm font-bold text-amber-300 leading-tight mt-0.5';
        } else if (nsState === 'G') {
          DOM.signalLabel.textContent = '南北向綠燈';
          DOM.signalLabel.className = 'text-[11px] sm:text-sm font-bold text-emerald-300 leading-tight mt-0.5';
        } else if (nsState === 'Y') {
          DOM.signalLabel.textContent = '南北向黃燈';
          DOM.signalLabel.className = 'text-[11px] sm:text-sm font-bold text-amber-300 leading-tight mt-0.5';
        } else {
          DOM.signalLabel.textContent = '全紅緩衝中';
          DOM.signalLabel.className = 'text-[11px] sm:text-sm font-bold text-rose-400 leading-tight mt-0.5';
        }

        const lampClass = (st) => st === 'G'
          ? 'w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
          : (st === 'Y'
            ? 'w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
            : 'w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.85)]');

        DOM.lampEW.className = lampClass(ewState);
        DOM.lampNS.className = lampClass(nsState);
      }

      function forceToggleTrafficLight() {
        const switchToNS = STATE.signalPhase === 'EW_GREEN' || STATE.signalPhase === 'EW_YELLOW' || STATE.signalPhase === 'ALL_RED_TO_NS';
        STATE.signalPhase = switchToNS ? 'NS_GREEN' : 'EW_GREEN';
        STATE.signalTimer = CONFIG.GREEN_DURATION;
        applyTrafficLightVisuals();

        const dirText = switchToNS ? '南北向' : '東西向';
        addEventLog(`手動切換中央路口：${dirText}轉為綠燈`, 'signal');
        showToast(`已強制切換「${dirText}」為綠燈`, '🚦');
      }

      function updateScenarios(dt) {
        // 1. 警匪追逐更新
        if (STATE.chase.active) {
          const { thief, police } = STATE.chase;
          if (!thief || !police) {
            STATE.chase.active = false;
            arrestRing.visible = false;
            updateScenarioButtonsUI();
          } else if (STATE.chase.phase === 'PURSUIT') {
            STATE.chase.timer += dt;

            if (Math.random() < dt * 14) {
              const puff = chaseDustPuffs.find(p => p.life <= 0);
              if (puff) {
                puff.life = 1.0;
                puff.mesh.visible = true;
                puff.mesh.position.set(
                  thief.mesh.position.x - Math.sin(thief.heading) * 1.35,
                  0.3,
                  thief.mesh.position.z - Math.cos(thief.heading) * 1.35
                );
                puff.vx = (Math.random() - 0.5) * 0.8;
                puff.vy = 0.9 + Math.random() * 0.6;
                puff.vz = (Math.random() - 0.5) * 0.8;
              }
            }

            const gap = police.mesh.position.distanceTo(thief.mesh.position);
            if ((STATE.chase.timer > 7.0 && gap < 4.4) || STATE.chase.timer > 16.0) {
              STATE.chase.phase = 'ARRESTED';
              STATE.chase.arrestTimer = 0;
              arrestRing.visible = true;
              SFX.success();
              addEventLog('🚔 警車 PD-101 成功攔截飛車大盜 TH-999，逮捕歸案！', 'police');
              showToast('🚔 飛車大盜 TH-999 已成功逮捕歸案！', '🎉');
            }
          } else if (STATE.chase.phase === 'ARRESTED') {
            STATE.chase.arrestTimer += dt;
            arrestRing.position.set(thief.mesh.position.x, 0.16, thief.mesh.position.z);
            const pulse = 1 + Math.sin(STATE.simClock * 10) * 0.14;
            arrestRing.scale.set(pulse, pulse, 1);
            arrestRing.material.color.setHex(Math.floor(STATE.simClock * 8) % 2 === 0 ? 0xef4444 : 0x3b82f6);

            if (STATE.chase.arrestTimer >= 3.2) {
              arrestRing.visible = false;
              removeVehicle(thief);
              STATE.chase.active = false;
              STATE.chase.phase = 'IDLE';
              STATE.chase.thief = null;
              updateScenarioButtonsUI();
              addEventLog('警車 PD-101 完成押解，恢復常態巡邏', 'info');
            }
          }
        }

        chaseDustPuffs.forEach(p => {
          if (p.life > 0) {
            p.life -= dt * 1.8;
            if (p.life <= 0) {
              p.mesh.visible = false;
            } else {
              p.mesh.position.x += p.vx * dt;
              p.mesh.position.y += p.vy * dt;
              p.mesh.position.z += p.vz * dt;
              p.mesh.scale.setScalar(0.6 + (1 - p.life) * 1.4);
              p.mat.opacity = p.life * 0.65;
            }
          }
        });

        // 2. 消防滅火更新
        const fireTruck = vehicles.find(v => v.type === 'fire');
        if (STATE.fire.active && STATE.fire.site) {
          const site = STATE.fire.site;
          const inten = Math.max(0.05, STATE.fire.intensity);

          fireFlames.forEach(f => {
            const flicker = 0.8 + Math.sin(STATE.simClock * 16 + f.phase) * 0.25;
            f.mesh.scale.set(inten, inten * flicker, inten);
            f.mesh.position.y = (f.baseH * 0.5) * inten * flicker;
          });

          fireSmokes.forEach(s => {
            s.life = (s.life + dt * 0.45) % 1;
            s.mesh.position.set(s.driftX * s.life * 1.4, 0.8 + s.life * 3.8, s.driftZ * s.life * 1.4);
            s.mesh.scale.setScalar(0.5 + s.life * 1.5);
            const isSteaming = STATE.fire.phase === 'EXTINGUISHING';
            s.mat.color.setHex(isSteaming ? 0xe2e8f0 : 0x475569);
            s.mat.opacity = (1 - s.life) * (isSteaming ? 0.65 : 0.55) * Math.max(0.25, inten);
          });

          if (firePointLight) {
            firePointLight.intensity = inten * (2.0 + Math.sin(STATE.simClock * 20) * 0.45);
          }

          if (STATE.fire.phase === 'EXTINGUISHING' && fireTruck && fireTruck.ladderGroup && fireTruck.ladderBoom) {
            STATE.fire.extinguishProgress = Math.min(1, STATE.fire.extinguishProgress + dt / 5.2);
            STATE.fire.intensity = Math.max(0, 1 - STATE.fire.extinguishProgress);

            const dx = site.firePos.x - fireTruck.mesh.position.x;
            const dz = site.firePos.z - fireTruck.mesh.position.z;
            const localYaw = Math.atan2(dx, dz) - fireTruck.heading;
            fireTruck.ladderGroup.rotation.y = lerpAngle(fireTruck.ladderGroup.rotation.y, localYaw, Math.min(1, dt * 6));
            fireTruck.ladderBoom.rotation.x += (-0.42 - fireTruck.ladderBoom.rotation.x) * Math.min(1, dt * 5);

            fireTruck.nozzleTip.getWorldPosition(tmpVecA);
            tmpVecB.set(site.firePos.x, site.firePos.y + 0.7, site.firePos.z);
            waterDrops.forEach(d => {
              d.t = (d.t + dt * 2.1) % 1;
              const u = d.t;
              const wx = tmpVecA.x + (tmpVecB.x - tmpVecA.x) * u + d.jitterX * u;
              const wz = tmpVecA.z + (tmpVecB.z - tmpVecA.z) * u + d.jitterZ * u;
              const wy = tmpVecA.y + (tmpVecB.y - tmpVecA.y) * u + Math.sin(u * Math.PI) * 1.65;
              d.mesh.position.set(wx, wy, wz);
              d.mesh.scale.setScalar(0.65 + u * 0.75);
            });

            if (STATE.fire.extinguishProgress >= 1) {
              STATE.fire.active = false;
              STATE.fire.phase = 'IDLE';
              fireFxGroup.visible = false;
              waterJetGroup.visible = false;
              if (firePointLight) firePointLight.intensity = 0;
              updateScenarioButtonsUI();
              SFX.success();
              addEventLog(`✅ 消防車 FD-119 撲滅「${site.name}」火勢，恢復巡邏`, 'ev');
              showToast(`✅ 「${site.name}」火勢已完全撲滅！`, '🎉');
            }
          }
        } else if (fireTruck && fireTruck.ladderGroup && fireTruck.ladderBoom) {
          fireTruck.ladderGroup.rotation.y = lerpAngle(fireTruck.ladderGroup.rotation.y, 0, Math.min(1, dt * 4));
          fireTruck.ladderBoom.rotation.x += (0 - fireTruck.ladderBoom.rotation.x) * Math.min(1, dt * 4);
        }
      }

      function updateAtmosphere(dt) {
        if (blimpGroup) {
          const a = STATE.simClock * 0.14;
          const bx = Math.cos(a) * 17.5;
          const bz = Math.sin(a) * 14.5;
          const by = 19.5 + Math.sin(STATE.simClock * 0.9) * 0.6;
          blimpGroup.position.set(bx, by, bz);
          blimpGroup.rotation.y = Math.atan2(-Math.sin(a) * 17.5, Math.cos(a) * 14.5);
        }

        skyClouds.forEach(c => {
          c.group.position.x += c.speed * dt;
          if (c.group.position.x > 38) c.group.position.x = -38;
        });

        fountainDrops.forEach(d => {
          d.phase = (d.phase + dt * 0.95) % 1;
          const r = d.phase * 1.15;
          const y = 0.88 + Math.sin(d.phase * Math.PI) * 1.15;
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
          d.mesh.scale.setScalar(0.6 + (1 - d.phase) * 0.55);
        });

        parkDucks.forEach(d => {
          d.angle += d.speed * dt;
          d.group.position.set(
            Math.cos(d.angle) * d.radius,
            0.44 + Math.sin(STATE.simClock * 4 + d.angle) * 0.03,
            Math.sin(d.angle) * d.radius
          );
          d.group.rotation.y = -d.angle;
        });

        townCitizens.forEach(c => {
          c.group.position.y = c.baseY + Math.abs(Math.sin(STATE.simClock * 3.2 + c.phase)) * 0.08;
        });

        const targetRain = STATE.isRaining ? 1 : 0;
        STATE.rainFactor += (targetRain - STATE.rainFactor) * Math.min(1, dt * 3.5);
        if (rainSystem) {
          rainSystem.visible = STATE.rainFactor > 0.02;
          rainSystem.material.opacity = STATE.rainFactor * 0.55;
          if (rainSystem.visible) {
            const posAttr = rainSystem.geometry.attributes.position;
            const arr = posAttr.array;
            const fallY = dt * 24;
            const driftX = dt * 3.2;
            for (let i = 0; i < arr.length; i += 6) {
              arr[i]     -= driftX;
              arr[i + 1] -= fallY;
              arr[i + 3] -= driftX;
              arr[i + 4] -= fallY;
              if (arr[i + 1] < 0) {
                const nx = (Math.random() - 0.5) * 64;
                const ny = 24 + Math.random() * 6;
                const nz = (Math.random() - 0.5) * 64;
                arr[i]     = nx;
                arr[i + 1] = ny;
                arr[i + 2] = nz;
                arr[i + 3] = nx - 0.18;
                arr[i + 4] = ny - 1.35;
                arr[i + 5] = nz;
              }
            }
            posAttr.needsUpdate = true;
          }
        }
      }

      function updateDayNightLighting(dt) {
        const target = STATE.isNight ? 1 : 0;
        STATE.nightFactor += (target - STATE.nightFactor) * Math.min(1, dt * 3.0);
        const nf = STATE.nightFactor;
        const rf = STATE.rainFactor;

        tempColor.copy(dayBgColor).lerp(rainBgColor, rf * 0.78).lerp(nightBgColor, nf);
        scene.background.copy(tempColor);
        scene.fog.color.copy(tempColor);
        document.body.style.backgroundColor = `#${tempColor.getHexString()}`;

        const rainDim = 1 - rf * 0.3;
        dirLight.intensity = (1.15 * rainDim) * (1 - nf) + 0.22 * nf;
        dirLight.color.copy(daySunColor).lerp(nightMoonColor, Math.min(1, nf + rf * 0.35));
        hemiLight.intensity = (0.62 * rainDim) * (1 - nf) + 0.16 * nf;
        ambientLight.intensity = 0.44 * (1 - nf) + 0.15 * nf;

        if (starField) {
          starField.material.opacity = Math.max(0, (nf - 0.2) / 0.8) * 0.85 * (1 - rf * 0.75);
          starField.rotation.y += dt * 0.008;
        }

        nightZoneLights.forEach(pl => { pl.intensity = nf * 1.15; });
        streetLights.forEach(sl => {
          sl.bulbMat.emissiveIntensity = 0.12 + nf * 2.4;
          sl.haloMat.opacity = nf * 0.28;
        });
        nightGlowItems.forEach(item => {
          item.mat.emissiveIntensity = item.day * (1 - nf) + item.night * nf;
        });
      }

      // =========================================================================
      // 10. 車輛鎖定、跟拍視角、KPI 更新與互動事件綁定
      // =========================================================================
      function selectVehicle(v) {
        STATE.selectedVehicle = v;
        if (selectionRing) selectionRing.visible = true;
        DOM.vehicleCard.classList.remove('hidden');
        updateVehicleCardUI();
        updateFollowButtonUI();
      }

      function clearSelectedVehicle() {
        STATE.selectedVehicle = null;
        STATE.isFollowMode = false;
        if (selectionRing) selectionRing.visible = false;
        DOM.vehicleCard.classList.add('hidden');
        updateFollowButtonUI();
      }

      function toggleFollowMode() {
        if (!STATE.selectedVehicle) {
          showToast('請先點擊任一車輛鎖定，再啟用跟拍模式', '👆');
          return;
        }
        STATE.isFollowMode = !STATE.isFollowMode;
        STATE.isResettingCam = false;
        updateFollowButtonUI();
        showToast(STATE.isFollowMode ? `已開始跟拍 ${STATE.selectedVehicle.plate}` : '已結束跟拍模式', '🎥');
      }

      function updateFollowButtonUI() {
        if (STATE.isFollowMode) {
          DOM.btnFollow.className = 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-sky-500/45 hover:bg-sky-500/55 border border-sky-300/70 text-white transition active:scale-95 flex items-center gap-1';
          DOM.vcFollowBtn.textContent = '🎥 解除跟拍';
        } else {
          DOM.btnFollow.className = 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 transition active:scale-95 flex items-center gap-1';
          DOM.vcFollowBtn.textContent = '🎥 切換跟拍';
        }
      }

      function updateVehicleCardUI() {
        const sel = STATE.selectedVehicle;
        if (!sel) return;
        DOM.vcIcon.textContent = sel.spec.icon;
        DOM.vcPlate.textContent = sel.plate;
        DOM.vcType.textContent = sel.spec.label;
        DOM.vcSpeed.textContent = Math.round(sel.speed * CONFIG.SPEED_DISPLAY_FACTOR);
        DOM.vcStatusBadge.textContent = sel.status;

        const isAlert = sel.status.includes('等紅燈') || sel.status.includes('排隊') || sel.status.includes('逮捕');
        const isAction = sel.status.includes('充電') || sel.status.includes('滅火') || sel.status.includes('追捕') || sel.status.includes('螺旋');
        DOM.vcStatusBadge.className = isAction
          ? 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/25 text-sky-300'
          : (isAlert
            ? 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/25 text-amber-300'
            : 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300');

        const pct = Math.max(0, Math.min(100, Math.round(sel.energy)));
        DOM.vcEnergyLabel.textContent = sel.spec.isEV ? '電池電量' : '剩餘油量';
        DOM.vcEnergyVal.textContent = `${pct}%`;
        DOM.vcEnergyBar.style.width = `${pct}%`;
        DOM.vcEnergyBar.className = pct < 35
          ? 'h-full rounded-full bg-rose-400 transition-all duration-200'
          : (sel.spec.isEV
            ? 'h-full rounded-full bg-sky-400 transition-all duration-200'
            : 'h-full rounded-full bg-emerald-400 transition-all duration-200');

        const seg = ROAD_GRAPH[sel.segId];
        DOM.vcZone.textContent = sel.evState === 'CHARGING'
          ? 'EV 極速超充站'
          : (sel.parkState !== 'NONE' ? '星光旋轉停車場' : (seg ? seg.zoneName : '小鎮道路'));
      }

      function updateDashboardKPIs(dt) {
        STATE.kpiAccum += dt;
        if (STATE.kpiAccum < 0.25) return;
        STATE.kpiAccum = 0;

        let activeCount = 0;
        let speedSum = 0;
        let movingCount = 0;

        for (let i = 0; i < vehicles.length; i++) {
          const v = vehicles[i];
          if (v.evState === 'CHARGING' || v.parkState === 'PARKED_ROOF') continue;
          activeCount++;
          speedSum += v.speed;
          if (v.speed > 1.8) movingCount++;
        }

        const avgKmh = activeCount > 0 ? Math.round((speedSum / activeCount) * CONFIG.SPEED_DISPLAY_FACTOR) : 0;
        const chargingUsed = CHARGER_BAYS.filter(b => b.occupiedBy && b.occupiedBy.evState === 'CHARGING').length;
        const flowPct = activeCount > 0 ? Math.min(100, Math.max(45, Math.round((movingCount / activeCount) * 100))) : 100;

        DOM.kpiVehicles.textContent = vehicles.length;
        DOM.kpiSpeed.textContent = avgKmh;
        DOM.kpiChargers.textContent = `${chargingUsed} / 3`;
        DOM.kpiFlow.textContent = flowPct;

        if (STATE.selectedVehicle) updateVehicleCardUI();
      }

      function updateCameraLogic(dt) {
        if (STATE.selectedVehicle && selectionRing) {
          const p = STATE.selectedVehicle.mesh.position;
          selectionRing.position.set(p.x, p.y + 0.14, p.z);
          const pulse = 1 + Math.sin(STATE.simClock * 5) * 0.08;
          selectionRing.scale.set(pulse, pulse, 1);
        }

        if (STATE.isFollowMode && STATE.selectedVehicle) {
          const v = STATE.selectedVehicle;
          const pos = v.mesh.position;
          const backX = -Math.sin(v.heading);
          const backZ = -Math.cos(v.heading);
          desiredTarget.set(pos.x, pos.y + 0.8, pos.z);
          desiredCamPos.set(pos.x + backX * 11.5 + 3.0, pos.y + 9.2, pos.z + backZ * 11.5 + 3.0);
          controls.target.lerp(desiredTarget, Math.min(1, dt * 5.0));
          camera.position.lerp(desiredCamPos, Math.min(1, dt * 4.2));
        } else if (STATE.isResettingCam) {
          controls.target.lerp(defaultCamTarget, Math.min(1, dt * 5.0));
          camera.position.lerp(defaultCamPos, Math.min(1, dt * 5.0));
          if (camera.position.distanceTo(defaultCamPos) < 0.25 && controls.target.distanceTo(defaultCamTarget) < 0.15) {
            camera.position.copy(defaultCamPos);
            controls.target.copy(defaultCamTarget);
            STATE.isResettingCam = false;
          }
        }

        if (controls && typeof controls.update === 'function') controls.update();
      }

      function onWindowResize() {
        if (!renderer || !camera) return;
        const { w, h } = getViewportSize();
        const framing = computeResponsiveFraming(w, h);
        defaultCamPos.copy(framing.pos);
        camera.fov = framing.fov;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        if (scene && scene.fog) {
          scene.fog.near = framing.dist * 2.4;
          scene.fog.far = framing.dist * 5.2;
        }
      }

      function bindInteractions() {
        let downX = 0, downY = 0;

        renderer.domElement.addEventListener('pointerdown', (e) => {
          downX = e.clientX;
          downY = e.clientY;
        });

        renderer.domElement.addEventListener('pointerup', (e) => {
          // 排除拖曳旋轉鏡頭的操作
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;

          const rect = renderer.domElement.getBoundingClientRect();
          pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNDC, camera);

          const vehicleHits = raycaster.intersectObjects(vehicleHitTargets, false);
          if (vehicleHits.length > 0) {
            SFX.click();
            const v = vehicleHits[0].object.userData.vehicle;
            if (v) {
              selectVehicle(v);
              showToast(`已鎖定 ${v.plate}（${v.spec.label}）`, v.spec.icon);
            }
            return;
          }

          const signalHits = raycaster.intersectObjects(trafficHitTargets, false);
          if (signalHits.length > 0) {
            SFX.click();
            forceToggleTrafficLight();
            return;
          }

          const landmarkHits = raycaster.intersectObjects(landmarkHitTargets, false);
          if (landmarkHits.length > 0 && landmarkHits[0].object.userData.interactType === 'parkingTower') {
            SFX.click();
            const parkedCount = PARKING_TOWER.bays.filter(b => b.occupiedBy).length;
            showToast(`🅿️ 星光旋轉停車場：頂樓已停放 ${parkedCount} / 3 輛車`, '🏢');
          }
        });

        DOM.btnSound.addEventListener('click', () => {
          STATE.soundEnabled = !STATE.soundEnabled;
          DOM.soundIcon.textContent = STATE.soundEnabled ? '🔊' : '🔇';
          if (STATE.soundEnabled) SFX.success();
          showToast(STATE.soundEnabled ? '已開啟小鎮情境音效' : '已切換為靜音模式', STATE.soundEnabled ? '🔊' : '🔇');
        });

        DOM.signalPill.addEventListener('click', () => {
          SFX.click();
          forceToggleTrafficLight();
        });

        DOM.btnDayNight.addEventListener('click', () => {
          SFX.click();
          STATE.isNight = !STATE.isNight;
          DOM.dayNightIcon.textContent = STATE.isNight ? '🌙' : '☀️';
          DOM.dayNightLabel.textContent = STATE.isNight ? '夜晚' : '白天';
          DOM.btnDayNight.className = STATE.isNight
            ? 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-indigo-500/35 hover:bg-indigo-500/45 border border-indigo-300/60 text-indigo-100 transition active:scale-95 flex items-center gap-1'
            : 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 transition active:scale-95 flex items-center gap-1';
          addEventLog(STATE.isNight ? '切換為夜晚模式：路燈、車燈與櫥窗點亮' : '切換為白天模式：恢復晴朗日光照明', 'night');
          showToast(STATE.isNight ? '已切換至星光夜晚模式' : '已切換至晴朗白天模式', STATE.isNight ? '🌙' : '☀️');
        });

        DOM.btnWeather.addEventListener('click', () => {
          SFX.click();
          STATE.isRaining = !STATE.isRaining;
          DOM.weatherIcon.textContent = STATE.isRaining ? '🌧️' : '🌤️';
          DOM.weatherLabel.textContent = STATE.isRaining ? '下雨' : '晴朗';
          DOM.btnWeather.className = STATE.isRaining
            ? 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-sky-500/40 hover:bg-sky-500/50 border border-sky-300/65 text-white transition active:scale-95 flex items-center gap-1'
            : 'px-2.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold bg-sky-400/15 hover:bg-sky-400/25 border border-sky-300/35 text-sky-200 transition active:scale-95 flex items-center gap-1';
          addEventLog(STATE.isRaining ? '🌧️ 小鎮下起陣雨，請用路人小心駕駛' : '🌤️ 雨過天晴，恢復清新晴朗天氣', 'info');
          showToast(STATE.isRaining ? '已切換至 3D 下雨模式' : '已切換至晴朗天氣', STATE.isRaining ? '🌧️' : '🌤️');
        });

        DOM.btnChase.addEventListener('click', triggerPoliceChase);
        DOM.btnFire.addEventListener('click', triggerFireScenario);
        DOM.btnFollow.addEventListener('click', () => { SFX.click(); toggleFollowMode(); });
        DOM.vcFollowBtn.addEventListener('click', () => { SFX.click(); toggleFollowMode(); });
        DOM.vcCloseBtn.addEventListener('click', () => {
          SFX.click();
          clearSelectedVehicle();
          showToast('已取消車輛鎖定', '✖️');
        });
        DOM.vcUnlockBtn.addEventListener('click', () => {
          SFX.click();
          clearSelectedVehicle();
          showToast('已取消車輛鎖定', '✖️');
        });
        DOM.btnRush.addEventListener('click', () => { SFX.click(); toggleRushHour(); });
        DOM.btnReset.addEventListener('click', () => {
          SFX.click();
          STATE.isFollowMode = false;
          STATE.isResettingCam = true;
          updateFollowButtonUI();
          showToast('視角已重置為全景俯視', '↺');
        });

        window.addEventListener('resize', onWindowResize);
        if (typeof ResizeObserver === 'function' && DOM.container) {
          new ResizeObserver(() => onWindowResize()).observe(DOM.container);
        }
      }

      // =========================================================================
      // 11. 主動畫迴圈與容錯啟動入口
      // =========================================================================
      function animate(now) {
        requestAnimationFrame(animate);
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;
        STATE.simClock += dt;

        updateTrafficSignals(dt);
        updateVehicles(dt);
        updateScenarios(dt);
        updateAtmosphere(dt);
        updateDayNightLighting(dt);
        updateCameraLogic(dt);
        updateDashboardKPIs(dt);

        renderer.render(scene, camera);
      }

      let hasBooted = false;
      function bootApp() {
        if (hasBooted) return;
        hasBooted = true;
        cacheDOM();

        if (typeof window.THREE === 'undefined') {
          DOM.fatalOverlay.classList.remove('hidden');
          DOM.fatalMsg.textContent = 'Three.js 載入失敗，請檢查網路連線後重新整理頁面。';
          return;
        }

        try {
          initThreeCore();
          buildWorldBaseAndRoads();
          buildBuildingsAndPark();
          buildRoadGraph();
          spawnInitialVehicles();
          applyTrafficLightVisuals();
          bindInteractions();

          // 立即渲染首幀並在行動端佈局穩定後補做一次尺寸校準
          renderer.render(scene, camera);
          setTimeout(onWindowResize, 150);
          setTimeout(onWindowResize, 500);

          lastFrameTime = performance.now();
          requestAnimationFrame(animate);
          showToast('歡迎來到星光汽車小鎮！點擊車輛或紅綠燈即可互動', '✨');
        } catch (err) {
          console.error('Starlight Motor Town Boot Error:', err);
          DOM.fatalOverlay.classList.remove('hidden');
          DOM.fatalMsg.textContent = `3D 初始化發生錯誤：${err.message || err}`;
        }
      }

      // 同時支援已載入完成與 window.onload 事件，確保各種預覽環境皆可穩定啟動
      if (document.readyState === 'complete') {
        bootApp();
      } else {
        window.addEventListener('load', bootApp);
      }
    })();
