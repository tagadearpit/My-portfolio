export type ProjectSceneId = 'monika-ai' | 'neosis' | 'candyrobot';

export interface OrbitalPosition {
  x: number;
  y: number;
  z: number;
}

export function isProjectSceneId(id: string): id is ProjectSceneId {
  return id === 'monika-ai' || id === 'neosis' || id === 'candyrobot';
}

export function computeOrbitalPoint(
  radius: number,
  angleRad: number,
  tiltXRad: number,
  tiltZRad: number,
): OrbitalPosition {
  const bx = Math.cos(angleRad) * radius;
  const bz = Math.sin(angleRad) * radius;

  // Rotate around X axis
  const y1 = -bz * Math.sin(tiltXRad);
  const z1 = bz * Math.cos(tiltXRad);

  // Rotate around Z axis
  const x2 = bx * Math.cos(tiltZRad) - y1 * Math.sin(tiltZRad);
  const y2 = bx * Math.sin(tiltZRad) + y1 * Math.cos(tiltZRad);

  return { x: x2, y: y2, z: z1 };
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function computeHeroCameraTarget(
  scrollProgress: number,
  pointerX: number,
  pointerY: number,
  isCompact: boolean,
): { x: number; y: number; z: number } {
  const t = clamp01(scrollProgress);
  const baseZ = isCompact ? 9.2 : 8.5;
  return {
    x: pointerX * (isCompact ? 0.25 : 0.65) + Math.sin(t * Math.PI * 0.5) * 0.45,
    y: pointerY * (isCompact ? 0.18 : 0.42) + 0.35 + t * 0.75,
    z: baseZ - t * 1.15,
  };
}

export function computeServoAngles(elapsedSeconds: number): {
  shoulder: number;
  elbow: number;
} {
  return {
    shoulder: Math.sin(elapsedSeconds * 0.95) * 0.38 + 0.12,
    elbow: Math.sin(elapsedSeconds * 1.35 + 0.9) * 0.48 - 0.35,
  };
}

export function computeLayerElevation(
  layerIndex: number,
  totalLayers: number,
  activeIndex: number,
): number {
  const centered = (totalLayers - 1) / 2 - layerIndex;
  const baseGap = 0.72;
  const focusSpread = activeIndex === layerIndex ? 0.08 : 0;
  const push =
    layerIndex < activeIndex ? 0.22 : layerIndex > activeIndex ? -0.22 : 0;
  return centered * baseGap + focusSpread + push;
}
