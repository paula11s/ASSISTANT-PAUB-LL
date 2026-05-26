const CACHE_NAME = 'app-shell-v1';
const URLS_TO_CACHE = ['/', '/manifest.json', '/icon-192.svg', '/icon-512.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      // Intentamos obtener el recurso de la red
      return fetch(event.request)
        .then((response) => {
          // Actualizamos la caché de forma oportunista si el request es seguro
          if (response && response.status === 200 && response.type === 'basic') {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return response;
        })
        .catch(() => {
          // Si falla la red, regresamos lo que haya en caché
          if (cached) return cached;
          
          // Si pedimos navegación (HTML), devolver index.html para SPA
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
        });
    })
  );
});
