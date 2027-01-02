'use strict';
// Lettura dei file: dati tecnici, timecode, scena e take scritti dal registratore.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const FFMPEG = process.env.PM_FFMPEG || require('ffmpeg-static');
const FFPROBE = process.env.PM_FFPROBE || require('ffprobe-static').path;
const VIDEO = new Set('.mov .mp4 .mxf .avi .mkv .m4v .mts .m2ts .mpg .mpeg .webm .wmv .3gp'.split(' '));
const AUDIO = new Set('.wav .bwf .aif .aiff .mp3 .flac .m4a .aac .ogg .wv .caf .w64 .rf64'.split(' '));
const RAW = new Set('.braw .r3d .ari .arx .crm .nev .dng .cdng .vrw'.split(' '));

function esegui(bin, args, { max = Infinity, suDati, segnale, cwd } = {}) {
  return new Promise((ok, no) => {
    const p = spawn(bin, args, { windowsHide: true, cwd }); const pezzi = []; let err = '', tot = 0;
    if (segnale) segnale.ferma = () => p.kill();
    p.stdout.on('data', d => { if (suDati) suDati(d); else if ((tot += d.length) < max) pezzi.push(d); });
    p.stderr.on('data', d => { err = (err + d).slice(-4000); });
    p.on('error', no);
    p.on('close', c => c === 0 ? ok(Buffer.concat(pezzi)) : no((process.env.PM_ERR && console.log(err), new Error(err.trim().split('\n').slice(-3).join(' ') || 'codice ' + c))));
  });
}
const numero = (r) => { if (!r) return 0; const [a, b] = String(r).split('/').map(Number); return b ? a / b : a || 0; };

// timecode "hh:mm:ss:ff" -> secondi reali dalla mezzanotte
function tcSecondi(tc, fps) {
  const m = /(\d{1,2})[:.](\d\d)[:.](\d\d)([:;.,])(\d{2,3})/.exec(tc || ''); if (!m || !fps) return null;
  const nom = Math.round(fps), [h, mi, s, f] = [m[1], m[2], m[3], m[5]].map(Number);
  let fr = (h * 3600 + mi * 60 + s) * nom + f;
  if ((m[4] === ';' || m[4] === ',') && nom % 30 === 0) { const tot = h * 60 + mi; fr -= (nom / 15) * (tot - Math.floor(tot / 10)); }
  return fr / fps;
}

