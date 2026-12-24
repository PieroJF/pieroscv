import { expect, test, type Page } from '@playwright/test';

async function openMap(page: Page) {
  await page.goto('/projects/');
  await page.getByRole('button', { name: 'Robotics' }).click();
  await page.getByRole('searchbox').fill('moose');
  await page.getByRole('link', { name: 'Terrain mapping for a Clearpath Moose', exact: true }).click();
  await expect(page).toHaveURL('/projects/clearpath-moose/');
}

for (const width of [390, 1440]) {
  test('filtered visit survives reload and returns focus at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openMap(page);
    await page.reload();
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page.getByRole('searchbox')).toHaveValue('moose');
    await expect(page.locator('.count')).toHaveText('1 project');
    await expect(page.locator('#moose-navigation')).toBeFocused();
    await expect(page.locator('#moose-navigation h2')).toBeInViewport();
    await expect(page).toHaveURL('/projects/?area=Robotics&q=moose#moose-navigation');
  });

  test('Back and Forward retain the original search at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openMap(page);
    await page.goBack();
    await expect(page.getByRole('searchbox')).toHaveValue('moose');
    await expect(page.locator('#moose-navigation')).toBeFocused();
    await page.goForward();
    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page.getByRole('searchbox')).toHaveValue('moose');
  });
}

test('Back and Forward restore distinct filters without a hash', async ({ page }) => {
  await page.goto('/projects/');
  const search = page.getByRole('searchbox');
  const filters = page.getByRole('group', { name: 'Filter projects' });
  const selected = filters.getByRole('button', { pressed: true });
  const result = page.getByRole('article');

  await filters.getByRole('button', { name: 'AI & automation' }).click();
  await search.fill('assistant');
  await page.getByRole('link', { name: 'Booking system', exact: true }).click();
  await expect(page.locator('#bora-pms')).toBeFocused();
  await filters.getByRole('button', { name: 'Robotics' }).click();
  await search.fill('moose');

  await page.goBack();
  await expect(page).toHaveURL('/projects/?area=AI+%26+automation&q=assistant');
  await expect(search).toHaveValue('assistant');
  await expect(selected).toHaveText('AI & automation');
  await expect(result).toHaveAttribute('id', 'hotel-ai-chatbot');

  await page.goForward();
  await expect(page).toHaveURL('/projects/?area=Robotics&q=moose');
  await expect(search).toHaveValue('moose');
  await expect(selected).toHaveText('Robotics');
  await expect(result).toHaveAttribute('id', 'moose-navigation');
});

test('independent home visit does not inherit an older filter', async ({ page }) => {
  await openMap(page);
  await page.getByRole('link', { name: 'Piero Flores, home' }).click();
  await page.locator('article[data-project="moose-navigation"] a.case-link').click();
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(page.locator('.count')).toHaveText('19 projects');
});

test('Atelier and the shared pages preserve searches only for the current visit', async ({ page }) => {
  await page.goto('/projects/');
  const search = page.getByRole('searchbox');
  await search.fill('laser metrology');
  await page.getByRole('link', { name: 'Explore Atelier' }).click();
  await expect(page).toHaveURL('/projects/atelier-metrology/');
  await page.getByRole('link', { name: 'Probe reach', exact: true }).click();
  await expect(page.locator('#coverage')).toBeInViewport();
  await page.reload();
  await page.getByRole('link', { name: 'Back to projects' }).press('Enter');
  await expect(search).toHaveValue('laser metrology');
  await expect(page.locator('#atelier-metrology')).toBeFocused();
  await search.fill('camera wrist');
  await page.getByRole('link', { name: /View project.*Quanser QArm/ }).press('Enter');
  await expect(page).toHaveURL('/projects/qarm-fruit-sorting/');
  await page.getByRole('link', { name: 'Back to projects' }).press('Enter');
  await expect(search).toHaveValue('camera wrist');
  await expect(page.locator('#qarm-fruit-sorting')).toBeFocused();
});

test('incompatible legacy filters clear without discarding other parameters', async ({ page }) => {
  await page.goto('/projects/?area=Robotics&q=moose&from=cv#bora-pms');
  await expect(page.locator('#bora-pms')).toBeFocused();
  await expect(page).toHaveURL('/projects/?from=cv#bora-pms');
  await page.goto('/projects/?area=Unknown&q=moose');
  await expect(page).toHaveURL('/projects/?q=moose');
  await expect(page.locator('.count')).toHaveText('1 project');
});

test('related pages return to their own unfiltered index entry', async ({ page }) => {
  await page.goto('/projects/?q=assistant');
  await page.getByRole('link', { name: 'An AI assistant for hotel staff', exact: true }).click();
  await page.locator('[data-related]').click();
  await expect(page).toHaveURL('/projects/bora-pms/');
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL('/projects/#bora-pms');
  await expect(page.locator('#bora-pms')).toBeFocused();
});

test('local pages omit analytics and index queries stay out of requests and referrers', async ({ page }) => {
  const leaks: string[] = [];
  page.on('request', request => {
    if (/cloudflareinsights|[?&]q=moose/.test(request.url()) || request.headers().referer?.includes('q=moose'))
      leaks.push(request.url());
  });
  await openMap(page);
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
  await expect(page.getByRole('searchbox')).toHaveValue('moose');
  expect(leaks).toEqual([]);
});

test('a new tab gets a clean project and leaves the source list untouched', async ({ page }) => {
  await page.goto('/projects/?area=Robotics&q=moose');
  const popup = page.context().waitForEvent('page');
  await page.getByRole('link', { name: 'Explore the 3D map' }).click({ modifiers: ['ControlOrMeta'] });
  const map = await popup;
  await expect(map).toHaveURL('/projects/clearpath-moose/');
  await map.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(map).toHaveURL('/projects/#moose-navigation');
  await expect(map.getByRole('searchbox')).toHaveValue('');
  await expect(page).toHaveURL('/projects/?area=Robotics&q=moose');
});

test.describe('plain links', () => {
  test.use({ javaScriptEnabled: false });
  for (const [path, anchor] of [['purchase-orders', 'purchase-orders'], ['clearpath-moose', 'moose-navigation'],
      ['atelier-metrology', 'atelier-metrology']]) {
    test('works without client code on ' + path, async ({ page }) => {
      await page.goto('/projects/');
      await page.locator('#' + anchor + ' h2 a').click();
      await expect(page).toHaveURL('/projects/' + path + '/');
      await page.locator('[data-return]').click();
      await expect(page).toHaveURL('/projects/#' + anchor);
      await expect(page.locator('#' + anchor + ' h2')).toBeInViewport();
    });
  }
});
