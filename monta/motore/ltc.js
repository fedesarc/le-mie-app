'use strict';
// Timecode registrato come suono su un canale della camera (LTC, per esempio dai Tentacle).
const { FFMPEG, esegui } = require('./media');
function decodifica(s, fc) { // -> [{t, h,m,s,f, drop}]  t = secondo in cui comincia il fotogramma LTC
  let max = 0; for (const x of s) if (Math.abs(x) > max) max = Math.abs(x); if (max < 400) return [];
  const isteresi = max * 0.15, cambi = []; let su = s[0] > 0;
  for (let i = 1; i < s.length; i++) if (su ? s[i] < -isteresi : s[i] > isteresi) { let j = i; while (j > 0 && (su ? s[j - 1] < 0 : s[j - 1] > 0)) j--; cambi.push(j); su = !su; }
  if (cambi.length < 200) return [];
  let bit = fc / 2000; const bits = [], tempi = [], out = [];
  for (let i = 1; i < cambi.length; i++) {
    const d = cambi[i] - cambi[i - 1];
    if (d > bit * 0.75 && d < bit * 1.4) { bits.push(0); tempi.push(cambi[i - 1]); bit += (d - bit) * 0.05; }
    else if (i + 1 < cambi.length && d > bit * 0.3 && d <= bit * 0.75) { const e = cambi[i + 1] - cambi[i]; if (e > bit * 0.75) { bits.length = tempi.length = 0; continue; } bits.push(1); tempi.push(cambi[i - 1]); i++; bit += (d + e - bit) * 0.05; }
    else { bits.length = tempi.length = 0; bit = Math.max(fc / 2500, Math.min(fc / 1800, bit)); continue; }
    const n = bits.length; if (n < 80) continue;
    if (bits.slice(n - 16).join('') !== '0011111111111101') continue;
    const b = bits.slice(n - 80), v = (p, l) => { let x = 0; for (let q = 0; q < l; q++) x |= b[p + q] << q; return x; };
    const r = { t: tempi[n - 80] / fc, f: v(0, 4) + 10 * v(8, 2), s: v(16, 4) + 10 * v(24, 3), m: v(32, 4) + 10 * v(40, 3), h: v(48, 4) + 10 * v(56, 2), drop: !!b[10] };
    if (r.f < 60 && r.s < 60 && r.m < 60 && r.h < 24) out.push(r);
  }
  return out;
}
async function cerca(m) { // guarda i primi 40 secondi di ogni canale
  let k = 0; const canali = []; let tc = null;
  for (let t = 0; t < m.canali.length; t++) for (let c = 0; c < m.canali[t]; c++, k++) {
    const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-t', '40', '-i', m.file, '-map', `0:a:${t}`, '-af', `pan=mono|c0=c${c}`, '-ar', '48000', '-f', 's16le', '-']);
    const l = decodifica(new Int16Array(b.buffer, b.byteOffset, b.length >> 1), 48000);
    if (l.length < 5) continue;
    canali.push(k); if (tc) continue;
    // cadenza reale dai tempi, poi mediana dell'istante iniziale
    let fps = 0; const pass = []; for (let i = 1; i < l.length; i++) pass.push(l[i].t - l[i - 1].t); pass.sort((a, b) => a - b); fps = 1 / pass[pass.length >> 1];
    const reale = [24000 / 1001, 24, 25, 30000 / 1001, 30].reduce((a, b) => Math.abs(b - fps) < Math.abs(a - fps) ? b : a);
    const nom = Math.round(reale), ini = l.map(x => { let fr = (x.h * 3600 + x.m * 60 + x.s) * nom + x.f; if (x.drop) { const q = x.h * 60 + x.m; fr -= 2 * (q - Math.floor(q / 10)); } return fr / reale - x.t; }).sort((a, b) => a - b);
    tc = { inizio: ini[ini.length >> 1] - (m.inizioAudio || 0), fps: reale };
  }
  return { canali, tc };
}
module.exports = { decodifica, cerca };
