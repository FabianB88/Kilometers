const C = 'ritten-v21';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'model-a.xlsx', 'exceljs.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ritten-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Netwerk eerst, zodat updates direct binnenkomen. Bij geen, traag of kapot netwerk: de bewaarde versie.
  const bewaard = () => caches.open(C).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? c.match('index.html') : undefined)));
  const net = fetch(e.request).then(r => {
    if (r.ok && r.type === 'basic' && !r.redirected) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(u.origin + u.pathname, k))); return r; }
    return bewaard().then(b => b || r);
  });
  const traag = new Promise(z => setTimeout(z, 4000)).then(bewaard).then(b => b || net);
  e.respondWith(Promise.race([net, traag]).catch(() => bewaard().then(b => b || Response.error())));
});
