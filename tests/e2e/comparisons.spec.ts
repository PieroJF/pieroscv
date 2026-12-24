import { expect, test } from '@playwright/test';
import { stories } from '../../src/data/stories';
import { projectHref, isShared } from '../../src/lib/project-routes';

for (const [id, story] of Object.entries(stories).filter(([id]) => isShared(id))) {
  test('compare ' + id, async ({ page }) => {
    expect((await page.goto(projectHref(id)))?.status()).toBe(200);
    const demo = page.locator('[data-evidence]');
    const active = demo.locator('[data-panel]:visible');
    const reading = demo.locator('output');
    const first = demo.getByRole('radio').first();
    await expect(first).toBeChecked();
    await expect(active).toContainText(story.choices[0].note);
    await expect(reading).toContainText(story.choices[0].value);
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(demo.getByRole('radio').last()).toBeChecked();
    await expect(active).toContainText(story.choices[1].note);
    await expect(reading).toContainText(story.choices[1].value);
    await expect(page.locator('main')).toContainText(story.limit);
    await expect(page.locator('[data-related]')).toHaveAttribute('href', projectHref(story.related));
  });
}

test('the mobile introduction shows the contribution above the lab photo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/qarm-fruit-sorting/');
  await expect(page.getByText(stories['qarm-fruit-sorting'].teaser)).toBeInViewport();
  await expect(page.locator('.preview')).toBeInViewport();
});

test('the assembly simulation and finished stage can both be inspected', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/robodk-fiab/');
  await expect(page.getByRole('button', { name: 'Play simulation' })).toBeVisible();
  await page.getByRole('radio', { name: 'Finished stage' }).check();
  await expect(page.getByRole('img', { name: /assembled XY stage/ })).toBeVisible();
  const enlarge = page.locator('.preview:visible');
  await enlarge.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(enlarge).toBeFocused();
});

test('fictional progress is temporary', async ({ page }) => {
  await page.goto('/projects/panoptes/');
  await page.getByRole('checkbox', { name: 'Squat' }).check();
  await expect(page.locator('[data-progress]')).toHaveText('3 of 3');
  await page.getByRole('radio', { name: 'Next week' }).check();
  await expect(page.locator('[data-progress]')).toHaveText('0 of 3');
  await page.getByRole('radio', { name: 'This week' }).check();
  await expect(page.locator('[data-progress]')).toHaveText('3 of 3');
  await page.reload();
  await expect(page.locator('[data-progress]')).toHaveText('2 of 3');
});

test.describe('read without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('both purchase order outcomes stay readable', async ({ page }) => {
    await page.goto('/projects/purchase-orders/');
    await expect(page.locator('[data-panel]:visible')).toHaveCount(2);
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.locator('main')).toContainText('No change made');
  });
});
