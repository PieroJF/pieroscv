// Fictional dimensions. Each station ends a band of the closed meridian,
// traversed left to right on the outside and right to left through the bore.
type Station = [x: number, radius: number, flute?: number, kind?: 0 | 1 | 2];
const mouth: Station = [-2.445, 0.59];
const profile: Station[] = [
  mouth,
  [-2.5, 0.645, 0, 2],
  [-2.5, 0.865, 0, 2],
  [-2.445, 0.92],
  [-2.22, 0.92],
  [-2.18, 0.88],
  [-2.1, 0.88],
  // The collar blends from circular shoulders into eight rounded lobes.
  [-2.015, 1, 0.088],
  [-1.385, 1, 0.088],
  [-1.3, 0.88],
  [-1.25, 0.845],
  [-0.95, 0.845],
  [-0.925, 0.785],
  [-0.84, 0.785],
  [-0.815, 0.845],
  [-0.69, 0.845],
  [-0.665, 0.785],
  [-0.58, 0.785],
  [-0.555, 0.845],
  [-0.26, 0.845],
  // Recessed waist, rear shoulder and lip.
  [-0.155, 0.78],
  [1.515, 0.78],
  [1.62, 0.845],
  [2.01, 0.845],
  [2.075, 0.945],
  [2.42, 0.945],
  [2.5, 0.865],
  [2.5, 0.645, 0, 2],
  [2.445, 0.59, 0, 2],
  [mouth[0], mouth[1], 0, 1],
];

const tau = Math.PI * 2;
const sides = 192;
const stride = 7;
const pitch = 0.0145;

// Keep both boundary rings for each band so adjacent bevels have sharp normals.
const bands = profile.slice(1).map(([x, radius, flute = 0, kind = 0], i) => {
  const [x0, r0, f0 = 0] = profile[i];
  const dx = x - x0, dr = radius - r0, df = flute - f0;
  const rows = kind === 1 ? 28 : Math.ceil(Math.hypot(dx, dr, df) / pitch);
  const samples = kind === 1 ? 256 : Math.ceil(tau * (r0 + radius) / (2 * pitch));
  return { x0, r0, f0, dx, dr, df, kind, rows, samples };
});

export function createSleeve() {
  const count = bands.reduce((n, band) => n + band.rows * band.samples, 0);
  const points = new Float32Array(count * stride);
  const mesh = new Float32Array(bands.length * 2 * sides * stride);
  const triangles = new Uint32Array(bands.length * sides * 6);
  let point = 0, index = 0;
  let seed = 2027;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (const [i, band] of bands.entries()) {
    const { x0, r0, f0, dx, dr, df, kind, rows, samples } = band;
    function write(buffer: Float32Array, offset: number, t: number, angle: number, noise = 0) {
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const flute = f0 + df * t;
      const wave = Math.cos(8 * angle);
      const radius = r0 + dr * t + flute * wave;
      // Angular tangent crossed with the meridian tangent, divided by radius.
      const slope = -8 * flute * Math.sin(8 * angle) / radius;
      const nx = -(dr + df * wave);
      const ny = dx * (cos + slope * sin);
      const nz = dx * (sin - slope * cos);
      const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
      buffer[offset] = x0 + dx * t;
      buffer[offset + 1] = (radius + noise) * cos;
      buffer[offset + 2] = (radius + noise) * sin;
      buffer[offset + 3] = nx / length;
      buffer[offset + 4] = ny / length;
      buffer[offset + 5] = nz / length;
      buffer[offset + 6] = kind;
    }

    const base = i * 2 * sides;
    for (let j = 0; j < sides; j++) {
      const a = base + j, b = base + (j + 1) % sides;
      const angle = tau * j / sides;
      write(mesh, a * stride, 0, angle);
      write(mesh, (a + sides) * stride, 1, angle);
      triangles[index++] = a;
      triangles[index++] = b;
      triangles[index++] = a + sides;
      triangles[index++] = b;
      triangles[index++] = b + sides;
      triangles[index++] = a + sides;
    }

    // Shift each scan line independently to avoid aligned columns and moire.
    for (let row = 0; row < rows; row++) {
      const phase = random();
      for (let j = 0; j < samples; j++) {
        const jitter = kind === 1 ? 0 : (random() - 0.5) * 0.55;
        const t = (row + 0.5 + jitter) / rows;
        const angle = tau * (j + phase + (random() - 0.5) * 0.6) / samples;
        write(points, point, t, angle, (random() - 0.5) * 0.005);
        point += stride;
      }
    }
  }
  return { points, mesh, triangles };
}
