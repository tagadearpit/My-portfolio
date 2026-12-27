import * as THREE from 'three';
import { computeLayerElevation, computeOrbitalPoint, computeServoAngles } from './sceneMath';
import { FLOOR_Y, UNIVERSE_ZONES, type UniverseZoneId } from './universeMath';
import {
  createFresnelCoreMaterial,
  createOledScreenTexture,
  createPcbTraceTexture,
} from './webglUtils';

export interface ZoneUpdateContext {
  delta: number;
  elapsed: number;
  activeZone: UniverseZoneId;
  hoveredZone: UniverseZoneId | null;
  hoveredHotspot: string | null;
  selectedHotspotId: string | null;
  activeLayerIndex: number;
}

export interface BuiltZone {
  id: UniverseZoneId;
  group: THREE.Group;
  ringHighlightMat: THREE.MeshBasicMaterial;
  hitProxy: THREE.Mesh;
  update: (ctx: ZoneUpdateContext) => void;
  disposeExtras?: () => void;
}

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();
const _tmpPos = new THREE.Vector3();
const _tmpNext = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _tangent = new THREE.Vector3();

function createZonePlinth(
  radius: number,
  accentHex: string,
  contactTex: THREE.CanvasTexture,
  localAnchorY: number,
): { group: THREE.Group; ringHighlightMat: THREE.MeshBasicMaterial } {
  const g = new THREE.Group();
  const baseY = FLOOR_Y - localAnchorY;

  const daisMat = new THREE.MeshStandardMaterial({
    color: 0x090d14,
    metalness: 0.58,
    roughness: 0.56,
    envMapIntensity: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x3b4859,
    metalness: 0.9,
    roughness: 0.24,
    envMapIntensity: 0.95,
  });
  const ringHighlightMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.34,
  });

  // Grounded primary architectural disc seated flush on FLOOR_Y
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.35, 0.24, 48),
    daisMat,
  );
  plinth.position.y = baseY + 0.12;

  const bevelRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.036, 12, 64),
    trimMat,
  );
  bevelRing.rotation.x = Math.PI / 2;
  bevelRing.position.y = baseY + 0.24;

  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.26, 0.024, 10, 64),
    ringHighlightMat,
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = baseY + 0.045;

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 1.52, 40),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = baseY + 0.015;

  g.add(plinth, bevelRing, glowRing, shadow);
  return { group: g, ringHighlightMat };
}

function createHitProxy(
  radius: number,
  zoneId: UniverseZoneId,
  localCenterY = 0.2,
): THREE.Mesh {
  const proxy = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 12, 10),
    new THREE.MeshBasicMaterial({
      visible: false,
    }),
  );
  proxy.position.y = localCenterY;
  proxy.userData = { kind: 'zone', zoneId };
  return proxy;
}

