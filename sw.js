const CACHE_NAME = 'nomad-v20';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=20',
  './photoCatalog.js?v=20',
  './app.js?v=20',
  './nomad-manifest.json?v=20',
  './nomad-v12-logo.jpg',
  './assets/nomad-warm-hero.jpg',
  './icons/nomad-v12-180.png',
  './icons/nomad-v12-192.png',
  './icons/nomad-v12-512.png',
  './static-bootstrap.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.includes('/api/scan-stream')) return;

  event.respondWith(
    fetch(req, { cache: 'reload' })
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
