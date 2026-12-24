import { readFile, readdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { stories } from '../../src/data/stories';
import { projectHref } from '../../src/lib/project-routes';

const ids = Object.keys(stories);
const origin = 'https://pieroscv.com';
test('static outputs match the catalogue', async ({ request }) => {
  const paths = ids.map(projectHref);
  expect(new Set(paths).size).toBe(19);
  const xml = await readFile('dist/sitemap-0.xml', 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(urls.filter((u) => u.startsWith('/projects/') && u !== '/projects/').sort()).toEqual(paths.sort());
  expect(urls).toContain('/projects/');
  expect((await request.get('/projects/absent-case/')).status()).toBe(404);
  const assets = await readdir('dist', { recursive: true });
  expect(
    assets.filter((name) =>
      /\.(?:sldasm|sldprt|slddrw|stp|step|iges?|igs|stl|3mf|obj|gltf|glb|pcd|ply|las|laz|e57|bag|mcap)$/i.test(
        name,
      ),
    ),
  ).toEqual([]);
});
test('all pages have shareable and independent metadata', async ({ page, request }) => {
  test.setTimeout(90000);
  const titles = new Set<string>(),
    images = new Set<string>(),
    descriptions = new Set<string>();
  for (const id of ids) {
    const path = projectHref(id);
    const res = await page.goto(path + '?area=Robotics');
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', origin + path);
    await expect(page.locator('[data-return]')).toHaveAttribute('href', '/projects/#' + id);
    await expect(page.locator('main a[href="' + path + '"]')).toHaveCount(0);
    const title = await page.title();
    const description = await page.locator('meta[name=description]').getAttribute('content');
    expect(title.trim()).toBeTruthy();
    expect(description?.trim()).toBeTruthy();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description!);
    titles.add(title);
    descriptions.add(description!);
    const img = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!);
    expect(img.origin).toBe(origin);
    expect(img.href).toBe(origin + img.pathname);
    if (id === 'atelier-metrology') expect(img.pathname).toMatch(/^\/_astro\/cutaway\..+\.png$/);
    else if (id === 'moose-navigation') expect(img.pathname).toMatch(/^\/_astro\/webots\..+\.jpg$/);
    else expect(img.pathname).toBe('/og' + path.slice(0, -1) + '.png');
    images.add(img.href);
    const photo = await request.get(img.pathname);
    expect(photo.status()).toBe(200);
    expect(photo.headers()['content-type']).toMatch(/^image\//);
    if (img.pathname.startsWith('/og/projects/')) {
      const png = await photo.body();
      expect(png.toString('ascii', 1, 4)).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    }
  }
  expect([titles.size, descriptions.size, images.size]).toEqual([19, 19, 19]);
});
test('each historical anchor reveals the right linked title', async ({ page }) => {
  test.setTimeout(90000);
  for (const id of ids) {
    await page.goto('/projects/#' + id);
    const title = page.locator('#' + id + ' h2 a');
    await expect(title).toBeInViewport();
    await expect(title).toHaveAttribute('href', projectHref(id));
  }
});
test('examples stay local', async ({ page }) => {
  const calls: string[] = [];
  page.on('websocket', (ws) => calls.push(ws.url()));
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (['xhr', 'fetch'].includes(r.resourceType())) calls.push(u.origin + u.pathname);
  });
  for (const id of ['purchase-orders', 'hotel-ai-chatbot', 'bora-pms', 'hotel-saas', 'retail']) {
    await page.goto(projectHref(id));
    await page.getByRole('radio').last().check();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.locator('input[type=file]')).toHaveCount(0);
    await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
  }
  expect(calls).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test('case widths and readable actions ' + width, async ({ page }) => {
    test.setTimeout(120000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/projects/', ...ids.map(projectHref)]) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
      if (path === '/projects/clearpath-moose/') await expect(page.locator('#explorer')).toBeVisible();
      else if (path !== '/projects/')
        await expect(
          page.locator('[data-evidence] label:visible,#arc-study label:visible').first(),
        ).toBeVisible();
      const controls = page.locator(
        '[data-return],.primary-case,[data-evidence] label:visible,#arc-study label:visible,#explorer button:visible',
      );
      expect(await controls.count()).toBeGreaterThan(0);
      for (const action of await controls.all()) {
        const bounds = await action.boundingBox();
        expect(bounds?.width, path).toBeGreaterThanOrEqual(44);
        expect(bounds?.height, path).toBeGreaterThanOrEqual(44);
      }
    }
  });
}
