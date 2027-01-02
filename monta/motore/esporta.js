'use strict';
// Uscite: filmato finito, progetto XML per DaVinci Resolve e Premiere, take gia' sincronizzati.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { FFMPEG, esegui } = require('./media');
const x = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
const nomeFile = (s) => String(s).replace(/[\\/:*?"<>|]+/g, '-').trim() || 'scena';
const url = (f) => pathToFileURL(f).href.replace(/^file:\/\/\//, 'file://localhost/');
const rate = (fps) => { const t = Math.round(fps); return { t, ntsc: Math.abs(fps - t) > 0.005 }; };
const R = (fps) => { const r = rate(fps); return `<rate><timebase>${r.t}</timebase><ntsc>${r.ntsc ? 'TRUE' : 'FALSE'}</ntsc></rate>`; };
const tcTesto = (f, fps) => { const n = Math.round(fps), d = (q) => String(Math.floor(q)).padStart(2, '0'); f = Math.max(0, Math.round(f)); return `${d(f / n / 3600)}:${d(f / n / 60 % 60)}:${d(f / n % 60)}:${d(f % n)}`; };

/* sequenze: [{nome, fps, larghezza, altezza, clip:[{video:media, da, a, audio:[{media, pos, deriva}], spento}], mix:file?, durataMix}] */
function xml(nome, sequenze) {
  const visti = new Set(); let id = 0;
  const file = (m, fps) => {
    const k = 'f-' + m.id; if (visti.has(k)) return `<file id="${k}"/>`; visti.add(k);
    const f = m.fps || fps, nc = (m.canali || []).reduce((a, b) => a + b, 0), tc = m.tc != null ? Math.round(m.tc * f) : null;
    return `<file id="${k}"><name>${x(m.nome)}</name><pathurl>${x(url(m.file))}</pathurl>${R(f)}<duration>${Math.round(m.durata * f)}</duration>` +
      (tc != null ? `<timecode>${R(f)}<string>${tcTesto(tc, f)}</string><frame>${tc}</frame><displayformat>NDF</displayformat></timecode>` : '') +
      `<media>${m.tipo === 'video' ? `<video><samplecharacteristics>${R(f)}<width>${m.larghezza}</width><height>${m.altezza}</height></samplecharacteristics></video>` : ''}${nc ? `<audio><samplecharacteristics><depth>24</depth><samplerate>${m.fc || 48000}</samplerate></samplecharacteristics><channelcount>${nc}</channelcount></audio>` : ''}</media></file>`;
  };
  const tempo = (v) => Math.abs(v - 1) < .001 ? '' : `<filter><effect><name>Time Remap</name><effectid>timeremap</effectid><effectcategory>motion</effectcategory><effecttype>motion</effecttype><mediatype>video</mediatype><parameter><parameterid>speed</parameterid><name>speed</name><value>${(v * 100).toFixed(2)}</value></parameter></effect></filter>`;
  const seq = sequenze.map(s => {
    const f = s.fps, F = (t) => Math.round(t * f); let T = 0; const V = [], A = [];
    const metti = (tr, v) => { (A[tr] ??= []).push(v); };
    const maxCam = Math.max(0, ...s.clip.map(c => (c.video.canali || []).reduce((a, b) => a + b, 0)));
    const maxReg = Math.max(0, ...s.clip.map(c => (c.audio || []).reduce((n, a) => n + a.media.canali.reduce((p, q) => p + q, 0), 0)));
    for (const c of s.clip) {
      const vel = c.vel || 1, in0 = F(c.da / vel), dur = Math.max(1, F((c.a - c.da) / vel)), a = T, b = T + dur; T = b; id++;
      const nc = (c.video.canali || []).reduce((p, q) => p + q, 0), reg = (c.audio || []).filter(q => q.media);
      const gruppo = [{ r: `cv${id}`, t: 'video', k: 1 }];
      const ca = []; for (let k = 0; k < nc; k++) { ca.push({ r: `cc${id}-${k}`, tr: maxReg + k, k: k + 1, m: c.video, in0, on: !reg.length && !(c.video.canaliTc || []).includes(k) }); }
      let n = 0; for (const q of reg) { const tot = q.media.canali.reduce((p, z) => p + z, 0); for (let k = 0; k < tot; k++, n++) ca.push({ r: `cr${id}-${n}`, tr: n, k: k + 1, m: q.media, pos: q.pos, on: true }); }
      for (const q of ca) gruppo.push({ r: q.r, t: 'audio', k: q.tr + 1 });
      const link = gruppo.map(g => `<link><linkclipref>${g.r}</linkclipref><mediatype>${g.t}</mediatype><trackindex>${g.k}</trackindex></link>`).join('');
      V.push(`<clipitem id="cv${id}"><name>${x(c.nome || c.video.nome)}</name><enabled>TRUE</enabled><duration>${F(c.video.durata)}</duration>${R(f)}<start>${a}</start><end>${b}</end><in>${in0}</in><out>${in0 + dur}</out>${file(c.video, f)}${tempo(vel)}${link}</clipitem>`);
      if (c.trans?.tipo === 'dissolvenza' && a) { const h = Math.max(1, Math.round(c.trans.dur * f / 2)); V.splice(V.length - 1, 0, `<transitionitem><start>${a - h}</start><end>${a + h}</end><alignment>center</alignment><effect><name>Cross Dissolve</name><effectid>Cross Dissolve</effectid><effectcategory>Dissolve</effectcategory><effecttype>transition</effecttype><mediatype>video</mediatype></effect></transitionitem>`); }
      for (const q of ca) {
        let i0 = in0, st = a, en = b;
        if (q.pos != null) { i0 = F((c.da + q.pos) / vel); if (i0 < 0) { st -= i0; i0 = 0; } const fin = F(q.m.durata) - i0; if (en - st > fin) en = st + fin; if (en <= st) continue; }
        metti(q.tr, `<clipitem id="${q.r}"><name>${x(q.m.nome)}</name><enabled>${q.on ? 'TRUE' : 'FALSE'}</enabled><duration>${F(q.m.durata)}</duration>${R(f)}<start>${st}</start><end>${en}</end><in>${i0}</in><out>${i0 + en - st}</out>${file(q.m, f)}<sourcetrack><mediatype>audio</mediatype><trackindex>${q.k}</trackindex></sourcetrack>${link}</clipitem>`);
      }
    }
    const sopra = [1, 2, 3].map(tr => (s.sopra || []).filter(o => (o.tr || 1) === tr).sort((x, y) => x.t0 - y.t0).map(o => { const st = F(o.t0), d = Math.max(1, F(o.dur)), i = F(o.da / (o.vel || 1)); return `<clipitem id="cs${++id}"><name>${x(o.video.nome)}</name><duration>${F(o.video.durata)}</duration>${R(f)}<start>${st}</start><end>${st + d}</end><in>${i}</in><out>${i + d}</out>${file(o.video, f)}${tempo(o.vel || 1)}</clipitem>`; }).join('')).filter(Boolean).map(t => `<track>${t}</track>`).join('');
    if (s.mix) { const m = { id: 'mix-' + (++id), nome: path.basename(s.mix), file: s.mix, tipo: 'audio', durata: T / f, canali: [2], fc: 48000 }, base = maxReg + maxCam; for (let k = 0; k < 2; k++) metti(base + k, `<clipitem id="cm${id}-${k}"><name>${x(m.nome)}</name><enabled>FALSE</enabled><duration>${T}</duration>${R(f)}<start>0</start><end>${T}</end><in>0</in><out>${T}</out>${file(m, f)}<sourcetrack><mediatype>audio</mediatype><trackindex>${k + 1}</trackindex></sourcetrack></clipitem>`); }
    return `<sequence id="s${++id}"><name>${x(s.nome)}</name><duration>${T}</duration>${R(f)}<timecode>${R(f)}<string>01:00:00:00</string><frame>${3600 * Math.round(f)}</frame><displayformat>NDF</displayformat></timecode><media><video><format><samplecharacteristics>${R(f)}<width>${s.larghezza}</width><height>${s.altezza}</height><pixelaspectratio>square</pixelaspectratio></samplecharacteristics></format><track>${V.join('')}</track>${sopra}</video><audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>24</depth><samplerate>48000</samplerate></samplecharacteristics></format>${Array.from(A, t => `<track>${(t || []).join('')}</track>`).join('')}</audio></media></sequence>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="5"><project><name>${x(nome)}</name><children>${seq.join('\n')}</children></project></xmeml>\n`;
}

const CODEC = {
  h264: { est: '.mp4', v: ['-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'], a: ['-c:a', 'aac', '-b:a', '320k'] },
  h265: { est: '.mp4', v: ['-c:v', 'libx265', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p10le', '-tag:v', 'hvc1', '-x265-params', 'log-level=error'], a: ['-c:a', 'aac', '-b:a', '320k'] },
  prores: { est: '.mov', v: ['-c:v', 'prores_ks', '-profile:v', '3', '-vendor', 'apl0', '-pix_fmt', 'yuv422p10le'], a: ['-c:a', 'pcm_s24le'] },
  dnxhr: { est: '.mov', v: ['-c:v', 'dnxhd', '-profile:v', 'dnxhr_hq', '-pix_fmt', 'yuv422p'], a: ['-c:a', 'pcm_s24le'] },
};
// unisce i pezzi gia' pronti senza ricodificare e aggiunge il suono
async function unisci(pezzi, suoni, uscita, C, dir, segnale) {
  const l = path.join(dir, 'pezzi.txt'), a = path.join(dir, 'suoni.txt'), q = (L) => L.map(p => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'); await fs.promises.writeFile(l, q(pezzi)); await fs.promises.writeFile(a, q(suoni));
  await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-f', 'concat', '-safe', '0', '-i', l, '-f', 'concat', '-safe', '0', '-i', a, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...C.a, ...(C.est === '.mp4' ? ['-movflags', '+faststart'] : []), uscita], { segnale });
}
// take con l'audio buono gia' dentro: video copiato senza perdere qualita'
async function sincronizzato(m, traccia, uscita) {
  await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', m.file, '-i', traccia, '-map', '0:v:0', '-map', '1:a:0', ...(m.canali.length ? ['-map', '0:a:0'] : []), '-c:v', 'copy', '-c:a', 'pcm_s24le', '-metadata:s:a:0', 'title=Registratore', ...(m.tcTesto ? ['-timecode', m.tcTesto] : []), uscita]);
}
function srt(righe) { const t = (s) => { const ms = Math.round(s * 1000), d = (n, l = 2) => String(Math.floor(n)).padStart(l, '0'); return `${d(ms / 3600000)}:${d(ms / 60000 % 60)}:${d(ms / 1000 % 60)},${d(ms % 1000, 3)}`; }; return righe.map((r, i) => `${i + 1}\n${t(r.s)} --> ${t(r.e)}\n${r.t}\n`).join('\n'); }
module.exports = { xml, unisci, sincronizzato, srt, nomeFile, CODEC };
