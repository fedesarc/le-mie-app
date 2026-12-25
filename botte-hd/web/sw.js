// Service worker di Botte! HD - versione e4deda6f4b
const CACHE = 'botte-hd-e4deda6f4b';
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
  "js/tre-gente.js",
  "js/tre-panni.js",
  "js/tagli.js",
  "js/suoni.js",
  "suoni.mp3",
  "img/tr/asfalto.webp",
  "img/tr/assi.webp",
  "img/tr/ciottoli.webp",
  "img/tr/erba.webp",
  "img/tr/foglie.webp",
  "img/tr/intonaco.webp",
  "img/tr/lastre.webp",
  "img/tr/lava.webp",
  "img/tr/legno.webp",
  "img/tr/marmo.webp",
  "img/tr/mattoni.webp",
  "img/tr/metallo.webp",
  "img/tr/moquette.webp",
  "img/tr/neve.webp",
  "img/tr/parquet.webp",
  "img/tr/piastrelle.webp",
  "img/tr/pietra.webp",
  "img/tr/roccia.webp",
  "img/tr/sabbia.webp",
  "img/tr/tappeto.webp",
  "img/tr/tegole.webp",
  "img/tr/terra.webp",
  "img/tr/velluto.webp",
  "img/cieli/cantiere.webp",
  "img/cieli/cimitero.webp",
  "img/cieli/galeone.webp",
  "img/cieli/giungla.webp",
  "img/cieli/lido.webp",
  "img/cieli/luna.webp",
  "img/cieli/lunapark.webp",
  "img/cieli/neve.webp",
  "img/cieli/stadio.webp",
  "img/cieli/tetti.webp",
  "img/cieli/vulcano.webp",
  "img/cieli/western.webp",
  "img/folla.webp",
  "img/folla.bin",
  "js/lingua.js",
  "js/arrivi.js",
  "js/arrivi2.js",
  "js/arrivi3.js",
  "lingue/de.json",
  "lingue/en.json",
  "lingue/es.json",
  "lingue/fr.json",
  "lingue/ja.json",
  "lingue/zh.json",
  "js/mosse.js",
  "js/tre-chiome.js"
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
