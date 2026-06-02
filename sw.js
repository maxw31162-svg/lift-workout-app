const CACHE_NAME = 'lift-shell-v3';
const SHELL_FILES = [
  './',
  './index.html',
  './workout-tracker.html',
  './manifest.webmanifest',
  './assets/generated/apple-icon-180.png',
  './assets/generated/manifest-icon-192.maskable.png',
  './assets/generated/manifest-icon-512.maskable.png',
  './assets/generated/apple-splash-1320-2868.png',
  './assets/generated/apple-splash-1206-2622.png',
  './assets/generated/apple-splash-1260-2736.png',
  './assets/generated/apple-splash-1290-2796.png',
  './assets/generated/apple-splash-1179-2556.png',
  './assets/generated/apple-splash-1170-2532.png',
  './assets/generated/apple-splash-1284-2778.png',
  './assets/generated/apple-splash-1125-2436.png',
  './assets/generated/apple-splash-1242-2688.png',
  './assets/generated/apple-splash-828-1792.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const request = event.request;

  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches.match(request).then(cached => cached || caches.match('./workout-tracker.html'))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('./workout-tracker.html'));
    })
  );
});
