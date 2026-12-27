import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;
let cachedWebGLSupport: boolean | null = null;

export function hasWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cachedWebGLSupport = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    cachedSoftwareGl = true;
  }
  return cachedSoftwareGl;
}

export function createConfiguredRenderer(
  width: number,
  height: number,
  isSoftwareGl: boolean,
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const maxDpr = width < 768 ? 1.5 : 2;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = false;
  return renderer;
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return envTex;
}

export function createAfterDrawScheduler(
  renderer: THREE.WebGLRenderer,
  setTimer: (id: number) => void,
) {
  return (callback: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      const id = window.setTimeout(callback, 95);
      setTimer(id);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
      if (state === gl.UNSIGNALED) {
        setTimer(window.setTimeout(poll, 8));
      } else {
        if (sync) gl.deleteSync(sync);
        setTimer(window.setTimeout(callback, 80));
      }
    };
    setTimer(window.setTimeout(poll, 8));
  };
}

export function createFresnelCoreMaterial(
  colorAHex: string,
  colorBHex: string,
  opacity = 0.88,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorAHex) },
      uColorB: { value: new THREE.Color(colorBHex) },
      uOpacity: { value: opacity },
      uFocus: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormal = normalize(normalMatrix * normal);
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      uniform float uFocus;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.55);
        float band = 0.5 + 0.5 * sin(vWorldPos.y * 5.2 - uTime * 1.45 + vWorldPos.x * 2.4);
        float fine = 0.5 + 0.5 * cos(vWorldPos.z * 7.0 + uTime * 1.1);
        vec3 col = mix(uColorA, uColorB, clamp(fresnel * 0.72 + band * 0.28 + fine * 0.08, 0.0, 1.0));
        float focusPulse = 1.0 + uFocus * (0.28 + 0.14 * sin(uTime * 4.0));
        float basePulse = 0.86 + 0.14 * sin(uTime * 1.5);
        vec3 finalCol = col * (0.38 + fresnel * 1.42) * basePulse * focusPulse;
        float alpha = clamp(fresnel * uOpacity + 0.11 + uFocus * 0.12, 0.0, 0.96);
        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
  });
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.82)');
    grad.addColorStop(0.55, 'rgba(4, 7, 12, 0.52)');
    grad.addColorStop(0.76, 'rgba(45, 212, 191, 0.1)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPcbTraceTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep matte solder-mask graphite substrate
    ctx.fillStyle = '#060c11';
    ctx.fillRect(0, 0, 512, 512);

    // Copper ground-plane hatching
    ctx.fillStyle = 'rgba(20, 48, 56, 0.18)';
    for (let y = 24; y < 488; y += 14) {
      ctx.fillRect(24, y, 464, 2);
    }

    // Primary orthogonal + 45-degree bus traces
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.34)';
    ctx.lineWidth = 2.2;
    for (let i = 44; i < 470; i += 28) {
      ctx.beginPath();
      ctx.moveTo(28, i);
      ctx.lineTo(132 + ((i * 3) % 90), i);
      ctx.lineTo(164 + ((i * 3) % 90), i + 18);
      ctx.lineTo(484, i + 18);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.lineWidth = 1.6;
    for (let x = 64; x < 460; x += 58) {
      ctx.beginPath();
      ctx.moveTo(x, 30);
      ctx.lineTo(x, 482);
      ctx.stroke();
      // Solder vias
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(x, 108, 4.5, 0, Math.PI * 2);
      ctx.arc(x, 392, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#060c11';
      ctx.beginPath();
      ctx.arc(x, 108, 2, 0, Math.PI * 2);
      ctx.arc(x, 392, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Corner mounting holes with copper rings
    for (const [mx, my] of [
      [34, 34],
      [478, 34],
      [34, 478],
      [478, 478],
    ]) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(mx, my, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#020406';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Minimal silkscreen border & functional markings (no invented hardware specs)
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('ESP32 MCU', 66, 62);
    ctx.fillText('SERVO BUS', 352, 62);
    ctx.fillText('OLED I2C', 66, 456);
    ctx.fillText('GND · 3V3 · IO', 320, 456);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

export function createOledScreenTexture(renderer: THREE.WebGLRenderer): {
  texture: THREE.CanvasTexture;
  update: (timeSec: number, statusTag?: string) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const draw = (timeSec: number, statusTag = 'AI LINK ACTIVE') => {
    if (!ctx) return;
    ctx.fillStyle = '#02060a';
    ctx.fillRect(0, 0, 256, 128);

    // Subtle crisp border frame
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 248, 120);

    // Crisp OLED pixel header
    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('ESP32 // OLED 128x64', 14, 24);

    // Status pill readout reacting to selected hotspot
    ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.font = '11px monospace';
    ctx.fillText(statusTag.slice(0, 24), 14, 42);

    // Live animated waveform
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 14; x <= 190; x += 5) {
      const phase = (x - 14) * 0.055 + timeSec * 2.9;
      const amp = 13 * Math.sin(phase) + 5 * Math.cos(phase * 1.9);
      const y = 78 + amp;
      if (x === 14) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Signal level bar meters (abstract visual pulse, no invented numbers)
    for (let b = 0; b < 5; b++) {
      const h = 10 + Math.round((Math.sin(timeSec * 3.1 + b * 0.9) * 0.5 + 0.5) * 34);
      ctx.fillStyle = b > 3 ? '#8b5cf6' : '#22d3ee';
      ctx.fillRect(202 + b * 8, 96 - h, 5, h);
    }

    // Footer trace line
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, 108);
    ctx.lineTo(242, 108);
    ctx.stroke();

    texture.needsUpdate = true;
  };

  draw(0);
  return { texture, update: draw };
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => materials.add(m));
      } else {
        materials.add(mesh.material);
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => {
    const std = m as THREE.MeshStandardMaterial;
    if (std.map) std.map.dispose();
    if (std.bumpMap) std.bumpMap.dispose();
    if (std.roughnessMap) std.roughnessMap.dispose();
    m.dispose();
  });
}

export function createLabFloorTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep cinematic graphite base so structures command maximum contrast
    ctx.fillStyle = '#030508';
    ctx.fillRect(0, 0, size, size);

    // Subtle dark architectural tile variation
    ctx.fillStyle = 'rgba(14, 20, 28, 0.22)';
    ctx.fillRect(2, 2, size / 2 - 4, size / 2 - 4);
    ctx.fillRect(size / 2 + 2, size / 2 + 2, size / 2 - 4, size / 2 - 4);

    // Restrained secondary subdivisions
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.032)';
    ctx.lineWidth = 1;
    const subStep = size / 8;
    for (let i = 0; i <= 8; i++) {
      const p = i * subStep;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Crisp subtle major architectural grid line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.075)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, size, size);

    // Tiny milled corner crosshairs
    ctx.fillStyle = 'rgba(45, 212, 191, 0.16)';
    ctx.fillRect(0, 0, 8, 2);
    ctx.fillRect(0, 0, 2, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

