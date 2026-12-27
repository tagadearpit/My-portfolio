export type UniverseZoneId =
  | 'overview'
  | 'entry'
  | 'monika-ai'
  | 'neosis'
  | 'candyrobot'
  | 'architecture'
  | 'contact';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ZoneHotspot {
  id: string;
  label: string;
  summary: string;
  detail: string;
  /** Offset relative to the zone's world anchor */
  localPos: Vec3;
  /** Optional target zone when clicked (for Zone A portal satellites) */
  navigateToZone?: UniverseZoneId;
  /** Optional architecture layer index (0..3) when clicked in Zone E */
  layerIndex?: number;
}

export interface UniverseZoneSpec {
  id: UniverseZoneId;
  code: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  anchor: Vec3;
  cameraPos: Vec3;
  cameraTarget: Vec3;
  compactCameraPos: Vec3;
  compactCameraTarget: Vec3;
  accentHex: string;
  hotspots: ZoneHotspot[];
}

export const FLOOR_Y = -2.35;

export const EXPLORABLE_ZONE_ORDER: readonly UniverseZoneId[] = [
  'entry',
  'monika-ai',
  'neosis',
  'candyrobot',
  'architecture',
  'contact',
] as const;

export const NAV_ZONE_ORDER: readonly UniverseZoneId[] = [
  'overview',
  'entry',
  'monika-ai',
  'neosis',
  'candyrobot',
  'architecture',
  'contact',
] as const;

