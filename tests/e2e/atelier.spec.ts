import { expect, test, type Locator, type Page } from '@playwright/test';

const atelier = '/projects/atelier-metrology/';
const projectCard = '/projects/#atelier-metrology';

test('Atelier opens from its project card and links back to it', async ({ page }) => {
  await page.goto(projectCard);
  const card = page.locator('#atelier-metrology');
  await card.getByRole('link', { name: 'Explore Atelier' }).click();
  await expect(page).toHaveURL(atelier);
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveCount(1);
  await expect(heading).toContainText('Atelier');

  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(projectCard);
  await expect(card.getByRole('heading', { level: 2 })).toBeInViewport();
});

function trackModelRequests(page: Page) {
  const models: string[] = [];
  page.on('request', request => {
    const { pathname } = new URL(request.url());
    if (/\.(?:bin|ply|pcd|xyz|las|laz|e57|obj|stl|glb|gltf|step|stp|sldprt|sldasm|3mf|fbx|drc|zip)(?:\.gz)?$/i.test(pathname)) {
      models.push(pathname);
    }
  });
  return models;
}

function syntheticViewer(page: Page) {
  const viewer = page.locator('#synthetic-viewer');
  return {
    viewer,
    viewport: viewer.locator('#synthetic-viewport'),
    canvases: viewer.locator('canvas:visible'),
    zoom: viewer.locator('[data-zoom]'),
    button: (name: string) => viewer.getByRole('button', { name, exact: true }),
    slider: (name: string) => viewer.getByRole('slider', { name, exact: true }),
  };
}

async function dragFromCentre(page: Page, viewport: Locator, dx: number, dy: number) {
  await viewport.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await viewport.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * (0.5 + dx), y + height * (0.5 + dy), { steps: 6 });
  await page.mouse.up();
}

// Compare only the drawing, excluding focus outlines and labels near its edges.
async function drawing(page: Page, canvas: Locator) {
  await canvas.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await canvas.boundingBox())!;
  return page.screenshot({ clip: { x: x + width / 4, y: y + height / 4, width: width / 2, height: height / 2 } });
}

test('the synthetic cutaway and five comparison views keep their own settings without loading models', async ({ page }) => {
  const models = trackModelRequests(page);
  await page.goto(atelier);
  const { viewer, viewport, canvases, button, slider, zoom } = syntheticViewer(page);
  await expect(viewer).toHaveRole('group');
  await expect(viewer).toHaveAccessibleName('Synthetic 3D viewer');
  await expect(button('Cutaway')).toHaveAttribute('aria-pressed', 'true');
  await expect(canvases).toHaveCount(1);
  const cutaway = slider('Cutaway');
  await expect(cutaway).toHaveValue('41');
  await cutaway.press('ArrowRight');
  await expect(cutaway).toHaveValue('42');
  await button('Zoom in').click();
  await expect(zoom).toHaveText('120%');
  await button('Rotate').click();
  await expect(button('Pause')).toBeVisible();

  await button('Compare').click();
  await expect(button('Rotate')).toBeVisible();
  await expect(button('Side by side')).toHaveAttribute('aria-pressed', 'true');
  await expect(canvases).toHaveCount(2);
  await expect(zoom).toHaveText('100%');
  await button('Split').click();
  const divider = slider('Divider');
  await expect(divider).toHaveValue('50');
  await dragFromCentre(page, viewport, 0.2, 0);
  await expect(divider).toHaveValue('70');
  await divider.press('ArrowLeft');
  await expect(divider).toHaveValue('69');
  await button('Overlay').click();
  const opacity = slider('Mesh opacity');
  await expect(opacity).toHaveValue('50');
  await opacity.press('ArrowRight');
  await expect(opacity).toHaveValue('51');

  await button('Mesh').click();
  await expect(canvases).toHaveCount(1);
  const mesh = await drawing(page, canvases);
  await button('Cloud').click();
  await expect(canvases).toHaveCount(1);
  await expect.poll(async () => (await drawing(page, canvases)).equals(mesh)).toBe(false);
  await button('Split').click();
  await expect(divider).toHaveValue('69');
  await button('Cutaway').click();
  await expect(cutaway).toHaveValue('42');
  await expect(zoom).toHaveText('120%');
  expect(models).toEqual([]);
});

