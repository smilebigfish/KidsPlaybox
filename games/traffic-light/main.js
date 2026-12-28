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
        this.store = window.KPBStorage('traffic-light');
        this.DIFFS = {
          easy: { label: '簡單', gap: [42, 62] },
          normal: { label: '普通', gap: [34, 54] },
          hard: { label: '困難', gap: [22, 36] }
        };
        this.diff = this.DIFFS[this.store.get('diff')] ? this.store.get('diff') : 'easy';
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
        this.stars += 1;
        this.sound.playStarDing();
        this.renderStars();
        const praises = ['好棒喔！煞車成功！', '太厲害了！送你一顆星星！', '小駕駛反應真快！'];
        const msg = praises[Math.floor(Math.random() * praises.length)];
        this.showToast('⭐', msg, 1800);
        this.sound.speak(msg, true);
      }

      renderStars() {
        const count = document.getElementById('star-count');
        if (count) count.textContent = String(this.stars);
      }

      refreshDiffBar() {
        const label = this.DIFFS[this.diff].label;
        const chip = document.getElementById('diffChip');
        const text = document.getElementById('diff-label');
        if (text) text.textContent = label;
        if (chip) chip.setAttribute('aria-label', '目前難度' + label + '，點一下選擇難度');
        if (window.KPBDiffPicker) KPBDiffPicker.refresh();
      }

      setDiff(key) {
        if (!this.DIFFS[key] || key === this.diff) return;
        this.diff = key;
        this.store.set('diff', key);
        this.refreshDiffBar();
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
            const gap = this.DIFFS[this.diff].gap;
            this.distToNextEvent = gap[0] + Math.random() * (gap[1] - gap[0]);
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

        this.refreshDiffBar();
        if (window.KPBDiffPicker) {
          KPBDiffPicker.mount({ getDiff: () => this.diff, setDiff: (key) => this.setDiff(key) });
        }
        document.getElementById('diffChip').addEventListener('click', () => {
          this.sound.init();
          if (window.KPBDiffPicker) KPBDiffPicker.open();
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
