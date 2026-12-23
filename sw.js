// Liftd's offline shell is self-contained and scoped to this Pages project.
const CACHE_NAME = 'gym-tracker-2026-12-23';
// For same-day changes, populate a separate cache before activation.
const CACHE_KEY = CACHE_NAME + '-3';
const SHELL = ['./', './index.html', './manifest.json', './favicon.svg',
  './icons/favicon-16.png', './icons/favicon-32.png', './icons/apple-touch-icon.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
const scope = self.registration.scope;
const urls = new Set(SHELL.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_KEY);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('gym-tracker-') && key !== CACHE_KEY) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (!urls.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_KEY);
    return await cache.match(url.href) || fetch(event.request);
  })());
});