test('keys, dragging and automatic rotation change the synthetic drawing', async ({ page }) => {
  await page.goto(atelier);
  const { viewport, canvases, button, zoom } = syntheticViewer(page);
  await viewport.focus();
  await expect(viewport).toBeFocused();
  const initial = await drawing(page, canvases);
  const atHome = async () => (await drawing(page, canvases)).equals(initial);
  await viewport.press('ArrowRight');
  await expect.poll(atHome).toBe(false);
  await viewport.press('Home');
  await expect.poll(atHome).toBe(true);
  await dragFromCentre(page, viewport, 0.18, -0.15);
  await expect.poll(atHome).toBe(false);
  await button('Reset').click();
  await expect.poll(atHome).toBe(true);
  await button('Rotate').click();
  const spinning = await drawing(page, canvases);
  await expect.poll(async () => (await drawing(page, canvases)).equals(spinning)).toBe(false);
  await button('Pause').click();
  await expect(button('Rotate')).toBeVisible();

  await button('Zoom out').click();
  await expect(zoom).toHaveText('80%');
  await viewport.press('=');
  await expect(zoom).toHaveText('100%');
  await viewport.press('-');
  await expect(zoom).toHaveText('80%');
  await viewport.press('Home');
  await expect(zoom).toHaveText('100%');
  await viewport.hover();
  await page.mouse.wheel(0, -100);
  await expect(zoom).not.toHaveText('100%');
});

test('Shift and drag pans both comparison panes together', async ({ page }) => {
  await page.goto(atelier);
  const { viewport, canvases, button } = syntheticViewer(page);
  await button('Compare').click();
  await expect(canvases).toHaveCount(2);
  const panes = await canvases.all();
  const before = await Promise.all(panes.map(canvas => drawing(page, canvas)));
  await page.keyboard.down('Shift');
  await dragFromCentre(page, viewport, 0.08, 0.1);
  await page.keyboard.up('Shift');
  for (const [index, canvas] of panes.entries()) {
    await expect.poll(async () => (await drawing(page, canvas)).equals(before[index])).toBe(false);
  }
});

test.describe('touch interaction', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 760 } });

  test('zoom works on the first tap after a fast one-finger orbit', async ({ page }) => {
    await page.goto(atelier);
    const { viewport, zoom, button } = syntheticViewer(page);
    await viewport.scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await viewport.boundingBox())!;
    const client = await page.context().newCDPSession(page);
    try {
      const point = (step: number) => [{
        x: x + width * (0.5 + step * 0.03), y: y + height * (0.5 - step * 0.025), id: 0,
      }];
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(0) });
      for (let step = 1; step <= 6; step++) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(step) });
      }
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await button('Zoom in').tap();
      await expect(zoom).toHaveText('120%');
    } finally {
      await client.detach();
    }
  });

  test('spreading two fingers zooms in on the synthetic model', async ({ page }) => {
    await page.goto(atelier);
    const { viewport, zoom } = syntheticViewer(page);
    await expect(zoom).toHaveText('100%');
    await viewport.scrollIntoViewIfNeeded();
    const { x, y, width, height } = (await viewport.boundingBox())!;
    const fingers = (gap: number) => [-1, 1].map((side, id) => ({
      id, x: x + width / 2 + side * gap, y: y + height / 2,
    }));
    const client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(32) });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(64) });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();
    await expect.poll(async () => parseInt(await zoom.innerText(), 10)).toBeGreaterThan(100);
  });
});

