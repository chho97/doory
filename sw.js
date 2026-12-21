// 도어리 오프라인 대비: 화면(HTML)은 새 버전을 먼저 받아 보고, 안 되면 저장해 둔 화면을 보여 줌.
// 이름에 버전이 붙은 앱 파일(app.xxxx.js)과 글꼴은 한 번 받으면 저장해 두고 바로 씀(다시 받을 필요 없음).
const CACHE = 'doory-v2';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/app\.[0-9a-f]+\.js$|\/fonts\/[^/]+\.woff2$/.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; })));
    return;
  }
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('./'))));
});
