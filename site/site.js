// NX Zoo product pages: latest version on the download button, release notes from GitHub, lightbox.
(function () {
  const repo = document.body.dataset.repo;
  const en = document.documentElement.lang === 'en';
  const T = en
    ? { pre: ' · pre-release', none: 'No releases yet.', fail: 'Could not load GitHub Releases right now; see the full changelog.' }
    : { pre: ' · 预览版', none: '还没有发布版本。', fail: '暂时无法读取 GitHub Releases，请查看完整更新日志。' };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Tiny Markdown subset for release notes: headings, bullet lists, bold, code, links.
  function md(src) {
    const out = [];
    let list = false;
    const inline = (t) => esc(t)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
    for (const raw of String(src || '').split(/\r?\n/)) {
      const line = raw.trimEnd();
      const li = /^\s*[-*] (.*)/.exec(line);
      if (li) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + inline(li[1]) + '</li>'); continue; }
      if (list) { out.push('</ul>'); list = false; }
      const h = /^#{1,6} (.*)/.exec(line);
      if (h) out.push('<h4>' + inline(h[1]) + '</h4>');
      else if (line) out.push('<p>' + inline(line) + '</p>');
    }
    if (list) out.push('</ul>');
    return out.join('');
  }
  if (repo) {
    fetch('https://api.github.com/repos/' + repo + '/releases?per_page=5', { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((list) => {
        const box = document.querySelector('[data-releases]');
        const latest = document.querySelector('[data-latest]');
        const rel = list.filter((x) => !x.draft);
        if (latest && rel[0]) latest.textContent = rel[0].tag_name;
        if (!box) return;
        if (!rel.length) { box.innerHTML = '<p class="dim center">' + T.none + '</p>'; return; }
        box.innerHTML = rel.map((x) => '<div class="release"><h3><a href="' + x.html_url + '">' + esc(x.name || x.tag_name) + '</a><small>' +
          esc((x.published_at || '').slice(0, 10)) + (x.prerelease ? T.pre : '') + '</small></h3><div class="body">' + md(x.body) + '</div></div>').join('');
      })
      .catch(() => {
        const box = document.querySelector('[data-releases]');
        if (box) box.innerHTML = '<p class="dim center">' + T.fail + '</p>';
      });
  }
  document.addEventListener('click', (e) => {
    const img = e.target.closest('[data-zoom]');
    if (img) {
      const z = document.createElement('div');
      z.className = 'zoom';
      z.innerHTML = '<img src="' + img.src + '" alt="">';
      z.addEventListener('click', () => z.remove());
      document.body.appendChild(z);
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.zoom').forEach((z) => z.remove()); });
})();
