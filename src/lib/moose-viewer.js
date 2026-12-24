// Each point is three byte-sized indices into the PLY coordinate tables.
// Retain the source order, precision and RGB table for lossless downloads.
import datasets from '../assets/projects/moose/occupancy.json';

const one = (s) => document.querySelector(s);
const all = (s) => Array.from(document.querySelectorAll(s));

const stage = one('.stage'),
  grid = one('#grid'),
  cloud = one('#points'),
  tip = one('#tip');
const floor = grid.getContext('2d'),
  ctx = cloud.getContext('2d');
const full = one('#full');
const picker = one('#point-number');
const min = Math.min,
  max = Math.max,
  clamp = (x, a, b) => min(b, max(a, x));
const ramp = [
  [132, 146, 255],
  [76, 197, 255],
  [56, 224, 206],
  [175, 235, 128],
  [255, 202, 104],
  [255, 128, 104],
];
const label = (n) => n.toFixed(2).replace('-', '−');
let active, scan, xyz, bounds, verts, colour, screen, pixels, bytes, pick, zBuf;
let W,
  H,
  dpr,
  w,
  h,
  yaw,
  pitch,
  zoom,
  panX,
  panY,
  selected = -1,
  showTip = false,
  preset = '3D',
  tick = 0,
  moved = false;
