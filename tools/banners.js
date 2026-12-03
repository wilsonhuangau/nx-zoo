// README banners + logo files for every NX Zoo app (written to <app>/docs/assets/).
// usage: node tools/banners.js
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const apps = [
  { id: 'VidFox', icon: 'vidfox', cn: '影狐', tag: 'Switch 上的动漫、电影、电视剧播放器', accent: '#E07F52' },
  { id: 'Comicat', icon: 'comicat', cn: '漫猫', tag: 'Switch 上的漫画阅读器', accent: '#A99BE0' },
  { id: 'NiuTV', icon: 'niutv', cn: '牛影', tag: '飞牛影视 fnOS 的 Switch 客户端', accent: '#8EAEDC' },
  { id: 'SaveSquirrel', icon: 'savesquirrel', cn: '囤囤鼠', tag: '自托管的 Switch 云存档与游戏时长统计', accent: '#93C2A0' },
];
const font = `"PingFang SC","Noto Sans SC","Hiragino Sans GB",sans-serif`;

const banner = (a, svg) => `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0}
  .b{width:1280px;height:400px;box-sizing:border-box;padding:0 96px;display:flex;align-items:center;gap:56px;
     background:radial-gradient(900px 500px at 85% -20%, ${a.accent}22, transparent 60%), linear-gradient(180deg,#22222A,#141418);
     font-family:${font};color:#ECE8E1;position:relative;overflow:hidden}
  .i{width:200px;height:200px;flex:none;filter:drop-shadow(0 24px 40px rgba(0,0,0,.45))}
  .i svg{width:100%;height:100%}
  h1{margin:0;font-size:76px;font-weight:700;letter-spacing:4px;line-height:1}
  h1 small{font-size:40px;font-weight:500;letter-spacing:1px;color:#9C978F;margin-left:22px}
  p{margin:26px 0 0;font-size:30px;color:#C9C4BB;letter-spacing:1px}
  .s{position:absolute;right:48px;bottom:30px;font-size:18px;letter-spacing:3px;color:#6E6A64}
  .s b{color:${a.accent};font-weight:600}
</style><div class="b"><div class="i">${svg}</div><div><h1>${a.cn}<small>${a.id}</small></h1><p>${a.tag}</p></div>
<div class="s"><b>NX ZOO</b> · Nintendo Switch 自制软件系列</div></div>`;

const series = (icons) => `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0}
  .b{width:1280px;height:400px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;
     background:linear-gradient(180deg,#22222A,#141418);font-family:${font};color:#ECE8E1}
  .r{display:flex;gap:36px} .r div{width:120px;height:120px;filter:drop-shadow(0 18px 28px rgba(0,0,0,.45))}
  .r svg{width:100%;height:100%}
  h1{margin:0;font-size:54px;letter-spacing:8px;font-weight:700} h1 span{color:#9C978F;font-weight:500;letter-spacing:2px;font-size:30px;margin-left:16px}
</style><div class="b"><div class="r">${icons.map((s) => `<div>${s}</div>`).join('')}</div>
<h1>NX ZOO<span>Switch 自制软件系列</span></h1></div>`;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const render = async (html, w, h, file) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    await page.screenshot({ path: file, omitBackground: true });
    await page.close();
  };
  // Icons go in as <img> data URIs: inlined SVGs would share gradient/mask ids.
  const img = (svg) => `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:100%;height:100%;display:block">`;
  const svgs = [];
  for (const a of apps) {
    const svg = fs.readFileSync(path.join(root, 'brand/icons', a.icon + '.svg'), 'utf8');
    svgs.push(img(svg));
    const dir = path.join(root, '..', a.id, 'docs', 'assets');
    if (!fs.existsSync(path.join(root, '..', a.id))) continue;
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(root, 'brand/icons', a.icon + '.svg'), path.join(dir, 'logo.svg'));
    await render(`<body style="margin:0;width:256px;height:256px">${img(svg)}</body>`, 256, 256, path.join(dir, 'logo.png'));
    await render(banner(a, img(svg)), 1280, 400, path.join(dir, 'banner.png'));
    console.log('wrote', dir);
  }
  const hub = path.join(root, 'docs', 'assets');
  fs.mkdirSync(hub, { recursive: true });
  await render(series(svgs), 1280, 400, path.join(hub, 'banner.png'));
  for (const a of apps) fs.copyFileSync(path.join(root, 'brand/icons', a.icon + '.svg'), path.join(hub, a.icon + '.svg'));
  await browser.close();
})();
