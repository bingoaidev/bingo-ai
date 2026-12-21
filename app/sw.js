// BINGO AI – service worker (BIN-9)
// - precache pentru interfață („app shell”) la install, într-un cache versionat;
// - cache-first pentru fișierele aplicației, deci interfața pornește fără internet după prima încărcare;
// - /api/* și cererile către alte domenii (Workers AI, Google) NU trec prin cache: doar rețea, fără răspunsuri simulate;
// - actualizare controlată: noua versiune așteaptă („waiting”) până când utilizatorul apasă „Actualizează”;
// - datele utilizatorului stau în localStorage (bingo06) și nu sunt atinse de service worker.
// La fiecare versiune nouă a aplicației se schimbă VERSIUNE (altfel telefoanele nu primesc actualizarea).
const VERSIUNE = '0.7.9';
const PREFIX = 'bingo-shell-';
const CACHE = PREFIX + VERSIUNE;
const FISIERE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'app.js',
  'pornire.js',
  'verificare.js',
  'termene.js',
  'fotografii.js',
  'atelier.js',
  'club.js',
  'maestro.js',
  'descopera.js',
  'scanare.js',
  'asistent.js',
  'stil.css',
  'confidentialitate.html',
  'icons/bingo-192.png',
  'icons/bingo-512.png',
  'icons/bingo-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-48.png',
  'img/anvelopa.webp',
  'img/fata.webp',
];
const INDEX = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', (e) => {
  // cache: 'reload' ocolește cache-ul HTTP, ca noua versiune să nu preia fișiere vechi
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FISIERE.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((chei) => Promise.all(chei.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  const tip = e.data && e.data.tip;
  if (tip === 'ACTUALIZEAZA') self.skipWaiting();
  else if (tip === 'VERSIUNE' && e.ports[0]) e.ports[0].postMessage({ versiune: VERSIUNE, cache: CACHE });
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return; // POST /api/chat etc.: doar rețea
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Google, server AI extern: doar rețea
  if (/\/api\//.test(url.pathname)) return; // API: niciodată din cache
  if (url.pathname.endsWith('/gen/laborator.js')||url.pathname.endsWith('/ocr/engine.js')||url.pathname.endsWith('.webm')||url.pathname.endsWith('.jpg')) {
    if(req.headers.has('Range'))return;
    e.respondWith(caches.open(CACHE).then(async cache=>{
      const hit=await cache.match(req);
      if(hit)return hit;
      const response=await fetch(req);
      if(response.status===200)await cache.put(req,response.clone());
      return response
    }));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.open(CACHE).then(async (c) => (await c.match(req, { ignoreSearch: true })) || (await c.match(INDEX)) || fetch(req)),
    );
    return;
  }
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(req, { ignoreSearch: true })) || fetch(req)));
});

// Memento discret. Nici datele mașinii, nici termenele nu apar pe ecranul blocat.
self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('BINGO AI', {
    body: 'Verifică termenele din Garaj.',
    tag: 'bingo-termene',
    icon: new URL('icons/bingo-192.png', self.registration.scope).href
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const scope = self.registration.scope;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = windows.find(w => [scope, INDEX].includes(w.url.split(/[?#]/)[0]));
    if (!app) return self.clients.openWindow(scope);
    app.postMessage({tip: 'GARAJ'});
    return app.focus();
  })());
});
