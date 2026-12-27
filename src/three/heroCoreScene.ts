import * as THREE from 'three';
import {
  computeHeroCameraTarget,
  computeOrbitalPoint,
} from './sceneMath';
import {
  createContactShadowTexture,
  createFresnelCoreMaterial,
  createStudioEnvironment,
  disposeObject3D,
} from './webglUtils';

export interface SceneController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (
    delta: number,
    elapsed: number,
    pointer: { x: number; y: number },
    scrollProgress: number,
  ) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

export function buildHeroCoreScene(
  renderer: THREE.WebGLRenderer,
  isCompact: boolean,
): SceneController {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070a, 0.055);
  const envTex = createStudioEnvironment(renderer);
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0.35, isCompact ? 9.2 : 8.5);

  // Studio 3-point warm/cool lighting contrast
  const hemi = new THREE.HemisphereLight(0x8be9fd, 0x0c1320, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xf6f9fc, 2.2);
  keyLight.position.set(5.5, 6.5, 5.5);
  scene.add(keyLight);

  const mintRim = new THREE.PointLight(0x2dd4bf, 18, 16, 1.7);
  mintRim.position.set(-4.2, 2.2, 3.2);
  scene.add(mintRim);

  const violetRim = new THREE.PointLight(0x8b5cf6, 9, 14, 1.8);
  violetRim.position.set(3.8, -2.4, -2.5);
  scene.add(violetRim);

  const root = new THREE.Group();
  scene.add(root);

  // 1. Central Intelligent Engineering Core (multi-part composite)
  const coreGroup = new THREE.Group();
  root.add(coreGroup);

  const metalDark = new THREE.MeshStandardMaterial({
    color: 0x1a2430,
    metalness: 0.9,
    roughness: 0.24,
  });
  const metalBrushed = new THREE.MeshStandardMaterial({
    color: 0x5c6d80,
    metalness: 0.92,
    roughness: 0.18,
  });
  const mintEmissive = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.4,
  });
  const cyanEmissive = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.4,
  });

  // Inner GLSL Fresnel energy core
  const innerShaderMat = createFresnelCoreMaterial('#2dd4bf', '#38bdf8', 0.92);
  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 2),
    innerShaderMat,
  );
  coreGroup.add(innerCore);

  // Machined inner faceted armature wireframe cage
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const coreCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.18, 1),
    wireMat,
  );
  coreGroup.add(coreCage);

  // Outer translucent precision bezel shell (depthWrite false for crisp internals)
  const glassShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.26, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x99f6e4,
      transparent: true,
      opacity: 0.11,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1,
      depthWrite: false,
    }),
  );
  glassShell.renderOrder = 3;
  coreGroup.add(glassShell);

  // Equatorial machined collar ring with notches
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.036, 16, 72),
    metalBrushed,
  );
  collar.rotation.x = Math.PI / 2;
  coreGroup.add(collar);

  // 2. Three Counter-Rotating Precision Orbital Rings
  const ringConfigs = [
    { radius: 2.02, tube: 0.022, tiltX: 0.45, tiltZ: 0.22, mat: metalBrushed },
    { radius: 2.48, tube: 0.018, tiltX: -0.58, tiltZ: 0.65, mat: metalDark },
    { radius: 2.86, tube: 0.014, tiltX: 1.08, tiltZ: -0.4, mat: metalBrushed },
  ];

  const ringGroups: THREE.Group[] = [];
  for (const cfg of ringConfigs) {
    const g = new THREE.Group();
    g.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96),
      cfg.mat,
    );
    g.add(torus);

    // Subtle accent beacon node seated flush on ring
    const accent = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 12),
      mintEmissive,
    );
    accent.position.set(cfg.radius, 0, 0);
    g.add(accent);

    root.add(g);
    ringGroups.push(g);
  }

  // 3. Four Connected System-Layer Nodes (UI, API, AI, IoT)
  const nodeConfigs = [
    { angle: 0.35, radius: 2.45, tiltX: 0.22, tiltZ: 0.12, mat: cyanEmissive },
    { angle: 2.05, radius: 2.38, tiltX: -0.35, tiltZ: 0.2, mat: mintEmissive },
    { angle: 3.65, radius: 2.55, tiltX: 0.3, tiltZ: -0.25, mat: mintEmissive },
    {
      angle: 5.2,
      radius: 2.3,
      tiltX: -0.25,
      tiltZ: -0.15,
      mat: new THREE.MeshStandardMaterial({
        color: 0xa78bfa,
        emissive: 0x8b5cf6,
        emissiveIntensity: 1.25,
        roughness: 0.25,
        metalness: 0.4,
      }),
    },
  ];

  const conduitMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.28,
  });

  const nodeAssemblies: THREE.Group[] = [];
  for (const nc of nodeConfigs) {
    const p = computeOrbitalPoint(nc.radius, nc.angle, nc.tiltX, nc.tiltZ);
    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(p.x, p.y, p.z);

    // Multi-part satellite housing
    const housing = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      metalDark,
    );
    const bezel = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.018, 10, 28),
      metalBrushed,
    );
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), nc.mat);

    nodeGroup.add(housing, bezel, lens);
    root.add(nodeGroup);
    nodeAssemblies.push(nodeGroup);

    // Curved energy conduit from core perimeter to satellite node
    const mid = new THREE.Vector3(p.x * 0.52, p.y * 0.52 + 0.38, p.z * 0.52);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(p.x * 0.45, p.y * 0.45, p.z * 0.45),
      mid,
      new THREE.Vector3(p.x, p.y, p.z),
    );
    const conduit = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.012, 8, false),
      conduitMat,
    );
    root.add(conduit);
  }

  // 4. Instanced Orbital Particle Stream
  const particleCount = isCompact ? 56 : 128;
  const particleGeo = new THREE.SphereGeometry(0.032, 8, 6);
  const particleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
  });
  const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
  particles.frustumCulled = false;

  const particleMeta = Array.from({ length: particleCount }, (_, i) => {
    const ringChoice = i % 3;
    const baseRadius = ringChoice === 0 ? 2.02 : ringChoice === 1 ? 2.48 : 2.95;
    const paletteHex =
      i % 7 === 0 ? 0xa78bfa : i % 3 === 0 ? 0x22d3ee : 0x2dd4bf;
    _tempColor.setHex(paletteHex);
    particles.setColorAt(i, _tempColor);
    return {
      radius: baseRadius + ((i * 17) % 10 - 5) * 0.06,
      speed: (ringChoice === 1 ? -1 : 1) * (0.14 + (i % 5) * 0.025),
      offset: (i / particleCount) * Math.PI * 2,
      tiltX: ringChoice === 0 ? 0.45 : ringChoice === 1 ? -0.58 : 1.08,
      tiltZ: ringChoice === 0 ? 0.22 : ringChoice === 1 ? 0.65 : -0.4,
      scale: 0.55 + ((i * 13) % 7) * 0.14,
    };
  });
  if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
  root.add(particles);

  // 5. Grounding Contact Glow Disc beneath core
  const contactTex = createContactShadowTexture();
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 48),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -2.45;
  scene.add(shadowDisc);

  return {
    scene,
    camera,
    update(delta, elapsed, pointer, scrollProgress) {
      innerShaderMat.uniforms.uTime.value = elapsed;

      // Subtle core breathing & rotation
      coreGroup.rotation.y = elapsed * 0.18;
      coreCage.rotation.x = -elapsed * 0.14;
      coreCage.rotation.z = elapsed * 0.09;

      // Counter-rotating orbital rings
      ringGroups[0].rotation.z = 0.22 + elapsed * 0.16;
      ringGroups[1].rotation.y = elapsed * -0.11;
      ringGroups[2].rotation.z = -0.4 + elapsed * 0.09;

      // Update instanced orbital particles without allocating vectors
      for (let i = 0; i < particleCount; i++) {
        const pm = particleMeta[i];
        const pos = computeOrbitalPoint(
          pm.radius,
          pm.offset + elapsed * pm.speed,
          pm.tiltX,
          pm.tiltZ,
        );
        _dummy.position.set(pos.x, pos.y, pos.z);
        _dummy.scale.setScalar(pm.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      // Spin satellite micro-assemblies
      for (let i = 0; i < nodeAssemblies.length; i++) {
        nodeAssemblies[i].rotation.y = elapsed * (0.45 + i * 0.1);
        nodeAssemblies[i].rotation.x = Math.sin(elapsed * 0.7 + i) * 0.2;
      }

      // Smooth damped pointer & scroll-linked camera composition
      const target = computeHeroCameraTarget(
        scrollProgress,
        pointer.x,
        pointer.y,
        isCompact,
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, 3.8, delta);
      camera.lookAt(0, -scrollProgress * 0.25, 0);

      root.rotation.y = THREE.MathUtils.damp(
        root.rotation.y,
        pointer.x * 0.22 + scrollProgress * 0.85,
        3.5,
        delta,
      );
      root.rotation.x = THREE.MathUtils.damp(
        root.rotation.x,
        -pointer.y * 0.12 + scrollProgress * 0.24,
        3.5,
        delta,
      );
    },
    dispose() {
      disposeObject3D(scene);
      contactTex.dispose();
      envTex.dispose();
    },
  };
}
