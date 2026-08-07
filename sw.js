// Service Worker Tadam-3D
const CACHE = 'tadam3d-v2.0.2';

// On met en cache l'app shell au premier chargement
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll([
      '/app.html',
      '/icons/icon-192.png',
      '/icons/icon-512.png',
      'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap',
      'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
    ]).catch(() => {}))
  );
  self.skipWaiting();
});

// Nettoyage des anciens caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Stratégie : Network First → fallback cache
// Les requêtes Supabase passent toujours par le réseau
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Supabase + APIs → toujours réseau, jamais mis en cache
  if (url.hostname.includes('supabase') || url.hostname.includes('googleapis.com')) {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Met à jour le cache avec la réponse fraîche
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
