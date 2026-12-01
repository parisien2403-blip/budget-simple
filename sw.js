const CACHE = 'budget-simple-v42';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './qr.png', './ico/abonnement.png', './ico/assurance.png', './ico/eau.png', './ico/electricite.png', './ico/loyer.png', './ico/banque.png', './ico/cadeaux.png', './ico/caf.png', './ico/pension.png', './ico/courses.png', './ico/dettes.png', './ico/docteur.png', './ico/essence.png', './ico/facture.png', './ico/fastfood.png', './ico/frais.png', './ico/internet.png', './ico/mutuelle.png', './ico/promo.png', './ico/restaurant.png', './ico/salaire.png', './ico/tabac.png', './ico/virement.png'];

self.addEventListener('install', (event) => {
  // cache:'reload' : on va chercher les fichiers sur le serveur, jamais dans le cache du navigateur
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // La page de l'appli : réseau d'abord (mises à jour immédiates), cache si hors ligne
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(req.url, { cache: 'no-cache' }))
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }
  // Police (Google Fonts) : gardée en cache pour marcher hors ligne
  if (/fonts\.(googleapis|gstatic)\.com/.test(req.url)) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; }))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
