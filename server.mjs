// 本地小服务器：node server.mjs [端口]。只在本机可访问
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
let port = Number(process.argv[2] ?? process.env.PORT ?? 5173);

const server = createServer(async (req, res) => {
  const fail = (c, t) => { res.writeHead(c, { 'content-type': 'text/plain; charset=utf-8' }); res.end(t); };
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405, '不支持的请求');
  let path;
  try { path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { return fail(400, '地址有误'); }
  if (path.split(/[\\/]/).some((p) => p.startsWith('.'))) return fail(404, '没有这个文件');
  let file = join(root, path);
  if (!file.startsWith(root) && file + sep !== root) return fail(404, '没有这个文件');
  try {
    let s = await stat(file);
    if (s.isDirectory()) { file = join(file, 'index.html'); s = await stat(file); }
    const head = { 'content-type': type[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': path.startsWith('/media/') ? 'public, max-age=604800' : 'no-cache', 'last-modified': s.mtime.toUTCString() };
    if (!path.startsWith('/media/') && req.headers['if-modified-since'] === head['last-modified']) { res.writeHead(304, head); return res.end(); }
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
    let opt = {}, code = 200, len = s.size;
    if (m && (m[1] || m[2])) {
      const start = m[1] ? +m[1] : Math.max(0, s.size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], s.size - 1) : s.size - 1;
      if (start > end) { res.writeHead(416, { 'content-range': `bytes */${s.size}` }); return res.end(); }
      opt = { start, end }; code = 206; len = end - start + 1; head['content-range'] = `bytes ${start}-${end}/${s.size}`;
    }
    res.writeHead(code, { ...head, 'content-length': len });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file, opt).on('error', () => res.destroy()).pipe(res);
  } catch { fail(404, '没有这个文件'); }
});
server.on('error', (e) => { if (e.code === 'EADDRINUSE' && !process.argv[2] && port < 5190) server.listen(++port, '127.0.0.1'); else { console.error(e.code === 'EADDRINUSE' ? `端口 ${port} 被占用了，换一个：node server.mjs 8080` : e.message); process.exit(1); } });
server.on('listening', () => console.log(`\n  四线格英语已启动：http://localhost:${port}\n  关闭：按 Ctrl + C\n`));
server.listen(port, '127.0.0.1');
