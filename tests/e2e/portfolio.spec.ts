import { expect, test } from '@playwright/test';

test('job title, featured links and CV agree', async ({ page }) => {
  await page.goto('/');
  const job = 'Head of AI & Automation';
  await expect(page.getByText(job + ' at Elevate AI')).toBeVisible();
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(person.jobTitle).toBe(job);
  const links = await page.locator('article a').evaluateAll(as=>as.map(a=>a.getAttribute('href')!));
  for (const url of links) {
    await page.goto(url);
    await expect(page.locator('article:target h2')).toBeInViewport();
  }
  await page.goto('/cv/');
  await expect(page.getByRole('heading',{name:job})).toBeVisible();
  await expect(page.getByRole('heading',{name:'AI Automation Engineer'})).toBeVisible();
  await expect(page.getByText('Nov 2025 – Sep 2026')).toBeVisible();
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

test('keyboard runs both directions with reduced motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const button = page.getByRole('button',{name:'Run cycle'});
  await button.press('Enter');
  await expect(page.locator('#workpiece')).toHaveAttribute('transform','translate(294 351)');
  await page.getByRole('button',{name:'Return part'}).press('Space');
  await expect(page.locator('#workpiece')).toHaveAttribute('transform','translate(125 351)');
});

test('small screens have no horizontal scroll', async ({page})=>{
  await page.setViewportSize({width:320,height:800});
  for (const route of ['/', '/projects/', '/cv/', '/blog/', '/blog/qarm-fruit-sorting/']) {
    await page.goto(route);
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth), route).toBeLessThanOrEqual(320);
  }
});
