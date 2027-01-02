'use strict';
/* Bilanciamento automatico. Ogni ripresa ha una sua correzione, trovata con un calcolo di ottimizzazione:
   1) da sola: toglie la dominante, mette a posto l'esposizione (guardando soprattutto la pelle) e il contrasto
   2) rispetto alla ripresa di riferimento: pelle con pelle, vestiti con vestiti, sfondo con sfondo, finche' le due immagini si corrispondono */
const C = require('../ui/colore.js');
const PAR = { uniformita: 100, neutralizza: 85, pelle: 100, sfondo: 60, livello: 62, libertaLuce: 2.5, libertaColore: 70, contrasto: true, saturazione: true, ombre: true }; // tutti modificabili
const CH = ['esposizione', 'temperatura', 'tinta', 'contrasto', 'neri', 'bianchi', 'ombre', 'luci', 'saturazione', 'ombreTemp', 'ombreTinta'], SC = [1, 40, 40, 30, 30, 30, 40, 40, 25, 40, 40];
const daV = (v, perno = 43) => { const b = { ...C.BASE, perno }; CH.forEach((k, i) => b[k] = (k === 'saturazione' ? 100 : 0) + v[i] * SC[i]); return b; }, aV = (b) => CH.map((k, i) => ((b[k] ?? C.BASE[k]) - (k === 'saturazione' ? 100 : 0)) / SC[i]);
const GR = { 2: 'pelle', 3: 'pelle', 1: 'capelli', 4: 'vestiti', 5: 'vestiti', 0: 'sfondo' };

// campioni: fotogrammi {w,h,rgb:Float32 0..1 (valori del file), cls}; -> pixel in luce lineare per zona + indizi sulla luce
function prepara(fr, ingresso) {
  const dec = C.faiIngresso(ingresso), o = [0, 0, 0], zone = { pelle: [], capelli: [], vestiti: [], sfondo: [] }; let tot = 0; const gE = [0, 0, 0], sG = [0, 0, 0];
  for (const f of fr) {
    const lin = new Float32Array(f.w * f.h * 3); for (let i = 0; i < f.w * f.h; i++) { dec(f.rgb[i * 3], f.rgb[i * 3 + 1], f.rgb[i * 3 + 2], o); lin.set(o, i * 3); }
    for (let y = 1; y < f.h - 1; y++) for (let x = 1; x < f.w - 1; x++) {
      const i = y * f.w + x, r = lin[i * 3], g = lin[i * 3 + 1], b = lin[i * 3 + 2], m = Math.max(f.rgb[i * 3], f.rgb[i * 3 + 1], f.rgb[i * 3 + 2]); tot++;
      const z = GR[f.cls ? f.cls[i] : 0], bru = m > .985, c = f.cls ? f.cls[i] : 0;
      // pelle: solo lontano dai bordi della zona, senza riflessi bruciati
      if (z === 'pelle' && (f.cls[i - 1] !== c || f.cls[i + 1] !== c || f.cls[i - f.w] !== c || f.cls[i + f.w] !== c)) continue;
      if (!((x + y * 3) % (z === 'sfondo' ? 3 : 1))) zone[z].push([r, g, b, c]);
      if (!bru && z !== 'pelle') for (let k = 0; k < 3; k++) { const d = Math.hypot(lin[(i + 1) * 3 + k] - lin[(i - 1) * 3 + k], lin[(i + f.w) * 3 + k] - lin[(i - f.w) * 3 + k]); gE[k] += d ** 5; sG[k] += lin[i * 3 + k] ** 5; }
    }
  }
  const p = {}; let n = 0; for (const k in zone) { const L = zone[k]; p[k] = L.length; n += L.length; const mx = k === 'sfondo' ? 900 : 450; if (L.length > mx) { const s = L.length / mx; zone[k] = Array.from({ length: mx }, (_, i) => L[Math.floor(i * s)]); } }
  for (const k in p) p[k] /= n || 1; const rad = (v) => { const a = v.map(x => Math.pow(x + 1e-12, .2)), y = .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; return a.map(x => x / y); };
  const a = rad(gE), b = rad(sG); return { zone, parte: p, luce: [0, 1, 2].map(i => Math.sqrt(a[i] * b[i])), accordo: 1 / (1 + 12 * Math.hypot(Math.log(a[0] / b[0]), Math.log(a[2] / b[2]))), max: C.massimo(ingresso) };
}
const GM = 1 / C.GAM, lab = [0, 0, 0], t3 = [0, 0, 0];
// dopo la base: media e percentili per zona in OKLab
function applica(S, base) { const f = C.faiBase(base, S.max), R = {}; for (const k in S.zone) { const Z = S.zone[k], o = new Float32Array(Z.length * 3); for (let i = 0; i < Z.length; i++) { const p = Z[i]; f(p[0], p[1], p[2], t3); for (let c = 0; c < 3; c++) { const x = t3[c] < 0 ? 0 : t3[c] > 1.05 ? 1.05 : t3[c]; lab[c] = Math.pow(x, C.GAM); } C.oklab(lab[0], lab[1], lab[2], lab); o.set(lab, i * 3); } R[k] = o; } return R; }
const perc = (L, ps, c = 0) => { const n = L.length / 3; if (!n) return ps.map(() => 0); const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = L[i * 3 + c]; v.sort(); return ps.map(p => v[Math.min(n - 1, Math.floor(p * n))]); };
const media = (L, tr = .15) => { const n = L.length / 3; if (!n) return null; const [a, b] = perc(L, [tr, 1 - tr]); let s = [0, 0, 0], k = 0; for (let i = 0; i < n; i++) if (L[i * 3] >= a && L[i * 3] <= b) { s[0] += L[i * 3]; s[1] += L[i * 3 + 1]; s[2] += L[i * 3 + 2]; k++; } return s.map(x => x / (k || 1)); };
const unisci = (R) => { const k = Object.values(R).filter(x => x.length), n = k.reduce((a, b) => a + b.length, 0), o = new Float32Array(n); let p = 0; for (const x of k) { o.set(x, p); p += x.length; } return o; };

