'use strict';
// I modelli grandi stanno gia' nel repository per le altre app: qui si copiano prima di avviare o compilare Monta.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), P = 'presa-diretta/web/', B = 'botte-hd/web/ia/';
const L = { 'modelli/testo-ascolto.onnx': P + 'modelli-grandi/testo-ascolto.onnx', 'modelli/testo-scrittura.onnx': P + 'modelli-grandi/testo-scrittura.onnx', 'modelli/zone.onnx': B + 'zone.onnx', 'modelli/somiglianza.onnx': B + 'capi.onnx' };
for (const f of ['audio.js', 'motori.js', 'onnx.js', 'pulizia.js', 'mediapipe/audio_wasm.js', 'mediapipe/audio_wasm_internal.js', 'modelli/volti.js', 'modelli/bocca.js', 'modelli/parlante.js', 'modelli/voce.js', 'modelli/strumenti.js']) L['ui/ia/' + f] = P + 'ia/' + f;
for (const [a, da] of Object.entries(L)) { const d = path.join(__dirname, a), s = path.join(R, da); if (fs.existsSync(d)) continue; if (!fs.existsSync(s)) { console.error('Manca ' + da); process.exit(1); } fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d); console.log('copiato ' + a); }
