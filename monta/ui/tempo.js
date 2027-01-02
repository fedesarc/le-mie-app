'use strict';
/* La linea temporale di una scena: gli stessi conti per anteprima, mix ed esportazione. */
(function (r, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else r.Tempo = m; })(typeof self !== 'undefined' ? self : this, () => {
  const dur = (c) => (c.a - c.da) / (c.vel || 1), TRANS = { dissolvenza: 'Dissolvenza', nero: 'Dal nero', bianco: 'Lampo bianco', tendina: 'Tendina', scorri: 'Scorrimento', zoom: 'Zoom' };
  function disponi(clip) { let t = 0; const P = (clip || []).map(c => { const p = { c, t0: t, d: dur(c) }; t += p.d; p.t1 = t; return p; }); P.forEach((p, i) => { const q = p.c.trans; p.tr = 0; if (!q || !q.dur) return; if (i) p.tr = Math.min(q.dur, p.d * .9, P[i - 1].d * .9); else if (q.tipo === 'nero' || q.tipo === 'bianco' || q.tipo === 'dissolvenza') p.entra = Math.min(q.dur, p.d * .9); }); P.tot = t; return P; }
  const sorg = (p, T) => p.c.da + (T - p.t0) * (p.c.vel || 1);
  function indice(P, T) { let i = P.findIndex(p => T < p.t1 - 1e-6); return i < 0 ? P.length - 1 : i; }
  // cosa si vede all'istante T: una clip, oppure due con l'avanzamento della transizione
  function base(P, T) { if (!P.length) return null; const i = indice(P, T), p = P[i], n = P[i + 1]; if (n && n.tr && T >= n.t0 - n.tr / 2) return { a: p, b: n, k: (T - n.t0 + n.tr / 2) / n.tr, tipo: n.c.trans.tipo }; if (p.tr && T < p.t0 + p.tr / 2 && i) return { a: P[i - 1], b: p, k: (T - p.t0 + p.tr / 2) / p.tr, tipo: p.c.trans.tipo }; if (p.entra && T < p.entra) return { a: null, b: p, k: T / p.entra, tipo: p.c.trans.tipo }; return { a: p }; }
  const alfa = (o, t) => { const e = o.entra || 0, u = o.esce || 0; let a = (o.opac ?? 100) / 100; if (e && t < e) a *= Math.max(0, t / e); if (u && t > o.dur - u) a *= Math.max(0, (o.dur - t) / u); return a; };
  const sale = (o, t) => o.anim === 'sale' ? .06 * Math.max(0, 1 - t / .6) ** 2 : 0;
  // rettangolo della clip sul quadro, in frazioni: centro, mezze dimensioni, rotazione
  function riquadro(tr, sw, sh, W, H, k = 0) { tr = tr || {}; const m = tr.muovi, L = (a, b) => m ? (a ?? 0) + ((b ?? a ?? 0) - (a ?? 0)) * k : (a ?? 0), s = tr.adatta === 'riempi' ? Math.max(W / sw, H / sh) : Math.min(W / sw, H / sh), z = L(tr.z ?? 100, m?.z) / 100; return { w: sw * s * z, h: sh * s * z, x: W * (.5 + L(tr.x, m?.x) / 100), y: H * (.5 + L(tr.y, m?.y) / 100), r: L(tr.r, m?.r), f: !!tr.specchio }; }
  const identico = (tr) => !tr || ((tr.z ?? 100) === 100 && !tr.x && !tr.y && !tr.r && !tr.specchio && !tr.muovi);
  return { dur, disponi, sorg, indice, base, alfa, sale, riquadro, identico, TRANS };
});
