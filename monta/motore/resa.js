'use strict';
/* Crea il filmato dagli originali: a pezzi, al fotogramma, a 10 bit e con le stesse correzioni dell'anteprima. */
const fs = require('fs'), path = require('path'), C = require('../ui/colore.js'), T = require('../ui/tempo.js'), { FFMPEG, esegui } = require('./media');
const LATO = 41, XF = { dissolvenza: 'fade', nero: 'fadeblack', bianco: 'fadewhite', tendina: 'wipeleft', scorri: 'slideleft', zoom: 'zoomin' }, n6 = (x) => Number(x).toFixed(6);
const matrice = (m) => ({ bt709: 'bt709', bt2020nc: 'bt2020', bt2020c: 'bt2020', smpte170m: 'bt601', bt470bg: 'bt601' })[m.matrice] || (m.altezza >= 700 || m.larghezza >= 1200 ? 'bt709' : 'bt601');
const GRANA = { w: 960, h: 540, n: 24 };
class Resa {
  constructor({ W, H, fps, dir, media, luts = {}, segnale }) { Object.assign(this, { W: W & ~1, H: H & ~1, fps, dir, media, luts, segnale }); this.cub = new Map(); this.nf = 0; this.fr = Math.abs(fps - Math.round(fps)) > .005 ? `${Math.round(fps) * 1000}/1001` : String(Math.round(fps)); }
  async cubo(col, fin) { const k = JSON.stringify(fin ? [fin] : [col.ingresso, col.base, { ...col.look, grana: 0, vignetta: 0, alone: 0 }]); if (!this.cub.has(k)) { const f = `l${this.cub.size}.cube`; this.cub.set(k, f); await fs.promises.writeFile(path.join(this.dir, f), C.testoCubo(C.cubo(fin ? C.creaFinestra({ base: fin }) : C.crea(col, this.luts), LATO))); } return this.cub.get(k); }
  async grana(q) { const nome = `grana${Math.round(q * 100)}.gray`; if (!(this.gr ??= new Set()).has(nome)) { const b = Buffer.alloc(GRANA.w * GRANA.h * GRANA.n); let s = 12345; for (let i = 0; i < b.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; const a = s >>> 24; s = (s * 1664525 + 1013904223) >>> 0; b[i] = 128 + ((a + (s >>> 24)) - 255) * .4 * q; } await fs.promises.writeFile(path.join(this.dir, nome), b); this.gr.add(nome); } return nome; }
  // un livello video: ingressi e filtri fino a [nome]; L: {media, src0 (s), vel, n, colore, trasf, eff, k0, k1, da, a, fluido}
  async livello(L, g, nome, alfa) {
    const m = L.media, v = L.vel || 1, s0 = L.src0, i = g.in.length, lat = [], tot = L.n / this.fps, fq = m.fps || this.fps, ini = Math.max(0, (Math.floor(s0 * fq + 1e-3) - .3) / fq); /* stesso fotogramma che si vede in anteprima */ const pre = s0 < -1e-4 ? -s0 / v : 0;
    const stab = L.eff?.stabile && m.stab; g.in.push(['-ss', n6(ini), '-t', n6(tot * v + 1), '-i', stab || m.file]); let f = [`setpts=(PTS-STARTPTS)/${v}`]; if (v < .99 && L.eff?.fluido) f.push(`minterpolate=fps=${this.fr}:mi_mode=mci:mc_mode=aobmc:vsbmc=1`); f.push(`fps=${this.fr}:start_time=0`); if (pre) f.push(`tpad=start_mode=clone:start_duration=${n6(pre)}`); f.push('tpad=stop_mode=clone:stop_duration=3600', `trim=end_frame=${L.n}`, 'setpts=PTS-STARTPTS');
    const e = L.eff || {}; if (e.rumore) f.push(`hqdn3d=${(e.rumore * .08).toFixed(2)}:${(e.rumore * .06).toFixed(2)}:${(e.rumore * .1).toFixed(2)}:${(e.rumore * .1).toFixed(2)}`);
    const mu = L.trasf?.muovi, q0 = T.riquadro(L.trasf, m.larghezza, m.altezza, this.W, this.H, 0), q1 = mu ? T.riquadro(L.trasf, m.larghezza, m.altezza, this.W, this.H, 1) : q0, mxw = Math.max(q0.w, q1.w), sw = mu ? Math.round(mxw / 2) * 2 : Math.max(2, Math.round(q0.w / 2) * 2), sh = mu ? Math.max(2, Math.round(Math.max(q0.h, q1.h) / 2) * 2) : Math.max(2, Math.round(q0.h / 2) * 2);
    f.push(`scale=${sw}:${sh}:flags=lanczos+accurate_rnd:in_color_matrix=${matrice(m)}`, 'setsar=1', 'format=gbrp12le'); let ora = `[${i}:v:0]`, u = 0; const passa = (x, es = `[${nome}_${u++}]`) => { lat.push(ora + x + es); ora = es; }; passa(f.join(','));
    const col = C.completa(L.colore); passa(`lut3d=file=${await this.cubo(col)}:interp=tetrahedral`);
    const fin = col.finestre.filter(x => x.attiva !== false); if (col.look.vignetta) fin.push(C.vignetta(col.look.vignetta * col.look.intensita / 100));
    for (const w of fin) { const MW = 320, MH = Math.max(2, Math.round(320 * sh / sw)), mob = w.traccia?.length && w.segui !== false, nf = mob ? L.n : 1, fn = `m${this.nf++}.gray`, fd = await fs.promises.open(path.join(this.dir, fn), 'w'), b = Buffer.alloc(MW * MH); for (let k = 0; k < nf; k++) { C.maschera(w, s0 + k / this.fps * v, MW, MH, b); await fd.write(b); } await fd.close();
      const j = g.in.length; g.in.push([...(mob ? [] : ['-stream_loop', '-1']), '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${MW}x${MH}`, '-r', this.fr, '-i', fn]); const a = `[${nome}a${u}]`, c = `[${nome}b${u}]`, d = `[${nome}c${u}]`, mm = `[${nome}m${u}]`, es = `[${nome}_${u++}]`; lat.push(`${ora}split${a}${c}`, `${c}lut3d=file=${await this.cubo(null, w.base)}:interp=tetrahedral${d}`, `[${j}:v]scale=${sw}:${sh}:flags=bicubic,format=gray12le,format=gbrp12le,trim=end_frame=${L.n},setpts=PTS-STARTPTS${mm}`, `${a}${d}${mm}maskedmerge${es}`); ora = es; }
    if (e.sfoca) passa(`gblur=sigma=${(e.sfoca / 100 * sh * .03).toFixed(2)}`);
    if (e.nitida) { const a = `[${nome}a${u}]`, c = `[${nome}b${u}]`, d = `[${nome}c${u}]`, es = `[${nome}_${u++}]`, k = e.nitida / 50; lat.push(`${ora}split${a}${c}`, `${c}gblur=sigma=${(sh / 720).toFixed(2)}${d}`, `${a}${d}mix=inputs=2:weights='${(1 + k).toFixed(3)} ${(-k).toFixed(3)}':scale=1${es}`); ora = es; }
    const al = col.look.alone * col.look.intensita / 1e4; if (al) { const a = `[${nome}a${u}]`, c = `[${nome}b${u}]`, d = `[${nome}c${u}]`, es = `[${nome}_${u++}]`; lat.push(`${ora}split${a}${c}`, `${c}gblur=sigma=${(sh * .022).toFixed(2)}${d}`, `${a}${d}blend=all_mode=screen:all_opacity=${(al * .6).toFixed(3)}${es}`); ora = es; }
    const gr = col.look.grana * col.look.intensita / 1e4; if (gr) { const j = g.in.length; g.in.push(['-stream_loop', '-1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${GRANA.w}x${GRANA.h}`, '-r', this.fr, '-i', await this.grana(gr)]); const mm = `[${nome}m${u}]`, es = `[${nome}_${u++}]`; lat.push(`[${j}:v]scale=${sw}:${sh}:flags=bicubic,format=gray12le,format=gbrp12le,trim=end_frame=${L.n},setpts=PTS-STARTPTS${mm}`, `${mm}${ora}blend=all_mode=softlight${es}`); ora = es; }
    if (q0.f) passa('hflip');
    const esatto = !alfa && !mu && !q0.r && sw === this.W && sh === this.H && q0.x === this.W / 2 && q0.y === this.H / 2, op = L.opac ?? 1;
    if (esatto) passa('scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv422p10le', `[${nome}]`);
    else {
      if (op < 1) passa(`format=gbrap12le,colorchannelmixer=aa=${op.toFixed(4)}`); passa('scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuva444p10le');
      const N = Math.max(1, (L.nTot || L.n) - 1), P = `((n+${L.n0c || 0})/${N})`, E = (a, b) => mu ? `(${a.toFixed(3)}+(${(b - a).toFixed(3)})*${P})` : a.toFixed(3);
      if (mu) passa(`scale=w='max(2,${E(q0.w, q1.w)})':h='max(2,${E(q0.h, q1.h)})':eval=frame:flags=bicubic`);
      if (q0.r || q1.r) { const a = mu ? `(${q0.r.toFixed(4)}+(${(q1.r - q0.r).toFixed(4)})*${P})*PI/180` : (q0.r * Math.PI / 180).toFixed(6), R = Math.ceil(Math.hypot(Math.max(q0.w, q1.w), Math.max(q0.h, q1.h)) / 2) * 2; passa(`rotate=a='${a}':ow=${R}:oh=${R}:c=none`); }
      L.posto = { x: `${E(q0.x, q1.x)}-w/2`, y: `${E(q0.y, q1.y)}-h/2` }; if (alfa) { passa(alfa, `[${nome}]`); } else { const c = `[${nome}z]`; lat.push(`color=black:s=${this.W}x${this.H}:r=${this.fr},format=yuv422p10le,trim=end_frame=${L.n}${c}`, `${c}${ora}overlay=x='${L.posto.x}':y='${L.posto.y}':format=yuv422p10:eval=frame:eof_action=repeat[${nome}]`); }
    }
    g.f.push(...lat);
  }
  liv(p, n0, n, extra = {}) { const c = p.c, t0 = n0 / this.fps, nTot = Math.round(p.d * this.fps); return { media: this.media(c.video), src0: T.sorg(p, t0), vel: c.vel, n, colore: c.colore, trasf: c.trasf, eff: c.eff, nTot, n0c: n0 - Math.round(p.t0 * this.fps), ...extra }; }
  // sopra: titoli, immagini e video sulle tracce superiori, gia' tagliati su questo pezzo
  async sopra(S, g, base, n0, n) {
    let ora = base, k = 0; const t0 = n0 / this.fps; for (const o of S) { const a = Math.max(0, Math.round((o.t0 - t0) * this.fps)), b = Math.min(n, Math.round((o.t0 + o.dur - t0) * this.fps)); if (b <= a) continue; const nm = `s${k++}`, len = b - a, off = t0 + a / this.fps - o.t0, nf = len;
      const diss = [o.entra && off < o.entra ? `fade=t=in:st=0:d=${n6(o.entra)}:alpha=1` : '', o.esce ? `fade=t=out:st=${n6(o.dur - o.esce)}:d=${n6(o.esce)}:alpha=1` : ''].filter(Boolean).join(','), tempi = `setpts=PTS-STARTPTS+${n6(off)}/TB${diss ? ',' + diss : ''},setpts=PTS-${n6(off)}/TB+${n6(a / this.fps)}/TB`; let x = '0', y = '0';
      if (o.tipo === 'video') { const L = { media: this.media(o.video), src0: o.da + off * (o.vel || 1), vel: o.vel, n: nf, colore: o.colore, trasf: o.trasf, eff: o.eff, opac: (o.opac ?? 100) / 100, nTot: Math.round(o.dur * this.fps), n0c: Math.round(off * this.fps) }; await this.livello(L, g, nm, tempi); x = L.posto.x.replaceAll('(n+', `(n-${a}+`); y = L.posto.y.replaceAll('(n+', `(n-${a}+`); }
      else { const i = g.in.length; g.in.push(['-loop', '1', '-framerate', this.fr, '-t', n6(nf / this.fps + .5), '-i', o.png]); g.f.push(`[${i}:v]format=gbrap,${(o.opac ?? 100) < 100 ? `colorchannelmixer=aa=${(o.opac / 100).toFixed(3)},` : ''}scale=${this.W}:${this.H}:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd,format=yuva444p10le,trim=end_frame=${nf},${tempi}[${nm}]`); if (o.anim === 'sale') y = `H*0.06*pow(max(0,1-(t+${n6(t0 - o.t0)})/0.6),2)`; }
      g.f.push(`${ora}[${nm}]overlay=x='${x}':y='${y}':format=yuv422p10:eof_action=pass:enable='between(n,${a},${b - 1})'[o${k}]`); ora = `[o${k}]`; }
    return ora;
  }
  pezzi(P) { // confini: tagli e transizioni
    const F = (t) => Math.round(t * this.fps), q = [], tot = F(P.tot); let n = 0; const metti = (fino, x) => { if (fino > n) { q.push({ n0: n, n: fino - n, ...x }); n = fino; } };
    P.forEach((p, i) => { const s = P[i + 1]; if (p.entra) metti(F(p.entra), { tipo: p.c.trans.tipo, b: p }); metti(s?.tr ? F(s.t0 - s.tr / 2) : i === P.length - 1 ? tot : F(p.t1), { a: p }); if (s?.tr) metti(F(s.t0 + s.tr / 2), { tipo: s.c.trans.tipo, a: p, b: s }); }); return q;
  }
  async pezzo(z, S) {
    const g = { in: [], f: [] }; let ora; if (!z.tipo) { await this.livello(this.liv(z.a, z.n0, z.n), g, 'a'); ora = '[a]'; }
    else { if (z.a) await this.livello(this.liv(z.a, z.n0, z.n), g, 'a'); else g.f.push(`color=${z.tipo === 'bianco' ? 'white' : 'black'}:s=${this.W}x${this.H}:r=${this.fr},format=yuv422p10le,trim=end_frame=${z.n}[a]`); await this.livello(this.liv(z.b, z.n0, z.n), g, 'b'); g.f.push(`[a]settb=AVTB,fps=${this.fr}[xa]`, `[b]settb=AVTB,fps=${this.fr}[xb]`, `[xa][xb]xfade=transition=${z.a ? XF[z.tipo] || 'fade' : 'fade'}:duration=${n6(z.n / this.fps)}:offset=0,tpad=stop_mode=clone:stop_duration=1[x]`); ora = '[x]'; }
    ora = await this.sopra(S, g, ora, z.n0, z.n); return { in: g.in.flat(), filtro: g.f.join(';') + `;${ora}setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[fuori]` };
  }
  async scrivi(z, S, uscita, codec) { const r = await this.pezzo(z, S), ff = `g${this.nf++}.txt`; await fs.promises.writeFile(path.join(this.dir, ff), r.filtro); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', ...r.in, '-filter_complex_script', ff, '-map', '[fuori]', '-frames:v', String(z.n), '-r', this.fr, ...codec, uscita], { segnale: this.segnale, cwd: this.dir }); }
  async fotogramma(P, S, t, uscita) { const n = Math.min(Math.round(P.tot * this.fps) - 1, Math.max(0, Math.round(t * this.fps))), z = this.pezzi(P).find(x => n >= x.n0 && n < x.n0 + x.n); let u = z; if (!z.tipo) u = { ...z, n0: n, n: 1 }; const r = await this.pezzo(u, S), ff = `g${this.nf++}.txt`; await fs.promises.writeFile(path.join(this.dir, ff), r.filtro + `;[fuori]trim=start_frame=${n - u.n0},scale=in_color_matrix=bt709:out_range=pc,format=rgb24[png]`); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', ...r.in, '-filter_complex_script', ff, '-map', '[png]', '-frames:v', '1', uscita], { cwd: this.dir }); }
}
module.exports = { Resa, matrice };