export function buildEntryCoreZone(
  contactTex: THREE.CanvasTexture,
  isCompact: boolean,
): BuiltZone {
  const spec = UNIVERSE_ZONES.entry;
  const group = new THREE.Group();
  group.position.set(spec.anchor.x, spec.anchor.y, spec.anchor.z);

  const plinth = createZonePlinth(3.6, spec.accentHex, contactTex, spec.anchor.y);
  group.add(plinth.group);

  const metalDark = new THREE.MeshStandardMaterial({
    color: 0x161f2b,
    metalness: 0.9,
    roughness: 0.24,
  });
  const metalBrushed = new THREE.MeshStandardMaterial({
    color: 0x6c7d92,
    metalness: 0.94,
    roughness: 0.18,
  });
  const mintEmissive = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.35,
  });

  const coreGroup = new THREE.Group();
  group.add(coreGroup);

  const innerShaderMat = createFresnelCoreMaterial('#2dd4bf', '#38bdf8', 0.92);
  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, isCompact ? 1 : 2),
    innerShaderMat,
  );
  coreGroup.add(innerCore);

  const coreCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.24, 1),
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    }),
  );
  coreGroup.add(coreCage);

  const glassShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.34, isCompact ? 20 : 32, isCompact ? 14 : 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x99f6e4,
      transparent: true,
      opacity: 0.1,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1,
      depthWrite: false,
    }),
  );
  glassShell.renderOrder = 3;
  coreGroup.add(glassShell);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.04, 12, isCompact ? 48 : 72),
    metalBrushed,
  );
  collar.rotation.x = Math.PI / 2;
  coreGroup.add(collar);

  const ringSegs = isCompact ? 52 : 88;
  const ringConfigs = [
    { radius: 2.1, tube: 0.024, tiltX: 0.45, tiltZ: 0.22, mat: metalBrushed },
    { radius: 2.58, tube: 0.02, tiltX: -0.58, tiltZ: 0.65, mat: metalDark },
    { radius: 2.98, tube: 0.016, tiltX: 1.08, tiltZ: -0.4, mat: metalBrushed },
  ];
  const ringGroups: THREE.Group[] = [];
  for (const cfg of ringConfigs) {
    const g = new THREE.Group();
    g.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, ringSegs), cfg.mat));
    const accent = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), mintEmissive);
    accent.position.set(cfg.radius, 0, 0);
    g.add(accent);
    group.add(g);
    ringGroups.push(g);
  }

  // Satellite portal nodes with independent emissive lens & conduit feedback
  const portalColors = [0x8b5cf6, 0x22d3ee, 0x2dd4bf, 0x38bdf8];
  const satellites: Array<{
    group: THREE.Group;
    lensMat: THREE.MeshStandardMaterial;
    conduitMat: THREE.MeshBasicMaterial;
  }> = [];

  spec.hotspots.forEach((hs, i) => {
    const sg = new THREE.Group();
    sg.position.set(hs.localPos.x, hs.localPos.y, hs.localPos.z);

    const lensMat = new THREE.MeshStandardMaterial({
      color: portalColors[i % portalColors.length],
      emissive: portalColors[i % portalColors.length],
      emissiveIntensity: 1.1,
      roughness: 0.24,
      metalness: 0.35,
    });
    const housing = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), metalDark);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 24), metalBrushed);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), lensMat);
    sg.add(housing, bezel, lens);
    group.add(sg);

    const conduitMat = new THREE.MeshBasicMaterial({
      color: portalColors[i % portalColors.length],
      transparent: true,
      opacity: 0.22,
    });
    const mid = new THREE.Vector3(
      hs.localPos.x * 0.52,
      hs.localPos.y * 0.52 + 0.35,
      hs.localPos.z * 0.52,
    );
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(hs.localPos.x * 0.42, hs.localPos.y * 0.42, hs.localPos.z * 0.42),
      mid,
      new THREE.Vector3(hs.localPos.x, hs.localPos.y, hs.localPos.z),
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.014, 6, false), conduitMat));
    satellites.push({ group: sg, lensMat, conduitMat });
  });

  // Instanced orbital particle stream
  const particleCount = isCompact ? 48 : 112;
  const particles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.034, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 }),
    particleCount,
  );
  particles.frustumCulled = false;

  const pMeta = Array.from({ length: particleCount }, (_, i) => {
    const ringChoice = i % 3;
    const hex = i % 7 === 0 ? 0xa78bfa : i % 3 === 0 ? 0x22d3ee : 0x2dd4bf;
    _tempColor.setHex(hex);
    particles.setColorAt(i, _tempColor);
    return {
      radius: (ringChoice === 0 ? 2.1 : ringChoice === 1 ? 2.58 : 3.05) + ((i * 17) % 10 - 5) * 0.055,
      speed: (ringChoice === 1 ? -1 : 1) * (0.14 + (i % 5) * 0.024),
      offset: (i / particleCount) * Math.PI * 2,
      tiltX: ringChoice === 0 ? 0.45 : ringChoice === 1 ? -0.58 : 1.08,
      tiltZ: ringChoice === 0 ? 0.22 : ringChoice === 1 ? 0.65 : -0.4,
      scale: 0.52 + ((i * 13) % 7) * 0.14,
    };
  });
  if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
  group.add(particles);

  const hitProxy = createHitProxy(3.3, 'entry', 0.1);
  group.add(hitProxy);

  return {
    id: 'entry',
    group,
    ringHighlightMat: plinth.ringHighlightMat,
    hitProxy,
    update(ctx) {
      innerShaderMat.uniforms.uTime.value = ctx.elapsed;
      innerShaderMat.uniforms.uFocus.value = THREE.MathUtils.damp(
        innerShaderMat.uniforms.uFocus.value,
        ctx.activeZone === 'entry' ? 0.35 : 0,
        5,
        ctx.delta,
      );
      coreGroup.rotation.y = ctx.elapsed * 0.18;
      coreCage.rotation.x = -ctx.elapsed * 0.13;
      coreCage.rotation.z = ctx.elapsed * 0.09;

      ringGroups[0].rotation.z = 0.22 + ctx.elapsed * 0.15;
      ringGroups[1].rotation.y = ctx.elapsed * -0.1;
      ringGroups[2].rotation.z = -0.4 + ctx.elapsed * 0.08;

      for (let i = 0; i < particleCount; i++) {
        const pm = pMeta[i];
        const pos = computeOrbitalPoint(pm.radius, pm.offset + ctx.elapsed * pm.speed, pm.tiltX, pm.tiltZ);
        _dummy.position.set(pos.x, pos.y, pos.z);
        _dummy.scale.setScalar(pm.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < satellites.length; i++) {
        const sat = satellites[i];
        const hsId = spec.hotspots[i].id;
        const isActive =
          ctx.hoveredHotspot === hsId || (ctx.activeZone === 'entry' && ctx.selectedHotspotId === hsId);
        sat.group.rotation.y = ctx.elapsed * (0.45 + i * 0.09);
        const s = THREE.MathUtils.damp(sat.group.scale.x, isActive ? 1.32 : 1, 7, ctx.delta);
        sat.group.scale.setScalar(s);
        sat.lensMat.emissiveIntensity = THREE.MathUtils.damp(
          sat.lensMat.emissiveIntensity,
          isActive ? 2.2 + Math.sin(ctx.elapsed * 4) * 0.35 : 1.0,
          7,
          ctx.delta,
        );
        sat.conduitMat.opacity = THREE.MathUtils.damp(
          sat.conduitMat.opacity,
          isActive ? 0.68 : 0.2,
          7,
          ctx.delta,
        );
      }

      const targetOpacity = ctx.activeZone === 'entry' ? 0.8 : ctx.hoveredZone === 'entry' ? 0.92 : 0.28;
      plinth.ringHighlightMat.opacity = THREE.MathUtils.damp(
        plinth.ringHighlightMat.opacity,
        targetOpacity,
        6,
        ctx.delta,
      );
    },
  };
}

