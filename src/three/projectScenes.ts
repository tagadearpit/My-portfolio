import * as THREE from 'three';
import type { SceneController } from './heroCoreScene';
import {
  computeOrbitalPoint,
  computeServoAngles,
  type ProjectSceneId,
} from './sceneMath';
import {
  createContactShadowTexture,
  createFresnelCoreMaterial,
  createOledScreenTexture,
  createPcbTraceTexture,
  createStudioEnvironment,
  disposeObject3D,
} from './webglUtils';

const _dummy = new THREE.Object3D();

function setupBaseLighting(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  const envTex = createStudioEnvironment(renderer);
  scene.environment = envTex;
  scene.fog = new THREE.FogExp2(0x090d13, 0.048);

  const hemi = new THREE.HemisphereLight(0xa5f3fc, 0x0b121c, 0.9);
  const key = new THREE.DirectionalLight(0xf8fafc, 2.1);
  key.position.set(4.5, 6, 4.5);
  const rim = new THREE.PointLight(0x2dd4bf, 14, 14, 1.8);
  rim.position.set(-4, 2, 2.5);
  scene.add(hemi, key, rim);
  return envTex;
}

function buildMonikaScene(renderer: THREE.WebGLRenderer): SceneController {
  const scene = new THREE.Scene();
  const envTex = setupBaseLighting(scene, renderer);
  const violetGlow = new THREE.PointLight(0x8b5cf6, 12, 12, 1.7);
  violetGlow.position.set(3.2, 1.8, 2);
  scene.add(violetGlow);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 0.5, 6.7);

  const root = new THREE.Group();
  scene.add(root);

  const shaderMat = createFresnelCoreMaterial('#8b5cf6', '#2dd4bf', 0.92);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.86, 2), shaderMat);
  root.add(core);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x3b4859,
    metalness: 0.9,
    roughness: 0.22,
  });
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.3,
  });
  const violetNodeMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x8b5cf6,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.35,
  });

  // Concentric memory storage rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.022, 12, 64), metalMat);
  ring1.rotation.x = 1.05;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.016, 12, 64), metalMat);
  ring2.rotation.set(-0.7, 0.4, 0.3);
  root.add(ring1, ring2);

  // Floating persistent memory nodes connected to core
  const memoryNodes: Array<{
    group: THREE.Group;
    radius: number;
    angle: number;
    tiltX: number;
    tiltZ: number;
    speed: number;
  }> = [];

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = i % 2 === 0 ? 1.62 : 2.15;
    const tiltX = (i % 3 - 1) * 0.48;
    const tiltZ = (i % 2 === 0 ? 1 : -1) * 0.25;
    const ng = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.OctahedronGeometry(i % 2 === 0 ? 0.16 : 0.12, 0),
      i % 2 === 0 ? nodeMat : violetNodeMat,
    );
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 8, 24), metalMat);
    ng.add(body, frame);
    root.add(ng);
    memoryNodes.push({ group: ng, radius, angle, tiltX, tiltZ, speed: 0.24 + (i % 3) * 0.06 });
  }

  // Instanced multimodal data stream particles
  const streamCount = 48;
  const streamMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.028, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0x99f6e4 }),
    streamCount,
  );
  streamMesh.frustumCulled = false;
  root.add(streamMesh);

  return {
    scene,
    camera,
    update(delta, elapsed, pointer) {
      shaderMat.uniforms.uTime.value = elapsed;
      core.rotation.y = elapsed * 0.25;
      ring1.rotation.z = elapsed * 0.18;
      ring2.rotation.z = -elapsed * 0.12;

      for (const mn of memoryNodes) {
        const p = computeOrbitalPoint(mn.radius, mn.angle + elapsed * mn.speed, mn.tiltX, mn.tiltZ);
        mn.group.position.set(p.x, p.y, p.z);
        mn.group.rotation.y = elapsed * 0.6;
      }

      for (let i = 0; i < streamCount; i++) {
        const p = computeOrbitalPoint(
          1.4 + (i % 3) * 0.32,
          (i / streamCount) * Math.PI * 2 + elapsed * 0.35,
          0.65,
          -0.25,
        );
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.scale.setScalar(0.75 + (i % 4) * 0.2);
        _dummy.updateMatrix();
        streamMesh.setMatrixAt(i, _dummy.matrix);
      }
      streamMesh.instanceMatrix.needsUpdate = true;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.55, 4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.5 + pointer.y * 0.35, 4, delta);
      camera.lookAt(0, 0, 0);
    },
    dispose() {
      disposeObject3D(scene);
      envTex.dispose();
    },
  };
}

