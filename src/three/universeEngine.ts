import * as THREE from 'three';
import {
  FACILITY_CONNECTIONS,
  FLOOR_Y,
  NAV_ZONE_ORDER,
  UNIVERSE_ZONES,
  computeCameraFlightPosition,
  computeOrbitCameraPosition,
  enforceCameraClearance,
  projectNdcToScreen,
  type UniverseZoneId,
  type Vec3,
} from './universeMath';
import {
  buildArchitectureZone,
  buildCandyRobotZone,
  buildContactZone,
  buildEntryCoreZone,
  buildMonikaZone,
  buildNeosisZone,
  type BuiltZone,
} from './universeZones';
import {
  createContactShadowTexture,
  createLabFloorTexture,
  createStudioEnvironment,
  disposeObject3D,
} from './webglUtils';

export interface ProjectedLabelCoords {
  x: number;
  y: number;
  visible: boolean;
}

export interface UniverseEngineCallbacks {
  onSelectZone: (zoneId: UniverseZoneId) => void;
  onSelectHotspot: (zoneId: UniverseZoneId, hotspotId: string, layerIndex?: number) => void;
  onHoverChange: (hoveredZone: UniverseZoneId | null, hoveredHotspot: string | null) => void;
  onProjectLabels: (
    zones: Record<UniverseZoneId, ProjectedLabelCoords>,
    hotspots: Record<string, ProjectedLabelCoords>,
  ) => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}

