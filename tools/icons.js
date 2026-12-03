// Generates the NX Zoo app icons (brand/icons/*.svg) from one set of rules:
// - continuous-corner superellipse mask (n = 5), 1024 grid
// - one dark graphite background with a soft top light, shared by every app
// - an off-white glyph (the function) with a single cut-out made by a real mask
// - one muted accent per app, always on the top element (ears / horns / cap)
// - every polygon corner rounded by the same radius (round joins, 2 * R stroke)
const fs = require('fs');
const path = require('path');

const R = 18; // corner radius of every glyph polygon
const PAPER = ['#F4F1EB', '#DAD5CC']; // off-white, top -> bottom

function squircle(n = 5, a = 512, c = 512, steps = 720) {
  const pts = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const ct = Math.cos(t), st = Math.sin(t);
    const x = c + a * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / n);
    const y = c + a * Math.sign(st) * Math.pow(Math.abs(st), 2 / n);
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}

const poly = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L') + ' Z';
const mirror = (pts) => pts.map(([x, y]) => [1024 - x, y]).reverse();
// A filled polygon whose corners are rounded by R.
const shape = (d, fill) =>
  `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="${2 * R}" stroke-linejoin="round"/>`;
const cut = (d) => `<path d="${d}" fill="#000" stroke="#000" stroke-width="${2 * R}" stroke-linejoin="round"/>`;

function icon({ name, accent, back, glyph, cuts = '' }, square = false) {
  const [a1, a2] = accent;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2C2C33"/><stop offset="1" stop-color="#131317"/>
    </linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${PAPER[0]}"/><stop offset="1" stop-color="${PAPER[1]}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a1}"/><stop offset="1" stop-color="${a2}"/>
    </linearGradient>
    <mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <rect width="1024" height="1024" fill="#fff"/>${cuts}
    </mask>
    <filter id="lift" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#000" flood-opacity=".35"/>
    </filter>
  </defs>
  <!-- ${name} -->
  ${square ? '<rect width="1024" height="1024" fill="url(#bg)"/>' : `<path d="${squircle()}" fill="url(#bg)"/>
  <path d="${squircle(5, 511, 512)}" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>`}
  <g filter="url(#lift)">
    <g>${back}</g>
    <g mask="url(#cut)">${glyph}</g>
  </g>
</svg>
`;
}

const icons = {
  // 漫猫 Comicat: an open book; the page tops rise into ears.
  comicat: (() => {
    const earL = [[250, 384], [284, 222], [404, 420]];
    const pageL = [[244, 364], [498, 422], [498, 796], [244, 748]];
    return {
      name: '漫猫 Comicat',
      accent: ['#B9AEEA', '#8F81CF'],
      back: shape(poly(earL), 'url(#accent)') + shape(poly(mirror(earL)), 'url(#accent)'),
      glyph:
        shape(poly(pageL), 'url(#paper)') +
        shape(poly(mirror(pageL)), '#D3CEC5'),
    };
  })(),
  // 影狐 VidFox: a fox head; the cut is play.
  vidfox: (() => {
    const earL = [[240, 214], [456, 400], [240, 440]];
    const face = [[234, 384], [790, 384], [790, 522], [512, 828], [234, 522]];
    return {
      name: '影狐 VidFox',
      accent: ['#EE9468', '#C8673F'],
      back: shape(poly(earL), 'url(#accent)') + shape(poly(mirror(earL)), 'url(#accent)'),
      glyph: shape(poly(face), 'url(#paper)'),
      cuts: cut(poly([[470, 500], [610, 584], [470, 668]])),
    };
  })(),
  // 牛影 NiuTV: horns over a screen; the cut is a media shelf (home library).
  niutv: (() => {
    const hornL = [[330, 520], [186, 450], [180, 296], [252, 392], [372, 440]];
    const screen = [[270, 438], [754, 438], [754, 806], [270, 806]];
    const spine = (x) => poly([[x, 548], [x + 34, 548], [x + 34, 700], [x, 700]]);
    return {
      name: '牛影 NiuTV',
      accent: ['#9DBDE8', '#6C8FC4'],
      back: shape(poly(hornL), 'url(#accent)') + shape(poly(mirror(hornL)), 'url(#accent)'),
      glyph: shape(poly(screen), 'url(#paper)'),
      cuts:
        cut(spine(378)) + cut(spine(470)) +
        cut(poly([[574, 556], [606, 547], [648, 693], [616, 702]])),
    };
  })(),
  // 囤囤鼠 SaveSquirrel: the hoard (an acorn as a vault); the cut is save.
  savesquirrel: {
    name: '囤囤鼠 SaveSquirrel',
    accent: ['#A9D2B4', '#79A787'],
    back:
      shape(poly([[502, 300], [540, 218], [584, 218], [546, 300]]), 'url(#accent)') +
      shape(poly([[342, 304], [682, 304], [760, 412], [264, 412]]), 'url(#accent)'),
    glyph: shape(poly([[300, 448], [724, 448], [724, 600], [512, 822], [300, 600]]), 'url(#paper)'),
    cuts:
      cut(poly([[494, 506], [530, 506], [530, 600], [584, 600], [512, 676], [440, 600], [494, 600]])),
  },
};

const out = path.join(__dirname, '..', 'brand', 'icons');
for (const [file, def] of Object.entries(icons)) {
  fs.writeFileSync(path.join(out, file + '.svg'), icon(def));
  fs.writeFileSync(path.join(out, file + '-square.svg'), icon(def, true));
}
console.log('wrote', Object.keys(icons).join(', '));
