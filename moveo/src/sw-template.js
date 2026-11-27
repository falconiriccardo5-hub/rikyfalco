// Service worker di Moveo: rende l'app utilizzabile offline e gestisce gli aggiornamenti.
// I file sono salvati con il loro hash: a ogni aggiornamento si riscaricano solo quelli cambiati
// (il modello e il motore di riconoscimento, ~24 MB, restano in cache se non cambiano).
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = 'moveo-files';

const keyFor = (path) => new URL(`${path}?rev=${FILES[path]}`, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const path of Object.keys(FILES)) {
        const key = keyFor(path);
        if (await cache.match(key)) continue;
        const res = await fetch(new URL(path, self.registration.scope), { cache: 'reload' });
        if (!res.ok) throw new Error(`${path}: ${res.status}`);
        await cache.put(key, res);
      }
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const keep = new Set(Object.keys(FILES).map(keyFor));
      for (const req of await cache.keys()) if (!keep.has(req.url)) await cache.delete(req);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  let path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (req.mode === 'navigate' || path === '') path = 'index.html';
  if (!(path in FILES)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(keyFor(path))) || fetch(req);
    })(),
  );
});

console.log('Moveo', VERSION);
