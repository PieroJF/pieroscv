import { expect, test } from '@playwright/test';

test('cv page offers the pdf and the pdf is served', async ({ page, request }) => {
  await page.goto('/cv');
  const link = page.getByRole('link', { name: 'Download PDF' });
  await expect(link).toHaveAttribute('href', '/cv/Piero-Flores-CV.pdf');

  const res = await request.get('/cv/Piero-Flores-CV.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
  const pdf = await res.body();
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.subarray(-64).toString()).toContain('%%EOF');
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
});

test('cv page shows the four sections', async ({ page }) => {
  await page.goto('/cv');
  for (const name of ['Education', 'Technical skills', 'Experience', 'Languages & mobility']) {
    await expect(page.getByRole('heading', { name: new RegExp(name) })).toBeVisible();
  }
});
