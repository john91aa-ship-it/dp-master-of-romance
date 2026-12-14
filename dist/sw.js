const CACHE = 'heartfirst-intimate-photo-guide-v35';
const ASSETS = [
  './',
  './index.html',
  './partners.html',
  './fair-use.html',
  './help-now.html',
  './styles.css?v=35',
  './app.js?v=35',
  './js/light-plan.js?v=35',
  './js/privacy-tools.js?v=35',
  './js/card-renderer.js?v=35',
  './js/i18n.js?v=35',
  './manifest.webmanifest',
  './icon.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then(match => match || caches.match('./index.html')))
  );
});