for (const width of [320, 1440]) {
  test(`the synthetic viewer expands and closes without overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(atelier);
    const { button, viewport } = syntheticViewer(page);
    await button('Compare').click();
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
    await button('Expand viewer').click();
    await expect(button('Exit expanded view')).toBeInViewport();
    await expect(viewport).toBeInViewport();
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
    await page.keyboard.press('Escape');
    await expect(button('Expand viewer')).toBeVisible();
  });
}

test('the cutaway and keyboard comparison work without loading model files', async ({ page }) => {
  const models = trackModelRequests(page);
  await page.goto(atelier);
  const cloud = page.locator('#cloud-viewer');
  const cutaway = cloud.getByRole('button', { name: 'Cutaway' });
  const compare = cloud.getByRole('button', { name: 'Compare' });
  const video = cloud.locator('video');
  const slider = cloud.getByRole('slider');
  await expect(cutaway).toHaveAttribute('aria-pressed', 'true');
  await expect(compare).toHaveAttribute('aria-pressed', 'false');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('poster', /\S/);
  await expect(video).toHaveJSProperty('autoplay', false);
  await expect(video).toHaveJSProperty('paused', true);
  await expect(slider).toBeHidden();
  await video.press('Space');
  await expect(video).toHaveJSProperty('paused', false);
  await expect(video).toHaveJSProperty('duration', 12);
  await expect(video).toHaveJSProperty('videoWidth', 1152);

  await compare.click();
  await expect(video).toHaveJSProperty('paused', true);
  const images = cloud.locator('#comparison img');
  await expect(images).toHaveCount(2);
  for (const img of await images.all()) await expect(img).not.toHaveJSProperty('naturalWidth', 0);
  await expect(compare).toHaveAttribute('aria-pressed', 'true');
  await expect(cutaway).toHaveAttribute('aria-pressed', 'false');
  await expect(video).toBeHidden();
  await expect(slider).toHaveValue('50');
  const handle = cloud.locator('.handle');
  await expect(handle).toBeVisible();
  const centre = (await handle.boundingBox())!.x;
  await slider.press('ArrowRight');
  await expect(slider).not.toHaveValue('50');
  await expect.poll(async () => (await handle.boundingBox())!.x).toBeGreaterThan(centre);

  await cutaway.click();
  await expect(video).toBeVisible();
  await expect(slider).toBeHidden();
  expect(models).toEqual([]);
});

test('distance bands use the full evaluation count and keep the offset control separate', async ({ page }) => {
  await page.goto(atelier);
  await page.getByText('How close were the points?').click();
  const output = page.locator('#distance-band output');
  await expect(output).toContainText('99.9938% inside the band · 452 points outside');
  await page.getByLabel('Distance to the mesh').selectOption('5');
  await expect(output).toContainText('328,864 points outside');
  await expect(page.locator('.offset-plot li b')).toHaveText(['50.09 µm', '49.93 µm', '49.87 µm', '50.04 µm']);
});

test('mesh selection updates the inside return at station B', async ({ page }) => {
  await page.goto(atelier);
  const coverage = page.locator('#coverage');
  const selected = coverage.getByRole('button', { pressed: true });
  const reading = coverage.locator('.inside-b');
  await expect(selected).toHaveText('Fine');
  await expect(reading).toHaveText('0%');
  for (const [name, share] of [['Coarse', '30.8%'], ['Medium', '0%'], ['Fine', '0%']]) {
    await coverage.getByRole('button', { name, exact: true }).click();
    await expect(selected).toHaveText(name);
    await expect(coverage.locator('.mesh')).toHaveText(`${name} mesh`);
    await expect(reading).toHaveText(share);
    await expect(coverage.getByRole('status')).toContainText(share);
  }
});

for (const [group, count] of [['screenshots', 3], ['figures', 4]] as const) {
  test(`Atelier ${group} open in their own gallery and regain focus on Escape`, async ({ page }) => {
    await page.goto(atelier);
    const previews = page.locator(`#${group} a.preview`);
    const viewer = page.getByRole('dialog', { name: 'Project images' });
    const sources = new Set<string>();
    await expect(previews).toHaveCount(count);
    for (const [index, preview] of (await previews.all()).entries()) {
      const thumbnail = preview.getByRole('img');
      await preview.scrollIntoViewIfNeeded();
      const alt = await thumbnail.getAttribute('alt');
      const href = await preview.getAttribute('href');
      if (!alt?.trim() || !href) throw new Error('Missing image description or full-size URL');
      await expect(thumbnail).not.toHaveJSProperty('naturalWidth', 0);
      await preview.click();
      await expect(viewer).toBeVisible();
      await expect(viewer.getByText(`${index + 1} / ${count}`, { exact: true })).toBeVisible();
      const image = viewer.getByRole('img');
      await expect(image).toHaveAttribute('alt', alt);
      await expect(image).toHaveJSProperty('src', new URL(href, page.url()).href);
      await expect(image).not.toHaveJSProperty('naturalWidth', 0);
      sources.add(href);
      await page.keyboard.press('Escape');
      await expect(viewer).toBeHidden();
      await expect(preview).toBeFocused();
    }
    expect(sources.size).toBe(count);
  });
}

