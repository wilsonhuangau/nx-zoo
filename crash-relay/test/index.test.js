// npm test (node --test test/index.test.js)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker, { redact, validate, issueBody, issueTitle } from '../src/index.js';

const report = {
  app: 'VidFox',
  version: '0.3.0',
  build: '0.3.0 (2026-12-03 10:00)',
  platform: 'switch',
  firmware: '19.0.1 (Atmosphère)',
  summary: 'exception: Data Abort / Other (0x101)，pc: app+0x1234',
  fingerprint: '0123456789abcdef',
  crash: 'pc: app+0x1234\n```\n@someone',
  atmosphere: '',
  log: 'GET https://x.example/api?token=SECRET&p=1\nconnect 192.168.1.23:5666\n',
};

test('redact removes secrets and host part of IPs', () => {
  const r = redact(report.log + 'Authorization: Bearer abc\n{"password":"p"}');
  assert.ok(!r.includes('SECRET') && r.includes('p=1'));
  assert.ok(r.includes('192.168.x.x:5666'));
  assert.ok(!r.includes('Bearer abc') && r.includes('"password":"***"'));
});

test('validate', () => {
  assert.equal(validate(report), null);
  assert.equal(validate({ ...report, app: 'Other' }), 'unknown app');
  assert.equal(validate({ ...report, fingerprint: 'zz' }), 'bad fingerprint');
  assert.equal(validate({ ...report, crash: '', atmosphere: '' }), 'empty report');
});

test('issue text is safe markdown', () => {
  const b = issueBody(report);
  assert.ok(b.includes('nxzoo-fingerprint: 0123456789abcdef'));
  assert.ok(!b.includes('SECRET'));
  assert.ok(!b.includes('@someone'), 'mentions are neutralised');
  assert.equal((b.match(/```/g) || []).length % 2, 0, 'fences stay balanced');
  assert.ok(issueTitle(report).startsWith('[崩溃] VidFox 0.3.0'));
});

test('new crash opens an issue, repeat comments on it', async () => {
  const calls = [];
  let open = null;
  globalThis.fetch = async (url, init = {}) => {
    calls.push([init.method || 'GET', url]);
    const body = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
    if (url.includes('/search/issues')) return body({ items: open ? [open] : [] });
    if (url.endsWith('/issues') && init.method === 'POST') {
      open = { number: 7, html_url: 'https://github.com/o/VidFox/issues/7', comments: 0 };
      return body(open, 201);
    }
    if (url.endsWith('/comments')) return body({}, 201);
    return body({ message: 'unexpected' }, 500);
  };
  const env = { GITHUB_OWNER: 'o', GITHUB_TOKEN: 't' };
  const req = () => new Request('https://relay/v1/report', { method: 'POST', body: JSON.stringify(report) });
  let res = await worker.fetch(req(), env);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { number: 7, url: 'https://github.com/o/VidFox/issues/7', duplicate: false });
  res = await worker.fetch(req(), env);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).duplicate, true);
  assert.ok(calls.some(([m, u]) => m === 'POST' && u.endsWith('/issues/7/comments')));
});

test('rejects junk and rate limits', async () => {
  const env = { GITHUB_OWNER: 'o', GITHUB_TOKEN: 't', RATE_LIMITER: { limit: async () => ({ success: false }) } };
  let res = await worker.fetch(new Request('https://relay/v1/report', { method: 'POST', body: '{' }), env);
  assert.equal(res.status, 400);
  res = await worker.fetch(new Request('https://relay/v1/report', { method: 'POST', body: JSON.stringify(report) }), env);
  assert.equal(res.status, 429);
  res = await worker.fetch(new Request('https://relay/nope'), env);
  assert.equal(res.status, 404);
});
