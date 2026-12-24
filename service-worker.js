// service-worker.js — Gym App PWA (offline básico, bien cerrado)
const CACHE_NAME = 'gymapp-cache-v77';
const OFFLINE_ASSETS = [
  './',
  './gym.html',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './css/styles.css',
  './js/sw-register.js',
  './js/intro.js',
  './assets/fonts/barlow-condensed-latin-600-normal.woff2',
  './assets/fonts/barlow-condensed-latin-700-normal.woff2',
  './assets/fonts/barlow-condensed-latin-800-normal.woff2',
  './js/data.js',
  './js/units.js',
  './js/core.js',
  './js/training.js',
  './js/train-tools.js',
  './js/ai.js',
  './js/progress.js', './js/rewards.js',
  './js/backup.js',
  './js/app.js',
  './data/library.js',
  './data/art.js',
  './js/routine.js',
  './js/scanner.js',
  './js/coach.js',
  './js/i18n.js',
  './js/tour.js',
  './js/account.js',
  './data/presets.js',
  './data/langs.js',
  './data/languages.js',
  './data/scenes.js',
  './js/anim.js',
  './data/packs/ar.js',
  './data/packs/hi.js',
  './data/packs/ht.js',
  './data/packs/zh.js',
  './data/packs/ru.js',
  './data/packs/ja.js',
  './data/packs/id.js',
  './data/packs/tr.js',
  './data/packs/ko.js',
  './data/packs/nl.js'
];

// Install: precache básico
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_ASSETS))
  );
  self.skipWaiting();
});

// Activate: limpia caches antiguos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

// Fetch: network-first for app code (always fresh after a deploy), cache fallback offline
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return; // do not intercept POST/PUT/etc.
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) return; // AI/API calls always go straight to the network
  if (url.origin !== self.location.origin) return; // fonts, APIs, etc. go straight to the network

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./gym.html')))
  );
});
