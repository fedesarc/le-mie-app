'use strict';
// Confronto tra il suono della camera e quello del registratore.
// 1) ricerca larga sull'andamento dell'energia in 4 bande (50 valori al secondo)
// 2) verifica fine con GCC-PHAT su molte finestre: l'aggancio vale solo se piu' punti della clip danno lo stesso ritardo.
const { fft, pot2 } = require('./fft');
const FC = 8000, PASSO = 160, FR = FC / PASSO, BANDE = [[100, 400], [400, 1000], [1000, 2000], [2000, 3800]];

// pcm Int16 8 kHz -> Float32 [banda][tempo], normalizzato
function impronta(pcm) {
  const T = Math.max(1, Math.floor((pcm.length - 256) / PASSO)), B = BANDE.length, N = 256;
  const out = new Float32Array(new SharedArrayBuffer(4 * T * B));
  const re = new Float64Array(N), im = new Float64Array(N), prec = new Float64Array(B), fin = new Float64Array(N);
  for (let i = 0; i < N; i++) fin[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  for (let t = 0; t < T; t++) {
    for (let i = 0; i < N; i++) { re[i] = (pcm[t * PASSO + i] || 0) * fin[i]; im[i] = 0; }
    fft(re, im);
    for (let b = 0; b < B; b++) {
      let e = 0;
      for (let k = Math.round(BANDE[b][0] * N / FC); k < BANDE[b][1] * N / FC; k++) e += re[k] * re[k] + im[k] * im[k];
      const l = Math.log(e + 3e4);
      out[b * T + t] = t ? Math.max(0, l - prec[b]) : 0;
      prec[b] = l;
    }
  }
  for (let b = 0; b < B; b++) {
    const r = out.subarray(b * T, b * T + T);
    let m = 0, v = 0; for (const x of r) m += x; m /= T; for (const x of r) v += (x - m) ** 2;
    const s = Math.sqrt(v / T) || 1;
    for (let t = 0; t < T; t++) r[t] = Math.max(-3, Math.min(5, (r[t] - m) / s));
  }
  return { T, dati: out };
}

// spettri gia' calcolati, riusati tra un confronto e l'altro
class Spettri {
  constructor(max = 1.2e9) { this.m = new Map(); this.peso = 0; this.max = max; }
  prendi(id, imp, N) {
    const k = id + '|' + N; let s = this.m.get(k);
    if (s) { this.m.delete(k); this.m.set(k, s); return s; }
    s = [];
    for (let b = 0; b < BANDE.length; b++) {
      const re = new Float64Array(N), im = new Float64Array(N);
      re.set(imp.dati.subarray(b * imp.T, (b + 1) * imp.T)); fft(re, im);
      s.push([Float32Array.from(re), Float32Array.from(im)]);
    }
    this.m.set(k, s); this.peso += N * 8 * BANDE.length;
    while (this.peso > this.max && this.m.size > 2) { const [kk] = this.m.keys(); this.m.delete(kk); this.peso -= Number(kk.split('|').pop()) * 8 * BANDE.length; }
    return s;
  }
}

// posizioni probabili: pos = secondo della registrazione in cui comincia il video (anche negativo)
function larga(v, a, sp, quanti = 3) {
  const N = pot2(v.imp.T + a.imp.T), V = sp.prendi('v' + v.id, v.imp, N), A = sp.prendi('a' + a.id, a.imp, N);
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let b = 0; b < BANDE.length; b++) {
    const [vr, vi] = V[b], [ar, ai] = A[b];
    for (let k = 0; k < N; k++) { re[k] += ar[k] * vr[k] + ai[k] * vi[k]; im[k] += ai[k] * vr[k] - ar[k] * vi[k]; }
  }
  fft(re, im, true);
  const min = Math.min(3 * FR, 0.4 * Math.min(v.imp.T, a.imp.T)), z = [];
  for (let l = -v.imp.T + 1; l < a.imp.T; l++) {
    const sov = Math.min(a.imp.T, l + v.imp.T) - Math.max(0, l);
    z.push(sov < min ? -9 : re[(l + N) % N] / N / Math.sqrt(sov * BANDE.length));
  }
  const trovati = [];
  for (let q = 0; q < quanti; q++) {
    let m = 0; for (let i = 1; i < z.length; i++) if (z[i] > z[m]) m = i;
    if (z[m] <= 2) break;
    trovati.push({ audio: a.id, pos: (m - v.imp.T + 1) / FR, z: z[m] });
    for (let i = Math.max(0, m - 15); i <= Math.min(z.length - 1, m + 15); i++) z[i] = -9;
  }
  return trovati;
}