export function buildMonikaZone(
  contactTex: THREE.CanvasTexture,
  isCompact: boolean,
): BuiltZone {
  const spec = UNIVERSE_ZONES['monika-ai'];
  const group = new THREE.Group();
  group.position.set(spec.anchor.x, spec.anchor.y, spec.anchor.z);

  const plinth = createZonePlinth(3.3, spec.accentHex, contactTex, spec.anchor.y);
  group.add(plinth.group);

  // Dual-Path Core: Fresnel outer sphere + counter-rotating neural inner lattice
  const shaderMat = createFresnelCoreMaterial('#8b5cf6', '#2dd4bf', 0.94);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, isCompact ? 1 : 2), shaderMat);
  group.add(core);

  const innerNeuralMat = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  const innerLattice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.56, 1), innerNeuralMat);
  group.add(innerLattice);

  const outerCageMat = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
  });
  const outerCage = new THREE.Mesh(new THREE.OctahedronGeometry(1.22, 1), outerCageMat);
  group.add(outerCage);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x455469,
    metalness: 0.92,
    roughness: 0.2,
  });
  const nodeTealMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.3,
  });
  const nodeVioletMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x8b5cf6,
    emissiveIntensity: 1.0,
    roughness: 0.25,
    metalness: 0.35,
  });

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.62, 0.025, 10, isCompact ? 42 : 64),
    metalMat,
  );
  ring1.rotation.x = 1.05;
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.12, 0.018, 10, isCompact ? 42 : 64),
    metalMat,
  );
  ring2.rotation.set(-0.7, 0.4, 0.3);
  group.add(ring1, ring2);

  // Dynamic tether line geometry linking every memory crystal back to the core
  const memoryCount = 8;
  const tetherPositions = new Float32Array(memoryCount * 2 * 3);
  const tetherGeo = new THREE.BufferGeometry();
  tetherGeo.setAttribute('position', new THREE.BufferAttribute(tetherPositions, 3));
  const tetherMat = new THREE.LineBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.28,
  });
  const tethers = new THREE.LineSegments(tetherGeo, tetherMat);
  group.add(tethers);

  // Orbiting persistent memory nodes with faceted bezels
  const memoryNodes = Array.from({ length: memoryCount }, (_, i) => {
    const ng = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.OctahedronGeometry(i % 2 === 0 ? 0.19 : 0.15, 0),
      i % 2 === 0 ? nodeTealMat : nodeVioletMat,
    );
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.014, 8, 20), metalMat);
    const innerPin = new THREE.Mesh(
      new THREE.TorusGeometry(0.26, 0.014, 8, 20),
      metalMat,
    );
    innerPin.rotation.y = Math.PI / 2;
    ng.add(body, frame, innerPin);
    group.add(ng);
    return {
      group: ng,
      radius: i % 2 === 0 ? 1.78 : 2.34,
      angle: (i / memoryCount) * Math.PI * 2,
      tiltX: (i % 3 - 1) * 0.48,
      tiltZ: (i % 2 === 0 ? 1 : -1) * 0.25,
      speed: 0.2 + (i % 3) * 0.055,
    };
  });

  // Multimodal instanced data stream
  const streamCount = isCompact ? 28 : 60;
  const streamMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.032, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xc4b5fd }),
    streamCount,
  );
  streamMesh.frustumCulled = false;
  group.add(streamMesh);

  // Security pedestal spine & glowing shield collar (highlights on 'monika-auth')
  const authBaseY = FLOOR_Y - spec.anchor.y;
  const pylon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.46, 1.55, 20),
    new THREE.MeshStandardMaterial({ color: 0x111722, metalness: 0.85, roughness: 0.34 }),
  );
  pylon.position.y = authBaseY + 0.98;
  group.add(pylon);

  const authRingMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.5,
    metalness: 0.6,
    roughness: 0.24,
  });
  const authShieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.036, 12, 48),
    authRingMat,
  );
  authShieldRing.rotation.x = Math.PI / 2;
  authShieldRing.position.y = authBaseY + 0.36;
  group.add(authShieldRing);

  const authInnerCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.024, 10, 32),
    authRingMat,
  );
  authInnerCollar.rotation.x = Math.PI / 2;
  authInnerCollar.position.y = authBaseY + 1.15;
  group.add(authInnerCollar);

  const hitProxy = createHitProxy(3.1, 'monika-ai', 0.2);
  group.add(hitProxy);

  return {
    id: 'monika-ai',
    group,
    ringHighlightMat: plinth.ringHighlightMat,
    hitProxy,
    update(ctx) {
      const sel = ctx.activeZone === 'monika-ai' ? ctx.selectedHotspotId : null;
      const coreFocused = sel === 'monika-core' || ctx.hoveredHotspot === 'monika-core';
      const memFocused = sel === 'monika-memory' || ctx.hoveredHotspot === 'monika-memory';
      const authFocused = sel === 'monika-auth' || ctx.hoveredHotspot === 'monika-auth';

      shaderMat.uniforms.uTime.value = ctx.elapsed;
      shaderMat.uniforms.uFocus.value = THREE.MathUtils.damp(
        shaderMat.uniforms.uFocus.value,
        coreFocused ? 1 : 0,
        6,
        ctx.delta,
      );

      core.rotation.y = ctx.elapsed * (coreFocused ? 0.42 : 0.24);
      const coreScale = THREE.MathUtils.damp(core.scale.x, coreFocused ? 1.1 : 1, 6, ctx.delta);
      core.scale.setScalar(coreScale);
      innerLattice.rotation.x = -ctx.elapsed * 0.4;
      innerLattice.rotation.z = ctx.elapsed * 0.32;
      innerNeuralMat.opacity = THREE.MathUtils.damp(
        innerNeuralMat.opacity,
        coreFocused ? 0.68 : 0.28,
        6,
        ctx.delta,
      );
      outerCage.rotation.y = -ctx.elapsed * 0.14;
      outerCageMat.opacity = THREE.MathUtils.damp(
        outerCageMat.opacity,
        coreFocused ? 0.36 : 0.14,
        6,
        ctx.delta,
      );

      ring1.rotation.z = ctx.elapsed * 0.16;
      ring2.rotation.z = -ctx.elapsed * 0.11;

      const tArr = tetherGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < memoryNodes.length; i++) {
        const mn = memoryNodes[i];
        const p = computeOrbitalPoint(mn.radius, mn.angle + ctx.elapsed * mn.speed, mn.tiltX, mn.tiltZ);
        mn.group.position.set(p.x, p.y, p.z);
        mn.group.rotation.y = ctx.elapsed * 0.55;
        const nScale = THREE.MathUtils.damp(
          mn.group.scale.x,
          memFocused ? 1.28 + Math.sin(ctx.elapsed * 4 + i) * 0.08 : 1,
          7,
          ctx.delta,
        );
        mn.group.scale.setScalar(nScale);

        const base = i * 6;
        tArr[base] = 0;
        tArr[base + 1] = 0;
        tArr[base + 2] = 0;
        tArr[base + 3] = p.x;
        tArr[base + 4] = p.y;
        tArr[base + 5] = p.z;
      }
      tetherGeo.attributes.position.needsUpdate = true;

      nodeTealMat.emissiveIntensity = THREE.MathUtils.damp(
        nodeTealMat.emissiveIntensity,
        memFocused ? 2.1 : 0.9,
        6,
        ctx.delta,
      );
      nodeVioletMat.emissiveIntensity = THREE.MathUtils.damp(
        nodeVioletMat.emissiveIntensity,
        memFocused ? 2.15 : 0.95,
        6,
        ctx.delta,
      );
      tetherMat.opacity = THREE.MathUtils.damp(tetherMat.opacity, memFocused ? 0.72 : 0.24, 6, ctx.delta);

      for (let i = 0; i < streamCount; i++) {
        const p = computeOrbitalPoint(
          1.48 + (i % 3) * 0.36,
          (i / streamCount) * Math.PI * 2 + ctx.elapsed * (coreFocused ? 0.45 : 0.3),
          0.65,
          -0.25,
        );
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.scale.setScalar(0.68 + (i % 4) * 0.18);
        _dummy.updateMatrix();
        streamMesh.setMatrixAt(i, _dummy.matrix);
      }
      streamMesh.instanceMatrix.needsUpdate = true;

      authRingMat.emissiveIntensity = THREE.MathUtils.damp(
        authRingMat.emissiveIntensity,
        authFocused ? 2.25 + Math.sin(ctx.elapsed * 4.2) * 0.35 : 0.48,
        6,
        ctx.delta,
      );
      const shieldScale = THREE.MathUtils.damp(
        authShieldRing.scale.x,
        authFocused ? 1.18 : 1,
        6,
        ctx.delta,
      );
      authShieldRing.scale.set(shieldScale, shieldScale, 1);

      const targetOpacity =
        ctx.activeZone === 'monika-ai' ? 0.85 : ctx.hoveredZone === 'monika-ai' ? 0.92 : 0.3;
      plinth.ringHighlightMat.opacity = THREE.MathUtils.damp(
        plinth.ringHighlightMat.opacity,
        targetOpacity,
        6,
        ctx.delta,
      );
    },
  };
}

