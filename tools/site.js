// Builds the GitHub Pages sites: <App>/docs/index.html (Chinese) and <App>/docs/en/index.html
// (English) for every app, and the same pair for the series in nx-zoo/docs. Content lives in
// site-data.js (Chinese) and site-data-en.js (English); styles in ../site/site.css (copied next to
// each page).
// usage: node tools/site.js
const fs = require('fs');
const path = require('path');
const { OWNER, apps } = require('./site-data');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'site', 'site.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'site', 'site.js'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pageUrl = (id, lang) => `https://${OWNER}.github.io/${id}/${lang === 'en' ? 'en/' : ''}`;
const repoUrl = (id) => `https://github.com/${OWNER}/${id}`;

// UI strings. `b` is the path from the page to the docs root ('' or '../').
const UI = {
  zh: {
    html: 'zh-CN', b: '', other: 'en', otherHref: 'en/', otherLabel: 'English',
    features: '功能', shots: '截图', install: '安装', help: '帮助', helpTitle: '使用帮助', changelog: '更新日志',
    download: '下载最新版', viewGithub: '在 GitHub 上查看', screenshotOf: (n) => `${n} 截图`,
    keys: '按键', keyCols: ['位置', '按键', '作用'], faq: '常见问题',
    noAnswer: (u) => `没有找到答案？<a href="${u}">在 GitHub 提交问题</a>。`,
    readme: (id) => `完整说明见 <a href="${repoUrl(id)}#readme">README</a>；从源码构建见 <a href="${repoUrl(id)}/blob/main/docs/DEVELOPMENT.md">开发文档</a>。`,
    loadingReleases: '正在读取 GitHub Releases…', fullChangelog: '完整更新日志', thirdParty: '第三方组件与许可证',
    series: 'NX Zoo 系列', seriesLead: '同一套设计、同一种手感的 Switch 自制软件。',
    footer: 'NX Zoo · Nintendo Switch 自制软件系列', seriesHome: '系列主页',
    license: (l) => `以 ${esc(l)} 许可证开源。`,
    hubTitle: 'NX Zoo · Nintendo Switch 自制软件系列',
    hubDesc: '影狐、漫猫、牛影、囤囤鼠：同一套设计的 Switch 自制软件。',
    hubTagline: '四款为中文用户设计的 Switch 自制软件，开源、免费、会自动更新。',
    hubCta: '看看都有什么', hubCommon: '共同的约定',
    hubCards: [
      ['统一的设计', '同样的深色界面、图标体系和按键习惯，换一个软件不用重新适应。'],
      ['在线更新', '每个软件都会检查 GitHub 上的新版本，下载后校验 SHA-256 再安装。'],
      ['崩溃报告', '意外退出后可以一键上传报告，隐私信息会先被去掉，报告公开在 GitHub Issues。'],
      ['开源', '全部源码公开，许可证跟随所用的上游项目：GPL-3.0、Apache-2.0、MIT。'],
    ],
    hubDisclaimer: '本系列软件均为非官方自制软件，与任天堂及相关服务方没有任何关系。',
  },
  en: {
    html: 'en', b: '../', other: 'zh', otherHref: '../', otherLabel: '中文',
    features: 'Features', shots: 'Screenshots', install: 'Install', help: 'Help', helpTitle: 'Help', changelog: 'Changelog',
    download: 'Download latest', viewGithub: 'View on GitHub', screenshotOf: (n) => `${n} screenshot`,
    keys: 'Controls', keyCols: ['Where', 'Button', 'Action'], faq: 'FAQ',
    noAnswer: (u) => `Can't find an answer? <a href="${u}">Open an issue on GitHub</a>.`,
    readme: (id) => `Full instructions are in the <a href="${repoUrl(id)}/blob/main/README.en.md">README</a>; to build from source, see the <a href="${repoUrl(id)}/blob/main/docs/DEVELOPMENT.md">development docs</a> (in Chinese).`,
    loadingReleases: 'Loading GitHub Releases…', fullChangelog: 'Full changelog', thirdParty: 'Third-party components and licenses',
    series: 'The NX Zoo series', seriesLead: 'Switch homebrew apps with one design and one feel.',
    footer: 'NX Zoo · Nintendo Switch homebrew series', seriesHome: 'Series home',
    license: (l) => `Open source under the ${esc(l)} license.`,
    hubTitle: 'NX Zoo · Nintendo Switch homebrew series',
    hubDesc: 'VidFox, Comicat, NiuTV and SaveSquirrel: Switch homebrew apps with one shared design.',
    hubTagline: 'Four Switch homebrew apps, designed for Chinese-speaking users: open source, free, and self-updating.',
    hubCta: 'See the apps', hubCommon: 'What they share',
    hubCards: [
      ['One design', 'The same dark interface, icon system and button habits, so switching apps needs no relearning.'],
      ['Online update', 'Every app checks GitHub for new versions and verifies SHA-256 before installing.'],
      ['Crash reports', 'After an unexpected exit, upload a report with one tap; private data is removed first and reports are public in GitHub Issues.'],
      ['Open source', 'All source code is public, under licenses that follow the upstream projects: GPL-3.0, Apache-2.0, MIT.'],
    ],
    hubDisclaimer: 'All apps in this series are unofficial homebrew and are not affiliated with Nintendo or any related service.',
  },
};