function finestra(v, a, tv, pos, W) { // ritardo residuo in secondi, piu' nitidezza del picco
  const N = W * 4, re1 = new Float64Array(N), i1 = new Float64Array(N), re2 = new Float64Array(N), i2 = new Float64Array(N);
  const iv = Math.round(tv * FC), ia = Math.round((tv + pos) * FC) - W / 2;
  for (let i = 0; i < W; i++) re1[i] = (v.pcm[iv + i] || 0) * Math.sin(Math.PI * i / W);
  for (let i = 0; i < 2 * W; i++) re2[i] = ia + i >= 0 ? (a.pcm[ia + i] || 0) : 0;
  fft(re1, i1); fft(re2, i2);
  const k0 = Math.ceil(150 * N / FC), k1 = Math.floor(3400 * N / FC);
  for (let k = 0; k < N; k++) {
    const kk = Math.min(k, N - k);
    if (kk < k0 || kk > k1) { re1[k] = i1[k] = 0; continue; }
    const r = re2[k] * re1[k] + i2[k] * i1[k], m = i2[k] * re1[k] - re2[k] * i1[k], g = Math.pow(r * r + m * m, 0.4) + 1e-9;
    re1[k] = r / g; i1[k] = m / g;
  }
  fft(re1, i1, true);
  let p = 0, e = 0; for (let i = 0; i <= W; i++) { e += re1[i] * re1[i]; if (re1[i] > re1[p]) p = i; }
  const y0 = re1[p - 1] || 0, y1 = re1[p], y2 = re1[p + 1] || 0, den = y0 - 2 * y1 + y2;
  const fr = den ? Math.max(-0.5, Math.min(0.5, 0.5 * (y0 - y2) / den)) : 0;
  return { t: tv, d: (p + fr - W / 2) / FC + (ia + W / 2) / FC - iv / FC, nit: y1 / (Math.sqrt(e / (W + 1)) || 1) };
}

function fine(v, a, pos) {
  const dv = v.pcm.length / FC, da = a.pcm.length / FC;
  const ini = Math.max(0, -pos), fin = Math.min(dv, da - pos), sov = fin - ini;
  if (sov < 0.8) return null;
  const W = sov > 12 ? 16384 : sov > 4 ? 8192 : 4096, ws = W / FC;
  // finestre con piu' suono, sparse su tutta la parte in comune
  const n = Math.min(24, Math.max(1, Math.floor((sov - ws) / (ws / 2)) + 1)), punti = [];
  for (let i = 0; i < n; i++) {
    const c0 = ini + (sov - ws) * (n > 1 ? i / (n - 1) : 0), amp = n > 1 ? (sov - ws) / (n - 1) : 0;
    let mt = c0, me = -1;
    for (let j = 0; j < 4; j++) { const t = Math.min(fin - ws, c0 + amp * j / 4); let e = 0; const s = Math.max(0, Math.round(t * FC)); for (let q = 0; q < W; q += 4) e += Math.abs(v.pcm[s + q] || 0); if (e > me) { me = e; mt = t; } }
    punti.push(finestra(v, a, Math.max(0, mt), pos, W));
  }
  const buoni = punti.filter(p => p.nit > 5.5);
  // gruppo piu' numeroso, ammettendo una deriva fino a 100 parti per milione
  const PPM = sov > 30 ? [0, 10, -10, 20, -20, 35, -35, 50, -50, 75, -75, 100, -100] : [0];
  let mig = [];
  for (const ppm of PPM) for (const c of buoni) {
    const g = buoni.filter(p => Math.abs(p.d - c.d - (p.t - c.t) * ppm * 1e-6) < 0.006);
    if (g.length > mig.length) mig = g;
  }
  if (!mig.length) return null;
  const S = mig.reduce((s, p) => s + p.nit, 0), mt = mig.reduce((s, p) => s + p.t * p.nit, 0) / S, md = mig.reduce((s, p) => s + p.d * p.nit, 0) / S;
  let der = 0, arco = Math.max(...mig.map(p => p.t)) - Math.min(...mig.map(p => p.t));
  if (arco > 60 && mig.length >= 6) { let x = 0, y = 0; for (const p of mig) { x += p.nit * (p.t - mt) * (p.d - md); y += p.nit * (p.t - mt) ** 2; } der = x / y; }
  return { pos: md - der * mt, deriva: der * 1e6, concordi: mig.length, provate: n, nitidezza: S / mig.length, sov };
}