export const UNIVERSE_ZONES: Record<UniverseZoneId, UniverseZoneSpec> = {
  overview: {
    id: 'overview',
    code: '00',
    shortLabel: 'Overview',
    title: 'Facility Overview',
    subtitle: 'Six connected engineering environments',
    anchor: { x: 0, y: 0, z: -22 },
    cameraPos: { x: 0, y: 33, z: 34 },
    cameraTarget: { x: 0, y: -1, z: -19 },
    compactCameraPos: { x: 0, y: 42, z: 42 },
    compactCameraTarget: { x: 0, y: -1, z: -21 },
    accentHex: '#2dd4bf',
    hotspots: [],
  },
  entry: {
    id: 'entry',
    code: '01',
    shortLabel: 'Entry Core',
    title: 'Entry Core',
    subtitle: 'Identity & engineering philosophy',
    anchor: { x: 0, y: 0, z: 0 },
    cameraPos: { x: -1.5, y: 1.9, z: 14.0 },
    cameraTarget: { x: -1.5, y: 0.05, z: 0 },
    compactCameraPos: { x: 0, y: 1.5, z: 14.8 },
    compactCameraTarget: { x: 0, y: -1.8, z: 0 },
    accentHex: '#2dd4bf',
    hotspots: [
      {
        id: 'portal-ai',
        label: 'AI Lab · Monika AI',
        summary: 'Multimodal AI companion with persistent memory',
        detail: 'Jump directly to Zone 02 to inspect the dual-path Gemini workflow and memory nodes.',
        localPos: { x: -2.5, y: 0.9, z: 0.6 },
        navigateToZone: 'monika-ai',
      },
      {
        id: 'portal-net',
        label: 'Network · Neosis',
        summary: 'Spring Boot, STOMP & WebRTC platform',
        detail: 'Jump directly to Zone 03 to explore bidirectional realtime signaling conduits.',
        localPos: { x: 2.5, y: 0.7, z: -0.5 },
        navigateToZone: 'neosis',
      },
      {
        id: 'portal-hw',
        label: 'Hardware · CandyRobot',
        summary: 'ESP32, servo actuation & 128×64 OLED',
        detail: 'Jump directly to Zone 04 to examine the physical embedded hardware assembly.',
        localPos: { x: -1.9, y: -1.1, z: 1.5 },
        navigateToZone: 'candyrobot',
      },
      {
        id: 'portal-arch',
        label: 'Architecture · 4 Layers',
        summary: 'Frontend, Backend, Realtime, AI & Hardware',
        detail: 'Jump directly to Zone 05 to interact with the four connected system layers.',
        localPos: { x: 2.1, y: -0.9, z: 1.3 },
        navigateToZone: 'architecture',
      },
    ],
  },
  'monika-ai': {
    id: 'monika-ai',
    code: '02',
    shortLabel: 'AI Lab',
    title: 'Monika AI',
    subtitle: 'Artificial Intelligence Lab',
    anchor: { x: -16, y: 0.3, z: -13 },
    cameraPos: { x: -13.9, y: 2.5, z: -1.4 },
    cameraTarget: { x: -14.3, y: 0.25, z: -13 },
    compactCameraPos: { x: -16, y: 2.2, z: -2.2 },
    compactCameraTarget: { x: -16, y: -1.5, z: -13 },
    accentHex: '#8b5cf6',
    hotspots: [
      {
        id: 'monika-core',
        label: 'Dual-Path Core',
        summary: 'Fast replies decoupled from memory updates',
        detail:
          'Separates immediate Gemini responses from asynchronous memory synthesis so chat stays responsive while long-term context persists in MongoDB.',
        localPos: { x: 0, y: 1.65, z: 0 },
      },
      {
        id: 'monika-memory',
        label: 'Editable Memory',
        summary: 'Sensitive content filtering & user control',
        detail:
          'Persistent conversations store editable, filterable memory nodes backed by MongoDB and Firebase services with strict scoping per user.',
        localPos: { x: 2.35, y: 0.15, z: 0.6 },
      },
      {
        id: 'monika-auth',
        label: 'Session Security',
        summary: 'Revocable devices, OTP & CSRF hardening',
        detail:
          'Node.js and Express enforce JWT validation, rate limits, quotas, branded OTP and sign-in alert emails, and CSRF cookie clearing on logout.',
        localPos: { x: -2.25, y: -0.75, z: 0.7 },
      },
    ],
  },
  neosis: {
    id: 'neosis',
    code: '03',
    shortLabel: 'Network',
    title: 'Neosis',
    subtitle: 'Communication Network',
    anchor: { x: 16, y: 0.2, z: -13 },
    cameraPos: { x: 18.4, y: 2.7, z: -0.6 },
    cameraTarget: { x: 18.2, y: 0.25, z: -13 },
    compactCameraPos: { x: 16, y: 2.6, z: -1.5 },
    compactCameraTarget: { x: 16, y: -1.5, z: -13 },
    accentHex: '#22d3ee',
    hotspots: [
      {
        id: 'neosis-stomp',
        label: 'STOMP Signaling',
        summary: 'Low-latency messages, receipts & calls',
        detail:
          'WebSockets with STOMP carry chat frames, read receipts, and WebRTC call lifecycle signaling between authenticated endpoints.',
        localPos: { x: 0, y: 2.1, z: 0 },
      },
      {
        id: 'neosis-security',
        label: 'Spring Boot API',
        summary: 'OAuth 2.0, CSRF & MongoDB state',
        detail:
          'Java Spring Boot owns authentication, contact management, persistent conversations, and server-backed preferences.',
        localPos: { x: -2.25, y: 0.5, z: 0.4 },
      },
      {
        id: 'neosis-gridfs',
        label: 'WebRTC & GridFS',
        summary: 'Decoupled peer media & binary uploads',
        detail:
          'Peer-to-peer audio/video runs directly over WebRTC while bounded binary uploads stay on authenticated HTTP endpoints backed by GridFS.',
        localPos: { x: 1.55, y: 1.15, z: 0.4 },
      },
    ],
  },
  candyrobot: {
    id: 'candyrobot',
    code: '04',
    shortLabel: 'Hardware',
    title: 'CandyRobot',
    subtitle: 'Hardware Laboratory',
    anchor: { x: -14, y: -0.2, z: -32 },
    cameraPos: { x: -11.8, y: 3.1, z: -22.8 },
    cameraTarget: { x: -12.8, y: 0.45, z: -32 },
    compactCameraPos: { x: -11.4, y: 3.4, z: -22.5 },
    compactCameraTarget: { x: -14, y: -1.2, z: -32 },
    accentHex: '#2dd4bf',
    hotspots: [
      {
        id: 'candy-esp32',
        label: 'ESP32 Firmware',
        summary: 'Non-blocking embedded C++ control loop',
        detail:
          'Schedules deterministic actuator timing and sensor polling without blocking on slower external cloud AI requests.',
        localPos: { x: -1.75, y: 0.55, z: -0.8 },
      },
      {
        id: 'candy-oled',
        label: '128×64 OLED',
        summary: 'Live status & waveform display',
        detail:
          'Provides immediate on-device observability under constrained RAM and display refresh budgets.',
        localPos: { x: -0.85, y: 0.05, z: 1.4 },
      },
      {
        id: 'candy-servo',
        label: 'Servo Actuators',
        summary: 'Bounded physical motion assembly',
        detail:
          'Coordinated multi-joint servo motion respecting voltage, torque, and thermal operating limits.',
        localPos: { x: 1.5, y: 1.55, z: 0.2 },
      },
      {
        id: 'candy-cloud',
        label: 'Cloud AI Bridge',
        summary: 'Fault-tolerant Gemini API link',
        detail:
          'Treats cloud responses as asynchronous, failure-prone inputs so the hardware stays safe and responsive offline.',
        localPos: { x: -0.9, y: 2.08, z: -0.35 },
      },
    ],
  },
  architecture: {
    id: 'architecture',
    code: '05',
    shortLabel: 'Architecture',
    title: 'System Architecture',
    subtitle: 'Four connected engineering layers',
    anchor: { x: 14, y: 0.3, z: -32 },
    cameraPos: { x: 11.2, y: 2.9, z: -24.0 },
    cameraTarget: { x: 12.2, y: 0.2, z: -32 },
    compactCameraPos: { x: 19.6, y: 3.4, z: -22.2 },
    compactCameraTarget: { x: 14, y: -0.6, z: -32 },
    accentHex: '#38bdf8',
    hotspots: [
      {
        id: 'arch-0',
        label: '01 · Frontend',
        summary: 'Next.js, React, TypeScript & Motion',
        detail: 'Accessible product interfaces with predictable state and restrained motion.',
        localPos: { x: 1.85, y: 1.25, z: 0 },
        layerIndex: 0,
      },
      {
        id: 'arch-1',
        label: '02 · Backend',
        summary: 'Java Spring Boot, Node.js & Security',
        detail: 'REST APIs, OAuth 2.0/JWT sessions, Saga durability, and abuse controls.',
        localPos: { x: 1.85, y: 0.45, z: 0 },
        layerIndex: 1,
      },
      {
        id: 'arch-2',
        label: '03 · Realtime',
        summary: 'WebSockets, STOMP, WebRTC & Databases',
        detail: 'Low-latency transport separated cleanly from MongoDB, GridFS, and PostGIS.',
        localPos: { x: 1.85, y: -0.35, z: 0 },
        layerIndex: 2,
      },
      {
        id: 'arch-3',
        label: '04 · AI & Hardware',
        summary: 'Gemini API, FastAPI & ESP32 C++',
        detail: 'Cloud intelligence bridged deterministically into physical sensors and actuators.',
        localPos: { x: 1.85, y: -1.15, z: 0 },
        layerIndex: 3,
      },
    ],
  },
  contact: {
    id: 'contact',
    code: '06',
    shortLabel: 'Contact',
    title: 'Contact Terminal',
    subtitle: 'Direct uplink & verified links',
    anchor: { x: 0, y: 0, z: -48 },
    cameraPos: { x: 0, y: 2.3, z: -36.2 },
    cameraTarget: { x: 0, y: -0.95, z: -48 },
    compactCameraPos: { x: 0, y: 2.6, z: -33.5 },
    compactCameraTarget: { x: 0, y: -1.8, z: -48 },
    accentHex: '#2dd4bf',
    hotspots: [
      {
        id: 'contact-uplink',
        label: 'Uplink Terminal',
        summary: 'arpittagade5@gmail.com',
        detail: 'Open to full-stack engineering, AI systems, realtime platforms, and hardware collaborations.',
        localPos: { x: 0, y: 1.38, z: 0 },
      },
    ],
  },
};

