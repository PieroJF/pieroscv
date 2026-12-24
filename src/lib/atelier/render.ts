import type { createSleeve } from './part';

type Sleeve = ReturnType<typeof createSleeve>;
export type Camera = {
  axes: number[];
  zoom: number;
  panX: number;
  panY: number;
};

// Rotate the camera's orthonormal basis in screen space. No pitch stops or
// Euler-angle singularities, so a drag can travel all the way over an end.
export function turn(camera: Camera, horizontal: number, vertical: number, roll = 0) {
  const a = camera.axes;
  function rotateRows(i: number, j: number, angle: number) {
    if (!angle) return;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let k = 0; k < 3; k++) {
      const u = a[i + k], v = a[j + k];
      a[i + k] = c * u + s * v;
      a[j + k] = c * v - s * u;
    }
  }
  rotateRows(0, 6, horizontal);
  rotateRows(3, 6, vertical);
  rotateRows(3, 0, roll);
}

export function homeCamera(): Camera {
  const camera = { axes: [1,0,0, 0,1,0, 0,0,1], zoom: 1, panX: 0, panY: 0 };
  turn(camera, 0.48, 0, 0.23);
  return camera;
}

function projection(camera: Camera, width: number, height: number) {
  const m = camera.axes;
  // The sleeve is five arbitrary units long. The collar fits inside radius 1.1.
  const span = (x: number) => 5 * Math.abs(x) + 2.2 * Math.sqrt(Math.max(0, 1 - x*x));
  const scale = camera.zoom * Math.min(0.92 * width / span(m[0]), 0.94 * height / span(m[3]));
  return { m, scale, ox: width * (0.5 + camera.panX), oy: height * (0.5 + camera.panY) };
}

type View = ReturnType<typeof projection>;
const stride = 7;

// Splat each sample across neighbouring pixels, then tone map accumulated
// light. The amber rings stay visible through the opened portion of the shell.
function drawPoints(points: Float32Array, frame: ImageData, light: Float32Array, view: View, opening: number) {
  const {width: w, height: h, data} = frame;
  const {m, scale, ox, oy} = view;
  const edge = 2.5 - 5 * opening / 100;
  const radial = Math.hypot(m[7], m[8]);
  const ky = radial > 0.001 ? m[7] / radial : 0;
  const kz = radial > 0.001 ? m[8] / radial : 1;
  const density = Math.min(2.8, Math.max(0.14, (scale / 158) ** 1.85));
  light.fill(0);
  for (let i = 0; i < points.length; i += stride) {
    const x = points[i], y = points[i+1], z = points[i+2];
    const kind = points[i+6];
    const sy = oy - (m[3]*x + m[4]*y + m[5]*z) * scale;
    const sx = ox + (m[0]*x + m[1]*y + m[2]*z) * scale;
    if (sx < 0 || sy < 0 || sx >= w-1 || sy >= h-1) continue;
    const depth = m[6]*x + m[7]*y + m[8]*z;
    const facing = ky*y + kz*z;
    const cut = opening > 0 && x >= edge && facing > 0 && facing*facing > 0.38*(y*y + z*z);
    if (cut && kind !== 1) continue;

    let r: number, g: number, b: number;
    if (kind === 1) {
      const exposed = cut || (m[6] * x > 0 && Math.abs(x) > 2.25 && facing < 0);
      const power = (exposed ? 3.5 : opening && x >= edge ? 0.68 : 0.04) * (0.4 + density);
      r = power; g = power * 0.39; b = power * 0.065;
    } else {
      const nx = points[i+3], ny = points[i+4], nz = points[i+5];
      const front = m[6]*nx + m[7]*ny + m[8]*nz;
      const up = m[3]*nx + m[4]*ny + m[5]*nz;
      const rim = Math.max(0, 1 - Math.abs(front) * 5);
      const shine = Math.max(0, up*0.84 + front*0.54) ** 8;
      const power = density * (1 + depth*0.12) * (front < 0 ? 0.04 + 0.18*rim :
        0.32 + 0.5*front + 0.8*rim + 1.65*shine);
      r = power * (0.085 + 0.27*shine + 0.09*rim);
      g = power * (0.84 + 0.26*up);
      b = power * (1.48 - 0.28*up);
    }
    const ix = Math.floor(sx), iy = Math.floor(sy);
    const fx = sx - ix, fy = sy - iy;
    for (let row = 0; row < 2; row++) {
      const pos = ((iy+row)*w + ix)*3;
      const k = row ? fy : 1-fy;
      const left = k*(1-fx), right = k*fx;
      light[pos] += r*left;
      light[pos+1] += g*left;
      light[pos+2] += b*left;
      light[pos+3] += r*right;
      light[pos+4] += g*right;
      light[pos+5] += b*right;
    }
  }
  for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
    data[i]   = 255 - 250 / (1 + light[j]) ** 2;
    data[i+1] = 255 - 240 / (1 + light[j+1]) ** 2;
    data[i+2] = 255 - 229 / (1 + light[j+2]) ** 2;
    data[i+3] = 255;
  }
}