function chunkWav(file) { // bext + iXML, anche nei file RF64 oltre 4 GB
  const fd = fs.openSync(file, 'r'), dim = fs.fstatSync(fd).size, out = {};
  try {
    const t = Buffer.alloc(12); fs.readSync(fd, t, 0, 12, 0);
    const tipo = t.toString('latin1', 0, 4); if (!['RIFF', 'RF64', 'BW64'].includes(tipo)) return out;
    let pos = 12, data64 = 0; const h = Buffer.alloc(8);
    while (pos + 8 <= dim) {
      fs.readSync(fd, h, 0, 8, pos); const id = h.toString('latin1', 0, 4); let n = h.readUInt32LE(4);
      if (id === 'ds64' || id === 'bext' || id === 'iXML') {
        const b = Buffer.alloc(Math.min(n, 4e6)); fs.readSync(fd, b, 0, b.length, pos + 8);
        if (id === 'ds64') data64 = Number(b.readBigUInt64LE(8)); else out[id] = b;
      }
      if (id === 'data' && n === 0xffffffff) n = data64;
      pos += 8 + n + (n & 1);
    }
  } finally { fs.closeSync(fd); }
  return out;
}
function datiWav(file) {
  let c; try { c = chunkWav(file); } catch { return {}; }
  const o = {}, s = (b, a, n) => b.toString('latin1', a, a + n).replace(/\0[\s\S]*$/, '').trim();
  if (c.bext && c.bext.length >= 346) {
    o.descrizione = s(c.bext, 0, 256); o.registratore = s(c.bext, 256, 32); o.data = s(c.bext, 320, 10).replace(/[:/_.]/g, '-');
    const od = Date.parse(`${s(c.bext, 320, 10).replace(/[:/_.]/g, '-')}T${s(c.bext, 330, 8).replace(/[-._]/g, ':')}Z`) / 1000; if (od > 9e8) o.oraInizio = od; o.riferimento = c.bext.readUInt32LE(338) + c.bext.readUInt32LE(342) * 4294967296;
    for (const [k, re] of [['scena', /(?:^|[\r\n])\s*[sz]?SCENE=([^\r\n]+)/i], ['take', /(?:^|[\r\n])\s*[sz]?TAKE=([^\r\n]+)/i]]) { const m = re.exec(o.descrizione); if (m) o[k] = m[1].trim(); }
  }
  if (c.iXML) {
    const x = c.iXML.toString('utf8').replace(/\0/g, ''), t = (n, d = x) => { const m = new RegExp('<' + n + '>([\\s\\S]*?)</' + n + '>', 'i').exec(d); return m ? m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim() : ''; };
    o.scena = t('SCENE') || o.scena; o.take = t('TAKE') || o.take; o.nota = t('NOTE'); o.buona = /true/i.test(t('CIRCLED'));
    o.famiglia = t('FAMILY_UID'); o.tcFps = numero(t('TIMECODE_RATE'));
    const hi = t('TIMESTAMP_SAMPLES_SINCE_MIDNIGHT_HI'), lo = t('TIMESTAMP_SAMPLES_SINCE_MIDNIGHT_LO');
    if (lo && !o.riferimento) o.riferimento = Number(hi || 0) * 4294967296 + Number(lo);
    o.tracce = [...x.matchAll(/<TRACK>([\s\S]*?)<\/TRACK>/gi)].map(m => t('NAME', m[1]) || t('FUNCTION', m[1]));
  }
  return o;
}