// tutti gli audio contro un video; tc = posizioni attese dal timecode
const PARS = { punti: 3, quota: 30, nitidezza: 7, candidati: 16 }; // soglie modificabili
function abbina(v, audio, sp, attese = [], par = {}) {
  const P = { ...PARS, ...par };
  let cand = [];
  for (const a of audio) cand.push(...larga(v, a, sp));
  cand.sort((x, y) => y.z - x.z); cand = cand.slice(0, P.candidati);
  for (const t of attese) cand.push({ audio: t.audio, pos: t.pos, z: 0, tc: true });
  const ris = []; let fatti = 0;
  for (const c of cand) {
    if (++fatti > 6 && !c.tc && ris.some(r => r.concordi / r.provate > 0.6)) continue;
    const a = audio.find(x => x.id === c.audio), f = fine(v, a, c.pos);
    if (!f) continue;
    const quota = f.concordi / f.provate, punti = quota * Math.sqrt(f.concordi) * Math.min(2, f.nitidezza / 8);
    const minimo = Math.min(3, f.provate);
    if (f.concordi < 2 || (f.concordi < minimo && !c.tc)) continue;
    const livello = f.concordi >= P.punti && quota >= P.quota / 100 && f.nitidezza > P.nitidezza ? 'sicuro' : 'controlla';
    if (livello === 'controlla' && quota < 0.2 && !c.tc) continue;
    if (!ris.some(r => r.audio === c.audio && Math.abs(r.pos - f.pos) < 0.05)) ris.push({ audio: c.audio, ...f, punti, livello, metodo: 'suono' });
  }
  return ris.sort((x, y) => y.punti - x.punti);
}

// colpo di ciak: attacco secco e breve, molto sopra il suono attorno
function ciak(pcm) {
  const H = 40, n = Math.floor(pcm.length / H), e = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 1; j < H; j++) s += Math.abs(pcm[i * H + j] - pcm[i * H + j - 1]); e[i] = s / H + 2; }
  const out = [];
  const lim = 20 * FC / H;
  for (let i = 30; i < n - 40; i++) {
    if (i > lim && i < n - lim) continue;
    let pre = 0, post = 0, coda = 0;
    for (let j = 4; j < 30; j++) pre += e[i - j]; for (let j = 0; j < 2; j++) post = Math.max(post, e[i + j]); for (let j = 24; j < 40; j++) coda += e[i + j];
    const r = Math.min(post / (pre / 26), 1.6 * post / (coda / 16));
    if (r > 9 && e[i] > e[i - 1] * 2) out.push({ t: i * H / FC, forza: r });
  }
  out.sort((a, b) => b.forza - a.forza);
  const tieni = []; for (const o of out) if (!tieni.some(x => Math.abs(x.t - o.t) < 0.3)) tieni.push(o);
  return tieni.slice(0, 4);
}
module.exports = { PARS, FC, impronta, Spettri, abbina, ciak, larga, fine };
