// Abstract "film poster" and backdrop images for NiuTV's mock fnOS server, so documentation
// screenshots show tidy artwork instead of plain gradients (and no real films' posters).
// usage: node tools/mock-posters.js <NiuTV>/tools/mock_server/assets
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const out = process.argv[2];
if (!out) throw new Error('usage: mock-posters.js <assets dir>');

// [sky top, sky bottom, sun, far hills, near hills]
const palettes = [
  ['#0F1B2D', '#3B5B7A', '#F2C46D', '#22344D', '#101826'],
  ['#2B1A2E', '#B4566A', '#FFD3A0', '#5B2A44', '#26131F'],
  ['#0D2622', '#2F7A6B', '#E8F1D6', '#174039', '#0A1A17'],
  ['#1E1B3A', '#5C4FA8', '#F5E1FF', '#2E2A5C', '#141229'],
  ['#2A1608', '#C66A2B', '#FFE3B0', '#5A2E12', '#1F1006'],
  ['#0B1620', '#1F4E6B', '#9FD3E8', '#163447', '#08121A'],
  ['#231A12', '#8C7A5B', '#F1E6D0', '#3E3427', '#17120C'],
  ['#1A0F1F', '#6B2F5E', '#F4A3B5', '#3B1A36', '#120A15'],
  ['#101A10', '#4F7A3A', '#E6F2C2', '#24391C', '#0B130A'],
  ['#14141C', '#3A3A52', '#D9D9E8', '#24243A', '#0E0E15'],
];

function scene([sky1, sky2, sun, far, near], w, h, seed) {
  const r = (n) => {
    seed = (seed * 9301 + 49297) % 233280;
    return (seed / 233280) * n;
  };
  const ridge = (base, amp, steps) => {
    let d = `M0 ${h}`;
    for (let i = 0; i <= steps; i++) d += ` L${(w * i) / steps} ${base - r(amp)}`;
    return d + ` L${w} ${h} Z`;
  };
  const sunR = Math.min(w, h) * (0.16 + r(0.08));
  const sunX = w * (0.3 + r(0.4)), sunY = h * (0.36 + r(0.12));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="${sun}" stop-opacity=".55"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR * 2.6}" fill="url(#glow)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${sun}"/>
  <path d="${ridge(h * 0.68, h * 0.16, 7)}" fill="${far}" stroke="${far}" stroke-linejoin="round" stroke-width="6"/>
  <path d="${ridge(h * 0.86, h * 0.14, 5)}" fill="${near}" stroke="${near}" stroke-linejoin="round" stroke-width="6"/>
  <rect width="${w}" height="${h}" filter="url(#grain)"/>
</svg>`;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const shot = async (svg, w, h, file) => {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 88 });
  };
  for (let i = 0; i < 10; i++) await shot(scene(palettes[i], 600, 900, i * 7 + 3), 600, 900, `poster_${String(i + 1).padStart(2, '0')}.jpg`);
  for (let i = 0; i < 5; i++) await shot(scene(palettes[(i * 3 + 1) % 10], 1280, 720, i * 11 + 5), 1280, 720, `backdrop_${i + 1}.jpg`);
  await browser.close();
  console.log('wrote 10 posters and 5 backdrops to', out);
})();
