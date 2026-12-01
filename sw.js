// Service worker : consultation hors connexion.
// Stratégie « réseau d'abord » : le contenu est toujours frais en ligne,
// et la dernière version connue est servie hors connexion.
const VERSION = 'vcc-v39';
const SHELL = [
  '/',
  '/index.html',
  '/css/app.css',
  '/js/main.js',
  '/js/config.js',
  '/js/data.js',
  '/js/store.js',
  '/js/ui.js',
  '/js/seo.js',
  '/js/map/map-engine.js',
  '/js/views/home.js',
  '/js/views/encyclopedia.js',
  '/js/views/map.js',
  '/js/views/search.js',
  '/js/views/favorites.js',
  '/js/views/collections.js',
  '/js/views/progression.js',
  '/js/views/decouvertes.js',
  '/js/collections-data.js',
  '/js/motion.js',
  '/js/illustrations.js',
  '/js/quicksearch.js',
  '/js/fx.js',
  '/js/install.js',
  '/js/stats.js',
  '/assets/ambiance/ville-nuit.jpg',
  '/fonts/unbounded-latin.woff2',
  '/fonts/dmsans-latin.woff2',
  '/js/views/news.js',
  '/js/views/pages.js',
  '/assets/icon-192.png',
  '/assets/carte/fond-provisoire.svg',
  '/data/categories.json',
  '/data/accueil.json',
  '/data/actualites.json',
  '/data/carte/marqueurs.json',
  '/data/carte/tuiles.json',
  '/data/carte/lieux-communautaires.json',
  '/data/repertoire.json',
  '/data/encyclopedie/personnages.json',
  '/data/encyclopedie/lieux.json',
  '/data/encyclopedie/vehicules.json',
  '/data/encyclopedie/armes.json',
  '/data/encyclopedie/activites.json',
  '/data/encyclopedie/missions.json',
  '/data/encyclopedie/guides.json',
  '/manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // jamais de mise en cache de ressources tierces

  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          const key = req.mode === 'navigate' ? '/index.html' : req;
          caches.open(VERSION).then((c) => c.put(key, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req.mode === 'navigate' ? '/index.html' : req, { ignoreSearch: req.mode === 'navigate' });
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('/index.html');
        return new Response('', { status: 504, statusText: 'Hors connexion' });
      })
  );
});
