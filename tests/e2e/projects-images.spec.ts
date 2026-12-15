import { expect, test } from '@playwright/test';

test('projects with images render a framed thumbnail; projects without stay text-only', async ({ page }) => {
  await page.goto('/projects');
  const qarmCard = page.getByRole('article').filter({ hasText: 'Fruit sorting with a Quanser QArm' });
  await expect(qarmCard.locator('figure img')).toBeVisible();
  const fredCard = page.getByRole('article').filter({ hasText: 'FrED Factory assembly station' });
  await expect(fredCard.locator('figure img')).toBeVisible();
  const robodkCard = page.getByRole('article').filter({ hasText: 'Four cobots assembling an XY stage' });
  await expect(robodkCard.locator('figure img')).toBeVisible();
  const latticeCard = page.getByRole('article').filter({ hasText: 'Comparing A*, RRT and PRM' });
  await expect(latticeCard.locator('figure img')).toBeVisible();
  const mooseCard = page.getByRole('article').filter({ hasText: 'Terrain mapping for a Clearpath Moose' });
  await expect(mooseCard.locator('figure img')).toBeVisible();
  const boraCard = page.getByRole('article').filter({ hasText: 'Hotel reservations and shift handover' });
  await expect(boraCard.locator('figure')).toHaveCount(0);
});
