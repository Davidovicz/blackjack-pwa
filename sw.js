/* sw.js — cache wszystkich plików, potem działa offline.
 * Po zmianie dowolnego pliku podbij CACHE_VERSION, żeby telefony pobrały nową wersję. */
var CACHE_VERSION = 'bj-pwa-v1';
var FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/strategy.js',
  'js/deviations.js',
  'js/engine.js',
  'js/counting.js',
  'js/storage.js',
  'js/ui-advisor.js',
  'js/ui-counting.js',
  'js/ui-trainer.js',
  'js/ui-settings.js',
  'js/app.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) { return cache.addAll(FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Najpierw cache, w razie braku sieć
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(event.request).catch(function () {
        if (event.request.mode === 'navigate') return caches.match('index.html');
      });
    })
  );
});
