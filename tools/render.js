// Renders brand SVG/HTML to PNG with the pre-installed Playwright Chromium.
// usage: node tools/render.js <in.svg|in.html> <out.png> <width> <height> [scale]
const { chromium } = require('playwright-core');
const path = require('path');

(async () => {
  const [input, out, w, h, scale] = process.argv.slice(2);
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({
    viewport: { width: +w, height: +h },
    deviceScaleFactor: +(scale || 1),
  });
  const url = 'file://' + path.resolve(input);
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.screenshot(out.endsWith('.jpg') ? { path: out, type: 'jpeg', quality: 92 } : { path: out, omitBackground: true });
  await browser.close();
})();