// Orthographic triangle rasterisation with a depth buffer. Both layers use
// exactly the same projection, including during split and opacity changes.
function drawMesh(part: Sleeve, frame: ImageData, view: View, vertices: Float32Array, depth: Float32Array) {
  const {width: w, height: h, data} = frame;
  const {m, ox, oy, scale} = view;
  const {mesh, triangles} = part;
  depth.fill(-Infinity);
  new Uint32Array(data.buffer).fill(0xff1a0f05);
  for (let i = 0, j = 0; i < mesh.length; i += stride, j += 4) {
    const x = mesh[i], y = mesh[i+1], z = mesh[i+2];
    vertices[j] = ox + scale * (m[0]*x + m[1]*y + m[2]*z);
    vertices[j+1] = oy - scale * (m[3]*x + m[4]*y + m[5]*z);
    vertices[j+2] = m[6]*x + m[7]*y + m[8]*z;
    const nx = mesh[i+3], ny = mesh[i+4], nz = mesh[i+5];
    const front = m[6]*nx + m[7]*ny + m[8]*nz;
    const up = m[3]*nx + m[4]*ny + m[5]*nz;
    const side = m[0]*nx + m[1]*ny + m[2]*nz;
    const diffuse = Math.max(0, -0.38*side + 0.63*up + 0.66*front);
    const specular = Math.max(0, -0.13*side + 0.63*up + 0.765*front) ** 22;
    const brightness = 0.27 + 0.49*diffuse + 0.33*specular + 0.1*Math.abs(up);
    vertices[j+3] = brightness * (mesh[i+6] === 1 ? 0.5 : 1);
  }
  for (let t = 0; t < triangles.length; t += 3) {
    const a = triangles[t]*4, b = triangles[t+1]*4, c = triangles[t+2]*4;
    const ax = vertices[a], ay = vertices[a+1];
    const bx = vertices[b], by = vertices[b+1], cx = vertices[c], cy = vertices[c+1];
    const area = (bx-ax)*(cy-ay) - (cx-ax)*(by-ay);
    if (Math.abs(area) < 1e-6) continue;
    const y0 = Math.max(0, Math.ceil(Math.min(ay,by,cy)));
    const y1 = Math.min(h-1, Math.floor(Math.max(ay,by,cy)));
    if (y0 > y1 || Math.max(ax,bx,cx) < 0 || Math.min(ax,bx,cx) >= w) continue;
    const ux = (cy-ay)/area, uy = (ax-cx)/area;
    const vx = (ay-by)/area, vy = (bx-ax)/area;
    // Walk the long edge and one short edge per scanline. For the thin
    // triangles down the bore, a bounding box can cover most of the screen.
    let top = a, mid = b, bottom = c;
    if (vertices[top+1] > vertices[mid+1]) [top, mid] = [mid, top];
    if (vertices[mid+1] > vertices[bottom+1]) [mid, bottom] = [bottom, mid];
    if (vertices[top+1] > vertices[mid+1]) [top, mid] = [mid, top];
    const ty = vertices[top+1], my = vertices[mid+1], byEnd = vertices[bottom+1];
    const tx = vertices[top], mx = vertices[mid], endX = vertices[bottom];
    const long = (endX - tx) / (byEnd - ty);
    const upper = my === ty ? 0 : (mx - tx) / (my - ty);
    const lower = byEnd === my ? 0 : (endX - mx) / (byEnd - my);
    for (let y = y0; y <= y1; y++) {
      const xA = tx + (y - ty) * long;
      const xB = mx + (y - my) * (y < my ? upper : lower);
      const x0 = Math.max(0, Math.ceil(Math.min(xA,xB) - 1e-5));
      const x1 = Math.min(w-1, Math.floor(Math.max(xA,xB) + 1e-5));
      let u = (x0-ax)*ux + (y-ay)*uy;
      let v = (x0-ax)*vx + (y-ay)*vy;
      for (let x = x0; x <= x1; x++, u += ux, v += vx) {
        const s = 1-u-v;
        const at = y*w+x;
        const z = s*vertices[a+2] + u*vertices[b+2] + v*vertices[c+2];
        if (z < depth[at]) continue;
        depth[at] = z;
        const value = s*vertices[a+3] + u*vertices[b+3] + v*vertices[c+3];
        data[at*4] = value*220;
        data[at*4+1] = value*235+5;
        data[at*4+2] = value*247+10;
      }
    }
  }
}

export function createRenderer(canvas: HTMLCanvasElement, part: Sleeve, type: 'mesh' | 'cloud') {
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) throw new Error('Canvas unavailable');
  const vertices = new Float32Array(part.mesh.length / stride * 4);
  let frame: ImageData;
  let buffer: Float32Array;
  return (camera: Camera, cut: number, moving: boolean) => {
    const {clientWidth: cw, clientHeight: ch} = canvas;
    if (!cw || !ch) return;
    const ratio = Math.min(Math.max(1.25, window.devicePixelRatio), 2,
      Math.sqrt((moving ? 450_000 : 1_450_000) / (cw * ch)));
    const w = Math.round(cw * ratio), h = Math.round(ch * ratio);
    if (!frame || frame.width !== w || frame.height !== h) {
      canvas.width = w;
      canvas.height = h;
      frame = ctx.createImageData(w, h);
      buffer = new Float32Array(w*h*(type === 'cloud' ? 3 : 1));
    }
    const view = projection(camera, w, h);
    if (type === 'cloud') drawPoints(part.points, frame, buffer, view, cut);
    else drawMesh(part, frame, view, vertices, buffer);
    ctx.putImageData(frame, 0, 0);
  };
}
