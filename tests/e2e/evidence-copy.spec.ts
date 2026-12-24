import { expect, test } from '@playwright/test';

test('keeps the calibration residual distinct from the failed pick', async ({ page }) => {
  for (const slug of ['qarm-fruit-sorting', 'qarm-camera-calibration-debugging']) {
    await page.goto('/blog/' + slug + '/');
    await expect(page.locator('main')).toContainText('maximum residual of 44.8 mm');
    await expect(page.locator('main')).toContainText('0.0002 mm');
  }
  await page.goto('/blog/lattice-planning-comparison/');
  await expect(page.locator('main')).not.toContainText('winning path');
  await expect(page.locator('main')).toContainText('2.8 rad/s');
  await page.goto('/projects/');
  await expect(page.locator('#qarm-fruit-sorting')).toBeVisible();
  await expect(page.locator('#closed-title')).toBeVisible();
  await expect(page.locator('main')).not.toContainText('missed by 44.8 mm');
  await expect(page.locator('main')).not.toContainText('52 test cases');
});
