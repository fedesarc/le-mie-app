'use strict';
// Processo separato: trova le battute (Silero VAD) e le trascrive (Whisper base). Riceve {id, file|pcm, ...} e risponde via IPC.
const path = require('path'), fs = require('fs'), { esegui, FFMPEG, mono } = require('./media');
const DIR = process.env.PM_MODELLI || path.join(__dirname, '..', 'modelli');
let S, vad, asr = {}, FCPU = Math.max(2, Math.min(8, require('os').cpus().length));
const wav16 = async (m, da = 0, dur = 0) => {
  const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', ...(da ? ['-ss', String(da)] : []), ...(dur ? ['-t', String(dur)] : []), '-i', m.file, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-']);
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
};
function prepara(lingua) {
  S ??= require('sherpa-onnx-node');
  asr[lingua] ??= new S.OfflineRecognizer({ featConfig: { sampleRate: 16000, featureDim: 80 }, modelConfig: {
    whisper: { encoder: path.join(DIR, 'testo-ascolto.onnx'), decoder: path.join(DIR, 'testo-scrittura.onnx'), language: lingua, task: 'transcribe', tailPaddings: -1 },
    tokens: path.join(DIR, 'testo-parole.tokens'), numThreads: FCPU, provider: 'cpu', debug: 0 } });
}
function tratti(x) { // pezzi di parlato [inizio, fine] in campioni
  const v = new S.Vad({ sileroVad: { model: path.join(DIR, 'voce-presente.onnx'), threshold: 0.45, minSpeechDuration: 0.2, minSilenceDuration: 0.35, maxSpeechDuration: 20, windowSize: 512 }, sampleRate: 16000, numThreads: 1, debug: 0 }, 60);
  const out = [], W = 512, leggi = () => { while (!v.isEmpty()) { const s = v.front(false); out.push([s.start, s.start + s.samples.length]); v.pop(); } };
  for (let i = 0; i + W <= x.length; i += W) { v.acceptWaveform(x.slice(i, i + W)); leggi(); }
  v.flush(); leggi(); return out;
}
// Whisper a volte inventa frasi sul silenzio: queste si scartano
const INVENTATE = /^(\W*|sottotitoli.*|grazie (a tutti )?per (la visione|aver guardato).*|amara\.org.*|.*qtss.*|\[.*\]|\(.*\)|♪.*|thanks for watching.*|you)$/i;
async function trascrivi(m, lingua, su) {
  prepara(lingua || ''); const x = await wav16(m), T = tratti(x), out = [];
  for (let i = 0; i < T.length; i++) {
    const a = Math.max(0, T[i][0] - 2400), b = Math.min(x.length, T[i][1] + 2400);
    let pk = 0; for (let k = a; k < b; k++) pk = Math.max(pk, Math.abs(x[k])); if (pk < 0.003) continue;
    const g = Math.min(20, 0.7 / pk), y = new Float32Array(b - a); for (let k = a; k < b; k++) y[k - a] = x[k] * g;
    const s = asr[lingua || ''].createStream(); s.acceptWaveform({ samples: y, sampleRate: 16000 }); asr[lingua || ''].decode(s);
    let t = (asr[lingua || ''].getResult(s).text || '').trim();
    t = t.replace(/(\b[\p{L}']+)((?:[\s,.!?]+\1\b){3,})/giu, '$1'); // ripetizioni a vuoto
    if (!INVENTATE.test(t)) out.push({ s: T[i][0] / 16000, e: T[i][1] / 16000, t }); su?.((i + 1) / T.length);
  }
  return out;
}
module.exports = { trascrivi };
if (process.send) process.on('message', async q => {
  if (q.fine) process.exit(0);
  try { process.send({ id: q.id, ok: true, r: await trascrivi(q.m, q.lingua, p => process.send({ id: q.id, p })) }); }
  catch (e) { process.send({ id: q.id, err: e.message }); }
});
