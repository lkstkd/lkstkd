const CACHE = 'lkstkd-pwa-v41';
const STATIC = [
  './offline.html','./icon-192.png','./icon-512.png','./manifest.webmanifest','./manifest-samsung.webmanifest','./manifest-dark.webmanifest','./manifest-samsung-dark.webmanifest',
  './assets/logo.png','./assets/logo-dark.png?v=39','./assets/mark/base-dark.png?v=39','./assets/mark/ring-dark.png?v=39','./assets/mark/navy-dark.png?v=39','./assets/mark/red-dark.png?v=39','./assets/mark/yellow-dark.png?v=39','./assets/mark/fist-dark.png?v=39','./assets/mark/base.png','./assets/mark/navy.png','./assets/mark/red.png','./assets/mark/yellow.png','./assets/mark/ring.png','./assets/mark/fist.png','./assets/login-bg-1.png','./assets/login-bg-2.png','./assets/login-bg-3.png','./assets/login-bg-1-dark.png?v=39','./assets/login-bg-1-light.png?v=41','./assets/login-bg-2-light.png?v=41','./assets/login-bg-2-dark.png?v=39',
  './assets/dobok-white.png','./assets/dobok-yellow.png','./assets/dobok-orange.png','./assets/dobok-purple.png','./assets/dobok-green.png',
  './assets/dobok-blue.png','./assets/dobok-brown.png','./assets/dobok-red.png','./assets/dobok-poom.png','./assets/dobok-black.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(STATIC.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('lkstkd-pwa-') && key !== CACHE).map(key => caches.delete(key))
  )));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  // 화면(HTML)은 항상 최신본을 받고, 끊겼을 때만 안내 화면을 보여준다.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./offline.html')));
    return;
  }
  // 이미지 등 정적 파일: 캐시 우선(빠른 표시) 후 백그라운드 갱신
  if (/\/assets\/|\.png$/.test(new URL(request.url).pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(request).then(hit => {
      const net = fetch(request).then(res => { if (res.ok) cache.put(request, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }
  event.respondWith(fetch(request).catch(() => caches.match(request)));
});
// 도장 알림(웹 푸시): 공지·한마디가 오면 휴대폰 알림으로 보여주고, 누르면 앱을 엽니다.
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (_) { d = { body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || '경희 이기성 태권도', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag,
    icon: './icon-192.png', badge: './icon-192.png', data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const w of list) { if (w.url.startsWith(self.registration.scope) && 'focus' in w) { w.navigate && w.navigate(url).catch(() => {}); return w.focus(); } }
    return self.clients.openWindow(url);
  }));
});
