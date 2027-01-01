import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { connect } from 'node:net';
import { readFileSync, statSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, port = 5600 + (process.pid % 300), base = `http://127.0.0.1:${port}`;
const mp3 = 'media/atlas/uk/' + JSON.parse(readFileSync(root + 'data/words-index.json')).words.find((w) => !w[0].startsWith('~'))[0] + '.mp3';
let p;
before(async () => { p = spawn(process.execPath, [root + 'server.mjs', String(port)], { cwd: root }); await new Promise((ok, no) => { p.stdout.once('data', ok); p.once('exit', () => no(new Error('服务器没有启动'))); }); });
after(() => p.kill());
// fetch 会自动整理路径，所以越界访问要用原始请求测
const raw = (path) => new Promise((ok, no) => { const c = connect(port, '127.0.0.1', () => c.write(`GET ${path} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`)); let t = ''; c.on('data', (d) => (t += d)); c.on('end', () => ok(t)); c.on('error', no); });

test('首页和脚本类型正确', async () => {
  const r = await fetch(base + '/'); assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/html/); assert.match(await r.text(), /四线格英语/);
  assert.match((await fetch(base + '/js/main.js')).headers.get('content-type'), /javascript/);
});
test('音频支持按片段读取（Safari 必需）', async () => {
  const size = statSync(root + mp3).size;
  const r = await fetch(`${base}/${mp3}`, { headers: { range: 'bytes=0-99' } }); assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), `bytes 0-99/${size}`); assert.equal((await r.arrayBuffer()).byteLength, 100);
  const e = await fetch(`${base}/${mp3}`, { headers: { range: 'bytes=-10' } }); assert.equal((await e.arrayBuffer()).byteLength, 10);
  assert.equal((await fetch(`${base}/${mp3}`, { headers: { range: `bytes=${size + 5}-` } })).status, 416);
});
test('不能读到网站文件夹以外的东西，也不能读隐藏文件', async () => {
  for (const u of ['/../../../etc/passwd', '/..%2f..%2f..%2fetc%2fpasswd', '/%2e%2e/%2e%2e/etc/passwd', '/js/../../.bashrc', '/.git/config', '/%00', '/%']) { const t = await raw(u); assert.match(t, /^HTTP\/1\.1 (404|400)/, u); assert.doesNotMatch(t, /root:/); }
  assert.equal((await fetch(base + '/', { method: 'POST' })).status, 405);
  assert.equal((await fetch(base + '/nope')).status, 404);
});