export interface UniverseEngineHandle {
  setActiveZone: (zoneId: UniverseZoneId) => void;
  setSelectedHotspotId: (hotspotId: string | null) => void;
  setActiveLayerIndex: (layerIndex: number) => void;
  resetOrbitOffset: () => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

const _vec = new THREE.Vector3();
const _targetVec = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _pointerNdc = new THREE.Vector2();
const _tempColor = new THREE.Color();

const ZONE_OBSTACLES: readonly Vec3[] = NAV_ZONE_ORDER.filter((id) => id !== 'overview').map(
  (id) => ({
    x: UNIVERSE_ZONES[id].anchor.x,
    y: UNIVERSE_ZONES[id].anchor.y + 0.3,
    z: UNIVERSE_ZONES[id].anchor.z,
  }),
);

function getTargetFov(zoneId: UniverseZoneId, compact: boolean): number {
  if (zoneId === 'overview') return compact ? 53 : 45;
  if (zoneId === 'entry' || zoneId === 'contact') return compact ? 50 : 42;
  return compact ? 48 : 40;
}

export function createUniverseEngine(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  isCompact: boolean,
  reducedMotion: boolean,
  initialZone: UniverseZoneId,
  callbacks: UniverseEngineCallbacks,
): UniverseEngineHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040609);
  scene.fog = new THREE.FogExp2(0x040609, 0.0185);

  const envTex = createStudioEnvironment(renderer);
  scene.environment = envTex;

  let compactMode = isCompact;
  const camera = new THREE.PerspectiveCamera(getTargetFov(initialZone, compactMode), 1, 0.1, 180);

  // Cinematic low-glare studio lighting rig preserving deep graphite floor & strong subject separation
  const hemi = new THREE.HemisphereLight(0x7ccce8, 0x05070c, 0.48);
  const key = new THREE.DirectionalLight(0xf6f9fc, 1.65);
  key.position.set(16, 28, 18);
  const backRim = new THREE.DirectionalLight(0x22d3ee, 0.55);
  backRim.position.set(-18, 14, -56);

  const mintRim = new THREE.PointLight(0x2dd4bf, 22, 24, 1.7);
  mintRim.position.set(0, 5.2, 3.5);
  const violetFill = new THREE.PointLight(0x8b5cf6, 22, 22, 1.7);
  violetFill.position.set(-16, 4.4, -12);
  const cyanFill = new THREE.PointLight(0x22d3ee, 22, 22, 1.7);
  cyanFill.position.set(16, 4.4, -12);
  const hwFill = new THREE.PointLight(0x2dd4bf, 20, 22, 1.7);
  hwFill.position.set(-14, 4.6, -31);
  const archFill = new THREE.PointLight(0x38bdf8, 18, 22, 1.7);
  archFill.position.set(14, 4.6, -31);
  const contactFill = new THREE.PointLight(0x2dd4bf, 18, 24, 1.7);
  contactFill.position.set(0, 4.8, -46);
  scene.add(hemi, key, backRim, mintRim, violetFill, cyanFill, hwFill, archFill, contactFill);

  // Deep matte-graphite architectural floor with suppressed reflections
  const floorTex = createLabFloorTexture(renderer);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0x3b4858,
      roughness: 0.88,
      metalness: 0.08,
      envMapIntensity: 0.14,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, FLOOR_Y, -22);
  scene.add(floor);

  // Subtle ambient drifting facility motes (Points for low draw cost)
  const moteCount = isCompact ? 120 : 280;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const seed = i * 1.6180339;
    motePositions[i * 3] = Math.sin(seed * 19.3) * 44;
    motePositions[i * 3 + 1] = FLOOR_Y + 0.9 + ((i * 37) % 100) * 0.18;
    motePositions[i * 3 + 2] = -22 + Math.cos(seed * 13.7) * 46;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0x5eead4,
    size: isCompact ? 0.1 : 0.085,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Shared contact occlusion texture & build all 6 connected zones
  const contactTex = createContactShadowTexture();
  const zones: BuiltZone[] = [
    buildEntryCoreZone(contactTex, isCompact),
    buildMonikaZone(contactTex, isCompact),
    buildNeosisZone(contactTex, isCompact),
    buildCandyRobotZone(renderer, contactTex),
    buildArchitectureZone(contactTex),
    buildContactZone(contactTex, isCompact),
  ];

  const zoneHitProxies: THREE.Object3D[] = [];
  for (const z of zones) {
    scene.add(z.group);
    zoneHitProxies.push(z.hitProxy);
  }

  // Dedicated invisible hotspot proxy spheres inside each zone for accurate raycasting
  const hotspotProxies: Array<{ zoneId: UniverseZoneId; mesh: THREE.Mesh }> = [];
  for (const id of NAV_ZONE_ORDER) {
    const spec = UNIVERSE_ZONES[id];
    for (const hs of spec.hotspots) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 10, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      m.position.set(
        spec.anchor.x + hs.localPos.x,
        spec.anchor.y + hs.localPos.y,
        spec.anchor.z + hs.localPos.z,
      );
      m.userData = {
        kind: 'hotspot',
        zoneId: id,
        hotspotId: hs.id,
        navigateToZone: hs.navigateToZone,
        layerIndex: hs.layerIndex,
      };
      scene.add(m);
      hotspotProxies.push({ zoneId: id, mesh: m });
    }
  }

  // Curved physical conduit arcs connecting every zone into one organism
  const spineCurves: THREE.QuadraticBezierCurve3[] = [];
  const packetsPerEdge = isCompact ? 3 : 5;
  const totalPackets = FACILITY_CONNECTIONS.length * packetsPerEdge;
  const packetInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.095, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    totalPackets,
  );
  packetInst.frustumCulled = false;

  let pColorIdx = 0;
  for (const conn of FACILITY_CONNECTIONS) {
    const a = UNIVERSE_ZONES[conn.from].anchor;
    const b = UNIVERSE_ZONES[conn.to].anchor;
    const start = new THREE.Vector3(a.x, FLOOR_Y + 0.16, a.z);
    const end = new THREE.Vector3(b.x, FLOOR_Y + 0.16, b.z);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = FLOOR_Y + conn.arcHeight;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    spineCurves.push(curve);

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, isCompact ? 20 : 32, 0.032, 6, false),
      new THREE.MeshBasicMaterial({
        color: conn.accentHex,
        transparent: true,
        opacity: 0.22,
      }),
    );
    scene.add(tube);

    _tempColor.set(conn.accentHex);
    for (let k = 0; k < packetsPerEdge; k++) {
      packetInst.setColorAt(pColorIdx++, _tempColor);
    }
  }
  if (packetInst.instanceColor) packetInst.instanceColor.needsUpdate = true;
  scene.add(packetInst);

  // Camera, selection & flight state (zero React re-renders inside render loop)
  const initialSpec = UNIVERSE_ZONES[initialZone];
  let activeZone: UniverseZoneId = initialZone;
  let selectedHotspotId: string | null = initialSpec.hotspots[0]?.id ?? null;
  let activeLayerIndex = 0;
  let hoveredZone: UniverseZoneId | null = null;
  let hoveredHotspot: string | null = null;
  let orbitYaw = 0;
  let orbitPitch = 0;
  let targetOrbitYaw = 0;
  let targetOrbitPitch = 0;
  let viewportW = Math.max(1, renderer.domElement.clientWidth || window.innerWidth);
  let viewportH = Math.max(1, renderer.domElement.clientHeight || window.innerHeight);

  const initCam = compactMode ? initialSpec.compactCameraPos : initialSpec.cameraPos;
  const initTarget = compactMode ? initialSpec.compactCameraTarget : initialSpec.cameraTarget;
  camera.position.set(initCam.x, initCam.y, initCam.z);
  const currentTarget = new THREE.Vector3(initTarget.x, initTarget.y, initTarget.z);
  camera.lookAt(currentTarget);

  // Controlled parabolic camera flight path state
  let flightActive = false;
  let flightStartMs = 0;
  const flightDurationMs = 920;
  let flightFromPos: Vec3 = { ...initCam };
  let flightFromTarget: Vec3 = { ...initTarget };

  const startFlightToZone = (zoneId: UniverseZoneId) => {
    const spec = UNIVERSE_ZONES[zoneId];
    const destCam = compactMode ? spec.compactCameraPos : spec.cameraPos;
    const destTarget = compactMode ? spec.compactCameraTarget : spec.cameraTarget;
    targetOrbitYaw = 0;
    targetOrbitPitch = 0;
    orbitYaw = 0;
    orbitPitch = 0;

    if (reducedMotion) {
      flightActive = false;
      camera.position.set(destCam.x, destCam.y, destCam.z);
      currentTarget.set(destTarget.x, destTarget.y, destTarget.z);
      camera.fov = getTargetFov(zoneId, compactMode);
      camera.updateProjectionMatrix();
      camera.lookAt(currentTarget);
      return;
    }

    flightFromPos = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
    flightFromTarget = { x: currentTarget.x, y: currentTarget.y, z: currentTarget.z };
    flightStartMs = performance.now();
    flightActive = true;
  };

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Interaction: Raycasting + Drag-to-Orbit + Tap/Click detection
  const raycaster = new THREE.Raycaster();
  let pointerDown = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let movedDistance = 0;
  let lastRaycastTime = 0;
  const dom = renderer.domElement;

  const updatePointerNdc = (clientX: number, clientY: number) => {
    const rect = dom.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    return true;
  };

  const performHoverRaycast = (clientX: number, clientY: number) => {
    if (pointerDown || !updatePointerNdc(clientX, clientY)) return;
    raycaster.setFromCamera(_pointerNdc, camera);

    const activeHotspots = hotspotProxies
      .filter((hp) => hp.zoneId === activeZone)
      .map((hp) => hp.mesh);
    const hsHits = raycaster.intersectObjects(activeHotspots, false);

    let nextHotspot: string | null = null;
    let nextZone: UniverseZoneId | null = null;

    if (hsHits.length > 0) {
      nextHotspot = hsHits[0].object.userData.hotspotId as string;
      nextZone = hsHits[0].object.userData.zoneId as UniverseZoneId;
    } else {
      const zHits = raycaster.intersectObjects(zoneHitProxies, false);
      if (zHits.length > 0) {
        nextZone = zHits[0].object.userData.zoneId as UniverseZoneId;
      }
    }

    if (nextZone !== hoveredZone || nextHotspot !== hoveredHotspot) {
      hoveredZone = nextZone;
      hoveredHotspot = nextHotspot;
      dom.style.cursor = nextZone || nextHotspot ? 'pointer' : 'grab';
      callbacks.onHoverChange(hoveredZone, hoveredHotspot);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDown = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    movedDistance = 0;
    dom.style.cursor = 'grabbing';
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pointerDown) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      movedDistance += Math.hypot(dx, dy);
      dragStartX = e.clientX;
      dragStartY = e.clientY;

      // Cancel active flight cleanly if user grabs to explore freely
      if (movedDistance > 6 && flightActive) {
        flightActive = false;
      }

      targetOrbitYaw -= dx * 0.0052;
      targetOrbitPitch += dy * 0.0042;
      targetOrbitYaw = Math.max(-0.95, Math.min(0.95, targetOrbitYaw));
      targetOrbitPitch = Math.max(-0.32, Math.min(0.72, targetOrbitPitch));
      return;
    }

    const now = performance.now();
    if (now - lastRaycastTime < 55) return;
    lastRaycastTime = now;
    performHoverRaycast(e.clientX, e.clientY);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!pointerDown) return;
    pointerDown = false;
    dom.style.cursor = hoveredZone || hoveredHotspot ? 'pointer' : 'grab';

    if (movedDistance < 8 && updatePointerNdc(e.clientX, e.clientY)) {
      raycaster.setFromCamera(_pointerNdc, camera);
      const activeHotspots = hotspotProxies
        .filter((hp) => hp.zoneId === activeZone)
        .map((hp) => hp.mesh);
      const hsHits = raycaster.intersectObjects(activeHotspots, false);
      if (hsHits.length > 0) {
        const ud = hsHits[0].object.userData as {
          zoneId: UniverseZoneId;
          hotspotId: string;
          navigateToZone?: UniverseZoneId;
          layerIndex?: number;
        };
        if (ud.navigateToZone) {
          activeZone = ud.navigateToZone;
          selectedHotspotId = UNIVERSE_ZONES[ud.navigateToZone].hotspots[0]?.id ?? null;
          startFlightToZone(ud.navigateToZone);
          callbacks.onSelectZone(ud.navigateToZone);
        } else {
          selectedHotspotId = ud.hotspotId;
          if (typeof ud.layerIndex === 'number') activeLayerIndex = ud.layerIndex;
          callbacks.onSelectHotspot(ud.zoneId, ud.hotspotId, ud.layerIndex);
        }
        return;
      }

      const zHits = raycaster.intersectObjects(zoneHitProxies, false);
      if (zHits.length > 0) {
        const hitZone = zHits[0].object.userData.zoneId as UniverseZoneId;
        if (hitZone !== activeZone) {
          activeZone = hitZone;
          selectedHotspotId = UNIVERSE_ZONES[hitZone].hotspots[0]?.id ?? null;
          startFlightToZone(hitZone);
          callbacks.onSelectZone(hitZone);
        }
      }
    }
  };

  // Loop & context-loss lifecycle management
  let disposed = false;
  let contextLost = false;
  let rafId = 0;
  let timerId = 0;
  let frameCounter = 0;
  const startTime = performance.now();
  let lastTime = startTime;

  const stopLoop = () => {
    window.cancelAnimationFrame(rafId);
    window.clearTimeout(timerId);
    rafId = 0;
    timerId = 0;
  };

  const scheduleAfterDraw = () => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      timerId = window.setTimeout(tick, 90);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || contextLost) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
      if (state === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, 8);
      } else {
        if (sync) gl.deleteSync(sync);
        timerId = window.setTimeout(tick, 75);
      }
    };
    timerId = window.setTimeout(poll, 8);
  };

  const startLoop = () => {
    if (disposed || contextLost || reducedMotion) return;
    stopLoop();
    lastTime = performance.now();
    if (isSoftwareGl) {
      timerId = window.setTimeout(tick, 40);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
    stopLoop();
    callbacks.onContextLost();
  };

  const onContextRestored = () => {
    contextLost = false;
    floorTex.needsUpdate = true;
    contactTex.needsUpdate = true;
    callbacks.onContextRestored();
    renderFrame(performance.now());
    startLoop();
  };

  dom.style.cursor = 'grab';
  dom.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  dom.addEventListener('webglcontextlost', onContextLost, false);
  dom.addEventListener('webglcontextrestored', onContextRestored, false);

  const projectLabels = () => {
    const zoneCoords = {} as Record<UniverseZoneId, ProjectedLabelCoords>;
    for (const id of NAV_ZONE_ORDER) {
      if (id === 'overview') {
        zoneCoords[id] = { x: -9999, y: -9999, visible: false };
        continue;
      }
      const spec = UNIVERSE_ZONES[id];
      _vec.set(spec.anchor.x, spec.anchor.y + 2.55, spec.anchor.z);
      _vec.project(camera);
      zoneCoords[id] = projectNdcToScreen(_vec.x, _vec.y, _vec.z, viewportW, viewportH, 36);
    }

    const hsCoords: Record<string, ProjectedLabelCoords> = {};
    const activeSpec = UNIVERSE_ZONES[activeZone];
    for (const hs of activeSpec.hotspots) {
      _vec.set(
        activeSpec.anchor.x + hs.localPos.x,
        activeSpec.anchor.y + hs.localPos.y + 0.35,
        activeSpec.anchor.z + hs.localPos.z,
      );
      _vec.project(camera);
      hsCoords[hs.id] = projectNdcToScreen(_vec.x, _vec.y, _vec.z, viewportW, viewportH, 40);
    }

    callbacks.onProjectLabels(zoneCoords, hsCoords);
  };

  const renderFrame = (now: number) => {
    if (disposed || contextLost) return;
    frameCounter += 1;
    const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const elapsed = (now - startTime) / 1000;

    // 1. Update active/hovered zones every frame; throttle distant inactive zones for efficiency
    const zoneCtx = {
      delta,
      elapsed,
      activeZone,
      hoveredZone,
      hoveredHotspot,
      selectedHotspotId,
      activeLayerIndex,
    };
    for (let zi = 0; zi < zones.length; zi++) {
      const z = zones[zi];
      const alwaysRun =
        activeZone === 'overview' ||
        z.id === activeZone ||
        z.id === hoveredZone ||
        frameCounter <= 2 ||
        frameCounter % 3 === zi % 3;
      if (alwaysRun) {
        z.update(zoneCtx);
      }
    }

    // 2. Animate flowing energy packets across the facility spine conduits
    let pi = 0;
    for (let ci = 0; ci < spineCurves.length; ci++) {
      const curve = spineCurves[ci];
      for (let k = 0; k < packetsPerEdge; k++) {
        const t = ((k / packetsPerEdge) + elapsed * (0.14 + (ci % 3) * 0.03)) % 1;
        curve.getPoint(t, _vec);
        _dummy.position.copy(_vec);
        _dummy.quaternion.identity();
        _dummy.scale.setScalar(0.75 + Math.sin(t * Math.PI) * 0.4);
        _dummy.updateMatrix();
        packetInst.setMatrixAt(pi++, _dummy.matrix);
      }
    }
    packetInst.instanceMatrix.needsUpdate = true;

    motes.rotation.y = elapsed * 0.011;

    // 3. Cinematic parabolic flight OR user drag-to-orbit with collision clearance
    const spec = UNIVERSE_ZONES[activeZone];
    const baseCam = compactMode ? spec.compactCameraPos : spec.cameraPos;
    const baseTarget = compactMode ? spec.compactCameraTarget : spec.cameraTarget;

    const desiredFov = getTargetFov(activeZone, compactMode);
    if (Math.abs(camera.fov - desiredFov) > 0.05) {
      camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov, 4.5, delta);
      camera.updateProjectionMatrix();
    }

    if (flightActive) {
      const progress = Math.min(1, (now - flightStartMs) / flightDurationMs);
      const pos = computeCameraFlightPosition(flightFromPos, baseCam, progress);
      const tgt = computeCameraFlightPosition(flightFromTarget, baseTarget, progress);
      camera.position.set(pos.x, pos.y, pos.z);
      currentTarget.set(tgt.x, tgt.y, tgt.z);
      if (progress >= 1) {
        flightActive = false;
      }
    } else {
      orbitYaw = THREE.MathUtils.damp(orbitYaw, targetOrbitYaw, reducedMotion ? 16 : 6, delta);
      orbitPitch = THREE.MathUtils.damp(orbitPitch, targetOrbitPitch, reducedMotion ? 16 : 6, delta);

      const orbited = computeOrbitCameraPosition(baseCam, baseTarget, orbitYaw, orbitPitch);
      const safe = enforceCameraClearance(
        orbited,
        activeZone === 'overview' ? [] : ZONE_OBSTACLES,
        3.2,
      );
      const camLambda = reducedMotion ? 18 : 5.2;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, safe.x, camLambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, safe.y, camLambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, safe.z, camLambda, delta);

      _targetVec.set(baseTarget.x, baseTarget.y, baseTarget.z);
      currentTarget.x = THREE.MathUtils.damp(currentTarget.x, _targetVec.x, camLambda, delta);
      currentTarget.y = THREE.MathUtils.damp(currentTarget.y, _targetVec.y, camLambda, delta);
      currentTarget.z = THREE.MathUtils.damp(currentTarget.z, _targetVec.z, camLambda, delta);
    }

    camera.lookAt(currentTarget);
    renderer.render(scene, camera);
    projectLabels();
  };

  const tick = () => {
    if (disposed || contextLost) return;
    renderFrame(performance.now());
    if (isSoftwareGl) {
      scheduleAfterDraw();
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  // Immediate first crisp frame
  renderFrame(performance.now());
  startLoop();

  return {
    setActiveZone(zoneId: UniverseZoneId) {
      if (zoneId === activeZone) return;
      activeZone = zoneId;
      selectedHotspotId = UNIVERSE_ZONES[zoneId].hotspots[0]?.id ?? null;
      startFlightToZone(zoneId);
      if (reducedMotion) renderFrame(performance.now());
    },
    setSelectedHotspotId(hotspotId: string | null) {
      selectedHotspotId = hotspotId;
      if (reducedMotion) renderFrame(performance.now());
    },
    setActiveLayerIndex(idx: number) {
      activeLayerIndex = idx;
      if (reducedMotion) renderFrame(performance.now());
    },
    resetOrbitOffset() {
      targetOrbitYaw = 0;
      targetOrbitPitch = 0;
    },
    resize(width: number, height: number) {
      viewportW = Math.max(200, Math.floor(width));
      viewportH = Math.max(160, Math.floor(height));
      compactMode = viewportW < 768;
      const maxDpr = compactMode ? 1.5 : 2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
      camera.fov = getTargetFov(activeZone, compactMode);
      renderer.setSize(viewportW, viewportH, false);
      camera.aspect = viewportW / viewportH;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderFrame(performance.now());
    },
    dispose() {
      disposed = true;
      stopLoop();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      for (const z of zones) z.disposeExtras?.();
      disposeObject3D(scene);
      floorTex.dispose();
      contactTex.dispose();
      envTex.dispose();
    },
  };
}
