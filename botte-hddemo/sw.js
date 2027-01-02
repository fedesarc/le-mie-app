// Service worker di Botte! HDdemo. Nessun elenco da aggiornare: gli script li legge da index.html,
// il resto (anche i file presi da ../botte-hd/) si conserva la prima volta che il gioco lo carica.
const CACHE = 'botte-hddemo-10';
const BASE = ['js/scultore.js', 'img3/volti.webp?v=5', 'img3/figure.webp?v=5', 'manifest.webmanifest', 'icons/icon-192.png'];
const CDN = 'https://cdn.jsdelivr.net/npm/peerjs';
const HOME = new URL('./', self.location).href;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), r = await fetch(HOME, { cache: 'reload' });
  if (!r.ok) throw new Error('pagina non disponibile');
  const js = [...(await r.clone().text()).matchAll(/<script[^>]*\ssrc="\.\.\/botte-hddemo\/([^"]+)"/g)].map(m => m[1]);
  await c.put(HOME, r);
  await c.addAll([...js, ...BASE].map(u => new Request(new URL(u, HOME), { cache: 'no-cache' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('botte-hddemo-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || req.headers.has('range')) return;
  if (/\/ia\/[^?]*\.(onnx|wasm)$/.test(u.pathname)) return; // li conserva la pagina
  const mio = u.origin === location.origin;
  if (!mio && !req.url.startsWith(CDN)) return;
  const fisso = mio && u.searchParams.has('v'); // con ?v= il contenuto non cambia mai
  const nav = req.mode === 'navigate', chiave = nav ? HOME : req;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (fisso) { const h = await c.match(req); if (h) return h; }
    try {
      const r = await (nav && mio ? fetch(HOME, { cache: 'no-cache' }) : fetch(req, mio && !fisso ? { cache: 'no-cache' } : undefined));
      if (r.status === 200 || r.type === 'opaque') {
        const copia = r.clone();
        e.waitUntil((async () => { if (fisso) await c.delete(req, { ignoreSearch: true }); await c.put(chiave, copia); })().catch(() => {}));
      }
      return r;
    } catch (err) {
      return (await c.match(chiave)) || (await caches.match(req)) || Response.error();
    }
  })());
});
