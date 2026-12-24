/* Pocket Studio: rete quando c'è (così gli aggiornamenti arrivano subito), copia locale quando manca. */
const C = 'pocket-studio-1';
const FILES = ['pocket-studio.html', 'pocket-studio.webmanifest', 'assets/lame.min.js', 'assets/peerjs.min.js', 'assets/pocket-studio-icon.svg', 'assets/pocket-studio-192.png', 'assets/pocket-studio-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pocket-studio-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(u.pathname, k)); }
    return r;
  }).catch(async () => (await caches.match(u.pathname)) || (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
