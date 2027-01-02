'use strict';
// Suono: allineamento al video, automixer tra i microfoni, livelli, rumore di fondo ai tagli, musica che si abbassa, volume finale.
const su = require('./suono'), T = require('../ui/tempo.js');
const fs = require('fs'), { spawn } = require('child_process'), { FFMPEG, esegui } = require('./media');
const FS = 48000, BL = 480; // 10 ms

// Un solo canale, lungo quanto il video, da tutti i microfoni del registratore (o dalla camera).
// fonti: [{files:[{file, canali:[..]}], salta:[..], pos, deriva(ppm)}]
async function allineato(fonti, durata, uscita, selettivita = 120) {
  const tot = Math.round(durata * FS), somma = new Float32Array(tot);
  for (const f of fonti) {
    const flussi = f.files.flatMap((q, i) => q.canali.map((_, j) => `[${i}:a:${j}]`)), nch = f.files.reduce((n, q) => n + q.canali.reduce((a, b) => a + b, 0), 0), usa = []; for (let c = 0; c < nch; c++) if (!(f.salta || []).includes(c)) usa.push(c);
    if (!usa.length) continue;
    const r = 1 + (f.deriva || 0) * 1e-6, ini = Math.max(0, f.pos);
    const fil = flussi.length > 1 ? ['-filter_complex', flussi.join('') + `amerge=inputs=${flussi.length}`] : ['-map', '0:a:0'];
    const mx = new Automix(usa.length, selettivita / 100), out = new Float32Array(Math.ceil((durata * r + 1) * FS)); let n = 0, resto = Buffer.alloc(0);
    await new Promise((ok, no) => {
      const p = spawn(FFMPEG, ['-v', 'error', '-nostdin', ...f.files.flatMap(q => ['-ss', ini.toFixed(6), '-t', (durata * r + 1).toFixed(3), '-i', q.file]), ...fil, '-ar', String(FS), '-f', 'f32le', '-'], { windowsHide: true }); let err = '';
      p.stderr.on('data', d => err += d); p.on('error', no);
      p.stdout.on('data', d => {
        const b = resto.length ? Buffer.concat([resto, d]) : d, quad = nch * 4 * BL, q = Math.floor(b.length / quad);
        if (q) { const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + q * quad)); for (let k = 0; k < q; k++) { if (n + BL > out.length) break; mx.blocco(a, k * BL * nch, nch, usa, out, n); n += BL; } }
        resto = Buffer.from(b.subarray(q * quad));
      });
      p.on('close', c => c ? no(new Error(err.trim() || 'ffmpeg ' + c)) : ok());
    });
    for (let i = 0; i < tot; i++) { // tempo del video -> tempo della registrazione
      const x = (i / FS * r + f.pos - ini) * FS; if (x < 1 || x >= n - 2) continue;
      const k = Math.floor(x), u = x - k;
      if (u < 1e-4) { somma[i] += out[k]; continue; }
      const a = out[k - 1], b = out[k], c = out[k + 1], d = out[k + 2];
      somma[i] += b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
    }
  }
  await fs.promises.writeFile(uscita, wav(somma)); return uscita;
}
// Automixer a divisione di guadagno: il microfono piu' vicino alla voce prende il sopravvento, la somma resta costante.
class Automix {
  constructor(n, sel = 1.2) { this.sel = sel; this.e = new Float64Array(n); this.g = new Float64Array(n).fill(1 / n); this.f = new Float64Array(n); }
  blocco(a, o, nch, usa, out, p) {
    const n = usa.length; if (n === 1) { for (let i = 0; i < BL; i++) out[p + i] = a[o + i * nch + usa[0]]; return; }
    let tot = 1e-12;
    for (let c = 0; c < n; c++) { let s = 0; for (let i = 0; i < BL; i++) { const x = a[o + i * nch + usa[c]]; s += x * x; } s /= BL;
      this.e[c] = s > this.e[c] ? this.e[c] * 0.4 + s * 0.6 : this.e[c] * 0.93 + s * 0.07;
      this.f[c] = this.f[c] ? Math.min(this.f[c] * 1.0006, Math.max(1e-10, this.e[c])) : Math.max(1e-10, this.e[c]); // rumore proprio di ogni microfono
    }
    const w = []; for (let c = 0; c < n; c++) { w[c] = Math.pow(this.e[c] / this.f[c], this.sel) * Math.pow(this.e[c], 0.3); tot += w[c]; }
    for (let c = 0; c < n; c++) { const g1 = w[c] / tot, g0 = this.g[c], ch = usa[c]; for (let i = 0; i < BL; i++) out[p + i] += a[o + i * nch + ch] * (g0 + (g1 - g0) * i / BL); this.g[c] = g1; }
  }
}
function wav(x, canali = 1, fc = FS) { // WAV float 32 bit; x interlacciato
  const b = Buffer.alloc(44 + x.length * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20); b.writeUInt16LE(canali, 22);
  b.writeUInt32LE(fc, 24); b.writeUInt32LE(fc * canali * 4, 28); b.writeUInt16LE(canali * 4, 32); b.writeUInt16LE(32, 34); b.write('data', 36); b.writeUInt32LE(x.length * 4, 40);
  Buffer.from(x.buffer, x.byteOffset, x.byteLength).copy(b, 44); return b;
}
async function leggiWav(file) { const b = await fs.promises.readFile(file); return new Float32Array(b.buffer.slice(b.byteOffset + 44, b.byteOffset + b.length - ((b.length - 44) % 4))); }
const db = (x) => Math.pow(10, x / 20);