export interface FacilityConnection {
  from: UniverseZoneId;
  to: UniverseZoneId;
  arcHeight: number;
  accentHex: string;
}

export const FACILITY_CONNECTIONS: readonly FacilityConnection[] = [
  { from: 'entry', to: 'monika-ai', arcHeight: 1.6, accentHex: '#8b5cf6' },
  { from: 'entry', to: 'neosis', arcHeight: 1.6, accentHex: '#22d3ee' },
  { from: 'monika-ai', to: 'candyrobot', arcHeight: 1.4, accentHex: '#2dd4bf' },
  { from: 'neosis', to: 'architecture', arcHeight: 1.4, accentHex: '#38bdf8' },
  { from: 'monika-ai', to: 'neosis', arcHeight: 2.2, accentHex: '#2dd4bf' },
  { from: 'candyrobot', to: 'architecture', arcHeight: 1.8, accentHex: '#2dd4bf' },
  { from: 'candyrobot', to: 'contact', arcHeight: 1.5, accentHex: '#2dd4bf' },
  { from: 'architecture', to: 'contact', arcHeight: 1.5, accentHex: '#38bdf8' },
] as const;

export function isUniverseZoneId(value: string): value is UniverseZoneId {
  return Object.prototype.hasOwnProperty.call(UNIVERSE_ZONES, value);
}

export function clampOrbitPitch(pitch: number): number {
  if (!Number.isFinite(pitch)) return 0;
  return Math.max(-0.32, Math.min(0.72, pitch));
}

export function clampOrbitYaw(yaw: number): number {
  if (!Number.isFinite(yaw)) return 0;
  return Math.max(-0.95, Math.min(0.95, yaw));
}

