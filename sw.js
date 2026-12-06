// Afterlance offline cache: files are cached the first time they are loaded, then served from the cache.
// Bump VERSION on every release so players get the new build.
const VERSION = 'afterlance-v53-combat';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || (url.pathname.endsWith('.apk') || url.pathname.endsWith('/download.html'))) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok) cache.put(e.request, res.clone()).catch(() => {});
    return res;
  }));
});
