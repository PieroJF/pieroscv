import { describe, expect, test } from 'vitest';
import { createSleeve } from '../../src/lib/atelier/part';

const stride = 7;
const { points, mesh, triangles } = createSleeve();

describe('synthetic sleeve', () => {
  test('produces the same compact scan on each visit', () => {
    expect(points.length / stride).toBeGreaterThanOrEqual(150_000);
    expect(points.length / stride).toBeLessThanOrEqual(200_000);
    expect(triangles.length / 3).toBeGreaterThanOrEqual(10_000);
    expect(triangles.length / 3).toBeLessThanOrEqual(20_000);
    const next = createSleeve();
    expect(next.points.every((value, i) => value === points[i])).toBe(true);
  });

  test.each(['points', 'mesh'] as const)('%s leaves the bore open and has unit normals', (source) => {
    const vertices = source === 'points' ? points : mesh;
    expect(vertices.length % stride).toBe(0);
    let minX = Infinity, maxX = -Infinity, minRadius = Infinity, maxRadius = 0;
    let normalError = 0;
    const kinds = new Set<number>();
    for (let i = 0; i < vertices.length; i += stride) {
      const x = vertices[i];
      const radius = Math.hypot(vertices[i + 1], vertices[i + 2]);
      const length = Math.hypot(vertices[i + 3], vertices[i + 4], vertices[i + 5]);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minRadius = Math.min(minRadius, radius);
      maxRadius = Math.max(maxRadius, radius);
      normalError = Math.max(normalError, Math.abs(1 - length));
      kinds.add(vertices[i + 6]);
    }
    expect([minX, maxX]).toEqual([-2.5, 2.5]);
    expect(minRadius).toBeCloseTo(0.59, 2);
    expect(maxRadius).toBeGreaterThan(1.05);
    expect(maxRadius).toBeLessThanOrEqual(1.10);
    expect(normalError).toBeLessThan(1e-6);
    expect(kinds).toEqual(new Set([0, 1, 2]));
  });

  test('samples evenly spaced inner rings, facing into the bore', () => {
    const rings = new Map<number, number>();
    let maxDot = -Infinity;
    for (let i = 0; i < points.length; i += stride) {
      if (points[i + 6] !== 1) continue;
      const x = points[i];
      rings.set(x, (rings.get(x) ?? 0) + 1);
      maxDot = Math.max(maxDot, points[i + 1] * points[i + 4] + points[i + 2] * points[i + 5]);
    }
    expect(maxDot).toBeCloseTo(-0.59, 2);
    expect(rings.size).toBeGreaterThanOrEqual(26);
    expect(rings.size).toBeLessThanOrEqual(32);
    const xs = [...rings.keys()].sort((a, b) => a - b);
    for (const [x, count] of rings) {
      expect(count).toBeGreaterThanOrEqual(200);
      expect(count).toBeLessThanOrEqual(300);
      expect(Math.abs(x)).toBeLessThan(2.5);
    }
    for (let i = 2; i < xs.length; i++) {
      expect(xs[i] - xs[i - 1]).toBeCloseTo(xs[1] - xs[0], 5);
    }
  });

  test('winds each nondegenerate triangle toward its surface normal', () => {
    expect(triangles.length % 3).toBe(0);
    let minDot = Infinity;
    for (let i = 0; i < triangles.length; i += 3) {
      const a = triangles[i] * stride;
      const b = triangles[i + 1] * stride;
      const c = triangles[i + 2] * stride;
      const ux = mesh[b] - mesh[a], uy = mesh[b + 1] - mesh[a + 1], uz = mesh[b + 2] - mesh[a + 2];
      const vx = mesh[c] - mesh[a], vy = mesh[c + 1] - mesh[a + 1], vz = mesh[c + 2] - mesh[a + 2];
      const dot = (uy * vz - uz * vy) * mesh[a + 3]
        + (uz * vx - ux * vz) * mesh[a + 4]
        + (ux * vy - uy * vx) * mesh[a + 5];
      minDot = Math.min(minDot, dot);
    }
    expect(minDot).toBeGreaterThan(0);
  });
});
