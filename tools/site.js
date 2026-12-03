// Builds the GitHub Pages sites: <App>/docs/index.html for every app and nx-zoo/docs/index.html
// for the series. Content lives in site-data.js; styles in ../site/site.css (copied next to each page).
// usage: node tools/site.js
const fs = require('fs');
const path = require('path');
const { OWNER, apps } = require('./site-data');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'site', 'site.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'site', 'site.js'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pageUrl = (id) => `https://${OWNER}.github.io/${id}/`;
const repoUrl = (id) => `https://github.com/${OWNER}/${id}`;

const head = (title, desc, accent, icon) => `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#141418">
<link rel="icon" href="${icon}">
<link rel="stylesheet" href="assets/site.css">
<style>:root{--accent:${accent}}</style>
</head>`;

const series = (current) => `
<section id="series" class="wrap">
  <h2>NX Zoo 系列</h2>
  <p class="lead">同一套设计、同一种手感的 Switch 自制软件。</p>
  <div class="series">
    ${apps.map((a) => `<a class="app${a.id === current ? ' current' : ''}" href="${a.id === current ? '#top' : pageUrl(a.id)}" style="--accent:${a.accent}">
      <img src="${current ? `https://raw.githubusercontent.com/${OWNER}/${a.id}/main/docs/assets/logo.svg` : `assets/${a.icon}.svg`}" alt="" width="64" height="64" loading="lazy">
      <div><b>${a.cn} <span>${a.id}</span></b><small>${esc(a.tagline)}</small></div></a>`).join('\n    ')}
  </div>
</section>`;

const footer = (extra) => `
<footer class="wrap">
  <p>${extra}</p>
  <p class="dim">NX Zoo · Nintendo Switch 自制软件系列 · <a href="https://${OWNER}.github.io/nx-zoo/">系列主页</a> · <a href="https://github.com/${OWNER}">GitHub</a></p>
</footer>
<script>${js}</script>
</body>
</html>
`;

function appPage(a) {
  const shots = a.shots.map(([f, c]) => `<figure><img src="screenshots/${f}" alt="${esc(c)}" loading="lazy" data-zoom><figcaption>${esc(c)}</figcaption></figure>`).join('\n      ');
  const keys = a.keys ? `
  <h3>按键</h3>
  <div class="table"><table><thead><tr><th>位置</th><th>按键</th><th>作用</th></tr></thead><tbody>
    ${a.keys.map(([w, k, d]) => `<tr><td>${esc(w)}</td><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join('\n    ')}
  </tbody></table></div>` : '';
  return `${head(`${a.cn} ${a.id} · ${a.tagline}`, a.intro, a.accent, 'assets/logo.svg')}
<body id="top" data-repo="${OWNER}/${a.id}">
<nav class="bar"><div class="wrap">
  <a class="brand" href="#top"><img src="assets/logo.svg" alt="" width="28" height="28">${a.cn}<span>${a.id}</span></a>
  <div class="links"><a href="#features">功能</a>${a.shots.length ? '<a href="#shots">截图</a>' : ''}<a href="#install">安装</a><a href="#help">帮助</a><a href="#changelog">更新日志</a><a href="${repoUrl(a.id)}">GitHub</a></div>
</div></nav>

<header class="hero wrap">
  <img class="icon" src="assets/logo.svg" alt="${a.cn}" width="128" height="128">
  <h1>${a.cn}<span>${a.id}</span></h1>
  <p class="tagline">${esc(a.tagline)}</p>
  <div class="cta">
    <a class="btn primary" href="${repoUrl(a.id)}/releases/latest">下载最新版 <span data-latest></span></a>
    <a class="btn" href="${repoUrl(a.id)}">在 GitHub 上查看</a>
  </div>
  <p class="intro">${esc(a.intro)}</p>
  <div class="device${a.wide ? ' wide' : ''}"><img src="${a.hero ? `screenshots/${a.hero}` : 'assets/banner.png'}" alt="${a.hero ? `${a.cn} 截图` : a.cn}"></div>
</header>

