import { expect, test } from '@playwright/test';

const viewports = [
  { name: 'mobile', width: 320, height: 900 },
  { name: 'phone', width: 390, height: 900 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'laptop', width: 1024, height: 900 },
  { name: 'desktop', width: 1440, height: 900 },
];
const pages = [
  { name: 'home', path: '/' },
  { name: 'projects', path: '/projects' },
  { name: 'blog', path: '/blog' },
  { name: 'qarm-post', path: '/blog/qarm-fruit-sorting' },
  { name: 'fred-post', path: '/blog/fred-factory-station-design' },
  { name: 'argos-post', path: '/blog/argos-can-reverse-engineering' },
  { name: 'solidworks-post', path: '/blog/solidworks-drawing-automation' },
  { name: 'cv', path: '/cv' },
  { name: 'qarm-case', path: '/projects/qarm-fruit-sorting/' },
  { name: 'order-case', path: '/projects/purchase-orders/' },
  { name: 'tracker-case', path: '/projects/panoptes/' },
  { name: 'review-case', path: '/projects/forging-skill/' },
  { name: 'atelier-case', path: '/projects/atelier-metrology/' },
  { name: 'moose-case', path: '/projects/clearpath-moose/' },
];

for (const vp of viewports) {
  for (const p of pages) {
    test(`visual: ${p.name} @ ${vp.name}`, async ({ page }) => {
      // Compare settled layouts. The motion tests cover the animated transitions.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(p.path);
      if (p.name === 'projects' || p.name === 'atelier-case') {
        // Bring lazy thumbnails into view before taking the full page screenshot.
        const thumbnails = page.locator(p.name === 'projects' ? '.project img:visible' : '.gallery img:visible');
        await expect(thumbnails.first()).toBeVisible();
        for (const image of await thumbnails.all()) {
          await image.scrollIntoViewIfNeeded();
          await expect(image).not.toHaveJSProperty('naturalWidth', 0);
        }
        await page.keyboard.press('Home');
        await expect(page.locator('h1')).toBeInViewport();
      }
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveScreenshot(`${p.name}-${vp.name}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.02,
      });
    });
  }
}
