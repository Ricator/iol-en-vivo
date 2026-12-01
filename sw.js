/* IOL en vivo · service worker: solo guarda la «cáscara» de la app (para que abra rápido e instale como app).
   NUNCA guarda datos de IOL: todo lo que va al puente o al canal en vivo pasa directo a la red. */
const CACHE = 'iol-en-vivo-v1';
const CASCARA = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;            // API, puente y canal: sin tocar
  // primero la red (así siempre ves la última versión); si no hay red, la copia guardada
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request)));
});
