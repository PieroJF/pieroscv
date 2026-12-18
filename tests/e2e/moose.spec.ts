import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('the Moose project opens both interactive maps and exports the original PLY files', async ({ page }) => {
  await page.goto('/projects/#moose-navigation');
  await page.getByRole('link', { name: 'Explore the 3D map' }).click();
  await expect(page).toHaveURL(/\/projects\/clearpath-moose\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mapping a hillside with LiDAR');

  for (const [id, count, filename, hash] of [
    [
      '0',
      '51,300 points',
      'octomap_3d(18).ply',
      '0a10e46e31c036000817a43725b680d3c63e1eda526a16ad4de7fb7549c8ba62',
    ],
    [
      '1',
      '49,241 points',
      'octomap_3d.ply',
      'eba530993b7fc17ca2251eb845617520426e0f61836fd5d8ba8ce3a320a5c489',
    ],
  ]) {
    await page.locator('[data-source="' + id + '"]').click();
    await expect(page.locator('#count')).toHaveText(count);
    const file = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PLY' }).click();
    const download = await file;
    expect(download.suggestedFilename()).toBe(filename);
    expect(
      createHash('sha256')
        .update(await readFile(await download.path()))
        .digest('hex'),
    ).toBe(hash);
  }

  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page.locator('#moose-navigation h2')).toBeInViewport();
});

test('the narrow viewer draws points, changes perspective and exits expanded mode', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/projects/clearpath-moose/');
  await expect(page.locator('#count')).toHaveText('51,300 points');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const cloud = page.locator('canvas#points');
  const painted = () =>
    cloud.evaluate((c: HTMLCanvasElement) =>
      c
        .getContext('2d')!
        .getImageData(0, 0, c.width, c.height)
        .data.reduce((n, value, i) => n + Number(i % 4 === 3 && value > 0), 0),
    );
  await expect.poll(painted).toBeGreaterThan(1000);
  const initial = await painted();
  await page.getByRole('button', { name: 'Top', exact: true }).click();
  await expect.poll(painted).not.toBe(initial);
  await page.getByRole('button', { name: 'Expand viewer' }).click();
  await expect(page.locator('.stage')).toHaveCSS('position', 'fixed');
  await page.keyboard.press('Escape');
  await expect(page.locator('.stage')).toHaveCSS('position', 'relative');
});