const PAR = { dissolvenza: 60, ambiente: -40, soglia: -18, rapporto: 2.5, attacco: 5, rilascio: 150, tetto: -1.5, abbassa: 12, anticipo: 300, risalita: 1500, selettivita: 120, centro: 100 }; // tutti modificabili
const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
async function atempo(x, v) { const t = require('path').join(require('os').tmpdir(), 'monta-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.wav'); await fs.promises.writeFile(t, wav(x)); try { const f = []; let q = v; while (q < .5) { f.push('atempo=0.5'); q /= .5; } while (q > 2) { f.push('atempo=2'); q /= 2; } f.push('atempo=' + q.toFixed(5)); const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-i', t, '-af', f.join(','), '-ar', String(FS), '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); } finally { fs.promises.unlink(t).catch(() => {}); } }
// clip: quelle della linea temporale con in piu' file, pulita, battute [[s,e]]; sopra: video sulle tracce alte con audio;
// suoni: musica, ambienti, foley, passi: {file, volume, inizio, da, dur, pos:{x,y,z}, largo, virt, oggetto, loop, audio, plugin, distanza, riverbero}
const SPZ = require('./spazio'), { applicaPlugin } = require('./plugin');
async function leggiCanali(file, da, dur) { const t = JSON.parse(await esegui(require('./media').FFPROBE, ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'json', file])), nc = t.streams?.[0]?.channels || 1, b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', String(Math.max(0, da || 0)), ...(dur ? ['-t', String(dur)] : []), '-i', file, '-map', '0:a:0', '-ar', String(FS), '-f', 'f32le', '-']), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - b.length % (4 * nc))), n = x.length / nc; return Array.from({ length: nc }, (_, c) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = x[i * nc + c]; return o; }); }
async function ripara(z, a) { if (a.click || a.distorto) { const t = require('path').join(require('os').tmpdir(), 'monta-r' + Math.random().toString(36).slice(2) + '.wav'); await fs.promises.writeFile(t, wav(z)); try { const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-i', t, '-af', [a.distorto && 'adeclip=window=55:overlap=75:threshold=10', a.click && 'adeclick=window=55:overlap=75:threshold=3'].filter(Boolean).join(','), '-ar', String(FS), '-f', 'f32le', '-']), y = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); if (Math.abs(y.length - z.length) < 480) { const o = new Float32Array(z.length); o.set(y.subarray(0, o.length)); z = o; } } finally { fs.promises.unlink(t).catch(() => {}); } } if (a.riverbero) su.asciuga(z, a.riverbero); return z; }
async function mixa(clip, musica, opz = {}, sopra = [], formato = 'stereo') {
  const F = SPZ.FORMATI[formato] || SPZ.FORMATI.stereo, can = F.c, o = { ...PAR, ...opz }, P = T.disponi(clip), fine = Math.max(P.tot, ...(musica || []).filter(m => m.genere && m.genere !== 'musica').map(m => Math.min(P.tot, (m.inizio || 0) + (m.dur || 0)))), tot = Math.ceil(fine * FS), bus = can.map(() => new Float32Array(tot)), oggetti = [], voce = new Float32Array(tot), att = new Float32Array(Math.ceil(tot / BL) + 2), cache = new Map(), livelli = [];
  const prendi = async (c) => { const k = c.file; if (!cache.has(k)) { if (cache.size > 6) cache.delete(cache.keys().next().value); cache.set(k, { x: await leggiWav(k), y: c.pulita ? await leggiWav(c.pulita) : null }); } return cache.get(k); };
  // mette un segnale mono nello spazio. pos puo' muoversi: pos(t) in secondi dall'inizio del suono
  const posa = (z, i0, pos, largo = 0, lfe = 0, cen = 1, nome = '', oggetto = false) => { const mob = typeof pos === 'function';
    if (oggetto && F.atmos) { const d = z.length / FS, B = [], pa = mob ? Math.min(.1, d) : d; for (let t = 0; t < d - 1e-4; t += pa) B.push({ t: i0 / FS + t, d: Math.min(pa, d - t), ...(mob ? pos(t + pa / 2) : pos) }); oggetti.push({ nome, i0, z, B }); return; }
    const G = (t) => SPZ.guadagni(can, mob ? pos(t) : pos, largo, cen); let g0 = G(0); const L = z.length, lp = lfe && can.includes('LFE') ? SPZ.passaBasso(z, 90) : null; if (!mob) { g0.forEach((g, k) => { if (g > 1e-4) for (let i = Math.max(0, -i0); i < L && i0 + i < tot; i++) bus[k][i0 + i] += z[i] * g; }); } else for (let p = 0; p < L; p += BL) { const g1 = G((p + BL) / FS); for (let k = 0; k < can.length; k++) if (g0[k] > 1e-4 || g1[k] > 1e-4) for (let i = p; i < Math.min(L, p + BL); i++) { const q = i0 + i; if (q >= 0 && q < tot) bus[k][q] += z[i] * (g0[k] + (g1[k] - g0[k]) * (i - p) / BL); } g0 = g1; }
    if (lp) { const k = can.indexOf('LFE'), g = lfe / 100; for (let i = Math.max(0, -i0); i < L && i0 + i < tot; i++) bus[k][i0 + i] += lp[i] * g; } };
  const posKf = (m) => { const K = m.kf || {}, ks = ['pos.x', 'pos.y', 'pos.z'].filter(k => K[k]?.length), b = { x: 0, y: 1, z: 0, ...m.pos }; return ks.length ? (t) => ({ x: T.valore(K['pos.x'], t, b.x), y: T.valore(K['pos.y'], t, b.y), z: T.valore(K['pos.z'], t, b.z) }) : b; };
  // un tratto di voce gia' trattato: dal secondo t0 al secondo t1 del take
  const tratto = async (c, t0, t1) => { const { x, y } = await prendi(c), a = { ...su.CLIP, ...c.audio }, q = y ? a.pulizia / 100 : 0, m = FS / 2 | 0, i0 = Math.round(t0 * FS) - m, n = Math.max(0, Math.round((t1 - t0) * FS)) + 2 * m; let z = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i0 + i; if (k >= 0 && k < x.length) z[i] = q ? x[k] * (1 - q) + (y[k] || 0) * q : x[k]; }
    z = await ripara(z, a); const B = (c.battute || []).map(b => [b[0] - .12, b[1] + .18]).filter(b => b[1] > t0 - 1 && b[0] < t1 + 1); let bi = 0; su.catena(z, a, i => { const t = (i0 + i) / FS; while (bi < B.length - 1 && t > B[bi][1]) bi++; return !B.length || (t >= B[bi][0] && t <= B[bi][1]); });
    if (o.dinamica !== false) for (const b of (c.battute || [])) { /* ogni battuta si avvicina al livello del take, senza schiacciare l'interpretazione */ const p0 = Math.round(b[0] * FS) - i0, p1 = Math.round(b[1] * FS) - i0, r0 = Math.max(0, p0), r1 = Math.min(n, p1); if (r1 - r0 < FS * .25) continue; const r = rms(z, r0, r1); if (r < 1e-4) continue; const bers = Math.pow(10, (o.livelloVoce ?? -20) / 20), g = Math.pow(Math.max(.35, Math.min(2.8, bers / r)), 1 - (o.dinamica ?? 65) / 100), rp = FS * .08 | 0; for (let i = Math.max(0, r0 - rp); i < Math.min(n, r1 + rp); i++) { const f = i < r0 ? (i - r0 + rp) / rp : i > r1 ? (r1 + rp - i) / rp : 1; z[i] *= 1 + (g - 1) * f; } }
    if (a.compressione) compressore(z, { ...o, rapporto: 1 + (o.rapporto - 1) * a.compressione / 35 }); if (c.plugin?.length) [z] = await applicaPlugin([z], c.plugin); return z.subarray(m, n - m); };
  const inv = (c, t) => c.kf?.guadagno ? db(T.valore(c.kf.guadagno, t, c.guadagno || 0)) : null;
  for (let n = 0; n < P.length; n++) {
    const p = P[n], c = p.c, s = P[n + 1]; if (c.muto || !c.file) { livelli.push(0); continue; }
    const fd = o.dissolvenza / 1000, X = (q) => q.tr > fd ? q.tr : fd, t0 = n ? p.t0 + (c.sfasa || 0) - X(p) / 2 : 0, t1 = s ? s.t0 + (s.c.sfasa || 0) + X(s) / 2 : P.tot, v = c.vel || 1, f0 = n ? X(p) : p.entra || .01, f1 = s ? X(s) : .03; if (t1 <= t0) { livelli.push(0); continue; }
    let z = await tratto(c, T.sorg(p, t0), T.sorg(p, t1)); z = Math.abs(v - 1) > .001 ? await atempo(Float32Array.from(z), v) : Float32Array.from(z); const i0 = Math.round(t0 * FS), L = Math.min(z.length, Math.round((t1 - t0) * FS)), g = db(c.guadagno || 0), a0 = f0 * FS, a1 = f1 * FS; z = z.subarray(0, L); livelli.push((c.audio?.livello || 0) + (c.guadagno || 0));
    for (let i = 0; i < L; i++) { let f = 1; if (i < a0) f = Math.sin(Math.PI / 2 * i / a0); if (i > L - a1) f *= Math.sin(Math.PI / 2 * (L - i) / a1); z[i] *= (c.kf?.guadagno ? inv(c, t0 + i / FS - p.t0) : g) * f; }
    if (c.pos || c.largo || c.kf?.['pos.x'] || c.oggetto) posa(z, i0, posKf(c), c.largo || 0, 0, 1, `${n + 1}`, c.oggetto); else for (let i = Math.max(0, -i0); i < L && i0 + i < tot; i++) voce[i0 + i] += z[i];
    for (const [a, b] of (c.battute || [])) { const A = p.t0 + (a - c.da) / v, B = p.t0 + (b - c.da) / v; for (let k = Math.max(0, Math.floor(Math.max(A, t0) * FS / BL)); k <= Math.min(B, t1) * FS / BL; k++) if (k < att.length) att[k] = 1; }
  }
  for (const q of sopra) { if (!q.file || !q.conAudio) continue; let z = Float32Array.from(await tratto(q, q.da, q.da + q.dur * (q.vel || 1))); if (Math.abs((q.vel || 1) - 1) > .001) z = await atempo(z, q.vel); const g = db(q.guadagno || 0), L = z.length, r = Math.min(FS * .05, L / 2); for (let i = 0; i < L; i++) z[i] *= g * Math.min(1, i / r, (L - i) / r); posa(z, Math.round(q.t0 * FS), posKf(q), q.largo || 0); }
  if (o.pluginVoce?.length) { const [v] = await applicaPlugin([voce], o.pluginVoce); voce.set(v.subarray(0, tot)); }
  posa(voce, 0, { x: 0, y: 1, z: 0 }, 0, 0, (o.centro ?? 100) / 100);
  if (o.ambiente > -70) { const b = await ambiente(clip, prendi, tot); if (b) { const g = db((o.livelloVoce ?? -20) + o.ambiente), K = can.map((c, i) => [c, i]).filter(x => SPZ.D[x[0]] && x[0] !== 'C'); for (const [c, k] of K) { const y = K.length > 1 ? SPZ.decorrela(b, 31 + k, .9) : b, q = g * Math.SQRT2 / Math.sqrt(K.length); for (let i = 0; i < tot; i++) bus[k][i] += y[i] * q; } } }
  const mem = new Map(), prendiS = async (f, da, dur) => { if (!mem.has(f)) { const X = await leggiCanali(f, 0, 121); if (mem.size > 40) mem.delete(mem.keys().next().value); mem.set(f, X[0].length < FS * 120 ? X : null); } const X = mem.get(f); if (!X) return leggiCanali(f, da, dur); const a = Math.round(da * FS), b = dur ? a + Math.round(dur * FS) : X[0].length; return X.map(x => x.slice(a, b)); };
  const M = (musica || []).filter(m => !m.muto); if (M.length) {
    const ab = new Float32Array(att.length); let x = 1; const giu = 1, an = Math.max(1, Math.round(o.anticipo / 10)), vg = 1 - Math.exp(-10 / Math.max(20, o.anticipo * .5)), vs = 1 - Math.exp(-10 / Math.max(50, o.risalita * .7)); // ab: 0 libero, 1 tutto abbassato
    x = 0; for (let k = 0; k < att.length; k++) { let v = 0; for (let q = 0; q < an; q++) if (att[k + q]) { v = 1; break; } const m = v ? giu : 0; x += (m - x) * (m > x ? vg : vs); ab[k] = x; }
    for (const m of M) {
      const dv = m.durata ? m.durata - (m.da || 0) : 0, vuole = Math.min(m.dur || dv || tot / FS, tot / FS - (m.inizio || 0)); if (vuole <= .005) continue; const ve = m.vel || 1; let X = await prendiS(m.file, m.da || 0, m.loop ? 0 : vuole * ve + .05); if (!X[0].length) continue; if (Math.abs(ve - 1) > .001) for (let c = 0; c < X.length; c++) X[c] = await atempo(X[c], ve);
      let n = m.loop ? Math.round(vuole * FS) : Math.min(X[0].length, Math.round(vuole * FS)); X = X.map(x => { if (x.length === n) return x; const y = new Float32Array(n), L = x.length; for (let i = 0; i < n; i++) y[i] = x[i % L]; return y; });
      if (m.audio) for (let c = 0; c < X.length; c++) X[c] = await ripara(X[c], m.audio); if (m.audio) X = X.map(x => su.catena(x, { ...su.CLIP, tagliaBassi: 20, compressione: 0, ...m.audio }, () => true)); if (m.plugin?.length) X = await applicaPlugin(X, m.plugin); n = X[0].length; const di = (m.distanza || 0) / 100; if (di) X = X.map(x => { const f = SPZ.passaBasso(x, 16000 * Math.pow(.09, di)); for (let i = 0; i < n; i++) f[i] *= 1 - di * .55; return f; }); const rv = Math.max(m.riverbero || 0, (m.distanza || 0) * .5) / 100; if (rv) X = X.map((x, c) => { const r = SPZ.stanza(x, c + 3, 300 + (m.stanza || 40) * 22), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = x[i] + r[i] * rv * 1.4; return y; });
      const i0 = Math.round((m.inizio || 0) * FS), g = db(m.volume ?? -14), corto = m.genere && m.genere !== 'musica' && m.genere !== 'ambiente', fi = Math.max(1, Math.min((m.entra ?? (corto ? .003 : .5)) * FS, n / 2)), ff = Math.max(1, Math.min((m.esce ?? (corto ? .03 : 2)) * FS, n / 2)), ris = m.abbassa === false || (m.abbassa == null && m.genere && m.genere !== 'musica') ? 0 : o.abbassa, kv = m.kf?.volume, E = new Float32Array(n); for (let i = 0; i < n; i++) E[i] = Math.min(1, i / fi, (n - i) / ff) * (kv ? db(T.valore(kv, i / FS, m.volume ?? -14)) : g) * (ris && i + i0 >= 0 ? Math.pow(10, -ris * ab[Math.floor((i + i0) / BL)] / 20) : 1); X = X.map(x => { const y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = x[i] * E[i]; return y; });
      const nc = X.length, spaz = m.pos || m.largo || m.kf?.['pos.x'] || m.oggetto; if (nc >= 6) { const src = nc >= 12 ? SPZ.FORMATI['7.1.4'].c : nc >= 8 ? SPZ.FORMATI['7.1'].c : SPZ.FORMATI['5.1'].c; src.forEach((c, k) => { const d = can.indexOf(c); if (d >= 0) { for (let i = Math.max(0, -i0); i < n && i0 + i < tot; i++) bus[d][i0 + i] += X[k][i]; } else if (SPZ.D[c]) posa(X[k], i0, { x: SPZ.D[c][0], y: SPZ.D[c][1], z: SPZ.D[c][2] }); }); }
      else if (m.virt && can.length > 2) SPZ.virtualizza(X.slice(0, 2), can, m.virt).forEach((y, k) => { for (let i = Math.max(0, -i0); i < n && i0 + i < tot; i++) bus[k][i0 + i] += y[i]; });
      else if (nc === 1 || (spaz && m.oggetto)) { const z = nc === 1 ? X[0] : X[0].map((v, i) => (v + X[1][i]) * .7071); posa(z, i0, posKf(m), m.largo || 0, m.lfe || 0, 1, m.nome, m.oggetto); } else { const p = posKf(m), lato = (q) => typeof p === 'function' ? (t) => { const a = p(t); return { ...a, x: Math.max(-1, Math.min(1, (a.x || 0) + q)) }; } : { ...p, x: Math.max(-1, Math.min(1, (p.x || 0) + q)) }, w = m.pos ? .35 + (m.largo || 0) / 100 * .65 : 1; posa(X[0], i0, lato(-w), m.largo || 0, m.lfe || 0); posa(X[1], i0, lato(w), m.largo || 0, m.lfe || 0); }
    }
  }
  if (o.pluginTutto?.length) { const y = await applicaPlugin(bus, o.pluginTutto); y.forEach((x, k) => bus[k].set(x.subarray(0, tot))); }
  return { bus, canali: can, formato, oggetti, livelli, tot };
}
/* dal mix ai file: vuole = {stereo, cuffia, multi, adm} con i percorsi. Stesso volume misurato per tutti. */
async function consegna(m, vuole, lufs, tetto, nome) {
  const r = {}, st = m.canali.length === 2 ? m.bus : null, completo = () => { if (!m.oggetti.length) return m.bus; const b = m.bus.map(x => Float32Array.from(x)); for (const o of m.oggetti) for (const q of o.B) { const g = SPZ.guadagni(m.canali, q); const a = Math.round(q.t * FS) - o.i0, L = Math.round(q.d * FS); g.forEach((v, k) => { if (v > 1e-4) for (let i = a; i < a + L && i < o.z.length; i++) if (o.i0 + i >= 0 && o.i0 + i < m.tot) b[k][o.i0 + i] += o.z[i] * v; }); } return b; }, pieno = st || completo();
  const inter = (X) => { const n = X[0].length, c = X.length, o = new Float32Array(n * c); for (let k = 0; k < c; k++) for (let i = 0; i < n; i++) o[i * c + k] = X[k][i]; return o; };
  const s = st || SPZ.inStereo(pieno, m.canali); if (vuole.stereo) Object.assign(r, await finalizza(inter(s), vuole.stereo, lufs, tetto)); if (vuole.cuffia) r.cuffia = await finalizza(inter(SPZ.inCuffia(pieno, m.canali)), vuole.cuffia, lufs, tetto);
  if (vuole.cinque) { const q = SPZ.in51(pieno, m.canali), n = q[0].length; await finale51(q, vuole.cinque, lufs, tetto); }
  if (vuole.multi || vuole.adm) { const F = SPZ.FORMATI[m.formato], t51 = (vuole.multi || vuole.adm) + '.51.wav', q = SPZ.in51(pieno, m.canali); await SPZ.scriviWav(t51, q.map(x => x.map(v => v * .25)), { maschera: SPZ.FORMATI['5.1'].m }); const mi = await misura(t51); await fs.promises.unlink(t51); const g = mi.lufs > -69 ? db(Math.min(30, lufs - mi.lufs)) * .25 : 1, lim = (X) => limita(X, db(tetto), g); r.multi = { lufs };
    if (vuole.multi) { const X = lim(F.atmos ? pieno : pieno.map(x => Float32Array.from(x))); await SPZ.scriviWav(vuole.multi, X, { maschera: F.m || 0x63f }); } if (vuole.adm) { const B = m.bus.map(x => Float32Array.from(x)), C = []; for (const o of [...m.oggetti].sort((a, b) => a.i0 - b.i0)) { let c = C.find(c => c.fine <= o.i0 && (c.nome === o.nome || C.length >= 40)); if (!c) { c = { nome: o.nome || 'Oggetto', x: new Float32Array(m.tot), blocchi: [], fine: 0 }; C.push(c); } for (let i = Math.max(0, -o.i0); i < o.z.length && o.i0 + i < m.tot; i++) c.x[o.i0 + i] += o.z[i]; c.blocchi.push(...o.B); c.fine = o.i0 + o.z.length; } if (C.length > 118) throw new Error('troppi oggetti sonori: il massimo per Atmos è 118'); const X = lim([...B, ...C.map(c => c.x)]); r.adm = await SPZ.adm(vuole.adm, X.slice(0, 10), C.map((c, i) => ({ nome: c.nome, x: X[10 + i], blocchi: c.blocchi })), nome || 'Monta'); r.adm.oggetti = C.length; } }
  return r;
}
async function finale51(q, f, lufs, tetto) { const t = f + '.mis.wav'; await SPZ.scriviWav(t, q.map(x => x.map(v => v * .25)), { maschera: SPZ.FORMATI['5.1'].m }); const mi = await misura(t); await fs.promises.unlink(t); await SPZ.scriviWav(f, limita(q.map(x => Float32Array.from(x)), db(tetto), mi.lufs > -69 ? db(Math.min(30, lufs - mi.lufs)) * .25 : 1), { maschera: SPZ.FORMATI['5.1'].m }); }
function limita(X, tetto, g) { // limitatore unico per tutti i canali, con 3 ms di anticipo
  const n = X[0].length, A = 144, pk = new Float32Array(n); for (const x of X) for (let i = 0; i < n; i++) { x[i] *= g; const a = Math.abs(x[i]); if (a > pk[i]) pk[i] = a; } const re = new Float32Array(n), q = []; for (let i = n - 1; i >= 0; i--) { /* massimo dei prossimi 3 ms */ while (q.length && pk[q[q.length - 1]] <= pk[i]) q.pop(); q.push(i); if (q[0] > i + A) q.shift(); re[i] = pk[q[0]] > tetto ? tetto / pk[q[0]] : 1; } let s = 1, so = A; const ri = 1 - Math.exp(-1 / (.08 * FS)), bu = new Float32Array(A).fill(1); let p = 0; for (let i = 0; i < n; i++) { s = re[i] < s ? re[i] : s + (re[i] - s) * ri; so += s - bu[p]; bu[p] = s; p = (p + 1) % A; const k = Math.min(re[i], so / A); if (k < .99999) for (const x of X) x[i] *= k; } return X;
}
// suono d'ambiente continuo, costruito con i momenti di silenzio delle stesse riprese: nasconde gli stacchi
async function ambiente(clip, prendi, tot) {
  const W = FS * .7 | 0, L = []; for (const c of clip) { if (!c.file || L.length > 40) continue; const { x } = await prendi(c), B = (c.battute || []); for (let i = Math.max(0, Math.round((c.da - 3) * FS)); i + W < Math.min(x.length, (c.a + 3) * FS); i += W >> 1) { const a = i / FS - .3, b = (i + W) / FS + .15; if (B.some(q => q[1] > a && q[0] < b)) continue; const e = rms(x, i, i + W); let mx = 0; for (let k = 0; k < 7; k++) mx = Math.max(mx, rms(x, i + k * W / 7 | 0, i + (k + 1) * W / 7 | 0)); if (e > 1e-6) L.push({ x, i, e, st: mx / e }); } }
  const ok = L.filter(q => q.st < 1.6).sort((a, b) => a.e - b.e).slice(0, 12); if (!ok.length) return null; const o = new Float32Array(tot), h = W >> 1; let u = -1, s = 7; for (let p = -h; p < tot; p += h) { s = (s * 1103515245 + 12345) & 0x7fffffff; let k = s % ok.length; if (k === u) k = (k + 1) % ok.length; u = k; const q = ok[k], g = 1 / q.e; for (let i = 0; i < W; i++) { const d = p + i; if (d >= 0 && d < tot) o[d] += q.x[q.i + i] * g * Math.sin(Math.PI * (i + .5) / W); } } su.filtra(o, su.biq('hp', 70, .7)); return o;
}
function compressore(x, o) { let e = 0; const at = Math.exp(-1000 / (o.attacco * FS)), rl = Math.exp(-1000 / (o.rilascio * FS)), so = db(o.soglia), k = 1 / Math.max(1, o.rapporto) - 1; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); e = a > e ? at * e + (1 - at) * a : rl * e + (1 - rl) * a; if (e > so) x[i] *= Math.pow(e / so, k); } }
async function misura(file) { // LUFS integrati e picco reale
  const t = await new Promise((ok, no) => { const p = spawn(FFMPEG, ['-nostdin', '-hide_banner', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { windowsHide: true }); let e = ''; p.stderr.on('data', d => e = (e + d).slice(-3000)); p.on('error', no); p.on('close', () => ok(e)); });
  const i = [...t.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(), p = [...t.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].pop();
  return { lufs: i ? +i[1] : -70, picco: p ? +p[1] || -99 : -99 };
}
async function finalizza(pcm, uscita, lufs = -23, tetto = -1.5) {
  const tmp = uscita + '.tmp.wav'; await fs.promises.writeFile(tmp, wav(pcm, 2));
  let m = await misura(tmp), g = m.lufs > -69 ? Math.min(30, lufs - m.lufs) : 0;
  const applica = (g) => esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', tmp, '-af', `volume=${g.toFixed(2)}dB,aresample=192000,alimiter=limit=${db(tetto).toFixed(4)}:attack=3:release=60:level=false,aresample=48000`, '-c:a', 'pcm_s24le', '-ar', '48000', uscita]);
  await applica(g); let r = await misura(uscita);
  if (m.lufs > -69 && Math.abs(r.lufs - lufs) > 0.4) { g += Math.max(-4, Math.min(4, lufs - r.lufs)); await applica(g); r = await misura(uscita); }
  await fs.promises.unlink(tmp); return r;
}
module.exports = { consegna, leggiCanali, PAR, allineato, mixa, finalizza, misura, wav, leggiWav, FS };
