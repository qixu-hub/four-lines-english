// 离线支持：程序和课文优先用最新的，断网时用缓存；声音和图片看过一次就留在本地
const APP = 'four-lines-app-v1', MEDIA = 'four-lines-media-v2';
// 同一域名下可能还有别的网站，只清理自己的旧缓存
const old = (k) => (k.startsWith('four-lines-') && k !== APP && k !== MEDIA) || (location.hostname === 'localhost' && /^(app|media)-v\d$/.test(k));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(APP).then((c) => c.addAll(['./', 'assets/app.css', 'js/main.js'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter(old).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/media/')) {
    e.respondWith((async () => {
      const c = await caches.open(MEDIA), hit = await c.match(u.href);
      if (hit) return partial(e.request, hit);
      const res = await fetch(u.href); // 取完整文件再存，不存片段
      if (res.ok) c.put(u.href, res.clone()).catch(() => {});
      return partial(e.request, res);
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(APP);
    try { const res = await fetch(e.request); if (res.ok) c.put(e.request, res.clone()).catch(() => {}); return res; } catch (err) { const hit = await c.match(e.request, { ignoreSearch: true }) ?? (e.request.mode === 'navigate' ? await c.match('./') : null); if (hit) return hit; throw err; }
  })());
});
// Safari 播放音频时一定要按片段取
async function partial(req, res) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (!m || res.status !== 200) return res;
  const b = await res.arrayBuffer(), s = +m[1], t = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  if (s > t) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(s, t + 1), { status: 206, headers: { 'content-type': res.headers.get('content-type') ?? 'audio/mpeg', 'content-range': `bytes ${s}-${t}/${b.byteLength}`, 'content-length': String(t - s + 1), 'accept-ranges': 'bytes' } });
}