function buildNeosisScene(renderer: THREE.WebGLRenderer): SceneController {
  const scene = new THREE.Scene();
  const envTex = setupBaseLighting(scene, renderer);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 0.85, 6.8);

  const root = new THREE.Group();
  scene.add(root);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.32,
  });
  const brushedMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.92,
    roughness: 0.2,
  });
  const signalMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const mintSignalMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });

  function buildTransceiverNode(x: number, mat: THREE.MeshStandardMaterial): THREE.Group {
    const g = new THREE.Group();
    g.position.set(x, -0.5, 0);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.22, 24), chassisMat);
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.05, 16), brushedMat);
    column.position.y = 0.62;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 12, 36), mat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 1.2;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
    beacon.position.y = 1.22;

    g.add(base, column, crown, beacon);
    return g;
  }

  const nodeLeft = buildTransceiverNode(-1.75, mintSignalMat);
  const nodeRight = buildTransceiverNode(1.75, signalMat);
  root.add(nodeLeft, nodeRight);

  // Curved bidirectional STOMP / WebRTC signal conduits
  const curves = [
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.45, 0.72, 0),
      new THREE.Vector3(-0.6, 1.85, 0.65),
      new THREE.Vector3(0.6, 1.85, -0.65),
      new THREE.Vector3(1.45, 0.72, 0),
    ),
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.45, 0.72, 0),
      new THREE.Vector3(-0.5, -0.15, -0.75),
      new THREE.Vector3(0.5, -0.15, 0.75),
      new THREE.Vector3(1.45, 0.72, 0),
    ),
    new THREE.CubicBezierCurve3(
      new THREE.Vector3(-1.45, 0.72, 0),
      new THREE.Vector3(-0.4, 1.15, -0.45),
      new THREE.Vector3(0.4, 0.35, 0.45),
      new THREE.Vector3(1.45, 0.72, 0),
    ),
  ];

  const conduitMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.32,
  });
  for (const c of curves) {
    root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.018, 8, false), conduitMat));
  }

  // Instanced animated data packets travelling between nodes
  const packetsPerCurve = 6;
  const totalPackets = curves.length * packetsPerCurve;
  const packets = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.068, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x5eead4 }),
    totalPackets,
  );
  packets.frustumCulled = false;
  root.add(packets);

  // Ground grid & contact shadow
  const contactTex = createContactShadowTexture();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 48),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.6 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.64;
  root.add(shadow);

  const tmpPos = new THREE.Vector3();

  return {
    scene,
    camera,
    update(delta, elapsed, pointer) {
      root.rotation.y = THREE.MathUtils.damp(
        root.rotation.y,
        pointer.x * 0.25 + Math.sin(elapsed * 0.32) * 0.16,
        3.5,
        delta,
      );

      // Pulse transceiver beacons
      nodeLeft.children[3].rotation.y = elapsed * 0.85;
      nodeRight.children[3].rotation.y = -elapsed * 0.85;

      let idx = 0;
      for (let ci = 0; ci < curves.length; ci++) {
        const curve = curves[ci];
        const dir = ci === 1 ? -1 : 1;
        for (let pi = 0; pi < packetsPerCurve; pi++) {
          let t = (pi / packetsPerCurve + elapsed * 0.28 * dir) % 1;
          if (t < 0) t += 1;
          curve.getPoint(t, tmpPos);
          _dummy.position.copy(tmpPos);
          _dummy.scale.setScalar(0.85 + Math.sin(t * Math.PI) * 0.35);
          _dummy.updateMatrix();
          packets.setMatrixAt(idx++, _dummy.matrix);
        }
      }
      packets.instanceMatrix.needsUpdate = true;

      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.85 + pointer.y * 0.32, 4, delta);
      camera.lookAt(0, 0.32, 0);
    },
    dispose() {
      disposeObject3D(scene);
      contactTex.dispose();
      envTex.dispose();
    },
  };
}

