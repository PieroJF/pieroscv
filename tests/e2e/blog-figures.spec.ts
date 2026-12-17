import { expect, test } from '@playwright/test';

test('QArm post shows a physical grasp and two inline technical figures', async ({ page }) => {
  await page.goto('/blog/qarm-fruit-sorting');
  await expect(page.locator('article > figure').getByAltText(/tomato held by the Quanser QArm/i)).toBeVisible();
  const figures = page.locator('article .prose-custom figure');
  await expect(figures).toHaveCount(2);
  await expect(page.getByAltText(/end-effector trajectory/i)).toBeVisible();
  await expect(page.getByAltText(/joint angles/i)).toBeVisible();
});