// profilo log scritto dalle Sony nel file XML accanto al video
function gamma(file) { const b = file.replace(/\.[^.]+$/, ''); for (const x of [b + 'M01.XML', b + 'M01.xml', b + '.XML', b + '.xml']) try { const m = /CaptureGammaEquation"\s+value="([^"]+)"/i.exec(fs.readFileSync(x, 'utf8')); if (m) return m[1]; } catch {} return ''; }
async function sonda(file) {
  const est = path.extname(file).toLowerCase(), base = { file, nome: path.basename(file), cartella: path.dirname(file), peso: fs.statSync(file).size };
  const j = JSON.parse(await esegui(FFPROBE, ['-v', 'error', '-of', 'json', '-show_format', '-show_streams', file]));
  const V = j.streams.find(s => s.codec_type === 'video' && !(s.disposition && s.disposition.attached_pic) && numero(s.r_frame_rate) < 1000), A = j.streams.filter(s => s.codec_type === 'audio');
  const tag = (n) => { for (const o of [j.format, ...j.streams]) for (const k in (o.tags || {})) if (k.toLowerCase() === n) return o.tags[k]; };
  const tipo = V && !AUDIO.has(est) ? 'video' : 'audio';
  if (tipo === 'audio' && !A.length) throw new Error('nel file non c’è né video né audio');
  const r = { ...base, tipo, durata: Number(j.format.duration) || Number((V || A[0]).duration) || 0, creato: tag('creation_time') || '',
    canali: A.map(a => a.channels), fc: A[0] ? Number(A[0].sample_rate) : 0, codecAudio: A[0] ? A[0].codec_name : '', dispositivo: tag('com.apple.quicktime.model') || tag('model') || tag('product_name') || '' };
  // l'audio nel contenitore puo' partire un attimo dopo il video
  if (V) {
    r.larghezza = V.width; r.altezza = V.height; r.fps = numero(V.avg_frame_rate) || numero(V.r_frame_rate); r.fpsTesto = V.r_frame_rate; r.codec = V.codec_name; r.pix = V.pix_fmt || ''; r.matrice = V.color_space || ''; r.trc = V.color_transfer || ''; r.primari = V.color_primaries || ''; r.marca = tag('com.apple.quicktime.make') || tag('make') || tag('company_name') || ''; r.gammaCamera = gamma(file) || tag('com.apple.proapps.logtype') || tag('log_profile') || '';
    if (Number(V.duration)) r.durata = Number(V.duration);
    r.inizioAudio = A[0] ? (Number(A[0].start_time) || 0) - (Number(V.start_time) || 0) : 0;
    const rot = (V.side_data_list || []).find(d => d.rotation); if (rot && Math.abs(rot.rotation) % 180 === 90) [r.larghezza, r.altezza] = [r.altezza, r.larghezza];
    r.tcTesto = tag('timecode') || ''; r.tc = tcSecondi(r.tcTesto, r.fps);
  } else {
    Object.assign(r, datiWav(file));
    if (r.riferimento && r.fc) r.tc = r.riferimento / r.fc; else { const tr = Number(tag('time_reference')); r.tc = tr && r.fc ? tr / r.fc : null; }
  }
  r.data = r.data || r.creato.slice(0, 10);
  return r;
}

async function cataloga(radici) { // elenco ricorsivo, senza file nascosti
  const out = { media: [], raw: [] }, visti = new Set();
  async function giu(p, livello) {
    let st; try { st = await fs.promises.stat(p); } catch { return; }
    if (st.isDirectory()) { if (livello > 12) return; for (const n of (await fs.promises.readdir(p)).sort()) if (!n.startsWith('.')) await giu(path.join(p, n), livello + 1); return; }
    const e = path.extname(p).toLowerCase(); if (visti.has(p)) return; visti.add(p);
    if (RAW.has(e)) out.raw.push(p); else if (VIDEO.has(e) || AUDIO.has(e)) out.media.push(p);
  }
  for (const r of radici) await giu(r, 0);
  return out;
}

const mono = (canali, salta = []) => { // mescola i canali utili di tutte le tracce in uno solo
  const ing = canali.map((_, i) => `[0:a:${i}]`).join(''), pezzi = []; let k = 0;
  const filtri = canali.map((n, i) => { const c = []; for (let j = 0; j < n; j++, k++) if (!salta.includes(k)) c.push('c' + j); if (!c.length) return ''; pezzi.push(`[m${i}]`); return `[0:a:${i}]pan=mono|c0=${c.map(x => `${(1 / c.length).toFixed(4)}*${x}`).join('+')}[m${i}]`; }).filter(Boolean);
  if (!filtri.length) return null;
  return filtri.join(';') + (pezzi.length > 1 ? `;${pezzi.join('')}amix=inputs=${pezzi.length}:normalize=0:duration=longest` : `;${pezzi[0]}anull`) + '[u]' + (ing ? '' : '');
};
async function pcm8k(m) { // Int16 condiviso tra i processi, a partire dal primo fotogramma del video
  const f = mono(m.canali, m.canaliTc || []); if (!f) return new Int16Array(new SharedArrayBuffer(0));
  const sposta = m.tipo === 'video' ? (m.inizioAudio || 0) : 0;
  const coda = sposta > 0.0005 ? `;[u]adelay=${Math.round(sposta * 1000)}:all=1[z]` : sposta < -0.0005 ? `;[u]atrim=start=${-sposta},asetpts=PTS-STARTPTS[z]` : ';[u]anull[z]';
  let buf = new SharedArrayBuffer(Math.ceil((m.durata + 5) * 8000) * 2), u8 = new Uint8Array(buf), n = 0;
  await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-i', m.file, '-filter_complex', f + coda, '-map', '[z]', '-ar', '8000', '-f', 's16le', '-'], { suDati: d => {
    if (n + d.length > u8.length) { const b2 = new SharedArrayBuffer((n + d.length) * 2 & ~1), q = new Uint8Array(b2); q.set(u8.subarray(0, n)); buf = b2; u8 = q; }
    u8.set(d, n); n += d.length; } });
  return new Int16Array(buf, 0, n >> 1);
}
module.exports = { FFMPEG, FFPROBE, esegui, sonda, cataloga, pcm8k, mono, tcSecondi, datiWav, numero };
