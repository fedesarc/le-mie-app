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

const PAR = { dissolvenza: 60, ambiente: -40, soglia: -18, rapporto: 2.5, attacco: 5, rilascio: 150, tetto: -1.5, abbassa: 12, anticipo: 300, risalita: 1500, selettivita: 120 }; // tutti modificabili
const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
async function atempo(x, v) { const t = require('path').join(require('os').tmpdir(), 'monta-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.wav'); await fs.promises.writeFile(t, wav(x)); try { const f = []; let q = v; while (q < .5) { f.push('atempo=0.5'); q /= .5; } while (q > 2) { f.push('atempo=2'); q /= 2; } f.push('atempo=' + q.toFixed(5)); const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-i', t, '-af', f.join(','), '-ar', String(FS), '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); } finally { fs.promises.unlink(t).catch(() => {}); } }
// clip: quelle della linea temporale con in piu' file, pulita, battute [[s,e]]; sopra: video sulle tracce alte con audio; musica: [{file, volume, inizio, da}]
async function mixa(clip, musica, opz = {}, sopra = []) {
  const o = { ...PAR, ...opz }, P = T.disponi(clip), tot = Math.ceil(P.tot * FS), voce = new Float32Array(tot), att = new Float32Array(Math.ceil(tot / BL) + 2), cache = new Map(), livelli = [];
  const prendi = async (c) => { const k = c.file; if (!cache.has(k)) { if (cache.size > 6) cache.delete(cache.keys().next().value); cache.set(k, { x: await leggiWav(k), y: c.pulita ? await leggiWav(c.pulita) : null }); } return cache.get(k); };
  // un tratto di voce gia' trattato: dal secondo t0 al secondo t1 del take
  const tratto = async (c, t0, t1) => { const { x, y } = await prendi(c), a = { ...su.CLIP, ...c.audio }, q = y ? a.pulizia / 100 : 0, m = FS / 2 | 0, i0 = Math.round(t0 * FS) - m, n = Math.max(0, Math.round((t1 - t0) * FS)) + 2 * m, z = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i0 + i; if (k >= 0 && k < x.length) z[i] = q ? x[k] * (1 - q) + (y[k] || 0) * q : x[k]; }
    const B = (c.battute || []).map(b => [b[0] - .12, b[1] + .18]).filter(b => b[1] > t0 - 1 && b[0] < t1 + 1); let bi = 0; su.catena(z, a, i => { const t = (i0 + i) / FS; while (bi < B.length - 1 && t > B[bi][1]) bi++; return !B.length || (t >= B[bi][0] && t <= B[bi][1]); });
    if (o.dinamica !== false) for (const b of (c.battute || [])) { /* ogni battuta si avvicina al livello del take, senza schiacciare l'interpretazione */ const p0 = Math.round(b[0] * FS) - i0, p1 = Math.round(b[1] * FS) - i0, r0 = Math.max(0, p0), r1 = Math.min(n, p1); if (r1 - r0 < FS * .25) continue; const r = rms(z, r0, r1); if (r < 1e-4) continue; const bers = Math.pow(10, (o.livelloVoce ?? -20) / 20), g = Math.pow(Math.max(.35, Math.min(2.8, bers / r)), 1 - (o.dinamica ?? 65) / 100), rp = FS * .08 | 0; for (let i = Math.max(0, r0 - rp); i < Math.min(n, r1 + rp); i++) { const f = i < r0 ? (i - r0 + rp) / rp : i > r1 ? (r1 + rp - i) / rp : 1; z[i] *= 1 + (g - 1) * f; } }
    if (a.compressione) compressore(z, { ...o, rapporto: 1 + (o.rapporto - 1) * a.compressione / 35 }); return z.subarray(m, n - m); };
  for (let n = 0; n < P.length; n++) {
    const p = P[n], c = p.c, s = P[n + 1]; if (c.muto || !c.file) { livelli.push(0); continue; }
    const fd = o.dissolvenza / 1000, X = (q) => q.tr > fd ? q.tr : fd, t0 = n ? p.t0 + (c.sfasa || 0) - X(p) / 2 : 0, t1 = s ? s.t0 + (s.c.sfasa || 0) + X(s) / 2 : P.tot, v = c.vel || 1, f0 = n ? X(p) : p.entra || .01, f1 = s ? X(s) : .03; if (t1 <= t0) { livelli.push(0); continue; }
    let z = await tratto(c, T.sorg(p, t0), T.sorg(p, t1)); if (Math.abs(v - 1) > .001) z = await atempo(Float32Array.from(z), v); const i0 = Math.round(t0 * FS), L = Math.min(z.length, Math.round((t1 - t0) * FS)), g = db(c.guadagno || 0), a0 = f0 * FS, a1 = f1 * FS; livelli.push((c.audio?.livello || 0) + (c.guadagno || 0));
    for (let i = 0; i < L; i++) { const k = i0 + i; if (k < 0 || k >= tot) continue; let f = 1; if (i < a0) f = Math.sin(Math.PI / 2 * i / a0); if (i > L - a1) f *= Math.sin(Math.PI / 2 * (L - i) / a1); voce[k] += z[i] * g * f; }
    for (const [a, b] of (c.battute || [])) { const A = p.t0 + (a - c.da) / v, B = p.t0 + (b - c.da) / v; for (let k = Math.max(0, Math.floor(Math.max(A, t0) * FS / BL)); k <= Math.min(B, t1) * FS / BL; k++) if (k < att.length) att[k] = 1; }
  }
  for (const q of sopra) { if (!q.file || !q.conAudio) continue; let z = Float32Array.from(await tratto(q, q.da, q.da + q.dur * (q.vel || 1))); if (Math.abs((q.vel || 1) - 1) > .001) z = await atempo(z, q.vel); const i0 = Math.round(q.t0 * FS), g = db(q.guadagno || 0), L = Math.min(z.length, tot - i0), r = Math.min(FS * .05, L / 2); for (let i = 0; i < L; i++) if (i0 + i >= 0) voce[i0 + i] += z[i] * g * Math.min(1, i / r, (L - i) / r); }
  if (o.ambiente > -70) { const b = await ambiente(clip, prendi, tot); if (b) { const g = db((o.livelloVoce ?? -20) + o.ambiente); for (let i = 0; i < tot; i++) voce[i] += b[i] * g; } }
  const L = new Float32Array(tot * 2); for (let i = 0; i < tot; i++) L[2 * i] = L[2 * i + 1] = voce[i];
  if (musica && musica.length) {
    const ab = new Float32Array(att.length); let x = 1; const giu = db(-o.abbassa), an = Math.max(1, Math.round(o.anticipo / 10)), vg = 1 - Math.exp(-10 / Math.max(20, o.anticipo * .5)), vs = 1 - Math.exp(-10 / Math.max(50, o.risalita * .7));
    for (let k = 0; k < att.length; k++) { let v = 0; for (let q = 0; q < an; q++) if (att[k + q]) { v = 1; break; } const m = v ? giu : 1; x += (m - x) * (m < x ? vg : vs); ab[k] = x; }
    for (const m of musica) {
      const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', String(m.da || 0), '-t', String(m.dur || tot / FS), '-i', m.file, '-map', '0:a:0', '-ac', '2', '-ar', String(FS), '-f', 'f32le', '-']);
      const s = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~7))), i0 = Math.round((m.inizio || 0) * FS), n = Math.min(s.length / 2, tot - i0), g = db(m.volume ?? -14), fi = Math.max(1, (m.entra ?? .5) * FS), ff = Math.max(1, Math.min((m.esce ?? 2) * FS, n / 2));
      for (let i = 0; i < n; i++) { const f = Math.min(1, i / fi, (n - i) / ff) * g * (m.abbassa === false ? 1 : ab[Math.floor((i + i0) / BL)]); L[2 * (i + i0)] += s[2 * i] * f; L[2 * (i + i0) + 1] += s[2 * i + 1] * f; }
    }
  }
  return { pcm: L, livelli };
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
module.exports = { PAR, allineato, mixa, finalizza, misura, wav, leggiWav, FS };
