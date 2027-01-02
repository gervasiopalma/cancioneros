// Subí este número cuando cambies algún archivo de esta carpeta.
const CACHE_NAME = 'cancionero-mpd-v3';
const ASSETS = ['./', './index.html', './manifest.json', './icon-512.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

// Borra las versiones anteriores: sin esto, la app instalada se quedaba con la primera para siempre
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('cancionero-mpd-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Solo archivos propios: primero la red (siempre la última versión) y, sin señal, la copia guardada
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && !url.search) {
          const copia = res.clone();
          e.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(e.request, copia)));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