// minimi quadrati con derivate numeriche (Levenberg-Marquardt), parametri bloccabili
function risolvi(fun, x0, liberi, giri = 14, lim = []) {
  let x = [...x0], r = fun(x), e = r.reduce((a, b) => a + b * b, 0), mu = .05; const n = liberi.length;
  for (let g = 0; g < giri; g++) {
    const J = liberi.map(k => { const y = [...x], h = .02; y[k] += h; const q = fun(y); return q.map((v, i) => (v - r[i]) / h); }); let fatto = false;
    for (let t = 0; t < 5; t++) {
      const A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { let s = 0; const q = j < n ? J[j] : r; for (let k = 0; k < r.length; k++) s += J[i][k] * q[k]; return j === n ? -s : s + (i === j ? mu * (1 + s) : 0); }));
      for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i] || 1e-9; for (let j = i; j <= n; j++) A[i][j] /= d; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i]; if (f) for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
      const y = [...x]; liberi.forEach((k, i) => { const l = lim[k] || [-9, 9]; y[k] = Math.max(l[0], Math.min(l[1], x[k] + Math.max(-.8, Math.min(.8, A[i][n])))); }); const q = fun(y), f = q.reduce((a, b) => a + b * b, 0);
      if (f < e) { const d = (e - f) / e; x = y; r = q; e = f; mu = Math.max(1e-4, mu / 3); fatto = d > 1e-4; break; } mu *= 4;
    }
    if (!fatto) break;
  }
  return { x, e };
}
const limiti = (P) => { const l = P.libertaLuce, c = P.libertaColore / 40; return [[-l, l], [-c, c], [-c, c], [-1.6, 2], [-1.5, 1.5], [-1.5, 1.5], [-1.3, 1.5], [-1.5, 1], [-1.8, 1.6], [-2.5, 2.5], [-2.5, 2.5]]; };

