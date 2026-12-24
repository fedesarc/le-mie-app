// Service worker di Botte! HD - versione 81f9065b0b
const CACHE = 'botte-hd-81f9065b0b';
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
  "js/portamento.js",
  "js/visi.js",
  "js/urti.js",
  "versi/ada.mp3",
  "versi/bislacco.mp3",
  "versi/brace.mp3",
  "versi/bruno.mp3",
  "versi/cavillo.mp3",
  "versi/cerotti.mp3",
  "versi/ciro.mp3",
  "versi/costola.mp3",
  "versi/direttore.mp3",
  "versi/ercole.mp3",
  "versi/f1.mp3",
  "versi/f2.mp3",
  "versi/f3.mp3",
  "versi/f4.mp3",
  "versi/fulvia.mp3",
  "versi/furio.mp3",
  "versi/galassia.mp3",
  "versi/gelida.mp3",
  "versi/gino.mp3",
  "versi/greta.mp3",
  "versi/katia.mp3",
  "versi/kevin.mp3",
  "versi/lavastov.mp3",
  "versi/lola.mp3",
  "versi/m1.mp3",
  "versi/m2.mp3",
  "versi/m3.mp3",
  "versi/m4.mp3",
  "versi/mannaggia.mp3",
  "versi/mascella.mp3",
  "versi/mattonella.mp3",
  "versi/max.mp3",
  "versi/nevio.mp3",
  "versi/nives.mp3",
  "versi/olaf.mp3",
  "versi/piumino.mp3",
  "versi/pixel.mp3",
  "versi/poltroni.mp3",
  "versi/remo.mp3",
  "versi/ringo.mp3",
  "versi/rombo.mp3",
  "versi/tentacoli.mp3",
  "versi/teresa.mp3",
  "versi/tex.mp3",
  "versi/tonino.mp3",
  "versi/wanda.mp3",
  "versi/zoe.mp3",
  "versi/zorp.mp3",
  "js/tre-gente.js",
  "img/gente.webp",
  "js/tre-panni.js"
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
