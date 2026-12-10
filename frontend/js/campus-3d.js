/**
 * 3D Campus Experience - Main Controller
 * Powers the real-time WebGL interactive 3D view for VVIT Bangalore:
 * - Full 5.01-Acre Site Layout (Blocks A-E, Play Ground, Garden, Basketball & RWH, 3 Gates)
 * - Exact Block-A Ground Floor (001-016) & First Floor (101-117) explorer with 3D room labels
 * - Room & facility search with fly-to & automatic floor isolation
 * - 3D Pathfinding & animated walking student avatar
 * - Day / Sunset / Night mode & First-Person Walk Mode
 */

const Campus3DApp = (() => {

  let container, canvas;
  let scene, camera, renderer, controls;
  let sunLight, hemiLight, ambientLight;
  let academicBlockData;
  let markersGroup, routePathGroup, avatarMesh;
  let activeTimeOfDay = 'day';
  let activeFloor = 'all';
  let isWalkingMode = false;
  let walkYaw = 0;
  let walkPitch = 0;
  let isWalkDragging = false;
  let prevMouseX = 0;
  let prevMouseY = 0;
  let keysPressed = {};
  let routeProgress = 0;
  let currentActiveCurve = null;
  let clock = null;

  const CONFIG_3D = {
    fov: 45,
    near: 1,
    far: 1200,
    shadowMapSize: 2048,
    walkSpeed: 0.75
  };

  function init() {
    container = document.getElementById('canvasContainer');
    if (!container) return;

    if (typeof THREE === 'undefined') {
      container.innerHTML = '<div style="color:#fff;padding:40px;text-align:center;">Unable to load 3D engine (Three.js). Please check your internet connection and reload.</div>';
      return;
    }

    clock = new THREE.Clock();

    // 1. Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb0bec5);
    scene.fog = new THREE.FogExp2(0xb0bec5, 0.0022);

    // 2. Camera setup — Full Site Plan Overview
    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(CONFIG_3D.fov, aspect, CONFIG_3D.near, CONFIG_3D.far);
    const defaultPreset = CAMPUS_3D_DATA.cameraPresets[0];
    camera.position.set(defaultPreset.pos.x, defaultPreset.pos.y, defaultPreset.pos.z);

    // 3. Renderer setup
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);
    canvas = renderer.domElement;

    // 4. Orbit Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 8;
    controls.maxDistance = 320;
    controls.target.set(defaultPreset.lookAt.x, defaultPreset.lookAt.y, defaultPreset.lookAt.z);

    // 5. Lighting Setup
    setupLighting();

    // 6. Build 3D Site & Buildings from CAD Blueprints
    Campus3DModels.buildTerrain(scene);
    Campus3DModels.buildEntranceGate(scene);
    academicBlockData = Campus3DModels.buildAcademicBlock(scene);
    Campus3DModels.buildCampusBlocksBCDE(scene);
    Campus3DModels.buildTreeBoulevard(scene);
    Campus3DModels.buildSportsCourts(scene);
    Campus3DModels.buildCampusDetails(scene);

    // 7. Interactive Markers & Route Groups
    markersGroup = new THREE.Group();
    markersGroup.name = "MarkersGroup";
    CAMPUS_3D_DATA.facilities.forEach(fac => {
      markersGroup.add(Campus3DModels.create3DMarker(fac));
    });
    scene.add(markersGroup);

    routePathGroup = new THREE.Group();
    routePathGroup.name = "RoutePathGroup";
    scene.add(routePathGroup);

    buildAvatar();

    // 8. Events & UI
    window.addEventListener('resize', onWindowResize);
    setupRaycaster();
    setupUI();
    setupWalkModeControls();

    // 9. Start Render Loop
    animate();
  }

  function setupLighting() {
    hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.7);
    hemiLight.position.set(0, 80, 0);
    scene.add(hemiLight);

    ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    sunLight = new THREE.DirectionalLight(0xfff8e1, 1.2);
    sunLight.name = "Campus_Sun_Light";
    sunLight.position.set(90, 120, 80);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = CONFIG_3D.shadowMapSize;
    sunLight.shadow.mapSize.height = CONFIG_3D.shadowMapSize;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 420;

    const d = 175;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;

    scene.add(sunLight);
  }

  function setTimeOfDay(mode) {
    activeTimeOfDay = mode;
    const skyColor = new THREE.Color();
    const fogColor = new THREE.Color();

    if (mode === 'day') {
      skyColor.setHex(0xb0bec5);
      fogColor.setHex(0xb0bec5);
      sunLight.color.setHex(0xfff8e1);
      sunLight.intensity = 1.2;
      sunLight.position.set(90, 120, 80);
      hemiLight.intensity = 0.7;
      ambientLight.intensity = 0.35;
      renderer.toneMappingExposure = 1.05;
    } else if (mode === 'sunset') {
      skyColor.setHex(0xfb8c00);
      fogColor.setHex(0xe65100);
      sunLight.color.setHex(0xff7043);
      sunLight.intensity = 1.1;
      sunLight.position.set(140, 32, 50);
      hemiLight.intensity = 0.45;
      ambientLight.intensity = 0.25;
      renderer.toneMappingExposure = 0.95;
    } else if (mode === 'night') {
      skyColor.setHex(0x0a1128);
      fogColor.setHex(0x0a1128);
      sunLight.color.setHex(0x5c6bc0);
      sunLight.intensity = 0.25;
      sunLight.position.set(20, 60, -40);
      hemiLight.intensity = 0.25;
      ambientLight.intensity = 0.15;
      renderer.toneMappingExposure = 0.85;
    }

    scene.background = skyColor;
    scene.fog.color = fogColor;
    toggleNightGlow(mode === 'night');
  }

  function toggleNightGlow(isNight) {
    scene.traverse(child => {
      if (child.isMesh && child.material && child.material.name === 'windowGlass') {
        child.material.emissive = new THREE.Color(isNight ? 0xffd54f : 0x000000);
        child.material.emissiveIntensity = isNight ? 0.7 : 0;
      }
    });
  }

  function animatePosY(obj, targetY, duration, easing) {
    if (typeof TWEEN !== 'undefined') {
      new TWEEN.Tween(obj.position)
        .to({ y: targetY }, duration)
        .easing(easing)
        .start();
    } else {
      obj.position.y = targetY;
    }
  }

  function toggleRoomLabels(floorGroup, show) {
    floorGroup.traverse(child => {
      if (child.name === 'RoomLabelSprite') {
        child.visible = show;
      }
    });
  }

  // --- Floor Explorer & Exploded View (Ground Floor 001-016 & First Floor 101-117) ---
  function setFloorView(floorSelection, skipFly = false) {
    activeFloor = floorSelection;
    if (!academicBlockData) return;

    const { floorMeshes, roofGroup } = academicBlockData;
    const cubicOut = typeof TWEEN !== 'undefined' ? TWEEN.Easing.Cubic.Out : null;
    const backOut = typeof TWEEN !== 'undefined' ? TWEEN.Easing.Back.Out : null;

    if (floorSelection === 'all') {
      floorMeshes.forEach(fm => {
        animatePosY(fm, fm.userData.originalY, 600, cubicOut);
        fm.visible = true;
        toggleRoomLabels(fm, false);
      });
      animatePosY(roofGroup, 4.0 * 2, 600, cubicOut);
      roofGroup.visible = true;

    } else if (floorSelection === 'exploded') {
      floorMeshes.forEach((fm, idx) => {
        animatePosY(fm, fm.userData.originalY + idx * 11, 700, backOut);
        fm.visible = true;
        toggleRoomLabels(fm, true);
      });
      animatePosY(roofGroup, 4.0 * 2 + 2 * 11, 700, backOut);
      roofGroup.visible = true;

      if (!skipFly) {
        flyTo({ x: 96, y: 46, z: 46 }, { x: 42, y: 10, z: -2 });
      }

    } else {
      const targetIndex = parseInt(floorSelection, 10);
      floorMeshes.forEach((fm, idx) => {
        if (idx === targetIndex) {
          animatePosY(fm, 0, 500, cubicOut);
          fm.visible = true;
          toggleRoomLabels(fm, true);
        } else {
          fm.visible = false;
          toggleRoomLabels(fm, false);
        }
      });
      roofGroup.visible = false;

      if (!skipFly) {
        flyTo({ x: 84, y: 42, z: 36 }, { x: 42, y: 2, z: -2 });
      }
    }
  }

  function flyTo(targetPos, targetLookAt, duration = 1100) {
    if (typeof TWEEN === 'undefined') {
      camera.position.set(targetPos.x, targetPos.y, targetPos.z);
      controls.target.set(targetLookAt.x, targetLookAt.y, targetLookAt.z);
      controls.update();
      return;
    }

    controls.enabled = false;
    new TWEEN.Tween(camera.position)
      .to(targetPos, duration)
      .easing(TWEEN.Easing.Cubic.InOut)
      .start();

    new TWEEN.Tween(controls.target)
      .to(targetLookAt, duration)
      .easing(TWEEN.Easing.Cubic.InOut)
      .onComplete(() => {
        controls.enabled = true;
      })
      .start();
  }

  function applyPreset(presetId) {
    if (isWalkingMode) toggleWalkMode(false);
    const preset = CAMPUS_3D_DATA.cameraPresets.find(p => p.id === presetId);
    if (!preset) return;
    flyTo(preset.pos, preset.lookAt);
  }

  // --- 3D Walking Avatar ---
  function buildAvatar() {
    avatarMesh = new THREE.Group();
    avatarMesh.name = "StudentAvatar";

    const shoeMat = new THREE.MeshLambertMaterial({ color: 0x212121 });
    [-0.2, 0.2].forEach(sx => {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.35), shoeMat);
      shoe.position.set(sx, 0.08, 0.05);
      avatarMesh.add(shoe);
    });

    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.8, 0.3),
      new THREE.MeshLambertMaterial({ color: 0x1565c0 })
    );
    legs.position.y = 0.55;
    avatarMesh.add(legs);

    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.75, 0.35),
      new THREE.MeshLambertMaterial({ color: 0x00897b })
    );
    torso.position.y = 1.3;
    torso.castShadow = true;
    avatarMesh.add(torso);

    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.55, 0.2),
      new THREE.MeshLambertMaterial({ color: 0xd84315 })
    );
    pack.position.set(0, 1.3, -0.25);
    avatarMesh.add(pack);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshLambertMaterial({ color: 0xffcc80 })
    );
    head.position.y = 1.85;
    avatarMesh.add(head);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 1.0, 32),
      new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.06;
    avatarMesh.add(halo);

    avatarMesh.visible = false;
    scene.add(avatarMesh);
  }

  // --- 3D Route Pathfinding ---
  function computeRoute(startId, endId) {
    const g = CAMPUS_3D_DATA.navigationGraph;

    const facilityNodeMap = {
      "main-gate":      "node-main-gate",
      "block-a":        "node-block-a-porch",
      "courtyard":      "node-courtyard",
      "garden":         "node-garden-path",
      "basketball-rwh": "node-rwh-court",
      "parking-east":   "node-parking-east",
      "tennis-court":   "node-tennis-court",
      "block-b":        "node-block-b",
      "block-d":        "node-block-d",
      "block-c":        "node-block-c",
      "playground":     "node-playground",
      "block-e":        "node-block-e"
    };

    const startNode = facilityNodeMap[startId] || "node-main-gate";
    const endNode = facilityNodeMap[endId] || "node-block-a-porch";

    if (startNode === endNode) {
      alert("Please select different start and destination locations.");
      return null;
    }

    const distances = {};
    const previous = {};
    const unvisited = new Set(Object.keys(g.nodes));

    Object.keys(g.nodes).forEach(n => {
      distances[n] = Infinity;
      previous[n] = null;
    });
    distances[startNode] = 0;

    while (unvisited.size > 0) {
      let closest = null;
      unvisited.forEach(node => {
        if (!closest || distances[node] < distances[closest]) closest = node;
      });

      if (!closest || distances[closest] === Infinity) break;
      if (closest === endNode) break;
      unvisited.delete(closest);

      g.edges.forEach(edge => {
        let neighbor = null;
        if (edge.from === closest) neighbor = edge.to;
        else if (edge.to === closest) neighbor = edge.from;

        if (neighbor && unvisited.has(neighbor)) {
          const alt = distances[closest] + edge.dist;
          if (alt < distances[neighbor]) {
            distances[neighbor] = alt;
            previous[neighbor] = closest;
          }
        }
      });
    }

    const pathNodes = [];
    let curr = endNode;
    while (curr) {
      pathNodes.unshift(curr);
      curr = previous[curr];
    }

    if (pathNodes.length <= 1) return null;

    return {
      nodes: pathNodes,
      totalDistance: Math.round(distances[endNode]),
      estimatedMinutes: Math.max(1, Math.ceil(distances[endNode] / 75))
    };
  }

  function displayRoute(startId, endId) {
    const route = computeRoute(startId, endId);
    if (!route) return;

    clearRoute();

    const g = CAMPUS_3D_DATA.navigationGraph;
    const points = route.nodes.map(n => {
      const coord = g.nodes[n];
      return new THREE.Vector3(coord.x, 0.5, coord.z);
    });

    currentActiveCurve = new THREE.CatmullRomCurve3(points);

    const tubeGeo = new THREE.TubeGeometry(currentActiveCurve, 120, 0.45, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x00e676,
      emissive: 0x00c853,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    routePathGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

    points.forEach((pt, i) => {
      const pinColor = i === 0 ? 0x2979ff : (i === points.length - 1 ? 0xff1744 : 0x00e676);
      const pin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.2, 16),
        new THREE.MeshBasicMaterial({ color: pinColor })
      );
      pin.position.copy(pt);
      pin.position.y = 0.25;
      routePathGroup.add(pin);
    });

    avatarMesh.visible = true;
    routeProgress = 0;

    const summaryCard = document.getElementById('routeStatsCard');
    if (summaryCard) {
      summaryCard.classList.remove('hidden');
      document.getElementById('statDistance').textContent = route.totalDistance + ' m';
      document.getElementById('statWalkTime').textContent = route.estimatedMinutes + ' min';
      document.getElementById('routeStartName').textContent = CAMPUS_3D_DATA.facilities.find(f => f.id === startId)?.name || startId;
      document.getElementById('routeEndName').textContent = CAMPUS_3D_DATA.facilities.find(f => f.id === endId)?.name || endId;
    }

    const midPoint = points[Math.floor(points.length / 2)];
    flyTo(
      { x: midPoint.x + 25, y: 65, z: midPoint.z + 85 },
      { x: midPoint.x, y: 1, z: midPoint.z }
    );
  }

  function clearRoute() {
    while (routePathGroup.children.length > 0) {
      const obj = routePathGroup.children[0];
      routePathGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }
    if (avatarMesh) avatarMesh.visible = false;
    currentActiveCurve = null;
    document.getElementById('routeStatsCard')?.classList.add('hidden');
  }

  // --- Walk Mode (True First-Person In-Place Look + WASD / Scroll Walk) ---
  function setupWalkModeControls() {
    window.addEventListener('keydown', e => { keysPressed[e.code] = true; });
    window.addEventListener('keyup', e => { keysPressed[e.code] = false; });

    canvas.addEventListener('mousedown', e => {
      if (!isWalkingMode || e.button !== 0) return;
      isWalkDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', e => {
      if (!isWalkingMode || !isWalkDragging) return;
      const dx = e.clientX - prevMouseX;
      const dy = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      // Rotate head smoothly in place (natural drag-to-look)
      const sensitivity = 0.0045;
      walkYaw += dx * sensitivity;
      walkPitch += dy * sensitivity;
      const maxPitch = Math.PI / 2 - 0.1;
      walkPitch = Math.max(-maxPitch, Math.min(maxPitch, walkPitch));

      camera.rotation.order = 'YXZ';
      camera.rotation.y = walkYaw;
      camera.rotation.x = walkPitch;
      camera.rotation.z = 0;
    });

    window.addEventListener('mouseup', () => {
      if (isWalkDragging) {
        isWalkDragging = false;
        if (isWalkingMode) canvas.style.cursor = 'grab';
      }
    });

    // Mouse wheel walks forward / backward in Walk Mode!
    canvas.addEventListener('wheel', e => {
      if (!isWalkingMode) return;
      e.preventDefault();
      const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), walkYaw);
      const step = (e.deltaY < 0 ? 1 : -1) * 2.2;
      camera.position.addScaledVector(forward, step);
      camera.position.y = 1.8;
    }, { passive: false });
  }

  function toggleWalkMode(forceState) {
    isWalkingMode = typeof forceState === 'boolean' ? forceState : !isWalkingMode;
    const btn = document.getElementById('walkModeBtn');

    if (isWalkingMode) {
      btn?.classList.add('active');
      controls.enabled = false;
      isWalkDragging = false;

      // Start at Main Gate (SE) looking straight into the campus along -Z
      camera.position.set(82, 1.8, 54);
      walkYaw = 0;
      walkPitch = 0;
      camera.rotation.order = 'YXZ';
      camera.rotation.set(0, 0, 0);
      canvas.style.cursor = 'grab';

      document.getElementById('walkHUD')?.classList.remove('hidden');
    } else {
      btn?.classList.remove('active');
      isWalkDragging = false;
      controls.enabled = true;
      camera.rotation.set(0, 0, 0);
      document.getElementById('walkHUD')?.classList.add('hidden');
      if (typeof forceState !== 'boolean') {
        applyPreset('site-overview');
      }
    }
  }

  function updateWalkMovement(delta) {
    if (!isWalkingMode) return;

    const moveDirection = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), walkYaw);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), walkYaw);

    if (keysPressed['KeyW'] || keysPressed['ArrowUp']) moveDirection.add(forward);
    if (keysPressed['KeyS'] || keysPressed['ArrowDown']) moveDirection.sub(forward);
    if (keysPressed['KeyD'] || keysPressed['ArrowRight']) moveDirection.add(right);
    if (keysPressed['KeyA'] || keysPressed['ArrowLeft']) moveDirection.sub(right);

    if (moveDirection.lengthSq() > 0) {
      const speed = (keysPressed['ShiftLeft'] || keysPressed['ShiftRight']) ? 22 : 12;
      moveDirection.normalize().multiplyScalar(speed * Math.min(delta, 0.05));
      camera.position.add(moveDirection);
      camera.position.y = 1.8;
    }
  }

  // --- Raycasting for 3D Markers ---
  function setupRaycaster() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    function getMarkerIntersects(event) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      return raycaster.intersectObjects(markersGroup.children, true);
    }

    canvas.addEventListener('mousemove', event => {
      if (isWalkingMode && isWalkDragging) {
        canvas.style.cursor = 'grabbing';
        return;
      }
      canvas.style.cursor = getMarkerIntersects(event).length > 0 ? 'pointer' : 'grab';
    });

    canvas.addEventListener('click', event => {
      if (isWalkingMode) return;
      const intersects = getMarkerIntersects(event);
      if (intersects.length > 0) {
        let root = intersects[0].object;
        while (root.parent && root.parent !== markersGroup) {
          root = root.parent;
        }
        if (root.userData && root.userData.facility) {
          showFacilityInfo(root.userData.facility);
        }
      }
    });
  }

  // --- UI Interactivity ---
  function setupUI() {
    // 1. Camera Preset Buttons
    const presetContainer = document.getElementById('cameraPresets');
    if (presetContainer) {
      presetContainer.innerHTML = '';
      CAMPUS_3D_DATA.cameraPresets.forEach(preset => {
        const btn = document.createElement('button');
        btn.className = `view-pill ${preset.id === 'site-overview' ? 'active' : ''}`;
        btn.innerHTML = `<span class="icon">${preset.icon}</span> ${preset.name}`;
        btn.title = preset.description;
        btn.addEventListener('click', () => {
          document.querySelectorAll('.view-pill').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          applyPreset(preset.id);
        });
        presetContainer.appendChild(btn);
      });
    }

    // 2. Floor Tabs (Exact Ground Floor 001-016 & First Floor 101-117 from CAD PDFs)
    const floorTabsContainer = document.getElementById('floorSelector3D');
    if (floorTabsContainer) {
      const floorOptions = [
        { id: 'all', label: 'Site & All Floors' },
        { id: 'exploded', label: 'Exploded Floors' },
        { id: '0', label: 'Ground Floor (001–016)' },
        { id: '1', label: 'First Floor (101–117)' }
      ];
      floorTabsContainer.innerHTML = '';
      floorOptions.forEach(opt => {
        const tab = document.createElement('button');
        tab.className = `floor-tab-btn ${opt.id === 'all' ? 'active' : ''}`;
        tab.dataset.floorId = opt.id;
        tab.textContent = opt.label;
        tab.addEventListener('click', () => selectFloorTab(opt.id));
        floorTabsContainer.appendChild(tab);
      });
    }

    // 3. Time of day buttons
    ['day', 'sunset', 'night'].forEach(mode => {
      document.getElementById(`tod-${mode}`)?.addEventListener('click', () => {
        document.querySelectorAll('.tod-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(`tod-${mode}`).classList.add('active');
        setTimeOfDay(mode);
      });
    });

    // 4. Navigation Dropdowns
    const startSelect = document.getElementById('routeStart');
    const endSelect = document.getElementById('routeEnd');
    if (startSelect && endSelect) {
      startSelect.innerHTML = '';
      endSelect.innerHTML = '';
      CAMPUS_3D_DATA.facilities.forEach((fac, idx) => {
        startSelect.add(new Option(fac.name, fac.id, idx === 0, idx === 0));
        endSelect.add(new Option(fac.name, fac.id, idx === 1, idx === 1));
      });
    }

    document.getElementById('findRouteBtn')?.addEventListener('click', () => {
      displayRoute(startSelect.value, endSelect.value);
    });
    document.getElementById('clearRoute3DBtn')?.addEventListener('click', clearRoute);
    document.getElementById('walkModeBtn')?.addEventListener('click', toggleWalkMode);
    document.getElementById('facilityCardClose')?.addEventListener('click', () => {
      document.getElementById('facilityDetailsCard')?.classList.add('hidden');
    });

    // 5. Search Facilities AND Block-A Rooms (001-016 & 101-117)
    const searchInput = document.getElementById('search3D');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        const query = e.target.value.toLowerCase().trim();
        const resultsEl = document.getElementById('searchResults3D');
        if (!query) {
          resultsEl.classList.add('hidden');
          return;
        }

        const facMatches = CAMPUS_3D_DATA.facilities.filter(f =>
          f.name.toLowerCase().includes(query) ||
          f.description.toLowerCase().includes(query) ||
          f.services.toLowerCase().includes(query)
        );

        const roomMatches = [];
        CAMPUS_3D_DATA.floors.forEach(floor => {
          floor.rooms.forEach(room => {
            if (
              room.code.toLowerCase().includes(query) ||
              room.name.toLowerCase().includes(query) ||
              room.wing.toLowerCase().includes(query)
            ) {
              roomMatches.push({ floor, room });
            }
          });
        });

        resultsEl.innerHTML = '';
        if (facMatches.length === 0 && roomMatches.length === 0) {
          resultsEl.classList.remove('hidden');
          resultsEl.innerHTML = `<div class="search-empty">No building or room found</div>`;
          return;
        }

        resultsEl.classList.remove('hidden');

        facMatches.forEach(m => {
          const item = document.createElement('div');
          item.className = 'search-item';
          item.innerHTML = `<strong>${m.icon} ${m.name}</strong><br><small>${m.category} &bull; ${m.openingHours}</small>`;
          item.addEventListener('click', () => {
            showFacilityInfo(m);
            resultsEl.classList.add('hidden');
            searchInput.value = '';
          });
          resultsEl.appendChild(item);
        });

        roomMatches.forEach(({ floor, room }) => {
          const item = document.createElement('div');
          item.className = 'search-item';
          item.innerHTML = `<strong>🚪 Room ${room.code}: ${room.name}</strong><br><small>Block-A ${floor.name} &bull; ${room.wing} &bull; ${room.size}</small>`;
          item.addEventListener('click', () => {
            selectFloorTab(String(floor.level), true);
            // Block-A world center is (42, 0, -2)
            const wx = 42 + room.x;
            const wz = -2 + room.z;
            flyTo({ x: wx + 16, y: 18, z: wz + 16 }, { x: wx, y: 1.5, z: wz });
            resultsEl.classList.add('hidden');
            searchInput.value = '';
          });
          resultsEl.appendChild(item);
        });
      });
    }
  }

  function selectFloorTab(floorId, skipFly = false) {
    document.querySelectorAll('.floor-tab-btn').forEach(t => {
      t.classList.toggle('active', t.dataset.floorId === floorId);
    });
    setFloorView(floorId, skipFly);
    updateFloorInfoPanel(floorId);
  }

  function showFacilityInfo(facility) {
    const card = document.getElementById('facilityDetailsCard');
    if (!card) return;

    document.getElementById('facilityTitle').textContent = facility.name;
    document.getElementById('facilityCategory').textContent = facility.category;
    document.getElementById('facilityCategory').style.background = facility.categoryColour;
    document.getElementById('facilityDesc').textContent = facility.description;
    document.getElementById('facilityServices').textContent = facility.services;
    document.getElementById('facilityHours').textContent = facility.openingHours;
    document.getElementById('facilityContact').textContent = facility.contact;
    card.classList.remove('hidden');

    flyTo(facility.camPosition, facility.camLookAt);

    const endSelect = document.getElementById('routeEnd');
    if (endSelect) endSelect.value = facility.id;
  }

  function updateFloorInfoPanel(floorId) {
    const floorInfoCard = document.getElementById('floorDetailsCard');
    if (!floorInfoCard) return;

    if (floorId === 'all' || floorId === 'exploded') {
      floorInfoCard.classList.add('hidden');
      return;
    }

    const floor = CAMPUS_3D_DATA.floors[parseInt(floorId, 10)];
    if (!floor) return;

    floorInfoCard.classList.remove('hidden');
    document.getElementById('floorCardTitle').textContent = `Block-A — ${floor.name}`;
    document.getElementById('floorCardDesc').textContent = floor.description;

    const roomsList = document.getElementById('floorRoomsList');
    roomsList.innerHTML = '';
    floor.rooms.forEach(r => {
      const li = document.createElement('li');
      li.className = 'room-item';
      li.style.cursor = 'pointer';
      li.innerHTML = `<span class="room-tag ${r.type}">${r.code}</span> <strong>${r.name}</strong> &mdash; <span>${r.size} (${r.wing})</span>`;
      li.addEventListener('click', () => {
        const wx = 42 + r.x;
        const wz = -2 + r.z;
        flyTo({ x: wx + 16, y: 18, z: wz + 16 }, { x: wx, y: 1.5, z: wz });
      });
      roomsList.appendChild(li);
    });
  }

  function onWindowResize() {
    if (!container || !camera || !renderer) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsedTime = clock.elapsedTime;

    if (typeof TWEEN !== 'undefined') TWEEN.update();

    if (isWalkingMode) {
      updateWalkMovement(delta);
    } else {
      controls.update();
    }

    if (currentActiveCurve && avatarMesh && avatarMesh.visible) {
      routeProgress += delta * 0.08;
      if (routeProgress > 1) routeProgress = 0;

      const point = currentActiveCurve.getPoint(routeProgress);
      avatarMesh.position.copy(point);
      const tangent = currentActiveCurve.getTangent(routeProgress).normalize();
      avatarMesh.lookAt(point.clone().add(tangent));
    }

    if (markersGroup) {
      markersGroup.children.forEach((marker, idx) => {
        const offset = idx * 0.8;
        marker.position.y = (marker.userData.facility?.position.y || 0) + 5.5 + Math.sin(elapsedTime * 2.5 + offset) * 0.25;
      });
    }

    renderer.render(scene, camera);
  }

  return {
    init,
    flyTo,
    applyPreset,
    setTimeOfDay,
    setFloorView,
    displayRoute,
    clearRoute,
    toggleWalkMode
  };
})();

window.addEventListener('DOMContentLoaded', () => {
  Campus3DApp.init();
});