<section id="features" class="wrap">
  <h2>功能</h2>
  <div class="grid">
    ${a.features.map(([t, d]) => `<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('\n    ')}
  </div>
</section>

${a.shots.length ? `<section id="shots" class="wrap">
  <h2>截图</h2>
  <div class="shots${a.wide ? ' wide' : ''}">
      ${shots}
  </div>
  ${a.shotNote ? `<p class="dim center">${esc(a.shotNote)}</p>` : ''}
</section>` : ''}

<section id="install" class="wrap">
  <h2>${a.installTitle || '安装'}</h2>
  <ol class="steps">${a.install.map((s) => `<li>${s}</li>`).join('')}</ol>
  <p class="dim">完整说明见 <a href="${repoUrl(a.id)}#readme">README</a>；从源码构建见 <a href="${repoUrl(a.id)}/blob/main/docs/DEVELOPMENT.md">开发文档</a>。</p>
</section>

<section id="help" class="wrap">
  <h2>使用帮助</h2>${keys}
  <h3>常见问题</h3>
  <div class="faq">
    ${a.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('\n    ')}
  </div>
  <p class="dim">没有找到答案？<a href="${repoUrl(a.id)}/issues">在 GitHub 提交问题</a>。</p>
</section>

<section id="changelog" class="wrap">
  <h2>更新日志</h2>
  <div class="releases" data-releases><p class="dim">正在读取 GitHub Releases…</p></div>
  <p class="dim"><a href="${repoUrl(a.id)}/blob/main/CHANGELOG.md">完整更新日志</a> · <a href="${repoUrl(a.id)}/blob/main/THIRD_PARTY.md">第三方组件与许可证</a></p>
</section>
${series(a.id)}
${footer(`${esc(a.disclaimer)}<br>以 ${esc(a.license)} 许可证开源。`)}`;
}

function hubPage() {
  const cards = apps.map((a) => `
  <a class="product" href="${pageUrl(a.id)}" style="--accent:${a.accent}">
    <img class="shot" src="https://raw.githubusercontent.com/${OWNER}/${a.id}/main/docs/${a.hero ? `screenshots/${a.hero}` : 'assets/banner.png'}" alt="" loading="lazy">
    <div class="meta"><img src="assets/${a.icon}.svg" alt="" width="56" height="56">
      <div><h3>${a.cn}<span>${a.id}</span></h3><p>${esc(a.tagline)}</p></div></div>
  </a>`).join('');
  return `${head('NX Zoo · Nintendo Switch 自制软件系列', '影狐、漫猫、牛影、囤囤鼠：同一套设计的 Switch 自制软件。', '#ECE8E1', 'assets/savesquirrel.svg')}
<body id="top">
<header class="hero wrap hub">
  <img class="banner" src="assets/banner.png" alt="NX Zoo">
  <p class="tagline">四款为中文用户设计的 Switch 自制软件，开源、免费、会自动更新。</p>
  <div class="cta"><a class="btn primary" href="#apps">看看都有什么</a><a class="btn" href="https://github.com/${OWNER}/nx-zoo">GitHub</a></div>
</header>
<section id="apps" class="wrap"><div class="products">${cards}
</div></section>
<section class="wrap">
  <h2>共同的约定</h2>
  <div class="grid">
    <div class="card"><h3>统一的设计</h3><p>同样的深色界面、图标体系和按键习惯，换一个软件不用重新适应。</p></div>
    <div class="card"><h3>在线更新</h3><p>每个软件都会检查 GitHub 上的新版本，下载后校验 SHA-256 再安装。</p></div>
    <div class="card"><h3>崩溃报告</h3><p>意外退出后可以一键上传报告，隐私信息会先被去掉，报告公开在 GitHub Issues。</p></div>
    <div class="card"><h3>开源</h3><p>全部源码公开，许可证跟随所用的上游项目：GPL-3.0、Apache-2.0、MIT。</p></div>
  </div>
</section>
${footer('本系列软件均为非官方自制软件，与任天堂及相关服务方没有任何关系。')}`;
}

for (const a of apps) {
  const dir = path.join(root, '..', a.id, 'docs');
  if (!fs.existsSync(dir)) continue;
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'assets', 'site.css'), css);
  fs.writeFileSync(path.join(dir, 'index.html'), appPage(a));
  fs.writeFileSync(path.join(dir, '.nojekyll'), '');
  console.log('wrote', path.join(dir, 'index.html'));
}
const hub = path.join(root, 'docs');
fs.mkdirSync(path.join(hub, 'assets'), { recursive: true });
fs.writeFileSync(path.join(hub, 'assets', 'site.css'), css);
fs.writeFileSync(path.join(hub, 'index.html'), hubPage());
fs.writeFileSync(path.join(hub, '.nojekyll'), '');
console.log('wrote', path.join(hub, 'index.html'));
