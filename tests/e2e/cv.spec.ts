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
  expect(pdf.toString('latin1')).not.toMatch(/\/URI\s*\((?:tel|sms):/i);
});

test('public CV includes the complete profile, employment and qualifications without a phone number', async ({ page }) => {
  await page.goto('/cv/');
  const cv = page.getByRole('main');
  await expect(cv.getByRole('heading', {level: 2})).toHaveText([
    'Professional profile', 'Professional experience', 'Selected engineering projects',
    'Technical skills', 'Education', 'Certifications and languages',
  ]);
  await expect(cv.locator('#experience-section h3')).toHaveText([
    'Head of AI & Automation', 'AI Automation Engineer', 'Full-Stack Software Engineer',
    'Automation Engineer', 'Mechanical Design Intern', 'Engineering Intern',
  ]);
  await expect(cv).toContainText('Alfa Soldadura');
  await expect(cv).toContainText('UK Graduate visa valid until 10 December 2028');
  await expect(cv).toContainText('26 of 27');
  await expect(cv).toContainText('IELTS Academic for UKVI 7.5');
  await expect(page.locator('a[href^="tel:" i], a[href^="sms:" i], [itemprop="telephone"]')).toHaveCount(0);
  expect(await page.locator('body').innerText()).not.toMatch(/(?:\+44\s*|0)7(?:[\s-]*\d){9}\b/);
});

test('the 12 case links match the public PDF in order and work without JavaScript', async ({ browser, request }) => {
  const pdf = await (await request.get('/cv/Piero-Flores-CV.pdf')).body();
  const paths = Array.from(
    pdf.toString('latin1').matchAll(/\/URI\s*\(https:\/\/pieroscv\.com(\/projects\/[a-z0-9-]+\/)\)/g),
    match => match[1],
  );
  expect(paths).toHaveLength(12);
  expect(new Set(paths).size).toBe(12);
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto('/cv/');
    const links = page.locator('main a[href^="/projects/"]:not([href="/projects/"])');
    await expect(links).toHaveCount(12);
    await expect(page.locator('#experience-section li a')).toHaveCount(5);
    await expect(page.locator('#projects-section h3 a')).toHaveCount(7);
    for (const [i, path] of paths.entries()) {
      await expect(links.nth(i)).toHaveAttribute('href', path);
      await expect(links.nth(i)).toBeVisible();
    }
    await links.nth(5).click();
    await expect(page).toHaveURL('/projects/atelier-metrology/');
  } finally {
    await page.close();
  }
});
