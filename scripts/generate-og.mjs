// Run after npm run build. Reuse the featured project artwork and site typography.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', async route=>{
    const url = new URL(route.request().url());
    if (url.hostname !== 'localhost' || !/^\/_astro\/[A-Za-z0-9_.-]+\.(css|woff2|webp)$/.test(url.pathname))
      return route.abort();
    return route.fulfill({ path:'dist'+url.pathname });
  });
  const pageHtml = await readFile('dist/index.html', 'utf8');
  await page.setContent(pageHtml.replace('<head>', '<head><base href="http://localhost/">').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,''));
  await page.addStyleTag({content:`
    body {background:var(--wash)}
    .mast, .hero-copy>*:not(h1,.role), .site-footer,.block-section {display:none}
    .hero {height:630px; padding-block:0}
    .hero-copy::before { content:"pieroscv.com";font-size:25px;color:var(--color-muted); }
    .hero-copy::after { display:block;content:"AI, automation & robotics";margin-top:38px;font-size:28px; }
  `});
  await page.locator('.spotlight img').waitFor();
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'public/og.png' });
} finally { await browser.close(); }
