// Service worker di Botte! HD - versione a9b2a390b1
const CACHE = 'botte-hd-a9b2a390b1';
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
  "js/scultore.js",
  "js/voci.js",
  "voci/ada.mp3",
  "voci/bislacco.mp3",
  "voci/brace.mp3",
  "voci/bruno.mp3",
  "voci/cavillo.mp3",
  "voci/cerotti.mp3",
  "voci/ciro.mp3",
  "voci/costola.mp3",
  "voci/direttore.mp3",
  "voci/ercole.mp3",
  "voci/f1.mp3",
  "voci/f2.mp3",
  "voci/f3.mp3",
  "voci/f4.mp3",
  "voci/fulvia.mp3",
  "voci/furio.mp3",
  "voci/galassia.mp3",
  "voci/gelida.mp3",
  "voci/gino.mp3",
  "voci/greta.mp3",
  "voci/katia.mp3",
  "voci/kevin.mp3",
  "voci/lavastov.mp3",
  "voci/lola.mp3",
  "voci/m1.mp3",
  "voci/m2.mp3",
  "voci/m3.mp3",
  "voci/m4.mp3",
  "voci/mannaggia.mp3",
  "voci/mascella.mp3",
  "voci/mattonella.mp3",
  "voci/max.mp3",
  "voci/nevio.mp3",
  "voci/nives.mp3",
  "voci/olaf.mp3",
  "voci/piumino.mp3",
  "voci/pixel.mp3",
  "voci/poltroni.mp3",
  "voci/remo.mp3",
  "voci/ringo.mp3",
  "voci/rombo.mp3",
  "voci/tentacoli.mp3",
  "voci/teresa.mp3",
  "voci/tex.mp3",
  "voci/tonino.mp3",
  "voci/wanda.mp3",
  "voci/zoe.mp3",
  "voci/zorp.mp3",
  "js/portamento.js",
  "js/visi.js",
  "js/urti.js"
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
