import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCornerRadius,
  getAccentRgba,
  isSoftwareWebGLRenderer,
  sdRoundedBox2D,
  smoothMinPoly,
  stepSpring,
} from './liquidGlassMath';

describe('Liquid Glass SDF & Spring Mathematics', () => {
  it('computes exact signed distances inside, on boundary, and outside rounded box', () => {
    // Center of a 100x60 box with 12px corner radius -> distance to nearest edge is -30
    const centerDist = sdRoundedBox2D(0, 0, 50, 30, 12);
    assert.equal(centerDist, -30);

    // Exact midpoint on right edge -> 0
    const edgeDist = sdRoundedBox2D(50, 0, 50, 30, 12);
    assert.equal(edgeDist, 0);

    // 10px outside right edge -> +10
    const outsideDist = sdRoundedBox2D(60, 0, 50, 30, 12);
    assert.equal(outsideDist, 10);

    // Exact rounded corner arc check: corner center at (38, 18), radius 12 -> point at (38 + 12*cos(45°), 18 + 12*sin(45°)) is 0
    const diag = 12 * Math.SQRT1_2;
    const cornerDist = sdRoundedBox2D(38 + diag, 18 + diag, 50, 30, 12);
    assert.ok(Math.abs(cornerDist) < 1e-6);
  });

  it('clamps corner radius safely for small buttons', () => {
    assert.equal(clampCornerRadius(24, 36, 36), 18);
    assert.equal(clampCornerRadius(16, 120, 24), 12);
    assert.equal(clampCornerRadius(-4, 100, 50), 0);
  });

  it('smoothMinPoly smoothly blends two SDF fields lower than sharp min', () => {
    const a = 5;
    const b = 6;
    const sharp = Math.min(a, b);
    const smooth = smoothMinPoly(a, b, 12);
    assert.ok(smooth < sharp);
    // When far apart beyond smoothing k, equals sharp min
    assert.equal(smoothMinPoly(2, 20, 8), 2);
  });

  it('converges damped spring cleanly toward target', () => {
    let val = 0;
    let vel = 0;
    for (let i = 0; i < 120; i++) {
      const next = stepSpring(val, 1, vel, 260, 26, 1 / 60);
      val = next.value;
      vel = next.velocity;
      if (next.settled) break;
    }
    assert.ok(Math.abs(val - 1) < 0.01);
  });

  it('provides distinct light/dark accents and detects software rasterizers', () => {
    const lightPrimary = getAccentRgba('primary', false);
    const darkPrimary = getAccentRgba('primary', true);
    assert.notDeepEqual(lightPrimary, darkPrimary);
    assert.equal(isSoftwareWebGLRenderer('Google SwiftShader'), true);
    assert.equal(isSoftwareWebGLRenderer('Adreno (TM) 740'), false);
  });
});
