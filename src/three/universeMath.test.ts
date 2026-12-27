import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPLORABLE_ZONE_ORDER,
  FACILITY_CONNECTIONS,
  FLOOR_Y,
  NAV_ZONE_ORDER,
  UNIVERSE_ZONES,
  computeCameraFlightPosition,
  computeOrbitCameraPosition,
  enforceCameraClearance,
  getNextZoneId,
  getPrevZoneId,
  getProgressForZone,
  getZoneIndexByProgress,
  isUniverseZoneId,
  projectNdcToScreen,
  smoothEaseInOutCubic,
} from './universeMath.ts';

test('all facility connections reference valid defined zones', () => {
  for (const conn of FACILITY_CONNECTIONS) {
    assert.ok(isUniverseZoneId(conn.from));
    assert.ok(isUniverseZoneId(conn.to));
    assert.notEqual(conn.from, conn.to);
    assert.ok(conn.arcHeight > 0);
  }
});

test('all navigation zones have unique codes and valid camera positions above floor', () => {
  const codes = new Set<string>();
  for (const id of NAV_ZONE_ORDER) {
    const zone = UNIVERSE_ZONES[id];
    assert.ok(zone);
    assert.ok(!codes.has(zone.code));
    codes.add(zone.code);
    assert.ok(zone.cameraPos.y > FLOOR_Y);
    assert.ok(zone.compactCameraPos.y > FLOOR_Y);
  }
});

test('computeOrbitCameraPosition preserves orbit radius and clamps above floor', () => {
  const base = { x: 0, y: 2, z: 10 };
  const target = { x: 0, y: 0, z: 0 };
  const baseRadius = Math.hypot(base.x - target.x, base.y - target.y, base.z - target.z);
  const orbited = computeOrbitCameraPosition(base, target, 0.45, 0.2);
  const nextRadius = Math.hypot(
    orbited.x - target.x,
    orbited.y - target.y,
    orbited.z - target.z,
  );
  assert.ok(Math.abs(nextRadius - baseRadius) < 1e-6);

  const clampedFloor = computeOrbitCameraPosition(
    { x: 0, y: -1, z: 8 },
    { x: 0, y: -2, z: 0 },
    0,
    -1,
  );
  assert.ok(clampedFloor.y >= FLOOR_Y + 0.85);
});

test('getNextZoneId and getPrevZoneId cycle cleanly through all zones', () => {
  assert.equal(getNextZoneId('overview'), 'entry');
  assert.equal(getNextZoneId('contact'), 'overview');
  assert.equal(getPrevZoneId('overview'), 'contact');
  assert.equal(getPrevZoneId('monika-ai'), 'entry');
});

test('projectNdcToScreen hides points behind camera or outside viewport margin', () => {
  const center = projectNdcToScreen(0, 0, 0.2, 1000, 600);
  assert.equal(center.visible, true);
  assert.equal(center.x, 500);
  assert.equal(center.y, 300);

  const behind = projectNdcToScreen(0, 0, 1.4, 1000, 600);
  assert.equal(behind.visible, false);

  const edgeClipped = projectNdcToScreen(0.99, 0, 0.5, 1000, 600, 24);
  assert.equal(edgeClipped.visible, false);
});

test('progress helpers map cleanly across explorable zones', () => {
  assert.equal(getZoneIndexByProgress(0), EXPLORABLE_ZONE_ORDER[0]);
  assert.equal(getZoneIndexByProgress(1), EXPLORABLE_ZONE_ORDER[EXPLORABLE_ZONE_ORDER.length - 1]);
  assert.equal(getProgressForZone('entry'), 0);
  assert.equal(getProgressForZone('contact'), 1);
  assert.ok(getProgressForZone('neosis') > getProgressForZone('monika-ai'));
});

test('smoothEaseInOutCubic bounds endpoints and stays monotonic', () => {
  assert.equal(smoothEaseInOutCubic(-0.2), 0);
  assert.equal(smoothEaseInOutCubic(0), 0);
  assert.equal(smoothEaseInOutCubic(0.5), 0.5);
  assert.equal(smoothEaseInOutCubic(1), 1);
  assert.equal(smoothEaseInOutCubic(1.5), 1);
  assert.ok(smoothEaseInOutCubic(0.25) < 0.25);
  assert.ok(smoothEaseInOutCubic(0.75) > 0.75);
});

test('computeCameraFlightPosition arcs upward on distant transitions and lands accurately', () => {
  const from = { x: -16, y: 2.5, z: -1 };
  const to = { x: 18, y: 2.7, z: -1 };
  const start = computeCameraFlightPosition(from, to, 0);
  const mid = computeCameraFlightPosition(from, to, 0.5);
  const end = computeCameraFlightPosition(from, to, 1);

  assert.equal(start.x, from.x);
  assert.equal(end.x, to.x);
  assert.ok(mid.y > Math.max(from.y, to.y) + 2);
});

test('enforceCameraClearance pushes camera outside obstacles and above floor', () => {
  const safe = enforceCameraClearance(
    { x: 0.5, y: 0, z: 0 },
    [{ x: 0, y: 0, z: 0 }],
    3.2,
  );
  assert.ok(Math.hypot(safe.x, safe.y, safe.z) >= 3.199);

  const floorSafe = enforceCameraClearance({ x: 0, y: -5, z: 10 }, [], 3.2);
  assert.ok(floorSafe.y >= FLOOR_Y + 0.85);
});
