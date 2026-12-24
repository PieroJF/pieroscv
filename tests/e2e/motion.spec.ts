import { test, expect } from '@playwright/test';

test('reduced motion skips the intro and still supports gallery swipes', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.locator('.hero').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
  await page.goto('/projects/');
  await page.locator('#moose-navigation .preview').click();
  const art = page.locator('.viewer-art');
  await art.dispatchEvent('touchstart', {touches:[{identifier: 1,clientX:220,clientY:100}]});
  await art.dispatchEvent('touchend', {touches:[],changedTouches:[{identifier: 1,clientX:92,clientY:108}]});
  await expect(page.locator('.step span')).toHaveText('2 / 4');
  expect(await art.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});