export function buildNeosisZone(
  contactTex: THREE.CanvasTexture,
  isCompact: boolean,
): BuiltZone {
  const spec = UNIVERSE_ZONES.neosis;
  const group = new THREE.Group();
  group.position.set(spec.anchor.x, spec.anchor.y, spec.anchor.z);

  const plinth = createZonePlinth(3.4, spec.accentHex, contactTex, spec.anchor.y);
  group.add(plinth.group);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x131b27,
    metalness: 0.84,
    roughness: 0.36,
  });
  const brushedMat = new THREE.MeshStandardMaterial({
    color: 0x718399,
    metalness: 0.94,
    roughness: 0.2,
  });
  const leftAccentMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.2,
    roughness: 0.24,
  });
  const rightAccentMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.2,
    roughness: 0.24,
  });

  const baseY = FLOOR_Y - spec.anchor.y + 0.24;

  function makeTower(x: number, accentMat: THREE.MeshStandardMaterial): {
    group: THREE.Group;
    beacon: THREE.Mesh;
  } {
    const t = new THREE.Group();
    t.position.set(x, baseY, 0);

    // Octagonal rack base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.32, 8), chassisMat);
    base.position.y = 0.16;

    // Tapered metallic mast core
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.42, 2.28, 12), brushedMat);
    col.position.y = 1.4;

    // Three rack status blade bands giving unmistakable infrastructure silhouette
    for (let b = 0; b < 3; b++) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.41 - b * 0.04, 0.022, 8, 24),
        accentMat,
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.72 + b * 0.56;
      t.add(band);
    }

    // 4 vertical antenna stabilizer fins
    for (let f = 0; f < 4; f++) {
      const ang = (f / 4) * Math.PI * 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.55, 0.22), chassisMat);
      fin.position.set(Math.cos(ang) * 0.34, 1.22, Math.sin(ang) * 0.34);
      fin.rotation.y = -ang;
      t.add(fin);
    }

    // Dish collar + rotating transceiver beacon crystal
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.036, 10, 32), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 2.6;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), accentMat);
    beacon.position.y = 2.66;

    t.add(base, col, collar, beacon);
    return { group: t, beacon };
  }

  const leftTower = makeTower(-1.85, leftAccentMat);
  const rightTower = makeTower(1.85, rightAccentMat);
  group.add(leftTower.group, rightTower.group);

  // Outer mesh relay ring with 6 small satellite relay pins
  const relayRingGroup = new THREE.Group();
  relayRingGroup.position.y = 0.65;
  const relayRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.98, 0.018, 8, isCompact ? 36 : 64),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.22 }),
  );
  relayRing.rotation.x = Math.PI / 2;
  relayRingGroup.add(relayRing);
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2;
    const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), rightAccentMat);
    pin.position.set(Math.cos(a) * 1.98, 0, Math.sin(a) * 1.98);
    relayRingGroup.add(pin);
  }
  group.add(relayRingGroup);

  const curves = [
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.55, 0.45, 0),
      new THREE.Vector3(-0.6, 1.9, 0.78),
      new THREE.Vector3(0.6, 1.9, -0.78),
      new THREE.Vector3(1.55, 0.45, 0),
    ),
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.55, 0.45, 0),
      new THREE.Vector3(-0.5, -0.45, -0.85),
      new THREE.Vector3(0.5, -0.45, 0.85),
      new THREE.Vector3(1.55, 0.45, 0),
    ),
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.55, 0.45, 0),
      new THREE.Vector3(-0.4, 1.05, -0.45),
      new THREE.Vector3(0.4, 0.05, 0.45),
      new THREE.Vector3(1.55, 0.45, 0),
    ),
  ];
  const conduitMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.34,
  });
  for (const c of curves) {
    group.add(new THREE.Mesh(new THREE.TubeGeometry(c, isCompact ? 24 : 38, 0.022, 8, false), conduitMat));
  }

  // Oriented elongated packet capsules communicating direction of traffic clearly
  const perCurve = isCompact ? 4 : 6;
  const packetsMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
  const packets = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.05, 0.14, 4, 8),
    packetsMat,
    curves.length * perCurve,
  );
  packets.frustumCulled = false;
  group.add(packets);

  const hitProxy = createHitProxy(3.2, 'neosis', 0.3);
  group.add(hitProxy);

  return {
    id: 'neosis',
    group,
    ringHighlightMat: plinth.ringHighlightMat,
    hitProxy,
    update(ctx) {
      const sel = ctx.activeZone === 'neosis' ? ctx.selectedHotspotId : null;
      const stompFocused = sel === 'neosis-stomp' || ctx.hoveredHotspot === 'neosis-stomp';
      const secFocused = sel === 'neosis-security' || ctx.hoveredHotspot === 'neosis-security';
      const gridFocused = sel === 'neosis-gridfs' || ctx.hoveredHotspot === 'neosis-gridfs';

      leftTower.beacon.rotation.y = ctx.elapsed * (secFocused ? 1.8 : 0.85);
      rightTower.beacon.rotation.y = -ctx.elapsed * (gridFocused ? 1.8 : 0.85);
      relayRingGroup.rotation.y = ctx.elapsed * 0.12;

      leftAccentMat.emissiveIntensity = THREE.MathUtils.damp(
        leftAccentMat.emissiveIntensity,
        secFocused ? 2.4 + Math.sin(ctx.elapsed * 4.2) * 0.35 : 1.05,
        6,
        ctx.delta,
      );
      rightAccentMat.emissiveIntensity = THREE.MathUtils.damp(
        rightAccentMat.emissiveIntensity,
        gridFocused ? 2.4 + Math.sin(ctx.elapsed * 4.2) * 0.35 : 1.05,
        6,
        ctx.delta,
      );
      conduitMat.opacity = THREE.MathUtils.damp(
        conduitMat.opacity,
        stompFocused ? 0.72 : 0.28,
        6,
        ctx.delta,
      );

      let idx = 0;
      const speedMul = stompFocused ? 0.44 : 0.26;
      for (let ci = 0; ci < curves.length; ci++) {
        const dir = ci === 1 ? -1 : 1;
        for (let pi = 0; pi < perCurve; pi++) {
          let t = (pi / perCurve + ctx.elapsed * speedMul * dir) % 1;
          if (t < 0) t += 1;
          curves[ci].getPoint(t, _tmpPos);
          curves[ci].getPoint(Math.min(1, Math.max(0, t + 0.02 * dir)), _tmpNext);
          _tangent.subVectors(_tmpNext, _tmpPos).normalize();
          _dummy.position.copy(_tmpPos);
          if (_tangent.lengthSq() > 0.001) {
            _dummy.quaternion.setFromUnitVectors(_upAxis, _tangent);
          }
          const sc = (stompFocused ? 1.15 : 0.88) + Math.sin(t * Math.PI) * 0.25;
          _dummy.scale.setScalar(sc);
          _dummy.updateMatrix();
          packets.setMatrixAt(idx++, _dummy.matrix);
        }
      }
      packets.instanceMatrix.needsUpdate = true;

      const targetOpacity =
        ctx.activeZone === 'neosis' ? 0.86 : ctx.hoveredZone === 'neosis' ? 0.94 : 0.3;
      plinth.ringHighlightMat.opacity = THREE.MathUtils.damp(
        plinth.ringHighlightMat.opacity,
        targetOpacity,
        6,
        ctx.delta,
      );
    },
  };
}

