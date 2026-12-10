/**
 * Campus 3D Procedural Models Builder — Vijaya Vittala Institute of Technology, Bangalore
 * Accurately models the 3 official CAD Blueprints:
 * 1. Site Layout Plan (5.01 Acres, 304.80m width, 3 Gates, Blocks A-E, Play Ground, Garden, RWH & Basketball Courts)
 * 2. Block-A Ground Floor (Rooms 001-016, Porch, Temple, Lift, Amphitheatre, Open-to-Sky Courtyard)
 * 3. Block-A First Floor (Rooms 101-117, Library 115-117, Chemistry/Physics Labs, Lecture Halls)
 */

const Campus3DModels = (() => {

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  function createBuildingLabelSprite(title, subtitle, bgColor = '#1b5e4b', scaleW = 14, scaleH = 3.5) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    drawRoundedRect(ctx, 8, 8, 496, 112, 22);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, subtitle ? 46 : 64);

    if (subtitle) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 22px "Inter", sans-serif';
      ctx.fillText(subtitle, 256, 86);
    }

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleW, scaleH, 1);
    return sprite;
  }

  function createRoomTagSprite(code, name, color = '#0f172a') {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = color;
    drawRoundedRect(ctx, 6, 6, 372, 84, 16);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 26px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, 192, 32);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 18px "Inter", sans-serif';
    const shortName = name.length > 26 ? name.substring(0, 24) + '…' : name;
    ctx.fillText(shortName, 192, 66);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(7.5, 1.9, 1);
    return sprite;
  }

  function createRoadTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#2d3136';
    ctx.fillRect(0, 0, 512, 256);

    // Center dashed lane divider (East-West road)
    ctx.fillStyle = '#f1f5f9';
    for (let x = 16; x < 512; x += 64) {
      ctx.fillRect(x, 124, 36, 8);
    }
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 8, 512, 6);
    ctx.fillRect(0, 242, 512, 6);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createCourtTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Match satellite basketball court: concrete/slate court with terracotta key & center circle
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, 512, 1024);

    ctx.fillStyle = '#475569';
    ctx.fillRect(36, 36, 440, 952);

    // Terracotta painted keys & center circle (as seen in satellite view!)
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(176, 36, 160, 210);
    ctx.fillRect(176, 778, 160, 210);
    ctx.beginPath();
    ctx.arc(256, 512, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.strokeRect(36, 36, 440, 952);

    ctx.beginPath();
    ctx.moveTo(36, 512);
    ctx.lineTo(476, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 512, 68, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeRect(176, 36, 160, 210);
    ctx.strokeRect(176, 778, 160, 210);

    return new THREE.CanvasTexture(canvas);
  }

  function createTennisCourtTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Dark slate/asphalt tennis court matching satellite view
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(56, 48, 912, 416);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    // Outer doubles sidelines & baselines
    ctx.strokeRect(56, 48, 912, 416);
    // Singles sidelines
    ctx.strokeRect(56, 98, 912, 316);
    // Service lines
    ctx.beginPath();
    ctx.moveTo(270, 98);
    ctx.lineTo(270, 414);
    ctx.moveTo(754, 98);
    ctx.lineTo(754, 414);
    // Center service line
    ctx.moveTo(270, 256);
    ctx.lineTo(754, 256);
    // Center net line
    ctx.moveTo(512, 36);
    ctx.lineTo(512, 476);
    ctx.stroke();

    return new THREE.CanvasTexture(canvas);
  }

  function createParkingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(0, 0, 512, 512);

    // Parking bay markings on top & bottom rows
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    for (let x = 32; x <= 480; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, 140);
      ctx.moveTo(x, 372);
      ctx.lineTo(x, 492);
      ctx.stroke();
    }
    return new THREE.CanvasTexture(canvas);
  }

  function createPlayGroundTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#558b2f';
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle mowed stripes
    ctx.fillStyle = '#5e9735';
    for (let x = 0; x < 1024; x += 64) {
      ctx.fillRect(x, 0, 32, 512);
    }

    // Running track / field boundary
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 48, 36, 928, 440, 140);
    ctx.stroke();

    // Football / Cricket pitch center
    ctx.beginPath();
    ctx.moveTo(512, 56);
    ctx.lineTo(512, 456);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(512, 256, 70, 0, Math.PI * 2);
    ctx.stroke();

    // Cricket pitch strip
    ctx.fillStyle = '#c5a880';
    ctx.fillRect(462, 240, 100, 32);

    return new THREE.CanvasTexture(canvas);
  }

  function createGrassTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#4e8d44';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const g = Math.floor(115 + Math.random() * 40);
      ctx.fillStyle = `rgb(68,${g},58)`;
      ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 12);
    return tex;
  }

  // --- 1. Site Layout Terrain, Boundary, Roads, Play Ground & Garden ---
  function buildTerrain(scene) {
    const terrainGroup = new THREE.Group();
    terrainGroup.name = "TerrainGroup";

    // Outer surroundings ground
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 320),
      new THREE.MeshLambertMaterial({ color: 0x3f6236 })
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.05;
    outerGround.receiveShadow = true;
    terrainGroup.add(outerGround);

    // 5.01-Acre Campus Plot (-152.5 to +135 = 287.5m wide x 72m deep, East empty strip removed!)
    const sitePlot = new THREE.Mesh(
      new THREE.PlaneGeometry(287.5, 72),
      new THREE.MeshLambertMaterial({ map: createGrassTexture(), color: 0x7cb342 })
    );
    sitePlot.rotation.x = -Math.PI / 2;
    sitePlot.position.set(-8.75, 0, 0);
    sitePlot.receiveShadow = true;
    terrainGroup.add(sitePlot);

    // Campus Compound Boundary Wall (North, East at +135, West at -152.5)
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xb0bec5 });
    const wallNorth = new THREE.Mesh(new THREE.BoxGeometry(287.5, 1.8, 0.5), wallMat);
    wallNorth.position.set(-8.75, 0.9, -36);
    terrainGroup.add(wallNorth);

    const wallEast = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, 72), wallMat);
    wallEast.position.set(135, 0.9, 0);
    terrainGroup.add(wallEast);

    const wallWest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, 56), wallMat);
    wallWest.position.set(-152.5, 0.9, -8);
    terrainGroup.add(wallWest);

    // South Front Boundary with gaps ONLY for the 2 real Gates: West Gate (-118) & Main Gate (+82)
    // Solid continuous wall from -111 to +68.5!
    const southSegments = [
      { x1: -152.5, x2: -125 },
      { x1: -111,   x2: 68.5 },
      { x1: 95.5,   x2: 135 }
    ];
    southSegments.forEach(seg => {
      const len = seg.x2 - seg.x1;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(len, 1.8, 0.5), wallMat);
      wall.position.set((seg.x1 + seg.x2) / 2, 0.9, 36);
      terrainGroup.add(wall);
    });

    // Main South Road (flush right up to gates & South boundary, z = 37..47)
    const roadTex = createRoadTexture();
    roadTex.repeat.set(18, 1);
    const roadMat = new THREE.MeshLambertMaterial({ map: roadTex });
    const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(340, 10), roadMat);
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(-5, 0.04, 42);
    mainRoad.receiveShadow = true;
    terrainGroup.add(mainRoad);

    // Concrete Apron Strips connecting Gates & Wing Walls flush to the Main Road
    const apronMat = new THREE.MeshLambertMaterial({ color: 0xd6d3d1 });
    const mainGateApron = new THREE.Mesh(new THREE.PlaneGeometry(30, 5.5), apronMat);
    mainGateApron.rotation.x = -Math.PI / 2;
    mainGateApron.position.set(82, 0.06, 36.2);
    terrainGroup.add(mainGateApron);

    const hostelGateApron = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.5), apronMat);
    hostelGateApron.rotation.x = -Math.PI / 2;
    hostelGateApron.position.set(-118, 0.06, 36.2);
    terrainGroup.add(hostelGateApron);

    // Northeast Road (To Chikka Gubbi, tight along East boundary x = 141)
    const sideRoadTex = createRoadTexture();
    sideRoadTex.repeat.set(6, 1);
    const chikkaRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 110),
      new THREE.MeshLambertMaterial({ map: sideRoadTex })
    );
    chikkaRoad.rotation.x = -Math.PI / 2;
    chikkaRoad.position.set(141, 0.04, -8);
    terrainGroup.add(chikkaRoad);

    // Paved Central Courtyard (enclosed cleanly between Block-D, Block-B, Block-C, and Block-A!)
    const paverMat = new THREE.MeshLambertMaterial({ color: 0xcfd8dc });
    const centralPassage = new THREE.Mesh(new THREE.PlaneGeometry(37, 43), paverMat);
    centralPassage.rotation.x = -Math.PI / 2;
    centralPassage.position.set(-0.5, 0.05, -1);
    centralPassage.receiveShadow = true;
    terrainGroup.add(centralPassage);

    // Play Ground -> Central Courtyard Walkway through Block-D "one passage" (z = 12)
    const passageWalk = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), paverMat);
    passageWalk.rotation.x = -Math.PI / 2;
    passageWalk.position.set(-24, 0.08, 12);
    terrainGroup.add(passageWalk);

    // East Garden Lawn behind the 5 Palm Trees (along Block-A East Wall, z = -2 to +28)
    const gardenPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 36),
      new THREE.MeshLambertMaterial({ color: 0x3d7c38 })
    );
    gardenPatch.rotation.x = -Math.PI / 2;
    gardenPatch.position.set(74, 0.06, 11);
    gardenPatch.receiveShadow = true;
    terrainGroup.add(gardenPatch);

    // Wide Concrete Entrance Plaza in front of Main Entrance & Sri Vidya Ganapathi Portico (Drone photo match!)
    const entrancePlaza = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), paverMat);
    entrancePlaza.rotation.x = -Math.PI / 2;
    entrancePlaza.position.set(84, 0.08, -16);
    entrancePlaza.receiveShadow = true;
    terrainGroup.add(entrancePlaza);

    // Walkway from Main Gate (SE) -> Mango Grove Edge -> Entrance Plaza
    const porchWalkway = new THREE.Mesh(new THREE.PlaneGeometry(10, 44), paverMat);
    porchWalkway.rotation.x = -Math.PI / 2;
    porchWalkway.position.set(80, 0.08, 13);
    porchWalkway.receiveShadow = true;
    terrainGroup.add(porchWalkway);

    // Black-and-white painted curb bordering the Entrance Plaza (Drone photo right side!)
    for (let cx = 68; cx <= 98; cx += 2.0) {
      const curbSeg = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.25, 0.45),
        new THREE.MeshLambertMaterial({ color: (Math.floor(cx / 2) % 2 === 0) ? 0xf8fafc : 0x1e293b })
      );
      curbSeg.position.set(cx, 0.125, -27.2);
      terrainGroup.add(curbSeg);
    }

    // Play Ground (85m wide sports field between Block-D and Block-E)
    const playGroundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(82, 52),
      new THREE.MeshLambertMaterial({ map: createPlayGroundTexture() })
    );
    playGroundMesh.rotation.x = -Math.PI / 2;
    playGroundMesh.position.set(-74, 0.07, -2);
    playGroundMesh.receiveShadow = true;
    terrainGroup.add(playGroundMesh);

    const pgLabel = createBuildingLabelSprite("PLAY GROUND", "5.01 Acre Sports Field", "#0e7490", 16, 4);
    pgLabel.position.set(-74, 6, -2);
    terrainGroup.add(pgLabel);

    scene.add(terrainGroup);
    return terrainGroup;
  }

  // --- 2. Three Campus Gates (Main Gate SE, Center Gate, West Gate) ---
  function createGateSignTexture(bgColor, borderColor, titleKn, titleEn, textColor = '#1e293b') {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = borderColor;
    ctx.fillRect(0, 0, 1024, 140);
    ctx.fillStyle = bgColor;
    ctx.fillRect(10, 10, 1004, 120);

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 28px "Inter", sans-serif';
    ctx.fillText(titleKn, 512, 46);
    ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.fillText(titleEn, 512, 96);
    return new THREE.CanvasTexture(canvas);
  }

  function createWroughtIronGateLeaf(w, h) {
    const leaf = new THREE.Group();
    const ironMat = new THREE.MeshLambertMaterial({ color: 0x5c4033 });
    // Outer frame
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.08), ironMat);
    frameTop.position.set(w / 2, h, 0);
    leaf.add(frameTop);
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.08), ironMat);
    frameBot.position.set(w / 2, 0.15, 0);
    leaf.add(frameBot);
    const frameMid = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.08), ironMat);
    frameMid.position.set(w / 2, h * 0.45, 0);
    leaf.add(frameMid);
    // Vertical grill bars
    const count = Math.max(4, Math.floor(w * 2.5));
    for (let i = 0; i <= count; i++) {
      const bx = (i / count) * w;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, h - 0.15, 6), ironMat);
      bar.position.set(bx, h / 2 + 0.075, 0);
      leaf.add(bar);
    }
    return leaf;
  }

  function createWingWall(length, sideText, isKannada = false) {
    const wallG = new THREE.Group();
    const graniteMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
    const peachPanelMat = new THREE.MeshLambertMaterial({ color: 0xd6b49c });
    const stripMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });

    const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.6, 0.55), graniteMat);
    wall.position.y = 1.8;
    wall.castShadow = true;
    wallG.add(wall);

    // Light granite horizontal line
    const hLine = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.08, 0.58), stripMat);
    hLine.position.y = 2.6;
    wallG.add(hLine);

    // 3 rectangular peach/tan framed panels (Photo 4!)
    const panelW = (length - 2.4) / 3;
    for (let i = 0; i < 3; i++) {
      const px = -length / 2 + 1.2 + panelW / 2 + i * (panelW + 0.4);
      const border = new THREE.Mesh(new THREE.BoxGeometry(panelW * 0.85, 1.35, 0.62), peachPanelMat);
      border.position.set(px, 1.3, 0);
      wallG.add(border);
    }

    // Wing wall top inscription plaque
    const wingCan = document.createElement('canvas');
    wingCan.width = 512;
    wingCan.height = 64;
    const wctx = wingCan.getContext('2d');
    wctx.fillStyle = '#d6b49c';
    wctx.fillRect(0, 0, 512, 64);
    wctx.fillStyle = '#334155';
    wctx.fillRect(6, 6, 500, 52);
    wctx.fillStyle = '#cbd5e1';
    wctx.font = isKannada ? 'bold 24px "Inter", sans-serif' : 'bold 20px "Space Grotesk", sans-serif';
    wctx.textAlign = 'center';
    wctx.textBaseline = 'middle';
    wctx.fillText(sideText, 256, 32);

    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(length * 0.88, 0.65),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(wingCan) })
    );
    plaque.position.set(0, 3.1, 0.3);
    wallG.add(plaque);

    return wallG;
  }

  // Helper for clean gabled / low pediment roof cap (NO rotated diamond cone!)
  function createGatePedimentCap(width, height, depth, colorMat) {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(0, height);
    shape.lineTo(width / 2, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, colorMat);
    mesh.position.z = -depth / 2;
    return mesh;
  }

  // 1st Gate (Main Gate SE — Photo 4 exact style!)
  function buildFirstGate(x, z) {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(x, 0, z);

    const graniteMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
    const creamMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
    const trimBandMat = new THREE.MeshLambertMaterial({ color: 0xd1d5db });
    const capMat = new THREE.MeshLambertMaterial({ color: 0x475569 });

    // 4 Black-granite pillars (left outer, left inner, right inner, right outer) for 3-bay gate
    const pillarXs = [-8.5, -5.0, 5.0, 8.5];
    pillarXs.forEach((px, idx) => {
      const h = (idx === 1 || idx === 2) ? 6.6 : 4.5;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), graniteMat);
      p.position.set(px, h / 2, 0);
      p.castShadow = true;
      gateGroup.add(p);

      [1.2, 2.5, 3.8, 5.1].forEach(ry => {
        if (ry >= h - 0.3) return;
        const ring = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.98), trimBandMat);
        ring.position.set(px, ry, 0);
        gateGroup.add(ring);
      });
    });

    [-8.5, 8.5].forEach(px => {
      const topCol = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.75), creamMat);
      topCol.position.set(px, 5.6, 0);
      gateGroup.add(topCol);
    });

    // High overhead signboard beam
    const signTex = createGateSignTexture(
      '#f1f5f9', '#374151',
      'ವಿಜಯ ವಿಠಲ ತಾಂತ್ರಿಕ ಮಹಾವಿದ್ಯಾಲಯ',
      'VIJAYA VITTALA INSTITUTE OF TECHNOLOGY',
      '#1e293b'
    );
    const beam = new THREE.Mesh(new THREE.BoxGeometry(18.2, 1.6, 1.1), capMat);
    beam.position.set(0, 7.2, 0);
    beam.castShadow = true;
    gateGroup.add(beam);

    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(17.8, 1.45), new THREE.MeshBasicMaterial({ map: signTex }));
    signFront.position.set(0, 7.2, 0.57);
    gateGroup.add(signFront);

    // Clean low-profile central grey pediment cap (Photo 4!)
    const capPeak = createGatePedimentCap(7.0, 0.95, 1.15, capMat);
    capPeak.position.set(0, 8.0, -0.575);
    gateGroup.add(capPeak);

    // Pedestrian side bay gates (brown wrought iron)
    const leftPedGate = createWroughtIronGateLeaf(2.6, 3.4);
    leftPedGate.position.set(-8.0, 0, 0);
    gateGroup.add(leftPedGate);

    const rightPedGate = createWroughtIronGateLeaf(2.6, 3.4);
    rightPedGate.position.set(5.5, 0, 0);
    gateGroup.add(rightPedGate);

    // Open central swing gate leaves
    const mainLeafL = createWroughtIronGateLeaf(4.2, 2.8);
    mainLeafL.position.set(-4.5, 0, 0);
    mainLeafL.rotation.y = -Math.PI * 0.42;
    gateGroup.add(mainLeafL);

    const mainLeafR = createWroughtIronGateLeaf(4.2, 2.8);
    mainLeafR.position.set(4.5, 0, 0);
    mainLeafR.rotation.y = Math.PI + Math.PI * 0.42;
    gateGroup.add(mainLeafR);

    // Angled splayed granite & peach wing walls connecting flush from South boundary (z=36) to gate
    const wingL = createWingWall(6.5, 'ವಿಜಯ ವಿಠಲ ತಾಂತ್ರಿಕ ಮಹಾವಿದ್ಯಾಲಯ', true);
    wingL.position.set(-11.5, 0, 0.8);
    wingL.rotation.y = 0.25;
    gateGroup.add(wingL);

    const wingR = createWingWall(6.5, 'VIJAYA VITTALA INSTITUTE OF TECHNOLOGY', false);
    wingR.position.set(11.5, 0, 0.8);
    wingR.rotation.y = -0.25;
    gateGroup.add(wingR);

    // Security Guard Cabin just inside right bay
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.9, 3.2), creamMat);
    cabin.position.set(4.5, 1.45, -3.2);
    cabin.castShadow = true;
    gateGroup.add(cabin);
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 3.6), capMat);
    cabinRoof.position.set(4.5, 3.0, -3.2);
    gateGroup.add(cabinRoof);

    return gateGroup;
  }

  // 2nd Gate (2nd Entrance into College between Block-C & Block-A — Photo 1 terracotta style!)
  function buildSecondGate(x, z) {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(x, 0, z);

    const graniteMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
    const creamMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
    const terracottaMat = new THREE.MeshLambertMaterial({ color: 0xe07a5f });
    const trimBandMat = new THREE.MeshLambertMaterial({ color: 0xd1d5db });

    // Granite pillars (left outer, left inner, right inner, right outer)
    [-6.6, -4.0, 4.0, 6.6].forEach((px, idx) => {
      const h = (idx === 1 || idx === 2) ? 6.4 : 4.4;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 0.85), graniteMat);
      p.position.set(px, h / 2, 0);
      p.castShadow = true;
      gateGroup.add(p);

      [1.2, 2.6, 4.0, 5.2].forEach(ry => {
        if (ry >= h - 0.2) return;
        const ring = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.88), trimBandMat);
        ring.position.set(px, ry, 0);
        gateGroup.add(ring);
      });
    });

    [-6.6, 6.6].forEach(px => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.0, 0.65), creamMat);
      c.position.set(px, 5.4, 0);
      gateGroup.add(c);
    });

    // Terracotta-orange framed overhead beam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(14.2, 1.5, 1.05), terracottaMat);
    beam.position.set(0, 6.9, 0);
    beam.castShadow = true;
    gateGroup.add(beam);

    const signTex = createGateSignTexture(
      '#f8fafc', '#e07a5f',
      'ವಿಜಯ ವಿಠಲ ತಾಂತ್ರಿಕ ಮಹಾವಿದ್ಯಾಲಯ',
      'VIJAYA VITTALA INSTITUTE OF TECHNOLOGY',
      '#1e293b'
    );
    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 1.35), new THREE.MeshBasicMaterial({ map: signTex }));
    signFront.position.set(0, 6.9, 0.55);
    gateGroup.add(signFront);

    // Clean low-profile terracotta gabled canopy cap (NO rotated diamond!)
    const canopyPeak = createGatePedimentCap(7.6, 1.15, 1.35, terracottaMat);
    canopyPeak.position.set(0, 7.65, -0.675);
    gateGroup.add(canopyPeak);

    // Side pedestrian gates & swinging brown wrought-iron main leaves
    const pedL = createWroughtIronGateLeaf(1.8, 3.2);
    pedL.position.set(-6.2, 0, 0);
    gateGroup.add(pedL);

    const pedR = createWroughtIronGateLeaf(1.8, 3.2);
    pedR.position.set(4.4, 0, 0);
    gateGroup.add(pedR);

    const leafL = createWroughtIronGateLeaf(3.5, 2.9);
    leafL.position.set(-3.6, 0, 0);
    leafL.rotation.y = -Math.PI * 0.45;
    gateGroup.add(leafL);

    const leafR = createWroughtIronGateLeaf(3.5, 2.9);
    leafR.position.set(3.6, 0, 0);
    leafR.rotation.y = Math.PI;
    gateGroup.add(leafR);

    return gateGroup;
  }

  function buildEntranceGate(scene) {
    const gatesGroup = new THREE.Group();
    gatesGroup.name = "CampusGates";

    // 1st Gate (Main Gate SE — Photo 4)
    gatesGroup.add(buildFirstGate(82, 36));

    // 2nd Gate (West Hostel Gate near Block-E — Photo 1)
    gatesGroup.add(buildSecondGate(-118, 36));

    scene.add(gatesGroup);
    return gatesGroup;
  }

  // --- 3. Academic Block-A (Exact Ground Floor 001-016 & First Floor 101-117 CAD Layout) ---
  function buildAcademicBlock(scene) {
    const buildingGroup = new THREE.Group();
    buildingGroup.name = "AcademicBlockA";
    // Centered at x = +42, z = -2 on Site Layout Plan
    buildingGroup.position.set(42, 0, -2);

    // Exact CAD Footprint: ~48m (E-W) x 63m (N-S), Inner Open-to-Sky Courtyard: 25.55m x 38.53m
    const totalW = 48;
    const totalL = 63;
    const courtW = 25.55;
    const courtL = 38.53;
    const corridorW = 2.75; // Exact CAD note: "CORRIDOR 2.75 m WIDE"
    const wingW = (totalW - courtW) / 2; // ~11.2m (9m room + 2.2-2.75m corridor)
    const wingL = (totalL - courtL) / 2; // ~12.2m
    const floorH = 4.0;
    const numFloors = 2; // Ground Floor + First Floor from CAD PDFs

    const wallMat = new THREE.MeshLambertMaterial({ color: 0xf5edc2 }); // Warm cream-yellow matching real VVIT photo
    const slabMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const partitionMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
    const windowGlassMat = new THREE.MeshStandardMaterial({
      name: 'windowGlass',
      color: 0x1e293b,
      roughness: 0.2,
      metalness: 0.75
    });
    const windowFrameMat = new THREE.MeshLambertMaterial({ color: 0x4b5563 });
    const railMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const colMat = new THREE.MeshLambertMaterial({ color: 0xf3eab9 });

    // Room floor color coding by type
    const roomColors = {
      lab: 0xd1fae5,
      class: 0xdbeafe,
      office: 0xfef3c7,
      library: 0xede9fe,
      utility: 0xfce7f3,
      common: 0xe2e8f0
    };

    const floorMeshes = [];

    for (let f = 0; f < numFloors; f++) {
      const floorGroup = new THREE.Group();
      floorGroup.name = `Floor_${f}`;
      floorGroup.position.y = f * floorH;
      floorGroup.userData = { floorIndex: f, originalY: f * floorH };

      // 1. Hollow Floor Slab (with exact Open-to-Sky courtyard cutout)
      const slabShape = new THREE.Shape();
      slabShape.moveTo(-totalW / 2, -totalL / 2);
      slabShape.lineTo(totalW / 2, -totalL / 2);
      slabShape.lineTo(totalW / 2, totalL / 2);
      slabShape.lineTo(-totalW / 2, totalL / 2);
      slabShape.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-courtW / 2, -courtL / 2);
      hole.lineTo(courtW / 2, -courtL / 2);
      hole.lineTo(courtW / 2, courtL / 2);
      hole.lineTo(-courtW / 2, courtL / 2);
      hole.closePath();
      slabShape.holes.push(hole);

      const slabGeo = new THREE.ExtrudeGeometry(slabShape, { depth: 0.35, bevelEnabled: false });
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.rotation.x = Math.PI / 2;
      slab.position.y = 0.35;
      slab.receiveShadow = true;
      floorGroup.add(slab);

      // 2. Outer Perimeter Walls (leaving 2.75m interior corridor open around courtyard!)
      // Room depth = 9.0m (from CAD: all wings are 9m deep rooms + 2.75m corridor)
      const roomDepth = 9.0;
      const wallH = floorH - 0.35;

      // Exterior Outer Walls (East, West, North, South)
      const wallConfigs = [
        // East outer wall (with 5.75m entrance opening on Ground Floor at z = -14)
        { x: totalW / 2 - 0.1, z: -24, w: 0.2, d: 15 },
        { x: totalW / 2 - 0.1, z: 10,  w: 0.2, d: 43 },
        // West outer wall
        { x: -totalW / 2 + 0.1, z: 0,  w: 0.2, d: totalL },
        // North outer wall
        { x: 0, z: -totalL / 2 + 0.1,  w: totalW, d: 0.2 },
        // South outer wall
        { x: 0, z: totalL / 2 - 0.1,   w: totalW, d: 0.2 }
      ];

      wallConfigs.forEach(wc => {
        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(wc.w, wallH, wc.d), wallMat);
        wMesh.position.set(wc.x, wallH / 2 + 0.35, wc.z);
        wMesh.castShadow = true;
        wMesh.receiveShadow = true;
        floorGroup.add(wMesh);
      });

      // Corridor-side Room Partition Walls (9m inward from outer walls -> leaves ~2.75m open corridor!)
      const innerRoomWallH = wallH;
      const roomBoundaryConfigs = [
        // East wing inner wall (along x = totalW/2 - roomDepth)
        { x: totalW / 2 - roomDepth, z: 0, w: 0.15, d: totalL - 2 * roomDepth },
        // West wing inner wall
        { x: -totalW / 2 + roomDepth, z: 0, w: 0.15, d: totalL - 2 * roomDepth },
        // North wing inner wall
        { x: 0, z: -totalL / 2 + roomDepth, w: totalW - 2 * roomDepth, d: 0.15 },
        // South wing inner wall
        { x: 0, z: totalL / 2 - roomDepth, w: totalW - 2 * roomDepth, d: 0.15 }
      ];
      roomBoundaryConfigs.forEach(rc => {
        const rMesh = new THREE.Mesh(new THREE.BoxGeometry(rc.w, innerRoomWallH, rc.d), partitionMat);
        rMesh.position.set(rc.x, innerRoomWallH / 2 + 0.35, rc.z);
        rMesh.castShadow = true;
        floorGroup.add(rMesh);
      });

      // 3. Exterior Windows (Projecting grey window boxes matching Photo 1!)
      const winGeo = new THREE.PlaneGeometry(1.75, 1.65);
      const frameGeo = new THREE.BoxGeometry(2.1, 1.95, 0.35);

      for (let wz = -26; wz <= 28; wz += 4.5) {
        if (f === 0 && wz > -25 && wz < -6) continue; // Ground floor East Entrance + Sri Vidya Ganapathi Portico span
        // East windows
        const winE = new THREE.Mesh(winGeo, windowGlassMat);
        winE.rotation.y = Math.PI / 2;
        winE.position.set(totalW / 2 + 0.19, wallH / 2 + 0.5, wz);
        floorGroup.add(winE);
        const wfE = new THREE.Mesh(frameGeo, windowFrameMat);
        wfE.rotation.y = Math.PI / 2;
        wfE.position.set(totalW / 2 + 0.02, wallH / 2 + 0.5, wz);
        floorGroup.add(wfE);

        // West windows
        const winW = new THREE.Mesh(winGeo, windowGlassMat);
        winW.rotation.y = -Math.PI / 2;
        winW.position.set(-totalW / 2 - 0.19, wallH / 2 + 0.5, wz);
        floorGroup.add(winW);
        const wfW = new THREE.Mesh(frameGeo, windowFrameMat);
        wfW.rotation.y = -Math.PI / 2;
        wfW.position.set(-totalW / 2 - 0.02, wallH / 2 + 0.5, wz);
        floorGroup.add(wfW);
      }

      for (let wx = -20; wx <= 20; wx += 4.5) {
        // North windows
        const winN = new THREE.Mesh(winGeo, windowGlassMat);
        winN.rotation.y = Math.PI;
        winN.position.set(wx, wallH / 2 + 0.5, -totalL / 2 - 0.19);
        floorGroup.add(winN);
        const wfN = new THREE.Mesh(frameGeo, windowFrameMat);
        wfN.rotation.y = Math.PI;
        wfN.position.set(wx, wallH / 2 + 0.5, -totalL / 2 - 0.02);
        floorGroup.add(wfN);

        // South windows
        const winS = new THREE.Mesh(winGeo, windowGlassMat);
        winS.position.set(wx, wallH / 2 + 0.5, totalL / 2 + 0.19);
        floorGroup.add(winS);
        const wfS = new THREE.Mesh(frameGeo, windowFrameMat);
        wfS.position.set(wx, wallH / 2 + 0.5, totalL / 2 + 0.02);
        floorGroup.add(wfS);
      }

      // 4. Real Open Gallery Corridor (Cream Parapet + Maroon Vertical/Horizontal Trim + Classroom Doors — Photos 1,4,5,6!)
      const maroonMat = new THREE.MeshLambertMaterial({ color: 0x6d2922 });
      const doorMat = new THREE.MeshLambertMaterial({ color: 0x3e2723 });
      const parapetH = 1.05;
      const parapetConfigs = [
        { x: courtW / 2 + 0.1,  z: 0, w: 0.22, d: courtL },
        { x: -courtW / 2 - 0.1, z: 0, w: 0.22, d: courtL },
        { x: 0, z: -courtL / 2 - 0.1, w: courtW, d: 0.22 },
        { x: 0, z: courtL / 2 + 0.1,  w: courtW, d: 0.22 }
      ];
      parapetConfigs.forEach(rc => {
        // Cream-yellow parapet wall (skip ground-floor South/North entrances where needed)
        const pWall = new THREE.Mesh(new THREE.BoxGeometry(rc.w, parapetH, rc.d), wallMat);
        pWall.position.set(rc.x, parapetH / 2 + 0.35, rc.z);
        floorGroup.add(pWall);
        // Maroon top cap & bottom slab edge strip
        const topTrim = new THREE.Mesh(new THREE.BoxGeometry(rc.w + 0.04, 0.14, rc.d + 0.04), maroonMat);
        topTrim.position.set(rc.x, parapetH + 0.38, rc.z);
        floorGroup.add(topTrim);
        const botTrim = new THREE.Mesh(new THREE.BoxGeometry(rc.w + 0.04, 0.22, rc.d + 0.04), maroonMat);
        botTrim.position.set(rc.x, 0.28, rc.z);
        floorGroup.add(botTrim);
      });

      // Maroon vertical gallery pillars along East & West courtyard faces
      for (let p = 0; p <= 8; p++) {
        const pz = -courtL / 2 + p * (courtL / 8);
        [-courtW / 2 - 0.1, courtW / 2 + 0.1].forEach(px => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH, 0.32), maroonMat);
          col.position.set(px, wallH / 2 + 0.35, pz);
          floorGroup.add(col);
        });
      }
      // Maroon vertical gallery pillars along North & South courtyard faces
      for (let p = 0; p <= 5; p++) {
        const px = -courtW / 2 + p * (courtW / 5);
        [-courtL / 2 - 0.1, courtL / 2 + 0.1].forEach(pz => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, wallH, 0.32), maroonMat);
          col.position.set(px, wallH / 2 + 0.35, pz);
          floorGroup.add(col);
        });
      }

      // Dark-brown wooden classroom doors & white-framed corridor windows along inner room walls (Photos 1,4,5!)
      const cDoorGeo = new THREE.BoxGeometry(0.12, 2.2, 1.15);
      const cWinGeo = new THREE.PlaneGeometry(1.1, 1.1);
      for (let dz = -15; dz <= 15; dz += 6.0) {
        [totalW / 2 - roomDepth - 0.08, -totalW / 2 + roomDepth + 0.08].forEach((dx, side) => {
          const door = new THREE.Mesh(cDoorGeo, doorMat);
          door.position.set(dx, 1.45, dz);
          floorGroup.add(door);

          const cWin = new THREE.Mesh(cWinGeo, windowGlassMat);
          cWin.rotation.y = side === 0 ? -Math.PI / 2 : Math.PI / 2;
          cWin.position.set(dx + (side === 0 ? -0.05 : 0.05), 1.9, dz + 2.2);
          floorGroup.add(cWin);
        });
      }
      for (let dx = -9; dx <= 9; dx += 6.0) {
        [-totalL / 2 + roomDepth + 0.08, totalL / 2 - roomDepth - 0.08].forEach((dz, side) => {
          const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.12), doorMat);
          door.position.set(dx, 1.45, dz);
          floorGroup.add(door);

          const cWin = new THREE.Mesh(cWinGeo, windowGlassMat);
          if (side === 1) cWin.rotation.y = Math.PI;
          cWin.position.set(dx + 2.2, 1.9, dz + (side === 0 ? 0.05 : -0.05));
          floorGroup.add(cWin);
        });
      }

      // 5. Interior Room Floor Pads & Floating 3D Room Labels (for Floor Inspector!)
      const floorData = CAMPUS_3D_DATA.floors[f];
      if (floorData && floorData.rooms) {
        floorData.rooms.forEach(rm => {
          // Colored room floor pad
          const padColor = roomColors[rm.type] || 0xf1f5f9;
          const pad = new THREE.Mesh(
            new THREE.PlaneGeometry(7.2, 6.2),
            new THREE.MeshLambertMaterial({ color: padColor })
          );
          pad.rotation.x = -Math.PI / 2;
          pad.position.set(rm.x, 0.38, rm.z);
          floorGroup.add(pad);

          // 3D Label Tag visible when inspecting floors or in exploded view
          const tag = createRoomTagSprite(rm.code, rm.name, f === 0 ? '#1b5e4b' : '#1e40af');
          tag.position.set(rm.x, 2.4, rm.z);
          tag.name = "RoomLabelSprite";
          tag.visible = false; // Shown automatically when isolating floor or exploded view
          floorGroup.add(tag);
        });
      }

      // Lift (1.8 x 1.8m) at SW courtyard corner (matching CAD plans!)
      const liftBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, wallH, 1.9),
        new THREE.MeshLambertMaterial({ color: 0x2563eb })
      );
      liftBox.position.set(-courtW / 2 - 1.2, wallH / 2 + 0.35, courtL / 2 - 1.5);
      floorGroup.add(liftBox);

      floorMeshes.push(floorGroup);
      buildingGroup.add(floorGroup);
    }

    // --- Upper 2 Creamy-Yellow Floors (Open Courtyard Galleries!) + Dark-Grey Glass Penthouse + Roof ---
    const roofGroup = new THREE.Group();
    roofGroup.position.y = numFloors * floorH;

    const upperFloorsH = 8.0; // Floors 2 & 3 matching the 4-storey yellow body
    const upperWallConfigs = [
      // Outer perimeter walls (Floors 2 & 3)
      { x: totalW / 2 - 0.1,  z: 0, w: 0.25, d: totalL },
      { x: -totalW / 2 + 0.1, z: 0, w: 0.25, d: totalL },
      { x: 0, z: -totalL / 2 + 0.1, w: totalW, d: 0.25 },
      { x: 0, z: totalL / 2 - 0.1,  w: totalW, d: 0.25 },
      // Inner room back walls (leaving 2.75m open gallery walkway!)
      { x: totalW / 2 - 9.0,  z: 0, w: 0.18, d: totalL - 18 },
      { x: -totalW / 2 + 9.0, z: 0, w: 0.18, d: totalL - 18 },
      { x: 0, z: -totalL / 2 + 9.0, w: totalW - 18, d: 0.18 },
      { x: 0, z: totalL / 2 - 9.0,  w: totalW - 18, d: 0.18 }
    ];
    upperWallConfigs.forEach(uc => {
      const um = new THREE.Mesh(new THREE.BoxGeometry(uc.w, upperFloorsH, uc.d), wallMat);
      um.position.set(uc.x, upperFloorsH / 2, uc.z);
      um.castShadow = true;
      um.receiveShadow = true;
      roofGroup.add(um);
    });

    // Corridor Floor Slabs + Open Gallery Balconies with Maroon Trim for Floors 2 & 3 (Photos 1,4,6!)
    const upMaroonMat = new THREE.MeshLambertMaterial({ color: 0x6d2922 });
    const upDoorMat = new THREE.MeshLambertMaterial({ color: 0x3e2723 });
    [0, 4.0].forEach(fy => {
      // Corridor ring slab
      const gShape = new THREE.Shape();
      gShape.moveTo(-totalW / 2, -totalL / 2);
      gShape.lineTo(totalW / 2, -totalL / 2);
      gShape.lineTo(totalW / 2, totalL / 2);
      gShape.lineTo(-totalW / 2, totalL / 2);
      gShape.closePath();
      const gHole = new THREE.Path();
      gHole.moveTo(-courtW / 2, -courtL / 2);
      gHole.lineTo(courtW / 2, -courtL / 2);
      gHole.lineTo(courtW / 2, courtL / 2);
      gHole.lineTo(-courtW / 2, courtL / 2);
      gHole.closePath();
      gShape.holes.push(gHole);
      const gSlab = new THREE.Mesh(
        new THREE.ExtrudeGeometry(gShape, { depth: 0.32, bevelEnabled: false }),
        slabMat
      );
      gSlab.rotation.x = Math.PI / 2;
      gSlab.position.y = fy + 0.32;
      roofGroup.add(gSlab);

      // Courtyard cream parapet + maroon trims
      [
        { x: courtW / 2 + 0.1,  z: 0, w: 0.22, d: courtL },
        { x: -courtW / 2 - 0.1, z: 0, w: 0.22, d: courtL },
        { x: 0, z: -courtL / 2 - 0.1, w: courtW, d: 0.22 },
        { x: 0, z: courtL / 2 + 0.1,  w: courtW, d: 0.22 }
      ].forEach(rc => {
        const pWall = new THREE.Mesh(new THREE.BoxGeometry(rc.w, 1.05, rc.d), wallMat);
        pWall.position.set(rc.x, fy + 0.85, rc.z);
        roofGroup.add(pWall);
        const topT = new THREE.Mesh(new THREE.BoxGeometry(rc.w + 0.04, 0.14, rc.d + 0.04), upMaroonMat);
        topT.position.set(rc.x, fy + 1.4, rc.z);
        roofGroup.add(topT);
        const botT = new THREE.Mesh(new THREE.BoxGeometry(rc.w + 0.04, 0.22, rc.d + 0.04), upMaroonMat);
        botT.position.set(rc.x, fy + 0.22, rc.z);
        roofGroup.add(botT);
      });

      // Doors & windows on inner room walls
      for (let dz = -15; dz <= 15; dz += 6.0) {
        [totalW / 2 - 9.08, -totalW / 2 + 9.08].forEach((dx, side) => {
          const dMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 1.15), upDoorMat);
          dMesh.position.set(dx, fy + 1.45, dz);
          roofGroup.add(dMesh);
          const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), windowGlassMat);
          cw.rotation.y = side === 0 ? -Math.PI / 2 : Math.PI / 2;
          cw.position.set(dx + (side === 0 ? -0.05 : 0.05), fy + 1.9, dz + 2.2);
          roofGroup.add(cw);
        });
      }
      for (let dx = -9; dx <= 9; dx += 6.0) {
        [-totalL / 2 + 9.08, totalL / 2 - 9.08].forEach((dz, side) => {
          const dMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.12), upDoorMat);
          dMesh.position.set(dx, fy + 1.45, dz);
          roofGroup.add(dMesh);
          const cw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), windowGlassMat);
          if (side === 1) cw.rotation.y = Math.PI;
          cw.position.set(dx + 2.2, fy + 1.9, dz + (side === 0 ? 0.05 : -0.05));
          roofGroup.add(cw);
        });
      }
    });

    // Continuous full-height maroon vertical columns around courtyard corners & bays (Floors 2 & 3)
    for (let p = 0; p <= 8; p++) {
      const pz = -courtL / 2 + p * (courtL / 8);
      [-courtW / 2 - 0.1, courtW / 2 + 0.1].forEach(px => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, upperFloorsH, 0.32), upMaroonMat);
        col.position.set(px, upperFloorsH / 2, pz);
        roofGroup.add(col);
      });
    }
    for (let p = 0; p <= 5; p++) {
      const px = -courtW / 2 + p * (courtW / 5);
      [-courtL / 2 - 0.1, courtL / 2 + 0.1].forEach(pz => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, upperFloorsH, 0.32), upMaroonMat);
        col.position.set(px, upperFloorsH / 2, pz);
        roofGroup.add(col);
      });
    }

    // 5th-Level Courtyard Metal Safety Railings (seen at top of Photo 1!)
    const silverRailMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    [
      { x: courtW / 2 + 0.1,  z: 0, w: 0.1, d: courtL },
      { x: -courtW / 2 - 0.1, z: 0, w: 0.1, d: courtL },
      { x: 0, z: -courtL / 2 - 0.1, w: courtW, d: 0.1 },
      { x: 0, z: courtL / 2 + 0.1,  w: courtW, d: 0.1 }
    ].forEach(sr => {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(sr.w, 0.1, sr.d), silverRailMat);
      topBar.position.set(sr.x, upperFloorsH + 1.0, sr.z);
      roofGroup.add(topBar);
      const midBar = new THREE.Mesh(new THREE.BoxGeometry(sr.w, 0.08, sr.d), silverRailMat);
      midBar.position.set(sr.x, upperFloorsH + 0.55, sr.z);
      roofGroup.add(midBar);
    });

    // Upper floor windows (Floors 2 & 3)
    const upWinGeo = new THREE.PlaneGeometry(1.75, 1.65);
    const upFrameGeo = new THREE.BoxGeometry(2.1, 1.95, 0.35);
    [2.0, 6.0].forEach(wy => {
      for (let wz = -26; wz <= 28; wz += 4.5) {
        const wE = new THREE.Mesh(upWinGeo, windowGlassMat);
        wE.rotation.y = Math.PI / 2;
        wE.position.set(totalW / 2 + 0.19, wy, wz);
        roofGroup.add(wE);
        const fE = new THREE.Mesh(upFrameGeo, windowFrameMat);
        fE.rotation.y = Math.PI / 2;
        fE.position.set(totalW / 2 + 0.02, wy, wz);
        roofGroup.add(fE);

        const wW = new THREE.Mesh(upWinGeo, windowGlassMat);
        wW.rotation.y = -Math.PI / 2;
        wW.position.set(-totalW / 2 - 0.19, wy, wz);
        roofGroup.add(wW);
        const fW = new THREE.Mesh(upFrameGeo, windowFrameMat);
        fW.rotation.y = -Math.PI / 2;
        fW.position.set(-totalW / 2 - 0.02, wy, wz);
        roofGroup.add(fW);
      }
      for (let wx = -20; wx <= 20; wx += 4.5) {
        const wN = new THREE.Mesh(upWinGeo, windowGlassMat);
        wN.rotation.y = Math.PI;
        wN.position.set(wx, wy, -totalL / 2 - 0.19);
        roofGroup.add(wN);
        const fN = new THREE.Mesh(upFrameGeo, windowFrameMat);
        fN.rotation.y = Math.PI;
        fN.position.set(wx, wy, -totalL / 2 - 0.02);
        roofGroup.add(fN);

        const wS = new THREE.Mesh(upWinGeo, windowGlassMat);
        wS.position.set(wx, wy, totalL / 2 + 0.19);
        roofGroup.add(wS);
        const fS = new THREE.Mesh(upFrameGeo, windowFrameMat);
        fS.position.set(wx, wy, totalL / 2 + 0.02);
        roofGroup.add(fS);
      }
    });

    // Vertical architectural pilaster columns along East front facade (Photo 1!)
    const pilasterMat = new THREE.MeshLambertMaterial({ color: 0xe5dcad });
    for (let pz = -28; pz <= 26; pz += 9.0) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, numFloors * floorH + upperFloorsH, 0.55), pilasterMat);
      pil.position.set(totalW / 2 + 0.15, (upperFloorsH - numFloors * floorH) / 2, pz);
      roofGroup.add(pil);
    }

    // 5th Level Top Dark-Grey ACP Cladding + Continuous Black Glass Curtain Wall (Signature Photo 1 Top Band!)
    const penthouseY = upperFloorsH;
    const penthouseH = 3.2;
    const acpMat = new THREE.MeshLambertMaterial({ color: 0x374151 });
    const curtainGlassMat = new THREE.MeshStandardMaterial({
      name: 'windowGlass',
      color: 0x090d16,
      roughness: 0.1,
      metalness: 0.9
    });

    // East front ACP + continuous dark glass band
    const acpEast = new THREE.Mesh(new THREE.BoxGeometry(1.1, penthouseH, totalL + 0.6), acpMat);
    acpEast.position.set(totalW / 2 - 0.1, penthouseY + penthouseH / 2, 0);
    acpEast.castShadow = true;
    roofGroup.add(acpEast);

    const glassStripEast = new THREE.Mesh(new THREE.PlaneGeometry(totalL - 2.5, penthouseH * 0.58), curtainGlassMat);
    glassStripEast.rotation.y = Math.PI / 2;
    glassStripEast.position.set(totalW / 2 + 0.48, penthouseY + penthouseH / 2, 0);
    roofGroup.add(glassStripEast);

    // ACP mullions across the continuous glass band
    for (let mz = -28; mz <= 28; mz += 4.5) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, penthouseH * 0.6, 0.12), acpMat);
      mullion.position.set(totalW / 2 + 0.49, penthouseY + penthouseH / 2, mz);
      roofGroup.add(mullion);
    }

    // Silver-grey corrugated top roof cornice ONLY over the East penthouse wing (keeps Courtyard Open-to-Sky!)
    const topCornice = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.4, totalL + 1.2),
      new THREE.MeshLambertMaterial({ color: 0xd1d5db })
    );
    topCornice.position.set(totalW / 2 - 5.4, penthouseY + penthouseH + 0.2, 0);
    roofGroup.add(topCornice);

    // Courtyard Metal Sheet Roofs with Maroon Fascia (seen behind East block in Photo 1!)
    const sheetMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
    const maroonFasciaMat = new THREE.MeshLambertMaterial({ color: 0x7f1d1d });
    // West wing metal roof
    const westRoof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, totalL), sheetMat);
    westRoof.position.set(-totalW / 2 + 5.8, upperFloorsH + 1.6, 0);
    roofGroup.add(westRoof);
    const westFascia = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.8, courtL), maroonFasciaMat);
    westFascia.position.set(-courtW / 2, upperFloorsH + 1.3, 0);
    roofGroup.add(westFascia);

    // North & South wing metal roofs
    [-totalL / 2 + 6.1, totalL / 2 - 6.1].forEach((rz, idx) => {
      const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.35, 12.2), sheetMat);
      wingRoof.position.set(0, upperFloorsH + 1.2, rz);
      roofGroup.add(wingRoof);
      const wingFascia = new THREE.Mesh(new THREE.BoxGeometry(courtW, 0.75, 0.3), maroonFasciaMat);
      wingFascia.position.set(0, upperFloorsH + 0.9, idx === 0 ? -courtL / 2 : courtL / 2);
      roofGroup.add(wingFascia);
    });

    // East wing roof deck behind the top glass band
    const eastRoof = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.35, totalL), sheetMat);
    eastRoof.position.set(totalW / 2 - 5.8, penthouseY + penthouseH + 0.1, 0);
    roofGroup.add(eastRoof);

    // Rooftop Telecom Towers on SE roof corner (visible top-left of Photo 1!)
    [22, 26].forEach(tz => {
      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.25, 6.0, 8),
        new THREE.MeshLambertMaterial({ color: 0x94a3b8 })
      );
      mast.position.set(totalW / 2 - 6, penthouseY + penthouseH + 3.0, tz);
      roofGroup.add(mast);
      const dish = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.4, 0.3),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc })
      );
      dish.position.set(totalW / 2 - 5.5, penthouseY + penthouseH + 5.0, tz);
      roofGroup.add(dish);
    });

    // Tall Vertical Wooden-Brown "V V I T" Pillar on South-East Corner (Left edge of Photo 1!)
    const vvitPillarCanvas = document.createElement('canvas');
    vvitPillarCanvas.width = 256;
    vvitPillarCanvas.height = 1024;
    const vctx = vvitPillarCanvas.getContext('2d');
    vctx.fillStyle = '#6b4226';
    vctx.fillRect(0, 0, 256, 1024);
    vctx.strokeStyle = '#4a2c18';
    vctx.lineWidth = 8;
    for (let y = 0; y < 1024; y += 64) {
      vctx.beginPath();
      vctx.moveTo(0, y);
      vctx.lineTo(256, y);
      vctx.stroke();
    }
    // VVIT Circular Logo near top
    vctx.fillStyle = '#ffffff';
    vctx.beginPath();
    vctx.arc(128, 170, 56, 0, Math.PI * 2);
    vctx.fill();
    vctx.strokeStyle = '#1b5e4b';
    vctx.lineWidth = 10;
    vctx.stroke();
    vctx.fillStyle = '#1b5e4b';
    vctx.font = 'bold 34px "Space Grotesk", sans-serif';
    vctx.textAlign = 'center';
    vctx.textBaseline = 'middle';
    vctx.fillText('VVIT', 128, 170);

    // Vertical bold white V V I T letters
    vctx.fillStyle = '#ffffff';
    vctx.font = 'bold 110px "Space Grotesk", sans-serif';
    ['V', 'V', 'I', 'T'].forEach((ch, idx) => {
      vctx.fillText(ch, 128, 340 + idx * 145);
    });

    const vvitPillarMat = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(vvitPillarCanvas) });
    const vvitSideMat = new THREE.MeshLambertMaterial({ color: 0x6b4226 });
    const totalBuildingH = numFloors * floorH + upperFloorsH + penthouseH;
    const vvitPillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, totalBuildingH, 3.2),
      [vvitPillarMat, vvitSideMat, vvitSideMat, vvitSideMat, vvitSideMat, vvitSideMat]
    );
    vvitPillar.position.set(totalW / 2 + 0.35, totalBuildingH / 2 - numFloors * floorH, totalL / 2 - 1.6);
    vvitPillar.castShadow = true;
    roofGroup.add(vvitPillar);

    buildingGroup.add(roofGroup);

    // --- Combined Double-Bay Portico: Main Entrance + "SRI VIDYA GANAPATHI" Temple (Photo 1 & Photo 2!) ---
    const porticoGroup = new THREE.Group();
    porticoGroup.position.set(totalW / 2 + 2.8, 0, -15.5);

    // Polished brownish-grey granite floor slab (NO students — clean floor!)
    const porticoFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.35, 19.0),
      new THREE.MeshLambertMaterial({ color: 0x78716c })
    );
    porticoFloor.position.y = 0.175;
    porticoFloor.receiveShadow = true;
    porticoGroup.add(porticoFloor);

    // Cream-yellow upper fascia canopy + dark-grey roof rim
    const porticoFascia = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 1.5, 19.2),
      new THREE.MeshLambertMaterial({ color: 0xf5edc2 })
    );
    porticoFascia.position.y = 4.35;
    porticoFascia.castShadow = true;
    porticoGroup.add(porticoFascia);

    const porticoTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.25, 19.4),
      new THREE.MeshLambertMaterial({ color: 0x374151 })
    );
    porticoTrim.position.y = 5.2;
    porticoGroup.add(porticoTrim);

    // 3 Black Granite Square Pillars with thin maroon horizontal bands (exact Photo 2 style!)
    const graniteMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
    const maroonBandMat = new THREE.MeshLambertMaterial({ color: 0x991b1b });
    [-9.0, 0, 9.0].forEach(pz => {
      const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.65, 0.65), graniteMat);
      pCol.position.set(2.45, 2.0, pz);
      pCol.castShadow = true;
      porticoGroup.add(pCol);

      [1.3, 2.7].forEach(by => {
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), maroonBandMat);
        band.position.set(2.45, by, pz);
        porticoGroup.add(band);
      });
    });

    // Portico Front Signboard Canvas (Terracotta Border + VIJAYA VITTALA | ॐ | SRI VIDYA GANAPATHI — Photo 2!)
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 1024;
    signCanvas.height = 128;
    const sctx = signCanvas.getContext('2d');
    sctx.fillStyle = '#d97742'; // Terracotta-orange frame (Photo 2)
    sctx.fillRect(0, 0, 1024, 128);
    // Left cream panel
    sctx.fillStyle = '#f5edc2';
    sctx.fillRect(10, 10, 380, 108);
    // Center Om cream panel
    sctx.fillRect(402, 10, 110, 108);
    // Right Sri Vidya Ganapathi cream panel
    sctx.fillRect(524, 10, 490, 108);

    // Left bay (South): Main Entrance text
    sctx.fillStyle = '#1e3a8a';
    sctx.font = 'bold 24px "Space Grotesk", sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('VIJAYA VITTALA', 200, 46);
    sctx.fillText('INSTITUTE OF TECHNOLOGY', 200, 82);
    // Center terracotta Om symbol
    sctx.fillStyle = '#c2410c';
    sctx.font = 'bold 46px serif';
    sctx.fillText('ॐ', 457, 64);
    // Right bay (North): Blue 3D "SRI VIDYA GANAPATHI" lettering matching Photo 2!
    sctx.fillStyle = '#1e3a8a';
    sctx.font = 'bold 38px "Space Grotesk", sans-serif';
    sctx.fillText('SRI VIDYA GANAPATHI', 769, 64);

    const porticoSign = new THREE.Mesh(
      new THREE.PlaneGeometry(18.8, 1.4),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCanvas) })
    );
    porticoSign.rotation.y = Math.PI / 2;
    porticoSign.position.set(2.92, 4.35, 0);
    porticoGroup.add(porticoSign);

    // Entrance Double Steel-Grid Doors (Left bay opening through to Courtyard — Photo 2!)
    const entryFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 3.1, 5.2),
      new THREE.MeshLambertMaterial({ color: 0xc2410c })
    );
    entryFrame.position.set(-2.5, 1.9, 4.6);
    porticoGroup.add(entryFrame);
    const entryOpen = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, transparent: true, opacity: 0.65 })
    );
    entryOpen.rotation.y = Math.PI / 2;
    entryOpen.position.set(-2.4, 1.75, 4.6);
    porticoGroup.add(entryOpen);

    // Sri Vidya Ganapathi Temple Wooden-Grid Glass Screen & Wooden Doors (Photo 2!)
    const templeBack = new THREE.Group();
    templeBack.position.set(-2.5, 0.35, -4.5);

    // Warm glass screen
    const templeGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 3.2),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.25, metalness: 0.4, transparent: true, opacity: 0.72 })
    );
    templeGlass.rotation.y = Math.PI / 2;
    templeGlass.position.set(0.2, 1.6, 0);
    templeBack.add(templeGlass);

    // Brown wooden-grid mullions + Center wooden double door (Photo 2!)
    const woodGridMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
    for (let gz = -4.0; gz <= 4.0; gz += 1.0) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 0.08), woodGridMat);
      vBar.position.set(0.24, 1.6, gz);
      templeBack.add(vBar);
    }
    [0.8, 1.6, 2.4, 3.15].forEach(gy => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.5), woodGridMat);
      hBar.position.set(0.24, gy, 0);
      templeBack.add(hBar);
    });
    const templeDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 1.8), woodGridMat);
    templeDoor.position.set(0.26, 1.05, 0);
    templeBack.add(templeDoor);

    // Stepped Dark-Stone Temple Shrine Arch visible inside behind the glass
    const shrineStoneMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    [
      { w: 0.6, h: 2.2, d: 3.6, y: 1.1 },
      { w: 0.6, h: 0.5, d: 2.4, y: 2.35 },
      { w: 0.6, h: 0.45, d: 1.4, y: 2.75 }
    ].forEach(st => {
      const step = new THREE.Mesh(new THREE.BoxGeometry(st.w, st.h, st.d), shrineStoneMat);
      step.position.set(-0.25, st.y, 0);
      templeBack.add(step);
    });

    porticoGroup.add(templeBack);

    // Floating Portico & Temple Label
    const porticoLabel = createBuildingLabelSprite("ENTRANCE & SRI VIDYA GANAPATHI", "Block-A Portico & Temple", "#1b5e4b", 12, 2.8);
    porticoLabel.position.set(3.2, 7.0, 0);
    porticoGroup.add(porticoLabel);

    buildingGroup.add(porticoGroup);

    // --- Open-to-Sky Courtyard: Red-Brick Cross Paving, Hedge Planters & Real Concrete Stage (Photos 2,3,6!) ---
    const courtyardGroup = new THREE.Group();
    courtyardGroup.position.set(0, 0.05, 0);

    // Light grey paver floor with red brick cross spine & square inlays (Photo 2!)
    const cfCanvas = document.createElement('canvas');
    cfCanvas.width = 512;
    cfCanvas.height = 768;
    const cfctx = cfCanvas.getContext('2d');
    cfctx.fillStyle = '#d1d5db';
    cfctx.fillRect(0, 0, 512, 768);
    // Red brick cross spine + horizontal bands (Photo 2!)
    cfctx.fillStyle = '#b4533c';
    cfctx.fillRect(236, 0, 40, 768);
    cfctx.fillRect(0, 260, 512, 22);
    cfctx.fillRect(0, 500, 512, 22);
    cfctx.strokeStyle = '#b4533c';
    cfctx.lineWidth = 12;
    cfctx.strokeRect(48, 48, 416, 672);
    // Red-bordered square inlays in each quadrant
    [135, 375].forEach(ix => {
      [165, 385, 610].forEach(iy => {
        cfctx.fillStyle = '#b4533c';
        cfctx.fillRect(ix - 18, iy - 18, 36, 36);
        cfctx.fillStyle = '#d1d5db';
        cfctx.fillRect(ix - 9, iy - 9, 18, 18);
      });
    });

    const courtFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(courtW - 0.5, courtL - 0.5),
      new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cfCanvas) })
    );
    courtFloor.rotation.x = -Math.PI / 2;
    courtyardGroup.add(courtFloor);

    // Raised Green Hedge Planter Beds along East, West & South courtyard perimeter (Photos 2,4,6!)
    const hedgeMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true });
    const curbMat = new THREE.MeshLambertMaterial({ color: 0xf5edc2 });
    [
      { x: -courtW / 2 + 1.4, z: 2.0, w: 2.2, d: courtL - 8 },
      { x: courtW / 2 - 1.4,  z: 2.0, w: 2.2, d: courtL - 8 },
      { x: 0, z: courtL / 2 - 1.4, w: courtW - 2.4, d: 2.2 }
    ].forEach(hb => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(hb.w + 0.3, 0.35, hb.d + 0.3), curbMat);
      curb.position.set(hb.x, 0.175, hb.z);
      courtyardGroup.add(curb);
      const bush = new THREE.Mesh(new THREE.BoxGeometry(hb.w, 1.15, hb.d), hedgeMat);
      bush.position.set(hb.x, 0.85, hb.z);
      bush.castShadow = true;
      courtyardGroup.add(bush);
    });

    // Real VVIT Concrete & Cream-Stone Stepped Amphitheatre Stage (Photos 2,3,6!)
    const stoneStepMat = new THREE.MeshLambertMaterial({ color: 0xd6d3d1 });
    const stoneTrimMat = new THREE.MeshLambertMaterial({ color: 0xa8a29e });
    const stageZ = -courtL / 2 + 5.8;
    const stageW = 15.0;
    const stageD = 6.2;

    // 5 wide stepped tiers on Front & Sides leading up to the 3-panel concrete stage deck
    for (let s = 0; s < 5; s++) {
      const sw = stageW + (4 - s) * 0.9;
      const sd = stageD + (4 - s) * 0.9;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(sw, 0.24, sd),
        s % 2 === 0 ? stoneStepMat : stoneTrimMat
      );
      step.position.set(0, 0.12 + s * 0.24, stageZ);
      step.receiveShadow = true;
      courtyardGroup.add(step);
    }

    // 3-panel Stage Deck with grey dividing strips (exact Photo 2 top!)
    const deckCanvas = document.createElement('canvas');
    deckCanvas.width = 512;
    deckCanvas.height = 256;
    const dctx = deckCanvas.getContext('2d');
    dctx.fillStyle = '#e7e5e4';
    dctx.fillRect(0, 0, 512, 256);
    dctx.fillStyle = '#94a3b8';
    dctx.fillRect(166, 0, 14, 256);
    dctx.fillRect(332, 0, 14, 256);
    dctx.strokeRect(6, 6, 500, 244);
    dctx.fillStyle = '#78716c';
    [85, 256, 427].forEach(dx => dctx.fillRect(dx - 6, 122, 12, 12));

    const stageDeck = new THREE.Mesh(
      new THREE.PlaneGeometry(stageW - 0.3, stageD - 0.3),
      new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(deckCanvas) })
    );
    stageDeck.rotation.x = -Math.PI / 2;
    stageDeck.position.set(0, 1.22, stageZ);
    courtyardGroup.add(stageDeck);

    buildingGroup.add(courtyardGroup);

    // Block-A Overhead Title
    const blockALabel = createBuildingLabelSprite("BLOCK-A", "VVIT Academic Block • 2,220 Sqm", "#1b5e4b", 15, 3.8);
    blockALabel.position.set(0, 22.0, 0);
    buildingGroup.add(blockALabel);

    scene.add(buildingGroup);

    return {
      buildingGroup,
      floorMeshes,
      roofGroup
    };
  }

  // --- 4. Other Campus Blocks from Site Layout Plan (Blocks B, C, D, E & T.C) ---
  function createSimpleCampusBuilding(x, z, w, h, d, wallColor, title, subtitle, badgeColor) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color: wallColor })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Roof trim
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6),
      new THREE.MeshLambertMaterial({ color: 0x475569 })
    );
    roof.position.y = h + 0.25;
    group.add(roof);

    // Windows along sides
    const winMat = new THREE.MeshStandardMaterial({
      name: 'windowGlass',
      color: 0x1e293b,
      roughness: 0.2,
      metalness: 0.7
    });
    const numWX = Math.max(2, Math.floor(w / 4));
    for (let i = 0; i < numWX; i++) {
      const wx = -w / 2 + 2 + i * ((w - 4) / Math.max(1, numWX - 1));
      [d / 2 + 0.05, -d / 2 - 0.05].forEach((wz, side) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), winMat);
        win.position.set(wx, h * 0.55, wz);
        if (side === 1) win.rotation.y = Math.PI;
        group.add(win);
      });
    }

    const label = createBuildingLabelSprite(title, subtitle, badgeColor, 13, 3.2);
    label.position.set(0, h + 3.5, 0);
    group.add(label);

    return group;
  }

  function buildCampusBlocksBCDE(scene) {
    const blocksGroup = new THREE.Group();
    blocksGroup.name = "CampusBlocksBCDE";

    // Joined U-Shaped Building: Block-B (North) + Block-D (West with Play Ground Passage) + Block-C (South)
    // All connected seamlessly at corners with matching cream-yellow VVIT architecture!

    // 1. Block-B: Workshop & Seminar Hall (x = -29 to +18.2 -> center -5.4, width 47.2, z = -27, NO GAP to Block-A!)
    blocksGroup.add(createSimpleCampusBuilding(
      -5.4, -27, 47.2, 6.8, 10, 0xf5edc2,
      "BLOCK-B", "Workshop & Seminar Hall", "#1b5e4b"
    ));

    // 2. Block-D: Canteen & Girl's Hostel — Joined seamlessly to Block-B & Block-C, WITH "One Passage" (z=8..16)!
    // North Section (z = -22 to +8 -> length 30, center -7)
    blocksGroup.add(createSimpleCampusBuilding(
      -24, -7, 10, 6.8, 30, 0xf5edc2,
      "BLOCK-D", "Canteen & Girl's Hostel", "#c2571b"
    ));

    // Upper-floor Bridge over "One Passage" (z = 8 to 16 -> ground open passage 8m wide, y = 3.8..6.8 bridged!)
    const bridgeBody = new THREE.Mesh(
      new THREE.BoxGeometry(10, 3.0, 8.2),
      new THREE.MeshLambertMaterial({ color: 0xf5edc2 })
    );
    bridgeBody.position.set(-24, 5.3, 12);
    bridgeBody.castShadow = true;
    blocksGroup.add(bridgeBody);

    const bridgeRoof = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.5, 8.6),
      new THREE.MeshLambertMaterial({ color: 0x475569 })
    );
    bridgeRoof.position.set(-24, 7.05, 12);
    blocksGroup.add(bridgeRoof);

    const passageLabel = createBuildingLabelSprite("PASSAGE", "Play Ground ↔ Courtyard", "#475569", 10, 2.4);
    passageLabel.position.set(-24, 3.8, 12);
    blocksGroup.add(passageLabel);

    // South Corner joining Block-D to Block-C (z = 16 to 29.75 -> length 13.75, center 22.875)
    const blockDSouth = new THREE.Mesh(
      new THREE.BoxGeometry(10, 6.8, 13.8),
      new THREE.MeshLambertMaterial({ color: 0xf5edc2 })
    );
    blockDSouth.position.set(-24, 3.4, 22.9);
    blockDSouth.castShadow = true;
    blocksGroup.add(blockDSouth);
    const blockDSouthRoof = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.5, 14.2),
      new THREE.MeshLambertMaterial({ color: 0x475569 })
    );
    blockDSouthRoof.position.set(-24, 7.05, 22.9);
    blocksGroup.add(blockDSouthRoof);

    // 3. Block-C: Civil Concrete Lab & Class Rooms (x = -24 to +18.2 -> center -2.9, width 42.2, z = +25, NO GAP to Block-A!)
    blocksGroup.add(createSimpleCampusBuilding(
      -2.9, 25, 42.2, 6.8, 9.5, 0xf5edc2,
      "BLOCK-C", "Civil Concrete Lab & Classrooms", "#1b5e4b"
    ));

    // Block-A 2nd Entrance Canopy on West Facade (facing Central Passage, x = 18, z = 12 -> "2nd entrance in college"!)
    const secondEntryGroup = new THREE.Group();
    secondEntryGroup.position.set(16.2, 0, 12);
    const sCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.4, 7.2),
      new THREE.MeshLambertMaterial({ color: 0xe07a5f })
    );
    sCanopy.position.y = 3.8;
    secondEntryGroup.add(sCanopy);
    [-2.8, 2.8].forEach(pz => {
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 3.8, 0.45),
        new THREE.MeshLambertMaterial({ color: 0x27272a })
      );
      col.position.set(-1.5, 1.9, pz);
      secondEntryGroup.add(col);
    });
    const sEntryLabel = createBuildingLabelSprite("2ND ENTRANCE", "Block-A West Entry", "#1b5e4b", 10, 2.4);
    sEntryLabel.position.set(-1.5, 5.5, 0);
    secondEntryGroup.add(sEntryLabel);
    blocksGroup.add(secondEntryGroup);

    // Block-E: Boy's Hostel (5-storey real design from photo: cream stucco, brown vertical bands, sunshades & stairwell tower!)
    const hostelGroup = new THREE.Group();
    hostelGroup.position.set(-132, 0, -10);

    const hWallMat = new THREE.MeshLambertMaterial({ color: 0xf4ede7 }); // Warm pale cream-white stucco
    const hBrownMat = new THREE.MeshLambertMaterial({ color: 0x7c4a3a }); // Terracotta-brown vertical trim & sunshades
    const hRoofMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });
    const hWinGlassMat = new THREE.MeshStandardMaterial({
      name: 'windowGlass',
      color: 0x334155,
      roughness: 0.2,
      metalness: 0.65
    });
    const hWinFrameMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc }); // White window frames

    const hHeight = 16.0; // 5 floors (Ground + 4 upper)

    // North Wing (24.5m x 9.5m)
    const hostelN = new THREE.Mesh(new THREE.BoxGeometry(24.5, hHeight, 9.5), hWallMat);
    hostelN.position.set(6, hHeight / 2, -16);
    hostelN.castShadow = true;
    hostelN.receiveShadow = true;
    hostelGroup.add(hostelN);

    const roofN = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.4, 10.2), hRoofMat);
    roofN.position.set(6, hHeight + 0.2, -16);
    hostelGroup.add(roofN);

    // West Wing (9.5m x 28m, main front facing East toward Play Ground!)
    const hostelW = new THREE.Mesh(new THREE.BoxGeometry(9.5, hHeight, 28), hWallMat);
    hostelW.position.set(-1.5, hHeight / 2, 2);
    hostelW.castShadow = true;
    hostelW.receiveShadow = true;
    hostelGroup.add(hostelW);

    const roofW = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.4, 28.6), hRoofMat);
    roofW.position.set(-1.5, hHeight + 0.2, 2);
    hostelGroup.add(roofW);

    // Continuous Ground-Floor Ledge Band across West Wing East face (separating Ground & 1st floor)
    const ledgeW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 28.2), hBrownMat);
    ledgeW.position.set(3.35, 3.2, 2);
    hostelGroup.add(ledgeW);

    // Projecting Central Stairwell Tower (higher than roof, white-grid glass panels, brown side trim, blue entrance door!)
    const stairTowerX = 3.8;
    const stairTowerZ = 5.5;
    const stairTowerH = 18.4;
    const stairTower = new THREE.Mesh(new THREE.BoxGeometry(1.4, stairTowerH, 4.4), hWallMat);
    stairTower.position.set(stairTowerX, stairTowerH / 2, stairTowerZ);
    stairTower.castShadow = true;
    hostelGroup.add(stairTower);

    const stairRoof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 5.2), hBrownMat);
    stairRoof.position.set(stairTowerX + 0.1, stairTowerH + 0.22, stairTowerZ);
    hostelGroup.add(stairRoof);

    // Brown vertical border strips on Stairwell Tower
    [-2.05, 2.05].forEach(sz => {
      const sTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, stairTowerH, 0.3), hBrownMat);
      sTrim.position.set(stairTowerX, stairTowerH / 2, stairTowerZ + sz);
      hostelGroup.add(sTrim);
    });

    // 5 stacked tall white-grid glass stairwell windows + Ground floor blue door & steps
    [4.6, 7.6, 10.6, 13.6, 16.6].forEach(sy => {
      const sFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 3.0), hWinFrameMat);
      sFrame.position.set(stairTowerX + 0.68, sy, stairTowerZ);
      hostelGroup.add(sFrame);
      const sGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.9), hWinGlassMat);
      sGlass.rotation.y = Math.PI / 2;
      sGlass.position.set(stairTowerX + 0.76, sy, stairTowerZ);
      hostelGroup.add(sGlass);
    });

    // Blue entrance door & 3 concrete steps at base of stairwell tower (Photo match!)
    const blueDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 2.4, 2.0),
      new THREE.MeshLambertMaterial({ color: 0x60a5fa })
    );
    blueDoor.position.set(stairTowerX + 0.68, 1.35, stairTowerZ);
    hostelGroup.add(blueDoor);
    [0, 1, 2].forEach(st => {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.4 - st * 0.35, 0.2, 3.2),
        new THREE.MeshLambertMaterial({ color: 0xd6d3d1 })
      );
      step.position.set(stairTowerX + 0.9, 0.1 + st * 0.16, stairTowerZ);
      hostelGroup.add(step);
    });

    // Paired White-Framed Windows + Horizontal Brown Sunshade Chajjas + Vertical Brown Bands (East face of West wing!)
    const bayZs = [-8.5, -3.0, 11.0, 14.5];
    bayZs.forEach(bz => {
      // Vertical brown accent band beside each window bay (Floors 1-4)
      const vBand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 12.6, 0.7), hBrownMat);
      vBand.position.set(3.26, 9.7, bz - 1.85);
      hostelGroup.add(vBand);

      [1.6, 4.7, 7.7, 10.7, 13.7].forEach((wy, fIdx) => {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 2.8), hWinFrameMat);
        wFrame.position.set(3.27, wy, bz);
        hostelGroup.add(wFrame);
        const wGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.3), hWinGlassMat);
        wGlass.rotation.y = Math.PI / 2;
        wGlass.position.set(3.35, wy, bz);
        hostelGroup.add(wGlass);

        // Horizontal brown sunshade chajja above upper 4 floor windows
        if (fIdx > 0) {
          const chajja = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 3.1), hBrownMat);
          chajja.position.set(3.5, wy + 0.88, bz);
          hostelGroup.add(chajja);
        }
      });
    });

    // North Wing South-facing windows & brown sunshades (visible from Play Ground!)
    [1.0, 6.5, 12.0].forEach(bx => {
      const vBandN = new THREE.Mesh(new THREE.BoxGeometry(0.7, 12.6, 0.14), hBrownMat);
      vBandN.position.set(bx - 1.9, 9.7, -11.24);
      hostelGroup.add(vBandN);

      [1.6, 4.7, 7.7, 10.7, 13.7].forEach((wy, fIdx) => {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.55, 0.12), hWinFrameMat);
        wFrame.position.set(bx, wy, -11.24);
        hostelGroup.add(wFrame);
        const wGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.3), hWinGlassMat);
        wGlass.position.set(bx, wy, -11.17);
        hostelGroup.add(wGlass);

        if (fIdx > 0) {
          const chajja = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.55), hBrownMat);
          chajja.position.set(bx, wy + 0.88, -11.0);
          hostelGroup.add(chajja);
        }
      });
    });

    const hostelLabel = createBuildingLabelSprite("BLOCK-E", "Boy's Hostel (5 Floors)", "#6b3fa0", 14, 3.5);
    hostelLabel.position.set(4, 21.5, -4);
    hostelGroup.add(hostelLabel);

    // T.C (Transformer Center) at SW corner near Block-E
    const tcBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.5, 2.6, 3.5),
      new THREE.MeshLambertMaterial({ color: 0x64748b })
    );
    tcBox.position.set(-10, 1.3, 28);
    hostelGroup.add(tcBox);

    blocksGroup.add(hostelGroup);

    scene.add(blocksGroup);
    return blocksGroup;
  }

  // --- 5. Campus Trees ---
  function createTreeMesh(scale = 1.0, trunkHeight = 3.2) {
    const treeGroup = new THREE.Group();

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3 * scale, 0.42 * scale, trunkHeight, 8),
      new THREE.MeshLambertMaterial({ color: 0x5d4037 })
    );
    trunk.position.y = trunkHeight / 2;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const crownRadius = 2.0 * scale;
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(crownRadius, 2),
      new THREE.MeshLambertMaterial({ color: 0x2e7d32, flatShading: true })
    );
    crown.position.y = trunkHeight + crownRadius * 0.7;
    crown.castShadow = true;
    treeGroup.add(crown);

    return treeGroup;
  }

  function createPalmTreeMesh(scale = 1.0, height = 8.5) {
    const palmGroup = new THREE.Group();

    // Trunk with white & blue painted base rings (matching Photo 1!)
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, height, 10),
      new THREE.MeshLambertMaterial({ color: 0x78716c })
    );
    trunk.position.y = height / 2;
    trunk.castShadow = true;
    palmGroup.add(trunk);

    const whiteBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * scale, 0.35 * scale, 1.3, 10),
      new THREE.MeshLambertMaterial({ color: 0xf8fafc })
    );
    whiteBand.position.y = 0.9;
    palmGroup.add(whiteBand);

    const blueBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33 * scale, 0.34 * scale, 0.4, 10),
      new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })
    );
    blueBand.position.y = 0.9;
    palmGroup.add(blueBand);

    // Arching palm fronds
    const frondMat = new THREE.MeshLambertMaterial({ color: 0x2e7d32, side: THREE.DoubleSide });
    const numFronds = 10;
    for (let i = 0; i < numFronds; i++) {
      const angle = (i / numFronds) * Math.PI * 2;
      const frondGroup = new THREE.Group();
      frondGroup.position.y = height;
      frondGroup.rotation.y = angle;

      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.75 * scale, 0.08, 3.8 * scale),
        frondMat
      );
      blade.position.set(0, -0.35, 1.8 * scale);
      blade.rotation.x = 0.28;
      blade.castShadow = true;
      frondGroup.add(blade);
      palmGroup.add(frondGroup);
    }

    return palmGroup;
  }

  function buildTreeBoulevard(scene) {
    const treesGroup = new THREE.Group();
    treesGroup.name = "TreeBoulevard";

    // 5 Palm Trees in the Front Garden of Block-A (exact Photo 1 layout, South of Portico!)
    [
      { x: 72, z: 26, h: 9.5, s: 1.05 },
      { x: 72, z: 18, h: 8.6, s: 1.0 },
      { x: 72, z: 10, h: 8.2, s: 0.95 },
      { x: 72, z: 2,  h: 8.8, s: 1.0 },
      { x: 72, z: -4, h: 8.4, s: 0.95 }
    ].forEach(pt => {
      const palm = createPalmTreeMesh(pt.s, pt.h);
      palm.position.set(pt.x, 0, pt.z);
      treesGroup.add(palm);
    });

    // Two Tall Palm Trees inside Block-A Courtyard (Photo 3!)
    [
      { x: 35, z: 6, h: 12.5 },
      { x: 49, z: 6, h: 12.0 }
    ].forEach(cp => {
      const courtyardPalm = createPalmTreeMesh(1.05, cp.h);
      courtyardPalm.position.set(cp.x, 0, cp.z);
      treesGroup.add(courtyardPalm);
    });

    // Lush trees inside West Passage Courtyard between Block-D and Block-A (Photo 7 Satellite!)
    [
      { x: -10, z: -16, s: 1.25 },
      { x: 2,   z: -16, s: 1.15 },
      { x: -12, z: -4,  s: 1.2 },
      { x: 0,   z: -4,  s: 1.3 },
      { x: -12, z: 6,   s: 1.1 }
    ].forEach(wt => {
      const t = createTreeMesh(wt.s, 3.2);
      t.position.set(wt.x, 0, wt.z);
      treesGroup.add(t);
    });

    // Dense Mango Tree Grove between Block-A Palms & East Parking/Courts (Drone photo center!)
    [
      { x: 83, z: -2, s: 1.35 }, { x: 90, z: -3, s: 1.25 }, { x: 96, z: -1, s: 1.3 },
      { x: 82, z: 5,  s: 1.4 },  { x: 89, z: 6,  s: 1.35 }, { x: 96, z: 7,  s: 1.25 },
      { x: 84, z: 13, s: 1.3 },  { x: 91, z: 14, s: 1.4 },  { x: 97, z: 15, s: 1.2 },
      { x: 85, z: 21, s: 1.25 }, { x: 92, z: 21, s: 1.3 },  { x: 98, z: 22, s: 1.15 }
    ].forEach(mg => {
      const t = createTreeMesh(mg.s, 3.0);
      t.position.set(mg.x, 0, mg.z);
      treesGroup.add(t);
    });

    // Main Road Boulevard Trees (clear of Tennis Court & Gates)
    [-140, -100, -60, -25, 25, 55, 97].forEach(tx => {
      const t = createTreeMesh(1.0, 3.2);
      t.position.set(tx, 0, 33);
      treesGroup.add(t);
    });

    // North perimeter greenery (inside x=135 East wall)
    for (let tx = -140; tx <= 125; tx += 35) {
      const t = createTreeMesh(1.1, 3.4);
      t.position.set(tx, 0, -33);
      treesGroup.add(t);
    }

    scene.add(treesGroup);
    return treesGroup;
  }

  // --- 6. East Zone: Basketball Court (NE), Tree-Shaded Parking (Middle), Tennis Court (SE) ---
  function createParkedCar(colorHex) {
    const carG = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.75, 4.2),
      new THREE.MeshLambertMaterial({ color: colorHex })
    );
    chassis.position.y = 0.55;
    chassis.castShadow = true;
    carG.add(chassis);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.65, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
    );
    cabin.position.set(0, 1.2, -0.15);
    carG.add(cabin);

    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10);
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
    [[-0.95, 1.2], [0.95, 1.2], [-0.95, -1.2], [0.95, -1.2]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.32, wz);
      carG.add(w);
    });
    return carG;
  }

  function buildSportsCourts(scene) {
    const eastGroup = new THREE.Group();
    eastGroup.name = "EastSportsAndParking";

    // 1. TOP-RIGHT (North-East): Basketball Court + RWH Tank (x=115, z=-20)
    const bballGroup = new THREE.Group();
    bballGroup.position.set(115, 0, -20);

    const bballCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 24),
      new THREE.MeshLambertMaterial({ map: createCourtTexture() })
    );
    bballCourt.rotation.x = -Math.PI / 2;
    bballCourt.position.y = 0.08;
    bballCourt.receiveShadow = true;
    bballGroup.add(bballCourt);

    [-12.2, 12.2].forEach(hz => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 3.4, 8),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      pole.position.set(0, 1.7, hz);
      bballGroup.add(pole);

      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.15, 0.12),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      board.position.set(0, 3.2, hz + (hz > 0 ? -0.45 : 0.45));
      bballGroup.add(board);
    });

    // RWH (Rainwater Harvesting) Tank next to Basketball Court (fits inside x=135 East wall)
    const rwhTank = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 3.2, 24),
      new THREE.MeshLambertMaterial({ color: 0x0284c7 })
    );
    rwhTank.position.set(13.5, 1.6, 0);
    rwhTank.castShadow = true;
    bballGroup.add(rwhTank);

    const bballLabel = createBuildingLabelSprite("BASKETBALL & RWH", "Basketball Court • North-East", "#0e7490", 14, 3.2);
    bballLabel.position.set(0, 7.5, 0);
    bballGroup.add(bballLabel);
    eastGroup.add(bballGroup);

    // 2. MIDDLE: Shaded Parking with Trees in the Middle (x=115, z=2)
    const parkingGroup = new THREE.Group();
    parkingGroup.position.set(115, 0, 2);

    const parkingApron = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 17),
      new THREE.MeshLambertMaterial({ map: createParkingTexture() })
    );
    parkingApron.rotation.x = -Math.PI / 2;
    parkingApron.position.y = 0.07;
    parkingApron.receiveShadow = true;
    parkingGroup.add(parkingApron);

    // Central green tree island in the middle of parking (matching satellite view!)
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.25, 4.2),
      new THREE.MeshLambertMaterial({ color: 0x388e3c })
    );
    island.position.set(0, 0.12, 0);
    parkingGroup.add(island);

    // Dense shade trees in the middle & edges of parking
    [
      { x: -5.5, z: 0, s: 1.2 },
      { x: 0,    z: 0, s: 1.35 },
      { x: 5.5,  z: 0, s: 1.2 },
      { x: -11,  z: -6, s: 1.1 },
      { x: 11,   z: -6, s: 1.15 },
      { x: 12,   z: 5,  s: 1.1 }
    ].forEach(tp => {
      const tree = createTreeMesh(tp.s, 3.0);
      tree.position.set(tp.x, 0, tp.z);
      parkingGroup.add(tree);
    });

    // Parked cars under the trees
    const carPalette = [0xffffff, 0x2563eb, 0xdc2626, 0x334155, 0xf59e0b];
    [-8, -3, 3, 8].forEach((cx, i) => {
      const carN = createParkedCar(carPalette[i % carPalette.length]);
      carN.position.set(cx, 0, -5.5);
      parkingGroup.add(carN);

      const carS = createParkedCar(carPalette[(i + 2) % carPalette.length]);
      carS.position.set(cx, 0, 5.5);
      carS.rotation.y = Math.PI;
      parkingGroup.add(carS);
    });

    const parkLabel = createBuildingLabelSprite("PARKING", "Tree-Shaded Parking Area", "#475569", 12, 3.0);
    parkLabel.position.set(0, 8.0, 0);
    parkingGroup.add(parkLabel);
    eastGroup.add(parkingGroup);

    // 3. BOTTOM (South-East near Hennur Main Rd): Tennis Court (x=115, z=23)
    const tennisGroup = new THREE.Group();
    tennisGroup.position.set(115, 0, 23);

    const tennisCourt = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 13),
      new THREE.MeshLambertMaterial({ map: createTennisCourtTexture() })
    );
    tennisCourt.rotation.x = -Math.PI / 2;
    tennisCourt.position.y = 0.08;
    tennisCourt.receiveShadow = true;
    tennisGroup.add(tennisCourt);

    // Tennis Net across the center (N-S line across E-W court)
    const netMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(12.2, 1.05),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })
    );
    netMesh.rotation.y = Math.PI / 2;
    netMesh.position.set(0, 0.58, 0);
    tennisGroup.add(netMesh);

    [-6.2, 6.2].forEach(pz => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 1.2, 8),
        new THREE.MeshLambertMaterial({ color: 0x0f172a })
      );
      post.position.set(0, 0.6, pz);
      tennisGroup.add(post);
    });

    // Low perimeter fence around Tennis Court
    const fenceMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.45 });
    [
      { x: 0, z: -7.5, w: 26, d: 0.1 },
      { x: 0, z: 7.5,  w: 26, d: 0.1 },
      { x: -13, z: 0,  w: 0.1, d: 15 },
      { x: 13, z: 0,   w: 0.1, d: 15 }
    ].forEach(fb => {
      const fm = new THREE.Mesh(new THREE.BoxGeometry(fb.w, 2.2, fb.d), fenceMat);
      fm.position.set(fb.x, 1.1, fb.z);
      tennisGroup.add(fm);
    });

    const tennisLabel = createBuildingLabelSprite("TENNIS COURT", "South-East • Hennur Main Rd", "#0e7490", 13, 3.0);
    tennisLabel.position.set(0, 6.8, 0);
    tennisGroup.add(tennisLabel);
    eastGroup.add(tennisGroup);

    // White van parked on the Entrance Plaza in front of Sri Vidya Ganapathi (Drone photo!)
    const plazaVan = createParkedCar(0xf8fafc);
    plazaVan.position.set(82, 0, -22);
    plazaVan.rotation.y = Math.PI / 2;
    eastGroup.add(plazaVan);

    scene.add(eastGroup);
    return eastGroup;
  }

  // --- 7. Streetlamps & Details ---
  function buildCampusDetails(scene) {
    const detailsGroup = new THREE.Group();
    detailsGroup.name = "CampusDetails";

    const poleMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xfff9c4,
      emissive: 0xffd54f,
      emissiveIntensity: 0.7
    });

    [-105, -55, -5, 35, 65, 118].forEach(lx => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 5.5, 8), poleMat);
      pole.position.set(lx, 2.75, 38);
      detailsGroup.add(pole);

      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), glowMat);
      lamp.position.set(lx, 5.6, 38);
      detailsGroup.add(lamp);
    });

    scene.add(detailsGroup);
    return detailsGroup;
  }

  // --- 8. Interactive 3D Marker Pins ---
  function create3DMarker(facility) {
    const markerGroup = new THREE.Group();
    markerGroup.name = `Marker_${facility.id}`;
    markerGroup.position.set(facility.position.x, facility.position.y + 5.5, facility.position.z);
    markerGroup.userData = { facility };

    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = facility.categoryColour || '#1b5e4b';
    drawRoundedRect(ctx, 8, 8, 384, 80, 40);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(facility.icon, 28, 48);

    ctx.font = 'bold 21px "Inter", sans-serif';
    const cleanName = facility.name.length > 22 ? facility.name.substring(0, 20) + '…' : facility.name;
    ctx.fillText(cleanName, 82, 48);

    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(canvas),
      depthTest: false
    }));
    sprite.scale.set(13, 3.1, 1);
    markerGroup.add(sprite);

    const stemMat = new THREE.MeshBasicMaterial({
      color: parseInt((facility.categoryColour || '#ffffff').replace('#', '0x'), 16)
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.5, 8), stemMat);
    stem.position.y = -2.25;
    markerGroup.add(stem);

    return markerGroup;
  }

  return {
    buildTerrain,
    buildEntranceGate,
    buildAcademicBlock,
    buildCampusBlocksBCDE,
    buildTreeBoulevard,
    buildSportsCourts,
    buildCampusDetails,
    create3DMarker
  };
})();