// Per-language view of an app: Chinese is the base, English overrides it.
const view = (a, lang) => (lang === 'en'
  ? { ...a, ...a.en, title: `${a.id}<span>${a.cn}</span>`, plain: a.id }
  : { ...a, title: `${a.cn}<span>${a.id}</span>`, plain: `${a.cn} ${a.id}` });

const head = (t, title, desc, accent, icon, alt) => `<!doctype html>
<html lang="${t.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#141418">
<link rel="alternate" hreflang="zh-CN" href="${alt.zh}">
<link rel="alternate" hreflang="en" href="${alt.en}">
<link rel="icon" href="${icon}">
<link rel="stylesheet" href="${t.b}assets/site.css">
<style>:root{--accent:${accent}}</style>
</head>`;

const series = (t, lang, current) => `
<section id="series" class="wrap">
  <h2>${t.series}</h2>
  <p class="lead">${t.seriesLead}</p>
  <div class="series">
    ${apps.map((x) => { const a = view(x, lang); return `<a class="app${a.id === current ? ' current' : ''}" href="${a.id === current ? '#top' : pageUrl(a.id, lang)}" style="--accent:${a.accent}">
      <img src="https://raw.githubusercontent.com/${OWNER}/${a.id}/main/docs/assets/logo.svg" alt="" width="64" height="64" loading="lazy">
      <div><b>${a.title.replace("<span>", " <span>")}</b><small>${esc(a.tagline)}</small></div></a>`; }).join('\n    ')}
  </div>
</section>`;

const footer = (t, lang, extra) => `
<footer class="wrap">
  <p>${extra}</p>
  <p class="dim">${t.footer} · <a href="${pageUrl('nx-zoo', lang)}">${t.seriesHome}</a> · <a href="https://github.com/${OWNER}">GitHub</a> · <a href="${t.otherHref}" hreflang="${UI[t.other].html}">${t.otherLabel}</a></p>
</footer>
<script>${js}</script>
</body>
</html>
`;

function appPage(x, lang) {
  const t = UI[lang];
  const b = t.b;
  const a = view(x, lang);
  const shots = a.shots.map(([f, c]) => `<figure><img src="${b}screenshots/${f}" alt="${esc(c)}" loading="lazy" data-zoom><figcaption>${esc(c)}</figcaption></figure>`).join('\n      ');
  const keys = a.keys ? `
  <h3>${t.keys}</h3>
  <div class="table"><table><thead><tr>${t.keyCols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>
    ${a.keys.map(([w, k, d]) => `<tr><td>${esc(w)}</td><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join('\n    ')}
  </tbody></table></div>` : '';
  return `${head(t, `${a.plain} · ${a.tagline}`, a.intro, a.accent, `${b}assets/logo.svg`, { zh: pageUrl(a.id, 'zh'), en: pageUrl(a.id, 'en') })}
<body id="top" data-repo="${OWNER}/${a.id}">
<nav class="bar"><div class="wrap">
  <a class="brand" href="#top"><img src="${b}assets/logo.svg" alt="" width="28" height="28">${a.title}</a>
  <div class="links"><a href="#features">${t.features}</a>${a.shots.length ? `<a href="#shots">${t.shots}</a>` : ''}<a href="#install">${t.install}</a><a href="#help">${t.help}</a><a href="#changelog">${t.changelog}</a><a class="lang" href="${t.otherHref}" hreflang="${UI[t.other].html}">${t.otherLabel}</a><a href="${repoUrl(a.id)}">GitHub</a></div>
</div></nav>

<header class="hero wrap">
  <img class="icon" src="${b}assets/logo.svg" alt="${a.plain}" width="128" height="128">
  <h1>${a.title}</h1>
  <p class="tagline">${esc(a.tagline)}</p>
  <div class="cta">
    <a class="btn primary" href="${repoUrl(a.id)}/releases/latest">${t.download} <span data-latest></span></a>
    <a class="btn" href="${repoUrl(a.id)}">${t.viewGithub}</a>
  </div>
  <p class="intro">${esc(a.intro)}</p>
  <div class="device${a.wide ? ' wide' : ''}"><img src="${b}${a.hero ? `screenshots/${a.hero}` : 'assets/banner.png'}" alt="${a.hero ? t.screenshotOf(a.plain) : a.plain}"></div>