// 1) una ripresa da sola
function daSola(S, P0 = {}) {
  const P = { ...PAR, ...P0 }, pel = Math.min(1, S.parte.pelle / .015), N = P.neutralizza / 100;
  const f = (x) => {
    const b = daV(x), R = applica(S, b), T = unisci(R), [p2, p50, p98] = perc(T, [.02, .5, .98]), r = [], G = C.guadagni(b.temperatura, b.tinta), L = S.luce.map((v, i) => Math.log(v * G[i])), m = (L[0] + L[1] + L[2]) / 3, kn = N * (.5 + S.accordo) * (1 - .45 * pel); r.push(kn * 1.1 * (L[0] - L[2]), kn * 1.1 * (L[1] - m) * 1.5);
    const s = media(R.pelle || []); if (pel > .2 && s) { // pelle: tinta naturale e luminosita' in una fascia, mai uguale per tutti
      const h = Math.atan2(s[2], s[1]), c = Math.hypot(s[1], s[2]), w = pel * P.pelle / 100; r.push(w * 1.3 * N * (h - .93), w * 6 * N * Math.max(0, c - .115), w * 5 * N * Math.min(0, c - .035)); const bers = P.livello / 100, d = s[0] - bers; r.push(w * 3.2 * (Math.sign(d) * Math.max(0, Math.abs(d) - .05) + d * .25)); r.push(.9 * (p50 - .5) * .6); }
    else r.push(1.6 * (p50 - .52), 0, 0, 0, 0);
    r.push(1.1 * (p2 - .17), 1.6 * (p98 - .93), 5 * Math.max(0, p98 - .985), 3 * Math.min(0, p2 - .06));
    const bu = P.ombre ? buio(R) : null; r.push(bu ? 4 * N * bu[0] : 0, bu ? 4 * N * bu[1] : 0);
    for (let i = 0; i < x.length; i++) r.push(x[i] * [.1, .1, .26, .22, .22, .22, .22, .22, .3, .07, .07][i]); return r; };
  const lib = [0, 1, 2, ...(P.contrasto ? [3, 4, 5, 6, 7] : []), ...(P.ombre ? [9, 10] : [])], q = [0, 1, -1].map(e => risolvi(f, [e, ...Array(10).fill(0)], lib, 10, limiti(P))).sort((a, b) => a.e - b.e)[0]; return daV(q.x);
}

// dominante nella parte piu' scura, pelle esclusa
function buio(R) { const L = []; for (const k of ['sfondo', 'vestiti', 'capelli']) for (let i = 0; i < R[k].length; i += 3) L.push([R[k][i], R[k][i + 1], R[k][i + 2]]); if (L.length < 60) return null; L.sort((a, b) => a[0] - b[0]); const n = Math.max(20, L.length * .07 | 0); let a = 0, b = 0, l = 0; for (let i = 0; i < n; i++) { l += L[i][0]; a += L[i][1]; b += L[i][2]; } return l / n < .42 ? [a / n, b / n] : null; }
// gruppi di colore per zona (media e peso)
function gruppi(L, n) { const N = L.length / 3; if (N < 20) return []; let c = Array.from({ length: n }, (_, i) => { const p = Math.floor((i + .5) * N / n) * 3; return [L[p], L[p + 1], L[p + 2]]; }); const a = new Uint8Array(N); for (let g = 0; g < 7; g++) { const s = c.map(() => [0, 0, 0, 0]); for (let i = 0; i < N; i++) { let b = 0, m = 1e9; for (let k = 0; k < n; k++) { const d = (L[i * 3] - c[k][0]) ** 2 + 3 * ((L[i * 3 + 1] - c[k][1]) ** 2 + (L[i * 3 + 2] - c[k][2]) ** 2); if (d < m) { m = d; b = k; } } a[i] = b; const q = s[b]; q[0] += L[i * 3]; q[1] += L[i * 3 + 1]; q[2] += L[i * 3 + 2]; q[3]++; } c = s.map((q, k) => q[3] ? [q[0] / q[3], q[1] / q[3], q[2] / q[3], q[3] / N] : [...c[k].slice(0, 3), 0]); } return { c: c.filter(x => x[3] > .005), a }; }
const bersaglio = (R) => { const o = {}; for (const k in R) { const g = gruppi(R[k], k === 'sfondo' ? 14 : 6); o[k] = { n: R[k].length / 3, media: media(R[k]), g: g.c || [], p: perc(R[k], [.05, .25, .5, .75, .95]) }; } o.tutto = perc(unisci(R), [.02, .1, .3, .5, .7, .9, .98]); return o; };

