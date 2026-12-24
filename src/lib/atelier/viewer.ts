import { createSleeve } from './part';
import { createRenderer, homeCamera, turn } from './render';

type Mode = 'pair' | 'split' | 'overlay' | 'mesh' | 'cloud';
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const step = Math.PI / 30;

export function initViewer(root: HTMLElement) {
  const element = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const viewport = element('#synthetic-viewport');
  const cloud = element<HTMLCanvasElement>('[data-cloud]');
  const mesh = element<HTMLCanvasElement>('[data-solid]');
  const slider = element<HTMLInputElement>('.parameter input');
  const divider = element('.split-line');
  const rotate = element<HTMLButtonElement>('[data-rotate]');
  const expand = element<HTMLButtonElement>('[data-expand]');
  const dialog = document.querySelector<HTMLDialogElement>('#synthetic-expanded')!;
  const sleeve = createSleeve();
  const drawPoints = createRenderer(cloud, sleeve, 'cloud');
  const drawMesh = createRenderer(mesh, sleeve, 'mesh');
  const cameras = { cutaway: homeCamera(), compare: homeCamera() };
  let panel: keyof typeof cameras = 'cutaway';
  let mode: Mode = 'pair';
  const mix = { cutaway: 41, split: 50, overlay: 50 };
  const labels = { cutaway: 'Cutaway', split: 'Divider', overlay: 'Mesh opacity' };
  const parameter = () => panel === 'cutaway' ? panel : (mode === 'split' || mode === 'overlay' ? mode : null);
  const pointers = new Map<number, {x: number; y: number}>();
  let sliding: number | undefined;
  let spinning = false;
  let animate = 0;
  let lastTime = 0;
  let active = false;
  let visible = true;
  let settle: number;
  const camera = () => cameras[panel];

  function render(time: number) {
    animate = 0;
    if (document.hidden || !visible) return;
    if (spinning) {
      if (lastTime) turn(camera(), Math.min(90, time - lastTime) * Math.PI / 10000, 0);
      lastTime = time;
    }
    const moving = active || spinning;
    if (panel === 'cutaway' || mode !== 'mesh') {
      drawPoints(camera(), panel === 'cutaway' ? mix.cutaway : 0, moving);
    }
    if (panel === 'compare' && mode !== 'cloud') drawMesh(camera(), 0, moving);
    if (spinning) request();
  }

  function request() {
    if (!animate) animate = requestAnimationFrame(render);
  }
  function interact() {
    active = true;
    window.clearTimeout(settle);
    settle = window.setTimeout(() => { active = false; request(); }, 140);
    request();
  }
  function spin(on: boolean) {
    spinning = on;
    lastTime = 0;
    rotate.setAttribute('aria-pressed', String(on));
    element('[data-rotate] span').textContent = on ? 'Pause' : 'Rotate';
    request();
  }

  const maxZoom = () => panel === 'compare' ? 3 : 2.8;
  function refreshZoom() {
    const percent = Math.round(camera().zoom * 100);
    element('[data-zoom]').textContent = percent + '%';
    element<HTMLButtonElement>('[data-step="-1"]').disabled = percent <= 80;
    element<HTMLButtonElement>('[data-step="1"]').disabled = percent >= Math.round(maxZoom() * 100);
    request();
  }
  function zoom(value: number) {
    // Preserve sub-percent changes during a slow pinch. Only round the label.
    camera().zoom = clamp(value, 0.8, maxZoom());
    refreshZoom();
  }
  function pan(x: number, y: number) {
    const view = camera();
    view.panX = clamp(view.panX + x, -0.7, 0.7);
    view.panY = clamp(view.panY + y, -0.7, 0.7);
  }
  function refreshLabels() {
    const compare = panel === 'compare';
    const splitX = viewport.clientWidth * mix.split / 100;
    element('.mesh-tag').hidden = !compare || mode === 'cloud' || (mode === 'split' && splitX < 165);
    element('.cloud-tag').hidden = !compare || mode === 'mesh' ||
      (mode === 'split' && viewport.clientWidth - splitX < 130);
  }
  function syncSlider() {
    const key = parameter();
    element('.parameter').hidden = key === null;
    divider.hidden = key !== 'split';
    if (key) {
      const value = String(mix[key]);
      element('.parameter span').textContent = labels[key];
      slider.setAttribute('aria-label', labels[key]);
      slider.value = value;
      slider.setAttribute('aria-valuetext', value + '%');
      element('.amount').textContent = value + '%';
    }
    viewport.style.setProperty('--divider', mix.split + '%');
    viewport.style.setProperty('--opacity', String(mix.overlay / 100));
    refreshLabels();
  }
  function syncView() {
    const compare = panel === 'compare';
    root.dataset.view = compare ? mode : 'cutaway';
    element('.variants').hidden = !compare;
    element('[data-legend]').hidden = compare;
    root.querySelectorAll<HTMLButtonElement>('[data-panel],[data-mode]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.panel === panel || b.dataset.mode === mode));
    });
    syncSlider();
    refreshZoom();
  }
  function reset() {
    spin(false);
    cameras[panel] = homeCamera();
    if (panel === 'cutaway') mix.cutaway = 41;
    else mix.split = mix.overlay = 50;
    syncView();
  }

  root.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach(b => {
    b.addEventListener('click', () => {
      spin(false);
      panel = b.dataset.panel as keyof typeof cameras;
      syncView();
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach(b => {
    b.addEventListener('click', () => {
      mode = b.dataset.mode as Mode;
      syncView();
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(b => {
    b.addEventListener('click', () => zoom(camera().zoom + Number(b.dataset.step) * 0.2));
  });
  element('[data-reset]').addEventListener('click', reset);
  rotate.addEventListener('click', () => spin(!spinning));
  slider.addEventListener('input', () => {
    const key = parameter();
    if (!key) return;
    mix[key] = slider.valueAsNumber;
    syncSlider();
    if (key === 'cutaway') interact();
  });

  function updateDivider(x: number) {
    const bounds = viewport.getBoundingClientRect();
    mix.split = clamp(Math.round(100 * (x - bounds.left) / bounds.width), 0, 100);
    syncSlider();
  }

  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || sliding !== undefined || pointers.size >= 2) return;
    viewport.focus({ preventScroll: true });
    viewport.setPointerCapture(event.pointerId);
    if (event.target === divider && !pointers.size) {
      sliding = event.pointerId;
      updateDivider(event.clientX);
      return;
    }
    spin(false);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  viewport.addEventListener('pointermove', event => {
    if (sliding === event.pointerId) {
      updateDivider(event.clientX);
      return;
    }
    const old = pointers.get(event.pointerId);
    if (!old) return;
    const dx = event.clientX - old.x, dy = event.clientY - old.y;
    const other = [...pointers.values()].find(v => v !== old);
    const view = camera();
    const pane = mode === 'mesh' && panel === 'compare' ? mesh : cloud;
    if (other) {
      const before = Math.hypot(old.x - other.x, old.y - other.y);
      const after = Math.hypot(event.clientX - other.x, event.clientY - other.y);
      if (before > 1) zoom(view.zoom * after / before);
      pan(dx / (2 * pane.clientWidth), dy / (2 * pane.clientHeight));
    } else if (event.shiftKey) {
      pan(dx / pane.clientWidth, dy / pane.clientHeight);
    } else {
      turn(view, dx * 4.4 / pane.clientWidth, -dy * 2.4 / pane.clientHeight);
    }
    old.x = event.clientX;
    old.y = event.clientY;
    interact();
  });
  function release(event: PointerEvent) {
    if (sliding === event.pointerId) sliding = undefined;
    pointers.delete(event.pointerId);
  }
  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', release);
  viewport.addEventListener('lostpointercapture', release);
  // Keep a fast orbit from becoming a browser fling that eats the next tap.
  viewport.addEventListener('touchmove', event => {
    if (event.cancelable) event.preventDefault();
  }, { passive: false });
  viewport.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || !e.deltaY) return;
    const next = clamp(camera().zoom - Math.sign(e.deltaY)*0.2, 0.8, maxZoom());
    if (Math.abs(next - camera().zoom) < 1e-6) return;
    e.preventDefault();
    zoom(next);
    interact();
  }, { passive: false });
  viewport.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const view = camera();
    switch (e.key.toLowerCase()) {
      case 'arrowleft': e.shiftKey ? pan(-0.05, 0) : turn(view, -step, 0); break;
      case 'arrowright': e.shiftKey ? pan(0.05, 0) : turn(view, step, 0); break;
      case 'arrowup': e.shiftKey ? pan(0, -0.05) : turn(view, 0, step); break;
      case 'arrowdown': e.shiftKey ? pan(0, 0.05) : turn(view, 0, -step); break;
      case 'q': turn(view, 0, 0, step); break;
      case 'e': turn(view, 0, 0, -step); break;
      case '+': case '=': zoom(view.zoom + 0.2); break;
      case '-': zoom(view.zoom - 0.2); break;
      case 'home': reset(); break;
      default: return;
    }
    e.preventDefault();
    spin(false);
  });

  function expanded(open: boolean) {
    expand.setAttribute('aria-pressed', String(open));
    expand.setAttribute('aria-label', open ? 'Exit expanded view' : 'Expand viewer');
    element('[data-expand] span').textContent = open ? 'Exit' : 'Expand';
    expand.focus({ preventScroll: true });
    request();
  }
  expand.addEventListener('click', () => {
    if (dialog.open) dialog.close();
    else {
      dialog.append(root);
      dialog.showModal();
      expanded(true);
    }
  });
  dialog.addEventListener('close', () => {
    dialog.before(root);
    expanded(false);
  });

  new ResizeObserver(() => { refreshLabels(); request(); }).observe(viewport);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    lastTime = 0;
    if (visible) request();
  }).observe(viewport);
  document.addEventListener('visibilitychange', () => { lastTime = 0; request(); });

  root.hidden = false;
  root.parentElement!.querySelector<HTMLElement>('.explain')!.hidden = false;
  syncView();
}
