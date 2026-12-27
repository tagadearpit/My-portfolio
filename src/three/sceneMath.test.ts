import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeHeroCameraTarget,
  computeLayerElevation,
  computeOrbitalPoint,
  computeServoAngles,
  isProjectSceneId,
} from './sceneMath.ts';

test('isProjectSceneId accepts only the three flagship 3D visualizations', () => {
  assert.equal(isProjectSceneId('monika-ai'), true);
  assert.equal(isProjectSceneId('neosis'), true);
  assert.equal(isProjectSceneId('candyrobot'), true);
  assert.equal(isProjectSceneId('flowguard'), false);
});

test('computeOrbitalPoint preserves orbital radius under tilt rotations', () => {
  const radius = 2.4;
  const p = computeOrbitalPoint(radius, 0.85, 0.45, -0.3);
  const actual = Math.hypot(p.x, p.y, p.z);
  assert.ok(Math.abs(actual - radius) < 1e-9);
});

test('clamp01 bounds scroll progress cleanly', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.4), 0.4);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeHeroCameraTarget zooms smoothly forward with scroll', () => {
  const top = computeHeroCameraTarget(0, 0, 0, false);
  const scrolled = computeHeroCameraTarget(1, 0, 0, false);
  assert.ok(scrolled.z < top.z);
  assert.ok(scrolled.y > top.y);
});

test('computeServoAngles stays bounded within physical swing limits', () => {
  for (let t = 0; t < 20; t += 0.5) {
    const a = computeServoAngles(t);
    assert.ok(Math.abs(a.shoulder) < 1.0);
    assert.ok(Math.abs(a.elbow) < 1.2);
  }
});

test('computeLayerElevation spreads slabs symmetrically around active index', () => {
  const top = computeLayerElevation(0, 4, 1);
  const active = computeLayerElevation(1, 4, 1);
  const bottom = computeLayerElevation(3, 4, 1);
  assert.ok(top > active);
  assert.ok(active > bottom);
});
