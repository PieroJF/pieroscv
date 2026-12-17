import { expect, test } from '@playwright/test';
import { profile } from '../../src/data/profile';

const profiles = { GitHub: profile.github, LinkedIn: profile.linkedin };

for (const width of [320, 1440]) {
  test.describe(`Social links at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('profile buttons are distinct, easy to tap and reachable with Tab', async ({ page }) => {
      for (const path of ['/', '/cv/']) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        for (const section of path === '/' ? ['.hero', '.site-footer'] : ['.site-footer']) {
          const area = page.locator(section);
          const boxes = [];
          for (const [name, url] of Object.entries(profiles)) {
            const link = area.getByRole('link', { name, exact: true });
            await expect(link).toBeVisible();
            await expect(link).toHaveAttribute('href', url);
            await expect(link).toHaveAttribute('rel', /\bme\b/);
            const rect = await link.evaluate(el => el.getBoundingClientRect().toJSON());
            expect(rect.width).toBeGreaterThanOrEqual(120);
            expect(rect.height).toBeGreaterThanOrEqual(48);
            expect(rect.left).toBeGreaterThanOrEqual(0);
            expect(rect.right).toBeLessThanOrEqual(width);
            boxes.push(rect);
            const sizes = await link.locator('svg').evaluateAll(icons => icons.map(icon => {
              const { width, height } = icon.getBoundingClientRect();
              return Math.min(width, height);
            }));
            expect(Math.max(...sizes)).toBeGreaterThanOrEqual(22);
          }
          const [a, b] = boxes;
          expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
          for (const name of Object.keys(profiles)) {
            const link = area.getByRole('link', { name, exact: true });
            await link.focus();
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            await expect(link).toBeFocused();
          }
        }
      }
    });

    test('project links to GitHub have a minimum touch height', async ({ page }) => {
      await page.goto('/projects/');
      const links = page.locator('.references a[href^="https://github.com/"]');
      const heights = await links.evaluateAll(els => els.map(el => el.getBoundingClientRect().height));
      expect(heights.length).toBeGreaterThan(0);
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    });
  });
}
