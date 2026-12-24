import { chromium } from 'playwright';
import { mkdir, readFile, readdir } from 'node:fs/promises';
const output = 'public/og/projects';
const font = async (name) =>
  (
    await readFile(
      'node_modules/@fontsource-variable/' + name + '/files/' + name + '-latin-wght-normal.woff2',
    )
  ).toString('base64');
const display = await font('space-grotesk'),
  body = await font('inter');
const entries = (await readdir('dist/projects', { withFileTypes: true })).filter(
  (d) => d.isDirectory() && !['clearpath-moose', 'atelier-metrology'].includes(d.name),
);
if (entries.length !== 17) throw new Error('Expected 17 generated previews');
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const { name } of entries) {
    const html = await readFile('dist/projects/' + name + '/index.html', 'utf8');
    // The compiled title already encodes HTML text. Reject embedded tags.
    const title = html.match(/<title>([^<]+) \| Piero Flores<\/title>/i)?.[1];
    if (!title || !/^[a-z0-9-]+$/.test(name)) throw new Error(name);
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, javaScriptEnabled: false });
    const card =
      '<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>' +
      '@font-face{font-family:Display;src:url(data:font/woff2;base64,' +
      display +
      ')}' +
      '@font-face{font-family:Text;src:url(data:font/woff2;base64,' +
      body +
      ')}' +
      'body{margin:0;background:#f2f7f9;color:#102940;padding:72px;border-top:14px solid #006e66;font:32px Text}' +
      'h1{font:680 78px/1.06 Display;letter-spacing:-3px;text-wrap:balance;margin:60px 0}' +
      'footer{position:absolute;left:72px;bottom:60px;color:#006e66}</style>' +
      '<body>Piero Flores<h1>' +
      title +
      '</h1><footer>pieroscv.com/projects/' +
      name +
      '/</footer></body></html>';
    await page.route('**/*', (route) =>
      route.request().url() === 'https://preview.invalid/' + name
        ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: card })
        : route.abort(),
    );
    await page.goto('https://preview.invalid/' + name);
    const box = await page.locator('h1').boundingBox();
    const footer = await page.locator('footer').boundingBox();
    if (!footer || footer.x + footer.width > 1128 || footer.height > 52)
      throw new Error('Review footer layout: ' + name);
    if (!box || box.y + box.height > 506) throw new Error('Review title layout: ' + name);
    await page.screenshot({ path: output + '/' + name + '.png' });
    await page.close();
  }
} finally {
  await browser.close();
}
