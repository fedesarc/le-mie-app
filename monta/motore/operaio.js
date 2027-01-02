'use strict';
const { parentPort } = require('worker_threads'), media = require('./media'), sync = require('./sync');
const dati = new Map(), sp = new sync.Spettri();
parentPort.on('message', async (q) => {
  if (q.op === 'dati') { dati.set(q.id, { id: q.id, pcm: q.pcm, imp: q.imp }); return; }
  try {
    let r;
    if (q.op === 'impronta') { const pcm = await media.pcm8k(q.m); r = pcm.length > 4000 ? { pcm, imp: sync.impronta(pcm), ciak: sync.ciak(pcm), muto: pcm.every((x, i) => i % 7 || Math.abs(x) < 12) } : { muto: true }; }
    else if (q.op === 'abbina') { const v = dati.get(q.video); r = v ? sync.abbina(v, q.audio.map(i => dati.get(i)).filter(Boolean), sp, q.attese, q.par) : []; }
    else if (q.op === 'mixa') { const mix = require('./mix'), m = await mix.mixa(q.clip, q.musica, q.opz, q.sopra, q.formato); r = { ...await mix.consegna(m, q.vuole, q.lufs, q.opz.tetto ?? -1.5, q.nome), livelli: m.livelli }; }
    else if (q.op === 'sonoro') r = await require('./sonoro').fai(q);
    else if (q.op === 'analizza') { const su = require('./suono'), x = await require('./mix').leggiWav(q.file); r = su.analizza(x, q.battute, q.da, q.a); }
    else if (q.op === 'colore') { const B = require('./bilancia'); const S = B.prepara(q.fr, q.ingresso), T = q.T; if (q.fai === 'prepara') { const b = q.base || B.daSola(S, q.par); r = { base: b, T: B.bersaglio(B.applica(S, b)), parte: S.parte }; } else { const sola = B.daSola(S, q.par), prima = B.distanza(S, {}, T, q.parteT); let b = B.verso(S, T, q.par, q.sim, sola, q.parteT), dopo = B.distanza(S, b, T, q.parteT); const ds = B.distanza(S, sola, T, q.parteT); /* immagini che non hanno nulla in comune: meglio ben bilanciata da sola che forzata */ if (dopo > ds && S.parte.pelle < .004) { b = sola; dopo = ds; } r = { base: b, prima, dopo }; } }
    parentPort.postMessage({ n: q.n, r });
  } catch (e) { parentPort.postMessage({ n: q.n, err: e.message }); }
});
