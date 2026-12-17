import { test, expect } from '@playwright/test';

test('the approach settles and both pick directions end on the correct fixture', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const wrist = page.locator('#wrist');
  const part = page.locator('#workpiece');
  await expect(wrist).toHaveAttribute('transform','translate(125 186)');
  await page.getByRole('button',{name:'Run cycle'}).click();
  await expect(page.locator('#run-arm')).toHaveAttribute('aria-disabled','true');
  await expect(page.locator('#part-shadow')).toHaveAttribute('cx','294');
  await expect(page.getByRole('button',{name:'Return part'})).toBeVisible({timeout:8000});
  await expect(part).toHaveAttribute('transform','translate(294 351)');
  await page.getByRole('button',{name:'Return part'}).click();
  await expect(page.getByRole('button',{name:'Run cycle'})).toBeVisible({timeout:8000});
  await expect(part).toHaveAttribute('transform','translate(125 351)');
});

test('reduced motion skips the intro and still supports gallery swipes', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#wrist')).toHaveAttribute('transform', 'translate(125 186)');
  expect(await page.locator('.hero').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
  await page.goto('/projects/');
  await page.locator('#moose-navigation .preview').click();
  const art = page.locator('.viewer-art');
  await art.dispatchEvent('touchstart', {touches:[{identifier: 1,clientX:220,clientY:100}]});
  await art.dispatchEvent('touchend', {touches:[],changedTouches:[{identifier: 1,clientX:92,clientY:108}]});
  await expect(page.locator('.step span')).toHaveText('2 / 4');
  expect(await art.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});
