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

