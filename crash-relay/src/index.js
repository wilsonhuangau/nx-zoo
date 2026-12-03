// NX Zoo crash relay (Cloudflare Worker).
//
// The Switch apps POST a crash report here; the worker files it as a GitHub issue in the app's
// repository using a token that never leaves Cloudflare (secret GITHUB_TOKEN: a fine-grained
// token with "Issues: read and write" on the NX Zoo repositories only).
//
//   POST /v1/report  {app, version, build, platform, firmware, summary, fingerprint, crash, atmosphere, log}
//   -> 201 {number, url, duplicate}
//
// Reports with the same fingerprint (app + version + crash address) are added as a comment to the
// open issue instead of opening a new one. Text is redacted again here (the apps already do it).

export const APPS = ['VidFox', 'Comicat', 'NiuTV', 'SaveSquirrel'];
const MAX_BODY = 256 * 1024;
const MAX_FIELD = 60 * 1024;
const MAX_COMMENTS = 30; // stop commenting on an issue after this many duplicates

const KEYS =
  '(token|access_token|refresh_token|password|passwd|pass|pwd|secret|cookie|session|sid|auth|authorization|apikey|api_key|key|sign|signature|pair_code)';

export function redact(text) {
  if (!text) return '';
  return String(text)
    .replace(new RegExp(`\\b${KEYS}=([^&\\s"']+)`, 'gi'), '$1=***')
    .replace(new RegExp(`"${KEYS}"\\s*:\\s*"[^"]*"`, 'gi'), '"$1":"***"')
    .replace(/(Authorization|Cookie|Set-Cookie|X-Token)\s*:\s*[^\r\n]*/gi, '$1: ***')
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer ***')
    .replace(/\b(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}\b/g, '$1.$2.x.x');
}

const clip = (s, n = MAX_FIELD) => {
  s = String(s ?? '');
  return s.length > n ? s.slice(s.length - n) : s; // keep the end: the crash is at the bottom
};
const oneLine = (s, n = 120) => String(s ?? '').replace(/[\r\n`]+/g, ' ').trim().slice(0, n);
// Neutralise anything that could close our code fence or ping people.
const fence = (s) => clip(redact(s)).replace(/```/g, "'''").replace(/@(?=[A-Za-z0-9-])/g, '@​');

export function validate(r) {
  if (!r || typeof r !== 'object') return 'body must be a JSON object';
  if (!APPS.includes(r.app)) return 'unknown app';
  if (!/^[0-9A-Za-z.+-]{1,32}$/.test(String(r.version || ''))) return 'bad version';
  if (!/^[0-9a-f]{8,64}$/.test(String(r.fingerprint || ''))) return 'bad fingerprint';
  if (!r.crash && !r.atmosphere) return 'empty report';
  return null;
}

export function issueTitle(r) {
  return `[崩溃] ${r.app} ${r.version}: ${oneLine(redact(r.summary || 'crash'), 90)}`;
}

export function issueBody(r) {
  const rows = [
    ['应用', `${r.app} ${oneLine(r.build || r.version, 60)}`],
    ['平台', `${oneLine(r.platform, 20)} ${oneLine(r.firmware, 40)}`],
    ['摘要', oneLine(redact(r.summary), 160)],
    ['指纹', `\`${r.fingerprint}\``],
  ];
  const section = (title, text, open = false) =>
    text ? `<details${open ? ' open' : ''}><summary>${title}</summary>\n\n\`\`\`\n${fence(text)}\n\`\`\`\n</details>\n` : '';
  return [
    '由应用内「崩溃报告」自动提交（已去掉密码、令牌和完整 IP）。',
    '',
    '| | |',
    '|---|---|',
    ...rows.map(([k, v]) => `| ${k} | ${v} |`),
    '',
    section('崩溃位置（app+0x… 相对于发布包里的 .elf）', r.crash, true),
    section('Atmosphère 崩溃报告', r.atmosphere),
    section('日志（最后 150 行）', r.log),
    `<!-- nxzoo-fingerprint: ${r.fingerprint} -->`,
  ].join('\n');
}

export function commentBody(r) {
  return [
    `又出现一次：${r.app} ${oneLine(r.build || r.version, 60)} · ${oneLine(r.platform, 20)} ${oneLine(r.firmware, 40)}`,
    '',
    r.log ? `<details><summary>日志</summary>\n\n\`\`\`\n${fence(clip(r.log, 20000))}\n\`\`\`\n</details>` : '',
  ].join('\n');
}

async function gh(env, path, init = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      'User-Agent': 'nxzoo-crash-relay',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${data.message || ''}`);
  return data;
}

const json = (status, obj) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });

export async function handleReport(request, env) {
  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > MAX_BODY) return json(413, { error: 'report too large' });
  const text = await request.text();
  if (text.length > MAX_BODY) return json(413, { error: 'report too large' });
  let r;
  try {
    r = JSON.parse(text);
  } catch {
    return json(400, { error: 'invalid JSON' });
  }
  const bad = validate(r);
  if (bad) return json(400, { error: bad });

  if (env.RATE_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: ip });
    if (!success) return json(429, { error: 'too many reports, try later' });
  }

  const owner = env.GITHUB_OWNER;
  const repo = `${owner}/${r.app}`;
  const q = encodeURIComponent(`repo:${repo} is:issue is:open label:crash "nxzoo-fingerprint: ${r.fingerprint}" in:body`);
  const found = await gh(env, `/search/issues?q=${q}&per_page=1`);
  const existing = found.items && found.items[0];
  if (existing) {
    if (existing.comments < MAX_COMMENTS) {
      await gh(env, `/repos/${repo}/issues/${existing.number}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: commentBody(r) }),
      });
    }
    return json(200, { number: existing.number, url: existing.html_url, duplicate: true });
  }
  const issue = await gh(env, `/repos/${repo}/issues`, {
    method: 'POST',
    body: JSON.stringify({ title: issueTitle(r), body: issueBody(r), labels: ['crash'] }),
  });
  return json(201, { number: issue.number, url: issue.html_url, duplicate: false });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/v1/report' && request.method === 'POST') {
      try {
        return await handleReport(request, env);
      } catch (e) {
        return json(502, { error: String(e.message || e).slice(0, 200) });
      }
    }
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response('NX Zoo crash relay. POST /v1/report\n', { headers: { 'Content-Type': 'text/plain' } });
    }
    return json(404, { error: 'not found' });
  },
};