// 2) verso un riferimento. T = bersaglio(...) del riferimento gia' corretto; sim = quanto i due luoghi si somigliano (0..1)
function verso(S, T, P0 = {}, sim = 1, sola = null, parteT = {}) {
  const P = { ...PAR, ...P0 }, b0 = sola || daSola(S, P), v0 = aV(b0), pel = Math.min(1, Math.min(S.parte.pelle, parteT.pelle ?? 1) / .012) * P.pelle / 100, wf = P.sfondo / 100 * (.25 + .75 * sim), ragg = {};
  const Z0 = applica(S, b0); for (const k of ['sfondo', 'vestiti', 'capelli']) { const g = gruppi(Z0[k], k === 'sfondo' ? 14 : 6); ragg[k] = g.c ? { a: g.a, n: Math.max(...g.a) + 1 } : null; }
  const cen = (L, q) => { const s = Array.from({ length: q.n }, () => [0, 0, 0, 0]); for (let i = 0; i < q.a.length; i++) { const z = s[q.a[i]]; z[0] += L[i * 3]; z[1] += L[i * 3 + 1]; z[2] += L[i * 3 + 2]; z[3]++; } return s.map(z => z[3] ? [z[0] / z[3], z[1] / z[3], z[2] / z[3], z[3] / q.a.length] : null); };
  const lib = [0, 1, 2, ...(P.contrasto ? [3, 4, 5, 6, 7] : []), ...(P.saturazione ? [8] : []), ...(P.ombre ? [9, 10] : [])]; let migliore = null;
  const sp = media(Z0.pelle), de = pel > .1 && sp && T.pelle.media ? (T.pelle.media[0] - sp[0]) * 6 : (T.tutto[3] - perc(unisci(Z0), [.5])[0]) * 4;
  for (const avvio of [v0, v0.map((x, i) => i ? x : x + de), v0.map((x, i) => i ? 0 : x + de)]) {
    let x = [...avvio];
    for (const sg of [.16, .1, .065, .045, .035]) { // si stringe: prima somiglianze larghe, poi solo colori davvero corrispondenti
      const R = applica(S, daV(x)), cop = []; for (const k in ragg) { if (!ragg[k] || !T[k].g.length) continue; cen(R[k], ragg[k]).forEach((c, i) => { if (!c) return; let s = 0, m = [0, 0, 0], mx = 0; for (const h of T[k].g) { const d = (c[0] - h[0]) ** 2 * .6 + 2.5 * ((c[1] - h[1]) ** 2 + (c[2] - h[2]) ** 2), w = Math.exp(-d / (2 * sg * sg)) * Math.sqrt(h[3]); s += w; mx = Math.max(mx, w / Math.sqrt(h[3])); for (let j = 0; j < 3; j++) m[j] += w * h[j]; } if (mx > .08) cop.push({ k, i, m: m.map(q => q / s), w: Math.sqrt(c[3]) * mx * (k === 'sfondo' ? wf : .8 * (.3 + .7 * sim)) }); }); }
      const f = (x) => { const R = applica(S, daV(x)), r = [], ce = {}; for (const k in ragg) if (ragg[k]) ce[k] = cen(R[k], ragg[k]);
        for (const c of cop) { const q = ce[c.k][c.i]; r.push(c.w * 2.2 * (q[0] - c.m[0]), c.w * 5.5 * (q[1] - c.m[1]), c.w * 5.5 * (q[2] - c.m[2])); }
        if (pel > .1 && T.pelle.media) { const s = media(R.pelle), p = perc(R.pelle, [.25, .75]); r.push(pel * 4.5 * (s[0] - T.pelle.media[0]), pel * 14 * (s[1] - T.pelle.media[1]), pel * 14 * (s[2] - T.pelle.media[2]), pel * 1.2 * (p[1] - p[0] - T.pelle.p[3] + T.pelle.p[1])); }
        const q = perc(unisci(R), [.02, .1, .3, .5, .7, .9, .98]), wt = .35 * (.3 + .7 * sim); q.forEach((v, i) => r.push(wt * (i && i < 6 ? 1 : 1.6) * (v - T.tutto[i])));
        r.push(4 * Math.max(0, q[6] - .99), 3 * Math.min(0, q[0] - .03)); for (let i = 0; i < x.length; i++) r.push((x[i] - v0[i] * (i < 3 ? 1 : .5)) * [.05, .045, .09, .09, .1, .1, .1, .1, .1, .08, .08][i] * (1.6 - sim)); return r; };
      const s = risolvi(f, x, lib, 7, limiti(P)); x = s.x; if (sg === .035 && (!migliore || s.e < migliore.e)) migliore = s;
    }
  }
  const u = P.uniformita / 100; return daV(migliore.x.map((v, i) => v0[i] + (v - v0[i]) * u));
}
// distanza percepita tra una ripresa corretta e il riferimento (circa 1 = appena visibile)
function distanza(S, base, T, parteT = {}) { const R = applica(S, base), D = (a, b) => 100 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let s = 0, w = 0; if (T.pelle.media && R.pelle.length > 60 && (parteT.pelle ?? 1) > .004) { s += 2 * D(media(R.pelle), T.pelle.media); w += 2; } const g = gruppi(R.sfondo, 14); if (g.c) { let a = 0, b = 0; for (const c of g.c) { let m = 1e9; for (const h of T.sfondo.g) m = Math.min(m, D(c, h)); m = Math.min(m, 20); a += m * c[3]; b += c[3]; } s += a / b; w++; } return w ? s / w : 0; }
// formato log: dai dati della camera o dall'aspetto
function indovina(m, fr) {
  const t = (m.trc || '').toLowerCase(), g = (m.gammaCamera || '').toLowerCase(), d = (m.dispositivo + ' ' + (m.marca || '')).toLowerCase(); if (t === 'arib-std-b67') return { k: 'hlg', certo: true }; if (t === 'smpte2084') return { k: 'pq', certo: true };
  for (const [re, k] of [[/s-?log3/, 'slog3'], [/v-?log/, 'vlog'], [/c-?log ?3|canon log 3/, 'clog3'], [/log-?c4/, 'logc4'], [/log-?c/, 'logc3'], [/apple log/, 'applelog'], [/f-?log2/, 'flog2'], [/f-?log/, 'flog'], [/n-?log/, 'nlog'], [/d-?log(?!-? ?m)/, 'dlog'], [/blackmagic|bmd ?film/, 'bmd5']]) if (re.test(g)) return { k, certo: true };
  let mn = 1, mx = 0, c = 0, n = 0; const L = []; for (const f of fr) for (let i = 0; i < f.rgb.length; i += 9) { const r = f.rgb[i], a = f.rgb[i + 1], b = f.rgb[i + 2]; L.push(.2126 * r + .7152 * a + .0722 * b); c += Math.max(r, a, b) - Math.min(r, a, b); n++; } L.sort((a, b) => a - b); mn = L[Math.floor(n * .01)]; mx = L[Math.floor(n * .99)]; c /= n || 1;
  if (mn > .085 && mx < .86 && c < .075) return { k: /sony|ilce|ilme|fx\d/.test(d) ? 'slog3' : /panasonic|lumix|dc-/.test(d) ? 'vlog' : /canon/.test(d) ? 'clog3' : /dji/.test(d) ? 'dlog' : /fuji/.test(d) ? 'flog' : /nikon/.test(d) ? 'nlog' : /blackmagic/.test(d) ? 'bmd5' : /arri/.test(d) ? 'logc3' : /iphone|apple/.test(d) ? 'applelog' : 'logauto', certo: false }; return { k: 'rec709', certo: !!t || mn < .05 };
}
const simile = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return Math.max(0, Math.min(1, (s - .55) / .35)); };
module.exports = { PAR, prepara, daSola, verso, bersaglio, applica, distanza, indovina, simile, daV };