function buildCandyRobotScene(renderer: THREE.WebGLRenderer): SceneController {
  const scene = new THREE.Scene();
  const envTex = setupBaseLighting(scene, renderer);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0.6, 1.95, 5.4);

  const root = new THREE.Group();
  scene.add(root);

  // Stylized illustrative ESP32 PCB slab with procedural trace texture
  const pcbTex = createPcbTraceTexture(renderer);
  const pcbMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.22,
  });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 2.2), pcbMat);
  pcb.position.y = -0.35;
  root.add(pcb);

  const metalShield = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.94,
    roughness: 0.2,
  });
  const darkHousing = new THREE.MeshStandardMaterial({
    color: 0x161d27,
    metalness: 0.55,
    roughness: 0.45,
  });

  // ESP32 metallic RF shield module
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.85), metalShield);
  shield.position.set(-0.85, -0.19, -0.35);
  root.add(shield);

  // Instanced pin header strip along PCB edge
  const pins = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.06, 0.24, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.22 }),
    20,
  );
  for (let i = 0; i < 10; i++) {
    _dummy.position.set(-1.15 + i * 0.26, -0.22, 0.9);
    _dummy.scale.setScalar(1);
    _dummy.updateMatrix();
    pins.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(-1.15 + i * 0.26, -0.22, -0.9);
    _dummy.updateMatrix();
    pins.setMatrixAt(i + 10, _dummy.matrix);
  }
  pins.instanceMatrix.needsUpdate = true;
  root.add(pins);

  // Stylized 128x64 OLED display housing + procedural animated waveform canvas
  const oledFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.84), darkHousing);
  oledFrame.position.set(-0.62, -0.18, 0.42);
  root.add(oledFrame);

  const oled = createOledScreenTexture(renderer);
  const oledGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.6),
    new THREE.MeshBasicMaterial({ map: oled.texture }),
  );
  oledGlass.rotation.x = -Math.PI / 2;
  oledGlass.position.set(-0.62, -0.055, 0.42);
  root.add(oledGlass);

  // Articulated 2-link Servo Arm Assembly
  const servoBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.62), darkHousing);
  servoBase.position.set(0.85, -0.08, 0.15);
  root.add(servoBase);

  const shoulderPivot = new THREE.Group();
  shoulderPivot.position.set(0.85, 0.14, 0.15);
  root.add(shoulderPivot);

  const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 0.18), metalShield);
  upperArm.position.y = 0.42;
  shoulderPivot.add(upperArm);

  const shoulderCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x2dd4bf, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.25 }),
  );
  shoulderCap.rotation.z = Math.PI / 2;
  shoulderPivot.add(shoulderCap);

  const elbowPivot = new THREE.Group();
  elbowPivot.position.set(0, 0.88, 0);
  shoulderPivot.add(elbowPivot);

  const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.14), darkHousing);
  forearm.position.y = 0.34;
  elbowPivot.add(forearm);

  const tipSensor = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 1.5 }),
  );
  tipSensor.position.y = 0.72;
  elbowPivot.add(tipSensor);

  // Suspended Cloud AI crystal connected to ESP32 RF shield
  const cloudNode = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    createFresnelCoreMaterial('#2dd4bf', '#38bdf8', 0.92),
  );
  cloudNode.position.set(-0.85, 1.55, -0.35);
  root.add(cloudNode);

  const signalArc = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.85, -0.05, -0.35),
    new THREE.Vector3(-0.25, 0.8, -0.15),
    new THREE.Vector3(-0.85, 1.4, -0.35),
  );
  root.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(signalArc, 28, 0.015, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.4 }),
    ),
  );

  let lastOledUpdate = -1;

  return {
    scene,
    camera,
    update(delta, elapsed, pointer) {
      const angles = computeServoAngles(elapsed);
      shoulderPivot.rotation.z = angles.shoulder;
      elbowPivot.rotation.z = angles.elbow;

      cloudNode.rotation.y = elapsed * 0.6;
      cloudNode.position.y = 1.55 + Math.sin(elapsed * 1.4) * 0.08;

      // Throttle canvas OLED waveform redraws cleanly (~15Hz)
      if (elapsed - lastOledUpdate > 0.066) {
        oled.update(elapsed);
        lastOledUpdate = elapsed;
      }

      root.rotation.y = THREE.MathUtils.damp(
        root.rotation.y,
        pointer.x * 0.28 - 0.18,
        3.5,
        delta,
      );
      camera.lookAt(0, 0.25, 0);
    },
    dispose() {
      disposeObject3D(scene);
      oled.texture.dispose();
      pcbTex.dispose();
      envTex.dispose();
    },
  };
}

export function buildProjectScene(
  projectId: ProjectSceneId,
  renderer: THREE.WebGLRenderer,
): SceneController {
  switch (projectId) {
    case 'monika-ai':
      return buildMonikaScene(renderer);
    case 'neosis':
      return buildNeosisScene(renderer);
    case 'candyrobot':
      return buildCandyRobotScene(renderer);
  }
}
