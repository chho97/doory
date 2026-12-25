// 도어리 오프라인 대비: 화면(HTML)은 새 버전을 먼저 받아 보고, 안 되면 저장해 둔 화면을 보여 줌.
// 이름에 버전이 붙은 앱 파일(app.xxxx.js)과 글꼴은 한 번 받으면 저장해 두고 바로 씀(다시 받을 필요 없음).
const CACHE = 'doory-v2';
// 오래된 앱 파일·그림은 치워서 휴대폰 용량을 차지하지 않게 해요
const trim = (c) => c.keys().then((ks) => { for (const [re, n] of [[/\/app\.[0-9a-f]+\.js$/, 3], [/\/vendor\.[0-9a-f]+\.js$/, 2], [/\/furn\.[^/]+\.webp$/, 6]]) { const l = ks.filter((k) => re.test(new URL(k.url).pathname)); l.slice(0, Math.max(0, l.length - n)).forEach((k) => c.delete(k)); } });
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(?:app|vendor)\.[0-9a-f]+\.js$|\/fonts\/[^/]+\.woff2$/.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy).then(() => trim(c))); } return r; })));
    return;
  }
  // 화면: 새 버전을 4초까지만 기다리고, 늦으면 저장해 둔 화면으로 먼저 열어요
  if (e.request.mode === 'navigate' && !/[^/]\.html$/.test(u.pathname.replace(/index\.html$/, '')) && !/[?&]r=/.test(u.search)) {
    const net = fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put('./', copy)); } return r; }); net.catch(() => {});
    const old = async () => { const h = await caches.match('./'); if (!h) return h; for (const m of (await h.clone().text()).matchAll(/src="((?:app|vendor)\.[0-9a-f]+\.js)"/g)) if (!(await caches.match(m[1]))) return undefined; return h; }, // 앱 파일이 남아 있을 때만 저장해 둔 화면을 써요
      wait = new Promise((ok) => setTimeout(ok, 4000)).then(old).then((h) => h || net);
    e.respondWith(Promise.race([net.catch(() => old().then((h) => h || Response.error())), wait])); return;
  }
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('./'))));
});
// 휴대폰 알림: 앱을 보고 있으면 화면 안 소식으로 충분하니 조용히, 아니면 알림을 띄움
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) {} const go = /^(gb|dm|bell|play|gift|secret|draw|attic)$/.test(d.go) ? d.go : 'bell';
  e.waitUntil(self.registration.showNotification(String(d.title || '도어리').slice(0, 40), { body: String(d.body || '새 소식이 있어요').slice(0, 120), icon: 'icon-192.png', badge: 'icon-192.png', tag: 'doory-' + String(d.tag || 'x').slice(0, 12), renotify: true, data: { go } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const go = (e.notification.data && e.notification.data.go) || 'bell';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => { const c = cs.find((x) => new URL(x.url).pathname.startsWith(new URL(self.registration.scope).pathname)); if (c) { c.postMessage({ go }); return c.focus(); } return self.clients.openWindow('./?go=' + go); }));
});