</header>

<section id="features" class="wrap">
  <h2>${t.features}</h2>
  <div class="grid">
    ${a.features.map(([h, d]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('\n    ')}
  </div>
</section>

${a.shots.length ? `<section id="shots" class="wrap">
  <h2>${t.shots}</h2>
  <div class="shots${a.wide ? ' wide' : ''}">
      ${shots}
  </div>
  ${a.shotNote ? `<p class="dim center">${esc(a.shotNote)}</p>` : ''}
</section>` : ''}

<section id="install" class="wrap">
  <h2>${a.installTitle || t.install}</h2>
  <ol class="steps">${a.install.map((s) => `<li>${s}</li>`).join('')}</ol>
  <p class="dim">${t.readme(a.id)}</p>
</section>

<section id="help" class="wrap">
  <h2>${t.helpTitle}</h2>${keys}
  <h3>${t.faq}</h3>
  <div class="faq">
    ${a.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('\n    ')}
  </div>
  <p class="dim">${t.noAnswer(`${repoUrl(a.id)}/issues`)}</p>
</section>

<section id="changelog" class="wrap">
  <h2>${t.changelog}</h2>
  <div class="releases" data-releases><p class="dim">${t.loadingReleases}</p></div>
  <p class="dim"><a href="${repoUrl(a.id)}/blob/main/CHANGELOG.md">${t.fullChangelog}</a> · <a href="${repoUrl(a.id)}/blob/main/THIRD_PARTY.md">${t.thirdParty}</a></p>
</section>
${series(t, lang, a.id)}
${footer(t, lang, `${esc(a.disclaimer)}<br>${t.license(a.license)}`)}`;
}

function hubPage(lang) {
  const t = UI[lang];
  const b = t.b;
  const cards = apps.map((x) => { const a = view(x, lang); return `
  <a class="product" href="${pageUrl(a.id, lang)}" style="--accent:${a.accent}">
    <img class="shot" src="https://raw.githubusercontent.com/${OWNER}/${a.id}/main/docs/${a.hero ? `screenshots/${a.hero}` : 'assets/banner.png'}" alt="" loading="lazy">
    <div class="meta"><img src="${b}assets/${a.icon}.svg" alt="" width="56" height="56">
      <div><h3>${a.title}</h3><p>${esc(a.tagline)}</p></div></div>
  </a>`; }).join('');
  return `${head(t, t.hubTitle, t.hubDesc, '#ECE8E1', `${b}assets/savesquirrel.svg`, { zh: pageUrl('nx-zoo', 'zh'), en: pageUrl('nx-zoo', 'en') })}
<body id="top">
<header class="hero wrap hub">
  <img class="banner" src="${b}assets/banner.png" alt="NX Zoo">
  <p class="tagline">${t.hubTagline}</p>
  <div class="cta"><a class="btn primary" href="#apps">${t.hubCta}</a><a class="btn" href="https://github.com/${OWNER}/nx-zoo">GitHub</a><a class="btn" href="${t.otherHref}" hreflang="${UI[t.other].html}">${t.otherLabel}</a></div>
</header>
<section id="apps" class="wrap"><div class="products">${cards}
</div></section>
<section class="wrap">
  <h2>${t.hubCommon}</h2>
  <div class="grid">
    ${t.hubCards.map(([h, d]) => `<div class="card"><h3>${h}</h3><p>${d}</p></div>`).join('\n    ')}
  </div>
</section>
${footer(t, lang, t.hubDisclaimer)}`;
}

const write = (dir, html) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('wrote', path.join(dir, 'index.html'));
};

for (const a of apps) {
  const dir = path.join(root, '..', a.id, 'docs');
  if (!fs.existsSync(dir)) continue;
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'assets', 'site.css'), css);
  fs.writeFileSync(path.join(dir, '.nojekyll'), '');
  write(dir, appPage(a, 'zh'));
  write(path.join(dir, 'en'), appPage(a, 'en'));
}
const hub = path.join(root, 'docs');
fs.mkdirSync(path.join(hub, 'assets'), { recursive: true });
fs.writeFileSync(path.join(hub, 'assets', 'site.css'), css);
fs.writeFileSync(path.join(hub, '.nojekyll'), '');
write(hub, hubPage('zh'));
write(path.join(hub, 'en'), hubPage('en'));
