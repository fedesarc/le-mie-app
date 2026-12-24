// Service worker di Botte! HD - versione 12236f5192
const CACHE = 'botte-hd-12236f5192';
const CORE = [
  "./",
  "index.html",
  "js/arene.js",
  "js/art.js",
  "js/audio.js",
  "js/cast.js",
  "js/chars.js",
  "js/core.js",
  "js/espressioni.js",
  "js/extra.js",
  "js/faces.js",
  "js/figura.js",
  "js/fx.js",
  "js/fx2.js",
  "js/input.js",
  "js/movenze.js",
  "js/moves.js",
  "js/net.js",
  "js/occhio.js",
  "js/phone.js",
  "js/photo.js",
  "js/restyling.js",
  "js/rilievo.js",
  "js/scene.js",
  "js/sim.js",
  "js/specie.js",
  "js/spettacolo.js",
  "js/stages.js",
  "js/stili.js",
  "js/themes.js",
  "js/ui.js",
  "js/view.js",
  "vendor/face-api.js",
  "vendor/models.js",
  "vendor/qrcode.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "vendor/three.js",
  "js/tre-base.js",
  "js/tre-corpo.js",
  "js/tre-volto.js",
  "js/tre-cose.js",
  "js/tre-arene.js",
  "js/tre-oggetti.js",
  "js/tre-luoghi.js",
  "js/tre-luoghi2.js",
  "js/tre-scena.js",
  "js/album3.js",
  "js/unici.js",
  "js/tre-gara.js",
  "img/volti.webp",
  "img/figure.webp",
  "img/arene.webp",
  "js/avvio.js",
  "js/scultore.js"
];
const CDN = ['https://cdn.jsdelivr.net/npm/peerjs'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('botte-hd-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// prima la rete, cosi' pagina e script sono sempre della stessa versione; la cache serve senza connessione
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // i modelli del riconoscimento sono grandi: li conserva la pagina, una volta sola
  if (/\/ia\/[^?]*\.(onnx|wasm)$/.test(new URL(req.url).pathname)) return;
  const same = new URL(req.url).origin === location.origin;
  if (!same && !CDN.some(p => req.url.startsWith(p))) return;
  e.respondWith(fetch(req, same ? { cache: 'no-cache' } : undefined).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