for (const width of [320, 1440]) {
  test(`the arc study updates by keyboard without horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(atelier);
    const study = page.locator('#arc-study');
    const output = study.locator('output[aria-live="polite"]');
    await expect(output).toBeVisible();
    for (const [angle, deviation] of [
      ['30°', /\b33\.94\s*[µμ]m/],
      ['60°', /\b8\.33\s*[µμ]m/],
      ['120°', /\b1\.95\s*[µμ]m/],
      ['180°', /\b0\.80\s*[µμ]m/],
    ] as const) {
      const option = study.getByRole('radio', { name: angle });
      if (angle === '30°') await option.focus();
      else await page.keyboard.press('ArrowRight');
      await expect(option).toBeChecked();
      await expect(output.locator('strong')).toHaveText(deviation);
      await expect(output.locator('.known-centre')).toHaveCSS('position', 'static');
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
    }
  });
}

test('portrait views enlarge on mobile and the next image follows the selected one', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(atelier);
  const cad = page.getByRole('link', { name: 'Enlarge the SolidWorks view' });
  await cad.click();
  const viewer = page.getByRole('dialog', { name: 'Project images' });
  const image = viewer.getByRole('img');
  await expect(image).toHaveAttribute('alt', /SolidWorks/);
  const thumbnail = await cad.boundingBox();
  expect((await image.boundingBox())!.height).toBeGreaterThan(thumbnail!.height);
  await viewer.getByRole('button', { name: 'Next image' }).click();
  await expect(image).toHaveAttribute('alt', /RViz/);
  await page.keyboard.press('ArrowRight');
  await expect(image).toHaveAttribute('alt', /CloudCompare/);
  await page.keyboard.press('Escape');
  await expect(cad).toBeFocused();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the video, galleries and measurements remain available', async ({ page }) => {
    await page.goto(atelier);
    const video = page.locator('#cloud-viewer video');
    await expect(video).toBeVisible();
    await expect(video).toHaveJSProperty('controls', true);
    await expect(page.locator('#screenshots a.preview[href]')).toHaveCount(3);
    await expect(page.locator('#figures a.preview[href]')).toHaveCount(4);
    await expect(page.locator('#coverage')).toContainText('30.8%', { useInnerText: true });
    const table = page.getByRole('table').filter({ hasText: '143.0' });
    await expect(table).toBeVisible();
    for (const value of ['143.0', '16.4', '1.8']) {
      await expect(table.getByRole('cell', { name: value })).toBeVisible();
    }
    await expect(page.locator('#arc-study')).toContainText('33.94', { useInnerText: true });
  });
});
