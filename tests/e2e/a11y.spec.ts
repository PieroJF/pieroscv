import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { stories } from '../../src/data/stories';
import { projectHref } from '../../src/lib/project-routes';

const paths = [
  '/',
  '/projects',
  ...Object.keys(stories).map(projectHref),
  '/blog',
  '/blog/qarm-fruit-sorting',
  '/blog/fred-factory-station-design',
  '/blog/argos-can-reverse-engineering',
  '/blog/solidworks-drawing-automation',
  '/blog/lattice-planning-comparison',
  '/blog/visual-regression-shared-component',
  '/blog/qarm-camera-calibration-debugging',
  '/cv',
  '/404',
];

for (const path of paths) {
  test(`axe: no WCAG A/AA violations on ${path}`, async ({ page }) => {
    await page.goto(path === '/404' ? '/definitely-not-a-page' : path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

for (const id of Object.keys(stories).filter((id) => id !== 'moose-navigation')) {
  test('accessible alternate evidence ' + id, async ({ page }) => {
    await page.goto(projectHref(id));
    const option = page
      .locator(id === 'atelier-metrology' ? '#arc-study' : '[data-evidence]')
      .getByRole('radio')
      .last();
    await option.check();
    await expect(option).toBeChecked();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
  });
}