export function buildCandyRobotZone(
  renderer: THREE.WebGLRenderer,
  contactTex: THREE.CanvasTexture,
): BuiltZone {
  const spec = UNIVERSE_ZONES.candyrobot;
  const group = new THREE.Group();
  group.position.set(spec.anchor.x, spec.anchor.y, spec.anchor.z);

  const plinth = createZonePlinth(3.3, spec.accentHex, contactTex, spec.anchor.y);
  group.add(plinth.group);

  const baseY = FLOOR_Y - spec.anchor.y + 0.24;

  // Support bench elevating the PCB cleanly above the lab plinth
  const standMat = new THREE.MeshStandardMaterial({
    color: 0x0f151f,
    metalness: 0.72,
    roughness: 0.48,
  });
  const stand = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.5, 1.72), standMat);
  stand.position.y = baseY + 0.75;
  group.add(stand);

  const benchGroup = new THREE.Group();
  benchGroup.position.y = baseY + 1.58;
  group.add(benchGroup);

  const pcbTex = createPcbTraceTexture(renderer);
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(3.48, 0.16, 2.38),
    new THREE.MeshStandardMaterial({
      map: pcbTex,
      color: 0xcbd5e1,
      roughness: 0.56,
      metalness: 0.2,
    }),
  );
  benchGroup.add(pcb);

  const metalShield = new THREE.MeshStandardMaterial({
    color: 0x9aa9bb,
    metalness: 0.94,
    roughness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe5b96a,
    metalness: 0.92,
    roughness: 0.24,
  });
  const darkHousing = new THREE.MeshStandardMaterial({
    color: 0x161d28,
    metalness: 0.55,
    roughness: 0.46,
  });

  // 1. ESP32 module assembly (RF shield, ceramic antenna stub, LED, selection halo)
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 0.92), metalShield);
  shield.position.set(-0.92, 0.18, -0.38);
  benchGroup.add(shield);

  const shieldCap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.64), darkHousing);
  shieldCap.position.set(-0.92, 0.29, -0.38);
  benchGroup.add(shieldCap);

  const antennaStub = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.18), goldMat);
  antennaStub.position.set(-0.92, 0.12, -0.94);
  benchGroup.add(antennaStub);

  const espLedMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const espLed = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), espLedMat);
  espLed.position.set(-0.32, 0.14, -0.68);
  benchGroup.add(espLed);

  const espHaloMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.12,
  });
  const espHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.78, 32),
    espHaloMat,
  );
  espHalo.rotation.x = -Math.PI / 2;
  espHalo.position.set(-0.92, 0.095, -0.38);
  benchGroup.add(espHalo);

  // 2. Differentiated electronic components: USB-C port, capacitors, regulator IC
  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.42), metalShield);
  usbPort.position.set(-1.58, 0.16, 0.02);
  benchGroup.add(usbPort);

  for (const [cx, cz, h] of [
    [0.05, -0.68, 0.28],
    [0.28, -0.68, 0.22],
  ] as const) {
    const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, h, 16), darkHousing);
    capBody.position.set(cx, 0.08 + h / 2, cz);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 16), metalShield);
    capTop.position.set(cx, 0.08 + h, cz);
    benchGroup.add(capBody, capTop);
  }

  const regChip = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.28), darkHousing);
  regChip.position.set(0.16, 0.13, -0.18);
  benchGroup.add(regChip);

  // Dual black header bases + gold-tinted instanced pin strips
  for (const hz of [0.96, -0.96]) {
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.1, 0.12), darkHousing);
    headerBar.position.set(0.02, 0.13, hz);
    benchGroup.add(headerBar);
  }
  const pins = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.048, 0.26, 0.048),
    goldMat,
    20,
  );
  for (let i = 0; i < 10; i++) {
    _dummy.position.set(-1.2 + i * 0.27, 0.16, 0.96);
    _dummy.scale.setScalar(1);
    _dummy.updateMatrix();
    pins.setMatrixAt(i, _dummy.matrix);
    _dummy.position.set(-1.2 + i * 0.27, 0.16, -0.96);
    _dummy.updateMatrix();
    pins.setMatrixAt(i + 10, _dummy.matrix);
  }
  pins.instanceMatrix.needsUpdate = true;
  benchGroup.add(pins);

  // 3. Stylized 128x64 OLED display with corner standoffs & glowing highlight frame
  const oledFrame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 0.9), darkHousing);
  oledFrame.position.set(-0.65, 0.2, 0.48);
  benchGroup.add(oledFrame);

  const oledBorderMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.25,
  });
  const oledBorder = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.03, 0.94), oledBorderMat);
  oledBorder.position.set(-0.65, 0.31, 0.48);
  benchGroup.add(oledBorder);

  for (const [sx, sz] of [
    [-1.29, 0.11],
    [-0.01, 0.11],
    [-1.29, 0.85],
    [-0.01, 0.85],
  ]) {
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 10), goldMat);
    standoff.position.set(sx, 0.2, sz);
    benchGroup.add(standoff);
  }

  const oled = createOledScreenTexture(renderer);
  const oledGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 0.64),
    new THREE.MeshBasicMaterial({ map: oled.texture }),
  );
  oledGlass.rotation.x = -Math.PI / 2;
  oledGlass.position.set(-0.65, 0.335, 0.48);
  benchGroup.add(oledGlass);

  // 4. Upgraded 2-link Servo Arm Assembly (mounting ears, aluminum horn, bracket joints)
  const servoBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.44, 0.72), darkHousing);
  servoBase.position.set(0.95, 0.28, 0.16);
  benchGroup.add(servoBase);

  const mountFlange = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.48), metalShield);
  mountFlange.position.set(0.95, 0.12, 0.16);
  benchGroup.add(mountFlange);

  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.set(0.95, 0.54, 0.16);
  benchGroup.add(shoulderPivot);

  const servoJointMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.7,
    metalness: 0.65,
    roughness: 0.24,
  });

  const shoulderHorn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.32, 20),
    metalShield,
  );
  shoulderHorn.rotation.z = Math.PI / 2;
  shoulderPivot.add(shoulderHorn);

  const shoulderCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.38, 18),
    servoJointMat,
  );
  shoulderCap.rotation.z = Math.PI / 2;
  shoulderPivot.add(shoulderCap);

  const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 0.24), metalShield);
  upperArm.position.y = 0.46;
  shoulderPivot.add(upperArm);

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, 0.96, 0);
  shoulderPivot.add(elbowPivot);

  const elbowCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.28, 16), servoJointMat);
  elbowCap.rotation.z = Math.PI / 2;
  elbowPivot.add(elbowCap);

  const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.16), darkHousing);
  forearm.position.y = 0.38;
  elbowPivot.add(forearm);

  const tipSensorMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const tipSensor = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), tipSensorMat);
  tipSensor.position.y = 0.78;
  elbowPivot.add(tipSensor);

  // 5. Floating Cloud AI crystal + orbit ring + animated data arc
  const cloudMat = createFresnelCoreMaterial('#2dd4bf', '#38bdf8', 0.92);
  const cloudNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), cloudMat);
  cloudNode.position.set(-0.92, 1.98, -0.38);
  benchGroup.add(cloudNode);

  const cloudRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.016, 8, 32),
    metalShield,
  );
  cloudRing.position.set(-0.92, 1.98, -0.38);
  cloudRing.rotation.x = 1.1;
  benchGroup.add(cloudRing);

  const signalArc = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.92, 0.28, -0.38),
    new THREE.Vector3(-0.28, 1.15, -0.15),
    new THREE.Vector3(-0.92, 1.75, -0.38),
  );
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.42,
  });
  benchGroup.add(new THREE.Mesh(new THREE.TubeGeometry(signalArc, 24, 0.018, 8, false), arcMat));

  const arcDotCount = 5;
  const arcDots = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.042, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9 }),
    arcDotCount,
  );
  arcDots.frustumCulled = false;
  benchGroup.add(arcDots);

  let lastOledUpdate = -1;
  const hitProxy = createHitProxy(3.2, 'candyrobot', 0.35);
  group.add(hitProxy);

  return {
    id: 'candyrobot',
    group,
    ringHighlightMat: plinth.ringHighlightMat,
    hitProxy,
    update(ctx) {
      const sel = ctx.activeZone === 'candyrobot' ? ctx.selectedHotspotId : null;
      const espFocused = sel === 'candy-esp32' || ctx.hoveredHotspot === 'candy-esp32';
      const oledFocused = sel === 'candy-oled' || ctx.hoveredHotspot === 'candy-oled';
      const servoFocused = sel === 'candy-servo' || ctx.hoveredHotspot === 'candy-servo';
      const cloudFocused = sel === 'candy-cloud' || ctx.hoveredHotspot === 'candy-cloud';

      cloudMat.uniforms.uTime.value = ctx.elapsed;
      cloudMat.uniforms.uFocus.value = THREE.MathUtils.damp(
        cloudMat.uniforms.uFocus.value,
        cloudFocused ? 1 : 0,
        6,
        ctx.delta,
      );

      const angles = computeServoAngles(ctx.elapsed);
      shoulderPivot.rotation.z = angles.shoulder;
      elbowPivot.rotation.z = angles.elbow;

      cloudNode.rotation.y = ctx.elapsed * (cloudFocused ? 1.4 : 0.6);
      cloudNode.position.y = 1.98 + Math.sin(ctx.elapsed * 1.4) * 0.1;
      cloudRing.position.y = cloudNode.position.y;
      cloudRing.rotation.z = ctx.elapsed * 0.7;

      const cScale = THREE.MathUtils.damp(cloudNode.scale.x, cloudFocused ? 1.25 : 1, 6, ctx.delta);
      cloudNode.scale.setScalar(cScale);
      arcMat.opacity = THREE.MathUtils.damp(arcMat.opacity, cloudFocused ? 0.9 : 0.38, 6, ctx.delta);

      espHaloMat.opacity = THREE.MathUtils.damp(
        espHaloMat.opacity,
        espFocused ? 0.85 : 0.1,
        6,
        ctx.delta,
      );
      espLedMat.emissiveIntensity = THREE.MathUtils.damp(
        espLedMat.emissiveIntensity,
        espFocused ? 2.6 + Math.sin(ctx.elapsed * 6) * 0.5 : 1.1,
        6,
        ctx.delta,
      );

      oledBorderMat.opacity = THREE.MathUtils.damp(
        oledBorderMat.opacity,
        oledFocused ? 0.95 : 0.22,
        6,
        ctx.delta,
      );

      servoJointMat.emissiveIntensity = THREE.MathUtils.damp(
        servoJointMat.emissiveIntensity,
        servoFocused ? 2.3 + Math.sin(ctx.elapsed * 4.5) * 0.35 : 0.65,
        6,
        ctx.delta,
      );
      tipSensorMat.emissiveIntensity = THREE.MathUtils.damp(
        tipSensorMat.emissiveIntensity,
        servoFocused ? 2.5 : 1.25,
        6,
        ctx.delta,
      );

      for (let i = 0; i < arcDotCount; i++) {
        const t = (i / arcDotCount + ctx.elapsed * (cloudFocused ? 0.55 : 0.3)) % 1;
        signalArc.getPoint(t, _tmpPos);
        _dummy.position.copy(_tmpPos);
        _dummy.scale.setScalar(cloudFocused ? 1.25 : 0.85);
        _dummy.updateMatrix();
        arcDots.setMatrixAt(i, _dummy.matrix);
      }
      arcDots.instanceMatrix.needsUpdate = true;

      // Only redraw 2D OLED canvas when CandyRobot is visible up close
      const isFocusedView = ctx.activeZone === 'candyrobot';
      if (isFocusedView && ctx.elapsed - lastOledUpdate > 0.085) {
        const statusTag = oledFocused
          ? 'FOCUS: OLED DISPLAY'
          : espFocused
            ? 'FOCUS: ESP32 LOOP'
            : servoFocused
              ? 'FOCUS: SERVO ACTUATOR'
              : cloudFocused
                ? 'FOCUS: GEMINI BRIDGE'
                : 'AI LINK ACTIVE';
        oled.update(ctx.elapsed, statusTag);
        lastOledUpdate = ctx.elapsed;
      }

      const targetOpacity =
        ctx.activeZone === 'candyrobot' ? 0.88 : ctx.hoveredZone === 'candyrobot' ? 0.94 : 0.3;
      plinth.ringHighlightMat.opacity = THREE.MathUtils.damp(
        plinth.ringHighlightMat.opacity,
        targetOpacity,
        6,
        ctx.delta,
      );
    },
    disposeExtras() {
      oled.texture.dispose();
      pcbTex.dispose();
    },
  };
}

