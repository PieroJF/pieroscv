import { expect, test } from '@playwright/test';

const atelier = '/projects/atelier-metrology/';
const explore = { name: 'Explore Atelier', exact: true };

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`Atelier leads the home page and project listings at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const hero = page.locator('.hero');
    const feature = hero.locator('article.featured[data-project="atelier-metrology"]');
    const title = feature.getByRole('heading', { level: 2, name: 'Atelier', exact: true });
    const image = feature.getByRole('img');
    await expect(title).toBeInViewport();
    await expect(image).toBeVisible();
    await expect(image).not.toHaveJSProperty('naturalWidth', 0);
    await expect(image).toBeInViewport();
    const action = hero.getByRole('link', explore);
    await expect(action).toBeInViewport();
    await action.click();
    await expect(page).toHaveURL(atelier);
    await expect(page.getByRole('heading', { level: 1, name: 'Atelier', exact: true })).toBeVisible();

    await page.goto('/projects/');
    const first = page.locator('article.project:visible').first();
    await expect(first).toHaveId('atelier-metrology');
    await expect(first.getByRole('link', explore)).toBeInViewport();
    await page.getByRole('searchbox').fill('laser metrology');
    await expect(first).toHaveId('atelier-metrology');
    await page.getByRole('searchbox').clear();
    const robotics = page.getByRole('button', { name: 'Robotics', exact: true });
    await robotics.click();
    await expect(robotics).toHaveAttribute('aria-pressed', 'true');
    await expect(first).toHaveId('atelier-metrology');
    await first.getByRole('link', explore).click();
    await expect(page).toHaveURL(atelier);
  });
}

test('job title, featured links and CV agree', async ({ page }) => {
  await page.goto('/');
  const job = 'Head of AI & Automation';
  await expect(page.getByText(job + ' at Elevate AI')).toBeVisible();
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(person.jobTitle).toBe(job);
  const featured = ['atelier-metrology', 'qarm-fruit-sorting', 'robodk-fiab', 'clearpath-moose',
    'fred-factory', 'purchase-orders', 'hotel-ai-chatbot'];
  const links = page.locator('article.featured a');
  await expect(links).toHaveCount(7);
  await expect(page.locator('.spotlight a.open')).toHaveAttribute('href', atelier);
  await expect(page.locator('a.case-link')).toHaveCount(6);
  for (const [index, slug] of featured.entries()) {
    const link = links.nth(index);
    const url = '/projects/' + slug + '/';
    await expect(link).toHaveAttribute('href', url);
    await link.click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await page.goBack();
  }
  await page.goto('/cv/');
  for (const id of ['purchase-orders', 'bora-pms', 'atelier-metrology', 'fred-factory']) {
    await expect(page.locator('.resume a[href="/projects/' + id + '/"]')).toHaveCount(1);
  }
  await expect(page.getByRole('heading',{name:job})).toBeVisible();
  await expect(page.getByRole('heading',{name:'AI Automation Engineer'})).toBeVisible();
  await expect(page.getByText('November 2025 to September 2026')).toBeVisible();
});

test('filters persist across reload, clear empty results and reveal linked work', async ({page})=>{
  await page.goto('/projects/');
  const search = page.getByRole('searchbox');
  await page.getByRole('button',{name:'Robotics'}).click();
  await search.fill('camera wrist');
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#qarm-fruit-sorting')).toBeVisible();
  await search.fill('nonsense-query');
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(page.getByRole('article')).toHaveCount(19);
  await page.getByRole('button',{name:'AI & automation'}).click();
  await page.getByRole('link',{name:'Booking system'}).click();
  await expect(page.locator('#bora-pms h2')).toBeInViewport();
});

test('engineering notes follow the featured projects on the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
    'Atelier', 'Featured work', 'Engineering notes',
  ]);
});

test('small screens have no horizontal scroll', async ({page})=>{
  await page.setViewportSize({width:320,height:800});
  for (const route of ['/', '/projects/', '/cv/', '/blog/', '/blog/qarm-fruit-sorting/']) {
    await page.goto(route);
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth), route).toBeLessThanOrEqual(320);
  }
});
