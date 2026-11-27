const CACHE = 'mind-catalog-v7';
const ASSETS = ['./', './index.html', './app.js', './content.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './cairo-arabic.woff2', './cairo-latin.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'mc-daily') return;
  e.waitUntil(self.registration.showNotification('تمرين النهارده', {
    body: 'افتح كتالوج العقل وخد تمرينك في 5 دقايق.',
    icon: './icon-192.png', badge: './icon-192.png', tag: 'mc-daily', data: { url: './#/plan' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(cs => {
    for (const c of cs) { if ('focus' in c) { c.navigate('./#/plan'); return c.focus(); } }
    return clients.openWindow('./#/plan');
  }));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