const request = () => {
  if (!tick) tick = requestAnimationFrame(draw);
};
const swatches = (z) => {
  const f = clamp((z - bounds[2].lo) / bounds[2].range, 0, 1) * (ramp.length - 1);
  const i = min(Math.floor(f), ramp.length - 2),
    a = ramp[i],
    b = ramp[i + 1];
  return a.map((v, j) => Math.round(v + (b[j] - v) * (f - i)));
};
function setPoint(k, pointer = false) {
  selected = k;
  showTip = pointer;
  picker.value = String(k < 0 ? 1 : k + 1);
  one('#point-readout').textContent = k < 0 ? 'Select a point' :
    'Point ' + (k + 1) + ' · ' + scan.axes.map((axis, j) =>
      'XYZ'[j] + '\u00a0' + axis[verts[3 * k + j]] + '\u00a0m').join(', ');
  request();
}
function select(i) {
  active = i;
  scan = datasets[i];
  verts = Uint8Array.from(atob(scan.vertices), (c) => c.charCodeAt(0));
  const n = verts.length / 3;
  picker.max = String(n);
  const axes = scan.axes.map((a) => a.map(Number));
  bounds = axes.map((a) => ({
    lo: a[0],
    hi: a.at(-1),
    centre: (a[0] + a.at(-1)) / 2,
    range: a.at(-1) - a[0],
  }));
  xyz = new Float32Array(verts.length);
  screen = new Float32Array(n * 2);
  colour = axes[2].map(swatches);
  for (let j = 0; j < verts.length; j++) xyz[j] = axes[j % 3][verts[j]] - bounds[j % 3].centre;
  one('#count').textContent = n.toLocaleString('en-GB') + ' points';
  one('#low').textContent = label(bounds[2].lo);
  one('#mid').textContent = label(bounds[2].centre);
  one('#high').textContent = label(bounds[2].hi);
  one('#interpret').textContent =
    i === 0
      ? 'Five minutes in Webots. This is the map shown in CloudCompare at 1:02 in our video.'
      : 'A separate map from the public repository. Its occupied points span 12.50 m in height.';
  all('[data-source]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.source) === i)));
  view('3D');
}
function view(name) {
  preset = name;
  yaw = name === '3D' ? (active === 0 ? 0.67 : 2.24) : 0;
  pitch = name === 'Top' ? Math.PI / 2 : name === 'Side' ? 0 : 0.35;
  zoom = 1;
  panX = 0;
  panY = 0;
  setPoint(0);
}
function resize() {
  W = cloud.clientWidth;
  H = cloud.clientHeight;
  dpr = min(2, devicePixelRatio, Math.sqrt(3400000 / (W * H)));
  w = Math.round(W * dpr);
  h = Math.round(H * dpr);
  for (const c of [grid, cloud]) {
    c.width = w;
    c.height = h;
  }
  floor.setTransform(dpr, 0, 0, dpr, 0, 0);
  pixels = ctx.createImageData(w, h);
  bytes = pixels.data;
  zBuf = new Float32Array(w * h);
  pick = new Int32Array(w * h);
  request();
}
function draw() {
  tick = 0;
  if (!w || !scan) return;
  const sy = Math.sin(yaw),
    cy = Math.cos(yaw),
    sp = Math.sin(pitch),
    cp = Math.cos(pitch);
  const x0 = W / 2 + panX,
    y0 = H / 2 + panY;
  // Orthographic projection. One scale factor for all three axes preserves slopes.
  const span = Math.abs(sy) + Math.abs(cy);
  const fitH = 13.6 * cp + 40 * span * sp;
  const scale =
    min((W - (W < 660 ? 26 : 94)) / (40 * span), (H - 14) / fitH) * zoom;
  floor.clearRect(0, 0, W, H);
  function project(x, y, z) {
    return [x0 + (cy * x + sy * y) * scale, y0 + ((sy * x - cy * y) * sp - z * cp) * scale];
  }
  const floorZ = -bounds[2].range / 2;
  floor.lineWidth = 0.85;
  for (let i = -20; i <= 20; i += 5) {
    floor.strokeStyle = i % 20 === 0 ? 'rgba(145,196,220,.27)' : 'rgba(145,196,220,.14)';
    floor.beginPath();
    floor.moveTo(...project(i, -20, floorZ));
    floor.lineTo(...project(i, 20, floorZ));
    floor.moveTo(...project(-20, i, floorZ));
    floor.lineTo(...project(20, i, floorZ));
    floor.stroke();
  }
  bytes.fill(0);
  zBuf.fill(-Infinity);
  pick.fill(-1);
  const rad = clamp(scale * 0.076, 0.84, 4.7) * dpr;
  const ext = rad + 0.48,
    r2 = ext * ext;
  const sx = scale * dpr,
    ox = x0 * dpr,
    oy = y0 * dpr;
  for (let j = 0, k = 0; j < xyz.length; j += 3, k++) {
    const x = xyz[j],
      y = xyz[j + 1],
      z = xyz[j + 2],
      t = sy * x - cy * y;
    const u = ox + (cy * x + sy * y) * sx,
      v = oy + (t * sp - z * cp) * sx;
    screen[2 * k] = u;
    screen[2 * k + 1] = v;
    const dep = t * cp + z * sp;
    if (u < -ext || v < -ext || u > w + ext || v > h + ext) continue;
    const c = colour[verts[j + 2]];
    const shade = clamp(0.97 + dep * 0.004, 0.81, 1.05);
    const left = max(0, Math.ceil(u - ext)),
      right = min(w - 1, Math.floor(u + ext));
    const end = min(h - 1, Math.floor(v + ext));
    for (let b = max(0, Math.ceil(v - ext)); b <= end; b++) {
      const dv = (b - v) * (b - v);
      for (let a = left; a <= right; a++) {
        const rr = (a - u) * (a - u) + dv;
        const p = b * w + a;
        if (rr > r2 || zBuf[p] > dep) continue;
        const alpha = clamp(ext - Math.sqrt(rr), 0, 1);
        if (alpha < 0.25 && pick[p] !== -1) continue;
        zBuf[p] = dep;
        pick[p] = k;
        const q = p * 4;
        bytes[q] = c[0] * shade;
        bytes[q + 1] = c[1] * shade;
        bytes[q + 2] = c[2] * shade;
        bytes[q + 3] = alpha * 255;
      }
    }
  }
  ctx.putImageData(pixels, 0, 0);
  one('#map-fallback').hidden = true;
  tip.hidden = true;
  if (selected !== -1) {
    const px = screen[2 * selected] / dpr,
      py = screen[2 * selected + 1] / dpr;
    if (px > 0 && px < W && py > 0 && py < H) {
      ctx.beginPath();
      ctx.arc(px * dpr, py * dpr, 7 * dpr, 0, Math.PI * 2);
      ctx.lineWidth = 4 * dpr;
      ctx.strokeStyle = '#0b1f30';
      ctx.stroke();
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = 'white';
      ctx.stroke();
      if (showTip) {
        tip.textContent = scan.axes
          .map((a, j) => 'XYZ'[j] + '   ' + label(+a[verts[3 * selected + j]]) + ' m')
          .join('\n');
        tip.hidden = false;
        tip.style.left =
          clamp(px + (px > W - 135 ? -tip.offsetWidth - 15 : 15), 7, W - tip.offsetWidth - 7) + 'px';
        tip.style.top = clamp(py - tip.offsetHeight / 2, 8, H - tip.offsetHeight - 8) + 'px';
      }
    }
  }
  all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === preset)));
  one('#plus').disabled = zoom >= 9;
  one('#minus').disabled = zoom <= 0.55;
}
function inspect(px, py) {
  const x = Math.round(px * dpr),
    y = Math.round(py * dpr),
    r = Math.ceil(12 * dpr);
  let best = -1,
    dist = r * r;
  for (let b = max(0, y - r); b <= min(h - 1, y + r); b++) {
    for (let a = max(0, x - r); a <= min(w - 1, x + r); a++) {
      const index = pick[b * w + a];
      if (index < 0) continue;
      const d = (a - x) ** 2 + (b - y) ** 2;
      if (d < dist) {
        best = index;
        dist = d;
      }
    }
  }
  setPoint(selected === best ? -1 : best, true);
}
function move(dx, dy) {
  panX = clamp(panX + dx, -W * zoom * 0.5, W * zoom * 0.5);
  panY = clamp(panY + dy, -H * zoom * 0.5, H * zoom * 0.5);
  request();
}
function rotate(dx, dy) {
  preset = '';
  yaw -= dx;
  pitch = clamp(pitch + dy, 0, Math.PI / 2);
  request();
}
function magnify(factor, x = W / 2, y = H / 2) {
  const next = clamp(zoom * factor, 0.55, 9),
    ratio = next / zoom;
  zoom = next;
  move((x - W / 2 - panX) * (1 - ratio), (y - H / 2 - panY) * (1 - ratio));
}
const fingers = new Map();
function local(e) {
  const box = cloud.getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
}
let start, pan;
if (floor && ctx) {
  cloud.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    cloud.setPointerCapture(e.pointerId);
    start = local(e);
    fingers.set(e.pointerId, start);
    moved = fingers.size > 1;
    pan = e.shiftKey || e.button === 1;
  });
  cloud.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const old = fingers.get(e.pointerId),
      pos = local(e);
    if (!moved && Math.hypot(start.x - pos.x, start.y - pos.y) < 4) return;
    moved = true;
    fingers.set(e.pointerId, pos);
    if (fingers.size === 2) {
      const peer = Array.from(fingers.values()).find((p) => p !== pos);
      const separation = (p) => max(5, Math.hypot(peer.x - p.x, peer.y - p.y));
      magnify(separation(pos) / separation(old), (peer.x + old.x) * 0.5, (peer.y + old.y) * 0.5);
      move((pos.x - old.x) / 2, (pos.y - old.y) / 2);
    } else if (pan || e.shiftKey) move(pos.x - old.x, pos.y - old.y);
    else rotate((pos.x - old.x) * 0.008, (pos.y - old.y) * 0.008);
  });
  cloud.addEventListener('pointerup', (e) => {
    if (!moved && fingers.has(e.pointerId)) inspect(start.x, start.y);
    fingers.delete(e.pointerId);
  });
  for (const type of ['pointercancel', 'lostpointercapture'])
    cloud.addEventListener(type, (e) => fingers.delete(e.pointerId));
  cloud.addEventListener(
    'wheel',
    (e) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        (!e.shiftKey && !stage.classList.contains('expanded') && document.activeElement !== cloud)
      )
        return;
      e.preventDefault();
      const p = local(e);
      magnify(Math.exp(-clamp((e.deltaY || e.deltaX) * (e.deltaMode ? 16 : 1), -160, 160) * 0.00175), p.x, p.y);
    },
    { passive: false },
  );
  cloud.addEventListener('keydown', (e) => {
    const delta = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (delta) {
      const [x, y] = delta;
      if (e.shiftKey) move(x * 20, y * 20);
      else rotate(x * 0.14, y * 0.12);
    } else if (e.key === '=' || e.key === '+') magnify(1.25);
    else if (e.key === '-') magnify(0.8);
    else if (e.key === 'Home') view('3D');
    else return;
    e.preventDefault();
  });
  all('[data-source]').forEach((b) => (b.onclick = () => select(Number(b.dataset.source))));
  all('[data-view]').forEach((b) => (b.onclick = () => view(b.dataset.view)));
  one('#plus').onclick = () => magnify(1.25);
  one('#minus').onclick = () => magnify(0.8);
  one('#reset').onclick = () => view('3D');
  function expand() {
    const expanded = stage.classList.toggle('expanded');
    full.setAttribute('aria-pressed', String(expanded));
    full.setAttribute('aria-label', (full.title = expanded ? 'Exit expanded view' : 'Expand viewer'));
    full.querySelector('use').setAttribute('href', expanded ? '#shrink' : '#grow');
    for (const node of all('header,footer,main>section,.caption')) node.inert = expanded;
    resize();
    full.focus({ preventScroll: true });
  }
  full.onclick = expand;
  one('.watch').addEventListener('click', () =>
    one('video')
      .play()
      .catch(() => {}),
  );
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (stage.classList.contains('expanded')) expand();
    else setPoint(e.target === picker ? 0 : -1);
  });
  one('#download').onclick = () => {
    // Restore the exported coordinates, order, RGB values and original line endings.
    const nl = scan.header.includes('\r\n') ? '\r\n' : '\n',
      axes = scan.axes;
    const rows = [scan.header];
    for (let i = 0; i < verts.length; i += 3) {
      const z = verts[i + 2];
      rows.push(axes[0][verts[i]] + ' ' + axes[1][verts[i + 1]] + ' ' + axes[2][z] + ' ' + scan.rgb[z] + nl);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.join('')], { type: 'application/octet-stream' }));
    a.download = scan.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  picker.addEventListener('input', () => setPoint(picker.valueAsNumber - 1));
  picker.addEventListener('focus', () => setPoint(picker.valueAsNumber - 1));
  select(0);
  one('#explorer').hidden = false;
  resize();
  new ResizeObserver(resize).observe(cloud);
}
