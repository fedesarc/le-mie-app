'use strict';
// Processo separato con le reti che guardano i fotogrammi: zone (persona, pelle, vestiti, sfondo) e somiglianza tra inquadrature.
const path = require('path'), DIR = process.env.PM_MODELLI || path.join(__dirname, '..', 'modelli'); let O, zone, capi;
async function avvia() { if (zone) return; O = require('onnxruntime-node'); O.env.logLevel = 'error'; const o = { executionProviders: ['cpu'], graphOptimizationLevel: 'all' }; zone = await O.InferenceSession.create(path.join(DIR, 'zone.onnx'), o); capi = await O.InferenceSession.create(path.join(DIR, 'somiglianza.onnx'), o); }
// f: {w,h,rgb:Uint8Array} gia' corretto in modo grezzo perche' le reti si aspettano immagini normali
function quadro(f, n, fx) { const s = Math.max(f.w, f.h), x0 = (s - f.w) / 2, y0 = (s - f.h) / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x + .5) * s / n - x0 - .5, Y = (y + .5) * s / n - y0 - .5; const i = Math.round(X), j = Math.round(Y), q = i < 0 || j < 0 || i >= f.w || j >= f.h ? -1 : (j * f.w + i) * 3; fx(y * n + x, q < 0 ? 127 : f.rgb[q], q < 0 ? 127 : f.rgb[q + 1], q < 0 ? 127 : f.rgb[q + 2]); } }
async function guarda(f) {
  await avvia(); const N = 256, x = new Float32Array(N * N * 3); quadro(f, N, (i, r, g, b) => { x[i * 3] = r / 127.5 - 1; x[i * 3 + 1] = g / 127.5 - 1; x[i * 3 + 2] = b / 127.5 - 1; });
  const y = (await zone.run({ x: new O.Tensor('float32', x, [1, N, N, 3]) })).y.data, cls = new Uint8Array(f.w * f.h), s = Math.max(f.w, f.h), x0 = (s - f.w) / 2, y0 = (s - f.h) / 2;
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const q = (Math.min(N - 1, Math.floor((j + y0 + .5) * N / s)) * N + Math.min(N - 1, Math.floor((i + x0 + .5) * N / s))) * 6; let m = 0; for (let c = 1; c < 6; c++) if (y[q + c] > y[q + m]) m = c; cls[j * f.w + i] = m; }
  // somiglianza del luogo: le persone diventano grigie
  const n = 224, z = new Float32Array(3 * n * n), M = [.48145466, .4578275, .40821073], D = [.26862954, .26130258, .27577711], g = { ...f, rgb: Uint8Array.from(f.rgb) }; for (let i = 0; i < cls.length; i++) if (cls[i]) g.rgb[i * 3] = g.rgb[i * 3 + 1] = g.rgb[i * 3 + 2] = 127;
  quadro(g, n, (i, a, b, c) => { z[i] = (a / 255 - M[0]) / D[0]; z[n * n + i] = (b / 255 - M[1]) / D[1]; z[2 * n * n + i] = (c / 255 - M[2]) / D[2]; }); const e = (await capi.run({ x: new O.Tensor('float32', z, [1, 3, n, n]) })).y.data, L = Math.hypot(...e);
  return { cls, emb: Array.from(e, v => v / L) };
}
module.exports = { guarda };
if (process.send) process.on('message', async q => { try { const r = await guarda({ ...q.f, rgb: Uint8Array.from(Buffer.from(q.f.rgb, 'base64')) }); process.send({ id: q.id, ok: true, r: { cls: Buffer.from(r.cls).toString('base64'), emb: r.emb } }); } catch (e) { process.send({ id: q.id, err: e.message }); } });