export function buildArchitectureZone(contactTex: THREE.CanvasTexture): BuiltZone {
  const spec = UNIVERSE_ZONES.architecture;
  const group = new THREE.Group();
  group.position.set(spec.anchor.x, spec.anchor.y, spec.anchor.z);

  const plinth = createZonePlinth(3.3, spec.accentHex, contactTex, spec.anchor.y);
  group.add(plinth.group);

  const stackGroup = new THREE.Group();
  group.add(stackGroup);

  const accents = [0x22d3ee, 0x2dd4bf, 0x38bdf8, 0x8b5cf6];
  const slabs: THREE.Group[] = [];

  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Group();
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x121923,
      metalness: 0.78,
      roughness: 0.3,
      emissive: accents[i],
      emissiveIntensity: i === 0 ? 0.22 : 0.02,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: accents[i],
      emissive: accents[i],
      emissiveIntensity: i === 0 ? 1.0 : 0.2,
      roughness: 0.22,
      metalness: 0.6,
    });

    const plate = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 2.25), plateMat);
    const railFront = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.036, 0.036), edgeMat);
    railFront.position.set(0, 0.1, 1.12);
    const railBack = railFront.clone();
    railBack.position.z = -1.12;
    const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 2.26), edgeMat);
    railLeft.position.set(-1.51, 0.1, 0);
    const railRight = railLeft.clone();
    railRight.position.x = 1.51;

    slab.userData = { plateMat, edgeMat, kind: 'hotspot', zoneId: 'architecture', layerIndex: i };
    slab.position.y = computeLayerElevation(i, 4, 0);
    slab.add(plate, railFront, railBack, railLeft, railRight);
    stackGroup.add(slab);
    slabs.push(slab);
  }

  // Vertical data conduit pillars anchoring into the dais
  const pillarMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.26,
  });
  const pillarTop = 1.6;
  const pillarBottom = FLOOR_Y - spec.anchor.y + 0.24;
  const pillarH = pillarTop - pillarBottom;
  for (const [cx, cz] of [
    [-1.18, -0.84],
    [1.18, -0.84],
    [-1.18, 0.84],
    [1.18, 0.84],
  ]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, pillarH, 8), pillarMat);
    p.position.set(cx, (pillarTop + pillarBottom) / 2, cz);
    stackGroup.add(p);
  }

  const hitProxy = createHitProxy(3.1, 'architecture', 0.15);
  group.add(hitProxy);

  return {
    id: 'architecture',
    group,
    ringHighlightMat: plinth.ringHighlightMat,
    hitProxy,
    update(ctx) {
      stackGroup.rotation.y = Math.sin(ctx.elapsed * 0.22) * 0.16;

      for (let i = 0; i < slabs.length; i++) {
        const slab = slabs[i];
        const targetY = computeLayerElevation(i, 4, ctx.activeLayerIndex);
        slab.position.y = THREE.MathUtils.damp(slab.position.y, targetY, 6, ctx.delta);
        const { plateMat, edgeMat } = slab.userData as {
          plateMat: THREE.MeshStandardMaterial;
          edgeMat: THREE.MeshStandardMaterial;
        };
        const isActive =
          i === ctx.activeLayerIndex ||
          (ctx.activeZone === 'architecture' && ctx.selectedHotspotId === `arch-${i}`);
        plateMat.emissiveIntensity = THREE.MathUtils.damp(
          plateMat.emissiveIntensity,
          isActive ? 0.3 : 0.02,
          6,
          ctx.delta,
        );
        edgeMat.emissiveIntensity = THREE.MathUtils.damp(
          edgeMat.emissiveIntensity,
          isActive ? 1.35 : 0.2,
          6,
          ctx.delta,
        );
        const scale = isActive ? 1.07 : 0.96;
        slab.scale.x = THREE.MathUtils.damp(slab.scale.x, scale, 6, ctx.delta);
        slab.scale.z = THREE.MathUtils.damp(slab.scale.z, scale, 6, ctx.delta);
      }

      const targetOpacity =
        ctx.activeZone === 'architecture' ? 0.86 : ctx.hoveredZone === 'architecture' ? 0.94 : 0.3;
      plinth.ringHighlightMat.opacity = THREE.MathUtils.damp(
        plinth.ringHighlightMat.opacity,
        targetOpacity,
        6,
        ctx.delta,
      );
    },
  };
}

