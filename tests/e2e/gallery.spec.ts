import { test, expect } from '@playwright/test';

for (const width of [320, 1440]) {
  test(`project galleries work at ${width}px with buttons and a keyboard`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/projects/');
    const dialog = page.getByRole('dialog');
    for (const [id, total] of [['qarm-fruit-sorting', 4], ['robodk-fiab', 4], ['moose-navigation', 4], ['atelier-metrology', 4], ['fred-factory', 1]] as const) {
      const opener = page.locator(`#${id} .preview`);
      await opener.click();
      await expect(dialog).toBeVisible();
      const next = dialog.getByRole('button', { name: 'Next image' });
      await expect(next).toBeVisible({ visible: total > 1 });
      const photos = new Set();
      for (let n = 0; n < total; n++) {
        const img = dialog.getByRole('img');
        if (total > 1) await expect(dialog.locator('.step span')).toHaveText(`${n + 1} / ${total}`);
        await img.evaluate((el: HTMLImageElement) => el.decode());
        const name = await img.getAttribute('alt');
        expect(name).toBeTruthy();
        photos.add(name);
        await expect(dialog.getByRole('status')).toHaveText(name!);
        const bounds = await img.boundingBox();
        expect(bounds!.width).toBeLessThanOrEqual(width);
        if (total > 1) await next.click();
      }
      expect(photos.size).toBe(total);
      if (total > 1) {
        await page.keyboard.press('ArrowLeft');
        await expect(dialog.getByText(`${total} / ${total}`)).toBeVisible();
        await page.keyboard.press('ArrowRight');
        await expect(dialog.getByText(`1 / ${total}`)).toBeVisible();
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    }
  });
}

test('thesis figures identify their source and simulation, and work without media stays text only', async ({page}) => {
  await page.goto('/projects/');
  const project = page.locator('#atelier-metrology');
  await expect(project.locator('figcaption')).toContainText('MSc thesis, simulated scan');
  await expect(project.locator('.preview img')).toHaveAttribute('alt', /SIM1.*simulated laser scan/);
  await expect(project.locator('[data-caption]').nth(0)).toHaveAttribute('data-caption', /Figure 2 /);
  await expect(project.locator('[data-caption]').nth(1)).toHaveAttribute('data-caption', /Figure 4 .*Simulated/);
  await expect(project.locator('[data-caption]').nth(2)).toHaveAttribute('data-caption', /Figure 10.*simulation mesh/);
  await page.goto('/');
  for (const slug of ['purchase-orders', 'hotel-ai-chatbot']) {
    const item = page.locator('.case-link[href="/projects/' + slug + '/"]');
    await expect(item).toBeVisible();
    await expect(item.locator('.case-art, img')).toHaveCount(0);
  }
});

test('FIAB plays the original GIF in view and respects playback choices', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const url of ['/', '/projects/#robodk-fiab']) {
    await page.goto(url);
    const button = page.getByRole('button', { name: 'Play simulation' });
    await button.scrollIntoViewIfNeeded();
    const image = page.locator('.robodk-fiab img, #robodk-fiab .preview img');
    const source = () => image.evaluate((el: HTMLImageElement) => el.currentSrc);
    await expect.poll(source).toMatch(/cell.*webp/);
    await button.click();
    await expect.poll(source).toMatch(/hero.*gif/);
    await image.evaluate((el: HTMLImageElement) => el.decode());
    await page.getByRole('button', { name: 'Stop simulation' }).click();
    await expect.poll(source).toMatch(/cell.*webp/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect.poll(source).toMatch(/hero.*gif/);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(source).toMatch(/cell.*webp/);
  }
  await expect(page.locator('#robodk-fiab').getByRole('link', { name: 'View the animation' }))
    .toHaveAttribute('href', 'https://github.com/PieroJF/fiab-assembly-cell-original/blob/master/media/hero.gif');
});

test('nonempty project results can be reset without reloading', async ({page}) => {
  await page.goto('/projects/');
  await page.getByRole('button', {name:'Robotics'}).click();
  await page.getByRole('searchbox').fill('Moose');
  await expect(page.locator('.count')).toHaveText('1 project');
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(page.locator('.count')).toHaveText('19 projects');
  await expect(page.getByRole('searchbox')).toBeFocused();
  expect(new URL(page.url()).search).toBe('');
});

test('copy email gives feedback without opening a mail app', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name:'Copy email address' }).click();
  await expect(page.locator('.copy-result')).toHaveText('Email copied');
  expect(await page.locator('body').getAttribute('data-copied')).toEqual(await page.locator('.email').innerText());
});

test('the title opens a page while the thumbnail opens the gallery', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/');
  const card = page.locator('#qarm-fruit-sorting');
  await expect(page.locator('article.project h2 a[data-case]')).toHaveCount(19);
  const zoom = card.getByRole('link', { name: /4 images/ });
  expect((await card.locator('h2').boundingBox())!.y).toBeLessThan((await zoom.boundingBox())!.y);
  await zoom.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  await card.getByRole('link', { name: 'Fruit sorting with a Quanser QArm', exact: true }).press('Enter');
  await expect(page).toHaveURL('/projects/qarm-fruit-sorting/');
});
