const CACHE = 'ethical-dick-pic-guide-v28';
const ASSETS = [
  './',
  './index.html',
  './partners.html',
  './fair-use.html',
  './styles.css?v=28',
  './app.js?v=25',
  './js/light-plan.js?v=25',
  './js/privacy-tools.js?v=25',
  './js/card-renderer.js?v=25',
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
