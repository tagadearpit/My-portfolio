import * as THREE from 'three';
import { computeLayerElevation } from './sceneMath';
import { createStudioEnvironment, disposeObject3D } from './webglUtils';

export interface LayersSceneController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  setActiveIndex: (index: number) => void;
  update: (delta: number, elapsed: number, pointer: { x: number; y: number }) => void;
  dispose: () => void;
}

export function buildLayersScene(renderer: THREE.WebGLRenderer): LayersSceneController {
  const scene = new THREE.Scene();
  const envTex = createStudioEnvironment(renderer);
  scene.environment = envTex;
  scene.fog = new THREE.FogExp2(0x0b0f14, 0.045);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(3.2, 2.35, 5.2);
  camera.lookAt(0, 0, 0);

  const hemi = new THREE.HemisphereLight(0xa5f3fc, 0x0b121c, 0.9);
  const key = new THREE.DirectionalLight(0xf8fafc, 2.0);
  key.position.set(4, 6, 4);
  const mint = new THREE.PointLight(0x2dd4bf, 12, 12, 1.8);
  mint.position.set(-3, 1.5, 2.5);
  scene.add(hemi, key, mint);

  const root = new THREE.Group();
  scene.add(root);

  const accents = [0x22d3ee, 0x2dd4bf, 0x38bdf8, 0x8b5cf6];
  const slabs: THREE.Group[] = [];
  let activeIndex = 0;

  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Group();
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x161f2b,
      metalness: 0.78,
      roughness: 0.28,
      emissive: accents[i],
      emissiveIntensity: i === 0 ? 0.22 : 0.02,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: accents[i],
      emissive: accents[i],
      emissiveIntensity: i === 0 ? 0.95 : 0.18,
      roughness: 0.22,
      metalness: 0.6,
    });

    const plate = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.1), plateMat);
    const railFront = new THREE.Mesh(new THREE.BoxGeometry(2.84, 0.032, 0.032), edgeMat);
    railFront.position.set(0, 0.09, 1.05);
    const railBack = railFront.clone();
    railBack.position.z = -1.05;
    const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 2.12), edgeMat);
    railLeft.position.set(-1.41, 0.09, 0);
    const railRight = railLeft.clone();
    railRight.position.x = 1.41;

    slab.userData = { plateMat, edgeMat };
    slab.position.y = computeLayerElevation(i, 4, activeIndex);
    slab.add(plate, railFront, railBack, railLeft, railRight);
    root.add(slab);
    slabs.push(slab);
  }

  // Four vertical data conduit pillars piercing through the stack
  const pillarMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.28,
  });
  const corners = [
    [-1.1, -0.78],
    [1.1, -0.78],
    [-1.1, 0.78],
    [1.1, 0.78],
  ];
  for (const [cx, cz] of corners) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3.2, 8), pillarMat);
    pillar.position.set(cx, 0, cz);
    root.add(pillar);
  }

  return {
    scene,
    camera,
    setActiveIndex(index: number) {
      activeIndex = index;
    },
    update(delta, elapsed, pointer) {
      root.rotation.y = THREE.MathUtils.damp(
        root.rotation.y,
        pointer.x * 0.24 + Math.sin(elapsed * 0.25) * 0.14,
        3.5,
        delta,
      );

      for (let i = 0; i < slabs.length; i++) {
        const slab = slabs[i];
        const targetY = computeLayerElevation(i, 4, activeIndex);
        slab.position.y = THREE.MathUtils.damp(slab.position.y, targetY, 6, delta);
        const { plateMat, edgeMat } = slab.userData as {
          plateMat: THREE.MeshStandardMaterial;
          edgeMat: THREE.MeshStandardMaterial;
        };
        const isActive = i === activeIndex;
        plateMat.emissiveIntensity = THREE.MathUtils.damp(
          plateMat.emissiveIntensity,
          isActive ? 0.22 : 0.02,
          6,
          delta,
        );
        edgeMat.emissiveIntensity = THREE.MathUtils.damp(
          edgeMat.emissiveIntensity,
          isActive ? 1.1 : 0.18,
          6,
          delta,
        );
        const targetScale = isActive ? 1.06 : 0.96;
        slab.scale.x = THREE.MathUtils.damp(slab.scale.x, targetScale, 6, delta);
        slab.scale.z = THREE.MathUtils.damp(slab.scale.z, targetScale, 6, delta);
      }
    },
    dispose() {
      disposeObject3D(scene);
      envTex.dispose();
    },
  };
}