export function buildContactZone(
  contactTex: THREE.CanvasTexture,
  isCompact: boolean,
): BuiltZone {
  const spec = UNIVERSE_ZONES.contact;
  const group = new THREE.Group();
  group.position.set(spec.anchor.x, spec.anchor.y, spec.anchor.z);

  const plinth = createZonePlinth(4.0, spec.accentHex, contactTex, spec.anchor.y);
  group.add(plinth.group);

  const baseY = FLOOR_Y - spec.anchor.y + 0.24;

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x4b5b6e,
    metalness: 0.92,
    roughness: 0.22,
  });
  const darkFrameMat = new THREE.MeshStandardMaterial({
    color: 0x121822,
    metalness: 0.8,
    roughness: 0.38,
  });
  const mintEmissive = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });

  // Monumental beveled comms portal arch seated flush on plinth
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.14, 14, isCompact ? 42 : 72, Math.PI),
    titaniumMat,
  );
  arch.position.y = baseY + 0.4;
  group.add(arch);

  const archGlow = new THREE.Mesh(
    new THREE.TorusGeometry(2.14, 0.032, 10, isCompact ? 42 : 64, Math.PI),
    mintEmissive,
  );
  archGlow.position.y = baseY + 0.4;
  group.add(archGlow);

  // Two side monolith pillars supporting the portal arch
  for (const sx of [-2.35, 2.35]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.95, 0.56), darkFrameMat);
    pillar.position.set(sx, baseY + 0.47, 0);
    group.add(pillar);
  }

  // Central rotating uplink terminal core
  const beaconMat = createFresnelCoreMaterial('#2dd4bf', '#8b5cf6', 0.9);
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 1), beaconMat);
  beacon.position.y = 0.55;
  group.add(beacon);

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.025, 10, isCompact ? 40 : 64),
    titaniumMat,
  );
  orbitRing.rotation.x = Math.PI * 0.42;
  orbitRing.position.y = 0.55;
  group.add(orbitRing);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.85, 1.45, 24),
    darkFrameMat,
  );
  pedestal.position.y = baseY + 0.72;
  group.add(pedestal);

  const hitProxy = createHitProxy(3.6, 'contact', 0.55);
  group.add(hitProxy);

  return {
    id: 'contact',
    group,
    ringHighlightMat: plinth.ringHighlightMat,
    hitProxy,
    update(ctx) {
      const focused =
        ctx.activeZone === 'contact' &&
        (ctx.selectedHotspotId === 'contact-uplink' || ctx.hoveredHotspot === 'contact-uplink');
      beaconMat.uniforms.uTime.value = ctx.elapsed;
      beaconMat.uniforms.uFocus.value = THREE.MathUtils.damp(
        beaconMat.uniforms.uFocus.value,
        focused ? 0.7 : 0,
        6,
        ctx.delta,
      );
      beacon.rotation.y = ctx.elapsed * 0.35;
      orbitRing.rotation.z = -ctx.elapsed * 0.25;
      orbitRing.rotation.y = ctx.elapsed * 0.14;
      mintEmissive.emissiveIntensity = THREE.MathUtils.damp(
        mintEmissive.emissiveIntensity,
        focused ? 1.8 : 1.05,
        6,
        ctx.delta,
      );

      const targetOpacity =
        ctx.activeZone === 'contact' ? 0.88 : ctx.hoveredZone === 'contact' ? 0.94 : 0.34;
      plinth.ringHighlightMat.opacity = THREE.MathUtils.damp(
        plinth.ringHighlightMat.opacity,
        targetOpacity,
        6,
        ctx.delta,
      );
    },
  };
}