export function computeOrbitCameraPosition(
  basePos: Vec3,
  target: Vec3,
  yawOffset: number,
  pitchOffset: number,
  minY = FLOOR_Y + 0.85,
): Vec3 {
  const dx = basePos.x - target.x;
  const dy = basePos.y - target.y;
  const dz = basePos.z - target.z;
  const radius = Math.hypot(dx, dy, dz);
  if (radius < 0.001) return { ...basePos };

  const baseYaw = Math.atan2(dx, dz);
  const basePitch = Math.asin(Math.max(-0.98, Math.min(0.98, dy / radius)));

  const nextYaw = baseYaw + clampOrbitYaw(yawOffset);
  const nextPitch = Math.max(
    -0.25,
    Math.min(1.18, basePitch + clampOrbitPitch(pitchOffset)),
  );

  const cosPitch = Math.cos(nextPitch);
  return {
    x: target.x + Math.sin(nextYaw) * cosPitch * radius,
    y: Math.max(minY, target.y + Math.sin(nextPitch) * radius),
    z: target.z + Math.cos(nextYaw) * cosPitch * radius,
  };
}

export function getNextZoneId(current: UniverseZoneId): UniverseZoneId {
  const idx = NAV_ZONE_ORDER.indexOf(current);
  if (idx < 0 || idx >= NAV_ZONE_ORDER.length - 1) return NAV_ZONE_ORDER[0];
  return NAV_ZONE_ORDER[idx + 1];
}

export function getPrevZoneId(current: UniverseZoneId): UniverseZoneId {
  const idx = NAV_ZONE_ORDER.indexOf(current);
  if (idx <= 0) return NAV_ZONE_ORDER[NAV_ZONE_ORDER.length - 1];
  return NAV_ZONE_ORDER[idx - 1];
}

export function projectNdcToScreen(
  ndcX: number,
  ndcY: number,
  ndcZ: number,
  width: number,
  height: number,
  margin = 24,
): { x: number; y: number; visible: boolean } {
  if (
    !Number.isFinite(ndcX) ||
    !Number.isFinite(ndcY) ||
    !Number.isFinite(ndcZ) ||
    ndcZ < -1 ||
    ndcZ > 1
  ) {
    return { x: -9999, y: -9999, visible: false };
  }
  const x = (ndcX * 0.5 + 0.5) * width;
  const y = (-ndcY * 0.5 + 0.5) * height;
  const visible =
    x >= margin && x <= width - margin && y >= margin && y <= height - margin;
  return { x, y, visible };
}

export function getZoneIndexByProgress(progress01: number): UniverseZoneId {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress01) ? progress01 : 0));
  const scaled = clamped * (EXPLORABLE_ZONE_ORDER.length - 1);
  const idx = Math.round(scaled);
  return EXPLORABLE_ZONE_ORDER[idx];
}

export function getProgressForZone(zoneId: UniverseZoneId): number {
  const idx = EXPLORABLE_ZONE_ORDER.indexOf(zoneId);
  if (idx <= 0) return 0;
  return idx / (EXPLORABLE_ZONE_ORDER.length - 1);
}

export function smoothEaseInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

export function computeCameraFlightPosition(
  from: Vec3,
  to: Vec3,
  rawProgress: number,
): Vec3 {
  const t = smoothEaseInOutCubic(rawProgress);
  const dist = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  // Subtle parabolic lift proportional to travel distance so distant flights clear structures
  const arcLift = Math.min(8.5, Math.max(0, (dist - 8) * 0.22));
  const lift = Math.sin(Math.PI * t) * arcLift;
  return {
    x: from.x + (to.x - from.x) * t,
    y: Math.max(FLOOR_Y + 0.9, from.y + (to.y - from.y) * t + lift),
    z: from.z + (to.z - from.z) * t,
  };
}

export function enforceCameraClearance(
  pos: Vec3,
  obstacles: readonly Vec3[],
  minDist = 3.2,
  minFloorY = FLOOR_Y + 0.85,
): Vec3 {
  let x = pos.x;
  let y = Math.max(minFloorY, pos.y);
  let z = pos.z;

  for (const obs of obstacles) {
    const dx = x - obs.x;
    const dy = y - obs.y;
    const dz = z - obs.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < minDist) {
      if (dist < 0.001) {
        y = Math.max(y, obs.y + minDist);
      } else {
        const scale = minDist / dist;
        x = obs.x + dx * scale;
        y = Math.max(minFloorY, obs.y + dy * scale);
        z = obs.z + dz * scale;
      }
    }
  }
  return { x, y, z };
}
