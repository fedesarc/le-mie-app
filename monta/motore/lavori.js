'use strict';
// Il progetto e tutte le operazioni automatiche, senza dipendere dalla finestra (si prova anche da riga di comando).
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { Worker } = require('worker_threads'), { fork } = require('child_process');
const media = require('./media'), ltc = require('./ltc'), sc = require('./scene'), { monta, cmp } = require('./montaggio'), mix = require('./mix'), esp = require('./esporta'), suono = require('./suono'), BIL = require('./bilancia'), { Resa, matrice } = require('./resa'), { PARS } = require('./sync'), { PAR: PARM, STILI } = require('./montaggio'), T = require('../ui/tempo.js'), COL = require('../ui/colore.js'), { Libreria } = require('./libreria'), REG = require('./regista'), SPZ = require('./spazio'), VST = require('./plugin'), PAS = require('./passi'), RAW = require('./raw');
const { FFMPEG, esegui } = media, CPU = os.cpus().length;

class Squadra { // processi paralleli per le analisi
  constructor(n) { this.w = []; this.coda = []; this.att = new Map(); this.n = 0; for (let i = 0; i < n; i++) this.nuovo(); }
  nuovo() { const w = new Worker(path.join(__dirname, 'operaio.js')); w.libero = true; w.on('message', m => { const a = this.att.get(m.n); this.att.delete(m.n); w.libero = true; w.ora = null; m.err ? a.no(new Error(m.err)) : a.ok(m.r); this.gira(); }); w.on('error', e => { const a = this.att.get(w.ora); this.att.delete(w.ora); this.w = this.w.filter(x => x !== w); a?.no(e); }); this.w.push(w); }
  tutti(m) { for (const w of this.w) w.postMessage(m); }
  fai(q) { return new Promise((ok, no) => { this.coda.push({ q, ok, no }); this.gira(); }); }
  gira() { for (const w of this.w) { if (!w.libero || !this.coda.length) continue; const { q, ok, no } = this.coda.shift(), n = ++this.n; w.libero = false; w.ora = n; this.att.set(n, { ok, no }); w.postMessage({ ...q, n }); } }
  chiudi() { for (const w of this.w) w.terminate(); }
}
const inParallelo = async (L, n, f) => { let i = 0; await Promise.all(Array.from({ length: Math.min(n, L.length) }, async () => { while (i < L.length) { const k = i++; await f(L[k], k); } })); };
const esiste = (f) => fs.promises.access(f).then(() => true, () => false);
const canali = (m) => m.canali.reduce((a, b) => a + b, 0);

class Lavori {
  constructor(cache, avviso = () => {}) { this.cache = cache; this.avviso = avviso; fs.mkdirSync(cache, { recursive: true }); this.nuovo(); }
  nuovo() { this.annulla = { annullato: false }; this.p = { versione: 1, nome: 'Senza titolo', media: {}, sync: {}, take: {}, scene: {}, copioni: {}, scarti: [], stile: 'naturale', lingua: 'it', lufs: -23, formatoAudio: 'stereo', raw: [], tipi: {}, ordine: [], luts: {}, par: { sync: { ...PARS }, montaggio: {}, mix: { ...mix.PAR }, audio: { ...suono.PAR }, colore: { ...BIL.PAR }, sonoro: { ...REG.PAR } } }; this.dati = new Map(); }
  passo(fase, p, testo) { this.avviso({ fase, p, testo }); if (this.annulla.annullato) throw new Error('annullato'); }
  dir(m) { const d = path.join(this.cache, m.impronta); fs.mkdirSync(d, { recursive: true }); return d; }
  video() { return Object.values(this.p.media).filter(m => m.tipo === 'video'); }
  audio() { return Object.values(this.p.media).filter(m => m.tipo === 'audio' && !m.musica); }

  async importa(radici) {
    this.nuovi = []; this.annulla = { annullato: false }; this.passo('Cerco i file', 0);
    const { media: L, raw } = await media.cataloga(radici), noti = new Set(Object.values(this.p.media).flatMap(m => m.files.map(f => f.file))), nuovi = []; let n = 0;
    this.p.raw ??= []; for (const g of RAW.gruppi(raw)) if (!this.p.raw.some(r => r.id === g.id)) this.p.raw.push(g);
    await inParallelo(L.filter(f => !noti.has(f)), Math.max(4, CPU), async f => {
      try { const m = await media.sonda(f), st = await fs.promises.stat(f); m.impronta = crypto.createHash('sha1').update(f + '|' + st.size + '|' + Math.round(st.mtimeMs)).digest('hex').slice(0, 16); m.id = m.impronta.slice(0, 10); m.files = [{ file: f, canali: m.canali }]; nuovi.push(m); }
      catch (e) { if (!this.p.scarti.some(s => s.file === f)) this.p.scarti.push({ file: f, motivo: 'non leggibile: ' + e.message.slice(0, 160) }); }
      this.passo('Leggo i file', ++n / L.length, path.basename(f));
    });
    // registratori che scrivono un file per microfono: tornano un'unica registrazione
    nuovi.sort((a, b) => a.file.localeCompare(b.file)); const gr = new Map();
    for (const m of nuovi) {
      const k = m.tipo === 'audio' && m.tc != null ? [m.cartella, m.tc.toFixed(3), m.durata.toFixed(2), m.nome.replace(/([_\-. ](tr|ch|track)?\d{1,2}|[_\-. ][LR])?\.[^.]+$/i, '')].join('|') : m.id;
      const g = gr.get(k); if (g) { g.files.push(...m.files); g.canali = [...g.canali, ...m.canali]; g.tracce = [...(g.tracce || []), ...(m.tracce || [])]; } else gr.set(k, m);
    }
    for (const m of gr.values()) this.p.media[m.id] = m;
    await inParallelo([...gr.values()].filter(m => m.tipo === 'video'), 3, async m => {
      if (canali(m)) { const r = await ltc.cerca(m).catch(() => null); if (r && r.canali.length) { m.canaliTc = r.canali; m.tc = r.tc.inizio; m.tcFonte = 'canale audio'; } }
      await this.anteprima(m).catch(() => {});
    });
    for (const m of gr.values()) if (m.tipo === 'video') this.p.take[m.id] ??= { id: m.id };
    return this.p;
  }
  // ---- RAW ----
  rawStato(scelti) { const S = RAW.strumenti(scelti || this.attrezzi); this.attrezzi = { ...this.attrezzi, ...scelti }; return { S, L: (this.p.raw || []).map(g => ({ ...g, con: RAW.con(g, S) || null })) }; }
  cartellaRaw() { const d = path.join(this.cache, 'raw'); fs.mkdirSync(d, { recursive: true }); return d; }
  async rawConverti(ids) { this.annulla = { annullato: false }; const S = RAW.strumenti(this.attrezzi), L = this.p.raw.filter(g => ids.includes(g.id) && RAW.con(g, S)), f = []; let n = 0; for (const g of L) { this.passo('Converto i RAW', n++ / L.length, g.nome); try { f.push(g.uscita = await RAW.converti(g, this.cartellaRaw(), S, this.annulla)); delete g.errore; } catch (e) { if (this.annulla.annullato) throw new Error('annullato'); g.errore = e.message.slice(0, 200); } } if (f.length) await this.importa(f); for (const g of L) if (g.uscita) g.fatto = true; return { fatti: f.length, errori: L.filter(g => g.errore).map(g => `${g.nome}: ${g.errore}`) }; }
  async rawResolve(ids, dir) { const d = dir || this.cartellaRaw(), L = this.p.raw.filter(g => ids.includes(g.id)), f = path.join(d, 'monta.lua'); await fs.promises.writeFile(f, RAW.lua(L, d, 'Monta RAW ' + new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-'))); this.attesa = { d, L: L.map(g => ({ id: g.id, n: esp.nomeFile(g.nome) + '-' + g.id })), dim: new Map() }; return { comando: `dofile("${f.replace(/\\/g, '/')}")`, cartella: d }; }
  async rawAspetta() { const A = this.attesa; if (!A) return { pronti: 0, tot: 0 }; const N = await fs.promises.readdir(A.d), ok = []; for (const x of A.L) { const f = N.find(n => n.startsWith(x.n) && /\.(mov|mxf|mp4)$/i.test(n)); if (!f) continue; const p = path.join(A.d, f), s = (await fs.promises.stat(p)).size; if (s && A.dim.get(p) === s && await media.sonda(p).then(() => true, () => false)) ok.push([x.id, p]); A.dim.set(p, s); } return { pronti: ok.length, tot: A.L.length, file: ok }; }
  async rawImporta() { const r = await this.rawAspetta(); if (!r.file?.length) return 0; await this.importa(r.file.map(x => x[1])); for (const [id, f] of r.file) { const g = this.p.raw.find(g => g.id === id); g.fatto = true; g.uscita = f; } this.attesa = null; return r.file.length; }
  async anteprima(m) {
    const f = path.join(this.dir(m), 'quadro.jpg'), t = m.durata * 0.5;
    if (!await esiste(f)) await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-ss', t.toFixed(2), '-i', m.file, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '4', f]);
    m.quadro = f;
    m.segno = [...await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-i', f, '-frames:v', '1', '-vf', 'scale=24:14,format=gray', '-f', 'rawvideo', '-'])];
  }
  async copieLeggere() { // file piccoli e scattanti per lavorare; gli originali servono solo all'esportazione
    const V = this.video().filter(m => !m.proxy || !fs.existsSync(m.proxy)); let n = 0;
    await inParallelo(V, Math.max(1, Math.floor(CPU / 4)), async m => {
      const f = path.join(this.dir(m), 'leggera2.mp4'), t = f + '.parte.mp4';
      if (!await esiste(f)) { await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', m.file, '-map', '0:v:0', '-an', '-sn', '-dn', '-vf', `scale='min(1280,iw)':-2:in_color_matrix=${matrice(m)}:out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-g', '12', '-bf', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', t], { segnale: this.annulla }).catch(e => { throw new Error(`${m.nome}: ${e.message}`); }); await fs.promises.rename(t, f); }
      m.proxy = f; this.passo('Preparo le copie leggere', ++n / V.length, m.nome);
    });
  }
  squadra() { if (!this.sq) { this.sq = new Squadra(Math.max(2, CPU - 1)); for (const [id, d] of this.dati) this.sq.tutti({ op: 'dati', id, ...d }); } return this.sq; }
  async impronte(L) {
    const sq = this.squadra(), M = L.filter(m => canali(m) && !this.dati.has(m.id)); let n = 0;
    await Promise.all(M.map(async m => {
      const r = await sq.fai({ op: 'impronta', m: { file: m.file, tipo: m.tipo, canali: m.files[0].canali, canaliTc: m.canaliTc, inizioAudio: m.inizioAudio, durata: m.durata } });
      m.muto = !!r.muto; m.ciak = r.ciak || [];
      if (!r.muto) { const d = { pcm: r.pcm, imp: r.imp }; this.dati.set(m.id, d); sq.tutti({ op: 'dati', id: m.id, ...d }); }
      this.passo('Ascolto le registrazioni', ++n / M.length, m.nome);
    }));
  }
  async sincronizza() {
    this.annulla = { annullato: false };
    const V = this.video(), A = this.audio(), P = this.p; await this.impronte([...V, ...A]);
    const giorno = (a, b) => !a.data || !b.data || a.data === b.data, diff = (v, a) => { let d = v.tc - a.tc; if (d > 43200) d -= 86400; if (d < -43200) d += 86400; return d; };
    const sovrappone = (v, a, pos) => Math.min(a.durata, pos + v.durata) - Math.max(0, pos) > Math.min(1, v.durata * 0.3);
    const ris = new Map(); let n = 0; const sq = this.squadra();
    const attese = (v, corr = 0) => v.tc == null ? [] : A.filter(a => a.tc != null).map(a => ({ audio: a.id, pos: diff(v, a) + corr, g: giorno(v, a) })).filter(x => sovrappone(v, P.media[x.audio], x.pos));
    await Promise.all(V.map(async v => {
      ris.set(v.id, v.muto || !canali(v) ? [] : await sq.fai({ op: 'abbina', video: v.id, audio: A.map(a => a.id), attese: attese(v), par: P.par.sync }));
      this.passo('Metto a sync', ++n / V.length, v.nome);
    }));
    // quanto sbaglia l'orologio di ogni camera rispetto al registratore (dalle clip gia' agganciate col suono)
    const scarti = new Map(), cam = (v) => v.cartella + '|' + v.dispositivo;
    for (const v of V) { const r = ris.get(v.id)[0]; if (r && r.livello === 'sicuro' && v.tc != null && P.media[r.audio].tc != null) { const k = cam(v), d = r.pos - diff(v, P.media[r.audio]); if (Math.abs(d) < 600) (scarti.get(k) || scarti.set(k, []).get(k)).push(d); } }
    for (const v of V) {
      if (P.sync[v.id]?.some(s => s.metodo === 'mano')) continue;
      let R = ris.get(v.id); const S = (scarti.get(cam(v)) || []).sort((a, b) => a - b), med = S.length ? S[S.length >> 1] : 0, fermo = S.length >= 2 && S[S.length - 1] - S[0] < 0.1;
      const T = attese(v, med).filter(x => x.g || !R.length);
      // suono identico in piu' registrazioni (playback, ripetizioni): decide il timecode
      if (R.length > 1 && T.length) { const ok = (r) => T.some(t => t.audio === r.audio && Math.abs(t.pos - r.pos) < (fermo ? 0.3 : 2)); if (!ok(R[0]) && R.some(r => ok(r) && r.punti > R[0].punti * 0.5)) R = [...R].sort((a, b) => ok(b) - ok(a) || b.punti - a.punti); }
      const presi = [], altri = [];
      for (const r of R) {
        const a = P.media[r.audio], i0 = Math.max(0, -r.pos), i1 = Math.min(v.durata, a.durata - r.pos), t = T.find(q => q.audio === r.audio);
        const x = { ...r, scartoTc: t ? r.pos - t.pos : null };
        if (presi.some(q => Math.min(q.i1, i1) - Math.max(q.i0, i0) > 0.5)) { altri.push(x); continue; }
        if (presi.length && r.livello !== 'sicuro') { altri.push(x); continue; }
        if (x.livello === 'controlla' && t && Math.abs(x.scartoTc) < (fermo ? 0.06 : 0.02)) x.livello = 'sicuro';
        if (!presi.length && R.length > 1 && R[1].punti > r.punti * 0.85 && R[1].audio !== r.audio && !(t && Math.abs(x.scartoTc) < 2)) { x.livello = 'controlla'; x.dubbio = 'un’altra registrazione somiglia quasi altrettanto'; }
        presi.push({ ...x, i0, i1 });
      }
      if (!presi.length && T.length) { const t = T.sort((a, b) => b.g - a.g || sov(v, P.media[b.audio], b.pos) - sov(v, P.media[a.audio], a.pos))[0]; presi.push({ audio: t.audio, pos: t.pos, deriva: 0, metodo: 'timecode', livello: fermo && t.g ? 'sicuro' : 'controlla', dubbio: fermo ? '' : 'solo timecode, il suono della camera non basta a confermarlo' }); }
      P.sync[v.id] = presi; P.take[v.id].alternative = altri.slice(0, 5);
    }
    // camere tra loro, quando manca il registratore
    const debole = (v) => !P.sync[v.id].length || this.incerto(P.sync[v.id][0]), sole = V.filter(v => debole(v) && canali(v) && !v.muto).sort((a, b) => b.durata - a.durata); for (const v of V) delete P.take[v.id].guida;
    if (sole.length > 1) { n = 0; const r2 = new Map(); await Promise.all(sole.map(async (v, i) => { const altri = sole.slice(0, i).map(x => x.id); r2.set(v.id, altri.length ? await sq.fai({ op: 'abbina', video: v.id, audio: altri, attese: [], par: P.par.sync }) : []); this.passo('Confronto le camere tra loro', ++n / sole.length, v.nome); }));
      for (const v of sole) { const r = (r2.get(v.id) || []).find(r => r.livello === 'sicuro' && debole(P.media[r.audio]) && P.sync[r.audio][0]?.metodo !== 'camera'); if (r) { P.sync[r.audio] = []; P.sync[v.id] = [{ ...r, metodo: 'camera' }]; P.take[r.audio].guida = true; } } }
    // orario di registrazione dei file, tarato sulle clip gia' sicure; poi nomi uguali. Sempre da confermare
    const ora = (m) => m.tipo === 'audio' ? (m.oraInizio ?? null) : m.creato ? Date.parse(m.creato) / 1000 : null, ot = new Map(); for (const v of V) { const s = P.sync[v.id][0], a = s && P.media[s.audio]; if (s?.livello === 'sicuro' && s.metodo === 'suono' && ora(v) && ora(a)) (ot.get(cam(v)) || ot.set(cam(v), []).get(cam(v))).push(s.pos - (ora(v) - ora(a))); }
    for (const v of V) { if (P.sync[v.id].length || P.take[v.id].guida) continue; const o = (ot.get(cam(v)) || []).sort((a, b) => a - b); let fatto = false; if (ora(v) && o.length > 1 && o[o.length - 1] - o[0] < 4) for (const a of A) { const pos = ora(a) ? ora(v) - ora(a) + o[o.length >> 1] : null; if (pos != null && sovrappone(v, a, pos)) { P.sync[v.id] = [{ audio: a.id, pos, deriva: 0, metodo: 'orario', livello: 'controlla', dubbio: 'agganciato con l’orario dei file, preciso a circa un secondo: rifinisci con il ciak' }]; fatto = true; break; } }
      if (!fatto) { const e = sc.etichetta(v), a = e?.scena && e.take && A.find(a => { const x = sc.etichetta(a); return x && x.scena === e.scena && x.inquadratura === e.inquadratura && x.take === e.take; }); if (a) P.sync[v.id] = [{ audio: a.id, pos: 0, deriva: 0, metodo: 'nome', livello: 'controlla', dubbio: 'scena e take hanno lo stesso nome, ma la posizione va trovata con il ciak' }]; } }
    return P;
  }
  sincronizzaAMano(video, audio, pos) { this.p.sync[video] = audio ? [{ audio, pos, deriva: 0, metodo: 'mano', livello: 'sicuro' }] : []; const t = this.p.take[video]; delete t.voce; delete t.pulita; delete t.battute; }

  async ascolto(id) { // suono della camera e forme d'onda per la pagina Sync
    const v = this.p.media[id], t = this.p.take[id], f = path.join(this.dir(v), 'camera.wav');
    if (canali(v) && !await esiste(f)) await mix.allineato([{ files: v.files, salta: v.canaliTc || [], pos: -(v.inizioAudio || 0) }], v.durata, f);
    return { camera: canali(v) ? f : null, voce: t.voce || null };
  }
  async durataDi(f) { return (await media.sonda(f)).durata; }
  async picchi(id) { // 100 valori al secondo
    const m = this.p.media[id]; if (!this.dati.has(id)) { this.annulla = { annullato: false }; await this.impronte([m]).catch(() => {}); }
    const d = this.dati.get(id); if (!d) return new Float32Array(0); const n = Math.floor(d.pcm.length / 80), o = new Float32Array(n); let mx = 1;
    for (let i = 0; i < n; i++) { let a = 0; for (let k = 0; k < 80; k++) a = Math.max(a, Math.abs(d.pcm[i * 80 + k])); o[i] = a; mx = Math.max(mx, a); } for (let i = 0; i < n; i++) o[i] = Math.sqrt(o[i] / mx); return o;
  }
  async provaAudio(id, audio, pos) { const a = this.p.media[audio], v = this.p.media[id], f = path.join(this.dir(v), 'prova.wav'); await mix.allineato([{ files: a.files, salta: [], pos, deriva: 0 }], v.durata, f); return f; }
  async pulita(id, pcm) { const t = this.p.take[id], f = t.voce.replace(/\.wav$/, '-pulita.wav'); await fs.promises.writeFile(f, mix.wav(pcm)); t.pulita = f; }
  incerto(s) { return s.livello === 'controlla' && !s.confermato && (s.metodo === 'orario' || s.metodo === 'nome' || s.metodo === 'suono' && s.concordi / s.provate < 0.35); } // finche' non lo confermi resta l'audio della camera
  fonti(v) { // da dove si prende il suono buono
    const S = (this.p.sync[v.id] || []).filter(s => this.p.media[s.audio] && !this.incerto(s));
    if (S.length) return S.map(s => { const a = this.p.media[s.audio], nomi = a.tracce || [], n = canali(a), sal = []; if (nomi.length === n && nomi.some(x => /mix/i.test(x)) && nomi.some(x => !/mix/i.test(x))) nomi.forEach((x, i) => /mix/i.test(x) && sal.push(i)); return { files: a.files, salta: a.tipo === 'video' ? a.canaliTc || [] : sal, pos: s.pos - (a.tipo === 'video' ? a.inizioAudio || 0 : 0), deriva: s.deriva || 0 }; });
    return canali(v) ? [{ files: v.files, salta: v.canaliTc || [], pos: -(v.inizioAudio || 0), deriva: 0 }] : [];
  }
  async voci() {
    const V = this.video(); let n = 0;
    await inParallelo(V, Math.max(2, CPU >> 1), async v => {
      const t = this.p.take[v.id], F = this.fonti(v), k = crypto.createHash('sha1').update(JSON.stringify([F, this.p.par.mix.selettivita])).digest('hex').slice(0, 10), f = path.join(this.dir(v), `voce-${k}.wav`);
      if (F.length) { if (!await esiste(f)) await mix.allineato(F, v.durata, f, this.p.par.mix.selettivita); if (t.voce !== f) { t.voce = f; delete t.pulita; delete t.battute; } } else delete t.voce;
      this.passo('Preparo il suono allineato', ++n / V.length, v.nome);
    });
  }
  chiedi(q, su) { // trascrizione in un processo a parte
    if (!this.testo) { this.att = new Map(); this.nq = 0; this.testo = fork(path.join(__dirname, 'testo.js'), [], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', PM_FFMPEG: FFMPEG, PM_FFPROBE: media.FFPROBE }, stdio: ['ignore', 'ignore', 'pipe', 'ipc'] }); let err = ''; this.testo.stderr.on('data', d => err = (err + d).slice(-500));
      this.testo.on('message', m => { const a = this.att.get(m.id); if (!a) return; if (m.p != null && !m.ok) return a.su?.(m.p); this.att.delete(m.id); m.ok ? a.ok(m.r) : a.no(new Error(m.err)); }); this.testo.on('exit', () => { for (const a of this.att.values()) a.no(new Error('trascrizione interrotta ' + err)); this.att.clear(); this.testo = null; }); }
    return new Promise((ok, no) => { const id = ++this.nq; this.att.set(id, { ok, no, su }); this.testo.send({ id, ...q }); });
  }
  async trascrivi() {
    const V = this.video().filter(v => this.p.take[v.id].voce && !this.p.take[v.id].battute); let n = 0;
    for (const v of V) {
      const t = this.p.take[v.id], f = t.voce.replace(/\.wav$/, `-${this.p.lingua || 'auto'}.json`);
      if (await esiste(f)) t.battute = JSON.parse(await fs.promises.readFile(f, 'utf8'));
      else { t.battute = await this.chiedi({ m: { file: t.voce }, lingua: this.p.lingua }, p => this.passoMorbido('Trascrivo i dialoghi', (n + p) / V.length, v.nome)); await fs.promises.writeFile(f, JSON.stringify(t.battute)); }
      this.passo('Trascrivo i dialoghi', ++n / V.length, v.nome);
    }
  }
  passoMorbido(...a) { try { this.passo(...a); } catch {} }

  organizza() { // scena, inquadratura, take di ogni ripresa
    const P = this.p, V = this.video().sort((a, b) => (a.tc ?? 1e9) - (b.tc ?? 1e9) || a.nome.localeCompare(b.nome, 'it', { numeric: true }));
    for (const v of V) {
      const t = P.take[v.id]; if (t.aMano) continue;
      const a = P.sync[v.id]?.[0] && P.media[P.sync[v.id][0].audio], fon = [a && sc.etichetta(a), sc.etichetta(v)].filter(Boolean);
      const inizio = (t.battute || []).filter(b => b.s < Math.min(45, v.durata * 0.7)).slice(0, 5), voce = sc.daVoce(inizio.map(b => b.t).join(' , '));
      const d = {}; for (const f of [...fon.filter(f => f.fonte !== 'cartella'), voce && { ...voce, fonte: 'voce' }, ...fon.filter(f => f.fonte === 'cartella')].filter(Boolean)) for (const k of ['scena', 'inquadratura', 'take']) if ((d[k] == null || d[k] === '') && f[k] != null && f[k] !== '') { d[k] = f[k]; if (k === 'scena') d.fonte = f.fonte; }
      t.scena = d.scena || ''; t.inquadratura = String(d.inquadratura || ''); t.take = d.take || 0; t.fonte = d.fonte || ''; t.buona = t.buona ?? !!a?.buona;
      t.conflitto = voce?.scena && fon[0]?.scena && fon[0].fonte !== 'cartella' && voce.scena !== fon[0].scena ? `la voce dice scena ${voce.scena}` : '';
      // ciak: il colpo vicino all'annuncio, oppure il piu' forte nei primi secondi
      const s0 = P.sync[v.id]?.[0], colpi = (a?.ciak?.length ? a.ciak.map(c => ({ ...c, t: c.t - s0.pos })) : v.ciak || []).filter(c => c.t >= 0 && c.t < Math.min(40, v.durata * 0.6));
      colpi.sort((x, y) => y.forza - x.forza);
      const annuncio = inizio.find(b => sc.SET.test(b.t) || sc.daVoce(b.t)); // senza annuncio vale solo un colpo nettissimo
      t.ciak = colpi.length && (annuncio ? true : colpi[0].forza > 45) ? colpi[0].t : null;
    }
    // riprese senza scena: si raggruppano se dicono le stesse battute
    const testo = (v) => (P.take[v.id].battute || []).filter(b => !sc.SET.test(b.t) && sc.parole(b.t).length > 2).map(b => b.t);
    const affini0 = (x, y) => { const A = testo(x), B = testo(y); if (!A.length || !B.length) return 0; let n = 0; for (const a of A) if (B.some(b => sc.uguali(a, b) >= 0.45)) n++; return n / Math.min(A.length, B.length); };
    const chiave = (v) => { const q = P.sync[v.id]?.[0]; return q ? { k: q.audio, pos: q.pos } : P.take[v.id].guida ? { k: v.id, pos: 0 } : null; }, insieme = (v, w) => { const a = chiave(v), b = chiave(w); return !!a && !!b && a.k === b.k && Math.min(a.pos + v.durata, b.pos + w.durata) - Math.max(a.pos, b.pos) > 1; };
    const affini = (v, w) => insieme(v, w) ? 1 : affini0(v, w), libere = V.filter(v => !P.take[v.id].scena);
    for (const v of libere) { let m = 0, u = null; for (const w of V) if (w !== v && P.take[w.id].scena) { const q = affini(v, w); if (q > m) { m = q; u = w; } } if (m >= 0.5) { P.take[v.id].scena = P.take[u.id].scena; P.take[v.id].fonte = 'dialoghi'; } }
    let L = 0;
    for (const v of libere) { const t = P.take[v.id]; if (t.scena || this.tipo(v) === 'dettaglio') continue; t.scena = 'Gruppo ' + (++L); t.fonte = 'dialoghi'; for (const w of libere) if (!P.take[w.id].scena && affini(v, w) >= 0.5) { P.take[w.id].scena = t.scena; P.take[w.id].fonte = 'dialoghi'; } }
    // inquadrature non dichiarate: stessa immagine = stessa inquadratura
    const somma = (a) => a.reduce((x, y) => x + y, 0), vicine = (a, b) => { if (!a || !b) return 0; const ma = somma(a) / a.length, mb = somma(b) / b.length; let x = 0, y = 0, z = 0; for (let i = 0; i < a.length; i++) { const p = a[i] - ma, q = b[i] - mb; x += p * q; y += p * p; z += q * q; } return x / Math.sqrt(y * z || 1); };
    for (const [, g] of this.perScena()) {
      const senza = g.filter(v => !P.take[v.id].inquadratura); let k = 0; const visti = g.filter(v => P.take[v.id].inquadratura).map(v => ({ v, n: P.take[v.id].inquadratura }));
      for (const v of senza) { const s = visti.find(q => vicine(q.v.segno, v.segno) > 0.9); const t = P.take[v.id]; if (s) t.inquadratura = s.n; else { const n = 'auto ' + (++k); t.inquadratura = n; visti.push({ v, n }); } }
      // due camere insieme sullo stesso take: A e B
      for (const v of g) for (const w of g) { const x = P.take[v.id], y = P.take[w.id]; if (v === w || !insieme(v, w) || x.inquadratura !== y.inquadratura || v.cartella === w.cartella && v.dispositivo === w.dispositivo) continue; if (v.file < w.file) { x.cam = 'cam A'; y.cam = 'cam B'; } }
      for (const v of g) { const t = P.take[v.id]; if (t.cam && !t.aMano && !t.inquadratura.includes('cam')) t.inquadratura += ' ' + t.cam; }
      const usati = new Set(g.map(v => P.take[v.id]).filter(t => t.take).map(t => t.inquadratura + '|' + t.take)); for (const v of g) { const t = P.take[v.id]; if (t.take) continue; let n = 1; while (usati.has(t.inquadratura + '|' + n)) n++; t.take = n; usati.add(t.inquadratura + '|' + n); }
    }
    return P;
  }
  perScena() { const m = new Map(); for (const v of this.video()) { const s = this.p.take[v.id].scena; if (!s) continue; if (!m.has(s)) m.set(s, []); m.get(s).push(v); } return new Map([...m.entries()].sort((a, b) => cmp(a[0], b[0]))); }

  montaScena(nome, opz = {}) {
    const P = this.p, prec = P.scene[nome] || {}, stile = opz.stile || prec.stile || P.stile, usa = opz.solo ? new Set(opz.solo) : null, g = (this.perScena().get(nome) || []).filter(v => !usa || usa.has(v.id)).filter(v => this.tipo(v) === 'ripresa'), Tk = g.map(v => ({ ...P.take[v.id], nome: v.nome, durata: v.durata }));
    const r = opz.modo === 'fila' ? { clip: g.slice().sort((a, b) => cmp(P.take[a.id].inquadratura, P.take[b.id].inquadratura) || P.take[a.id].take - P.take[b.id].take).map(v => ({ video: v.id, da: 0, a: v.durata, battute: [] })), battute: [], note: [] } : monta(Tk, { stile, copione: P.copioni[nome], par: { ...P.par.montaggio, ...prec.par } });
    let n = 0; const vecchi = new Map((prec.clip || []).filter(c => c.colore || c.audio).map(c => [c.video, c])); // colore e suono scelti restano sul take
    P.scene[nome] = { ...prec, musica: prec.musica || [], sopra: prec.sopra || [], stile, clip: r.clip.map(c => ({ id: 'c' + (++n) + '-' + Date.now().toString(36), ...c, ...(vecchi.has(c.video) ? { colore: vecchi.get(c.video).colore } : {}) })), battute: r.battute, alternative: r.alternative || [], note: r.note, daMixare: true, toccata: false };
    if (!opz.modo) P.scene[nome].clip.push(...(prec.clip || []).filter(c => c.dettaglio)); // rimontando, i dettagli restano in coda
    return P.scene[nome];
  }
  tipo(m) { // ripresa | dettaglio per i video; voce | musica | ambiente per l'audio. Modificabile dalla Scansione
    const t = this.p.tipi[m.id]; if (t) return t; if (m.tipo === 'video') { const k = this.p.take[m.id] || {}; return this.p.sync[m.id]?.length || k.guida || (k.battute || []).some(b => sc.parole(b.t).length > 2) ? 'ripresa' : k.scena && ['registratore', 'nome', 'voce'].includes(k.fonte) ? 'ripresa' : 'dettaglio'; }
    return m.genere || (/music|musica|song|brano|score|ost\b|bpm|master/i.test(m.nome) ? 'musica' : /amb|room|tone|atmos|wild|fx|foley/i.test(m.nome) ? 'ambiente' : 'voce');
  }
  imposta(c) { for (const k in c) if (c[k] == null) delete this.p.tipi[k]; else this.p.tipi[k] = c[k]; }
  clipAudio(c) { const t = this.p.take[c.video]; return { ...c, file: t.voce, pulita: t.pulita && fs.existsSync(t.pulita) ? t.pulita : null, battute: (t.battute || []).map(b => [b.s, b.e]) }; }
  // AI del suono: ids = clip scelte (o tutte); scrive i valori trovati nella clip, dove si possono ritoccare
  async audioAI(nome, ids, par) {
    const P = this.p, S = P.scene[nome], C = S.clip.filter(c => (!ids || ids.includes(c.id)) && P.take[c.video].voce && !c.audioBlocco), tutte = S.clip.filter(c => P.take[c.video].voce); if (!C.length) return 0; const mis = new Map(), sq = this.squadra(); let n = 0;
    await Promise.all(tutte.map(async c => { const k = this.clipAudio(c); mis.set(c.id, await sq.fai({ op: 'analizza', file: k.file, battute: k.battute, da: c.da, a: c.a })); this.passoMorbido('Ascolto ogni clip', ++n / tutte.length); }));
    const rif = suono.timbro([...mis.values()]); for (const c of C) { const m = mis.get(c.id); c.audio = suono.regola(m, rif, { ...P.par.audio, ...par, livelloVoce: P.par.audio.livelloVoce }); c.misuraAudio = { voce: m.voce, rumore: m.rumore, ronzio: m.ronzio, tagli: m.tagli }; } S.daMixare = true; return C.length;
  }
  async mixaScena(nome) {
    const P = this.p, S = P.scene[nome]; if (!S.clip.length) return null; const C = S.clip.map(c => this.clipAudio(c)), sp = (S.sopra || []).filter(o => o.tipo === 'video' && o.conAudio).map(o => this.clipAudio(o));
    const d = path.join(this.cache, 'mix'); await fs.promises.mkdir(d, { recursive: true }); const k = crypto.createHash('sha1').update(nome).digest('hex').slice(0, 10), b = path.join(d, `${k}-${Date.now().toString(36)}`), fm = P.formatoAudio || 'stereo', largo = fm !== 'stereo'; S.daMixare = false; const vuole = { stereo: b + '.wav', ...(largo ? { cuffia: b + '-cuffia.wav', multi: b + '-multi.wav', cinque: SPZ.FORMATI[fm].c.length > 6 ? b + '-51.wav' : null } : {}) };
    try { const r = await this.squadra().fai({ op: 'mixa', clip: C, musica: S.musica || [], sopra: sp, vuole, formato: fm, nome, lufs: P.lufs, opz: { ...P.par.mix, livelloVoce: P.par.audio.livelloVoce, dinamica: P.par.audio.dinamica, pluginVoce: P.pluginVoce, pluginTutto: P.pluginTutto, ...S.mixPar } }); for (const f of [S.mix, S.mixCuffia, S.mixMulti, S.mix51]) if (f && !Object.values(vuole).includes(f)) fs.promises.unlink(f).catch(() => {}); S.mix = vuole.stereo; S.mixCuffia = vuole.cuffia || null; S.mixMulti = vuole.multi || null; S.mix51 = vuole.cinque || null; S.mixFormato = fm; S.misura = { lufs: r.lufs, picco: r.picco }; return { file: S.mix, ...S.misura }; } catch (e) { S.daMixare = true; throw e; }
  }
  async mixAtmos(nome, uscita) { const P = this.p, S = P.scene[nome], C = S.clip.map(c => this.clipAudio(c)), sp = (S.sopra || []).filter(o => o.tipo === 'video' && o.conAudio).map(o => this.clipAudio(o)); return (await this.squadra().fai({ op: 'mixa', clip: C, musica: S.musica || [], sopra: sp, vuole: { adm: uscita }, formato: 'atmos', nome, lufs: P.lufs, opz: { ...P.par.mix, livelloVoce: P.par.audio.livelloVoce, dinamica: P.par.audio.dinamica, ...S.mixPar } })).adm; }
  /* ---- suoni ---- */
  libreria() { return this.lib ||= new Libreria(this.casa || this.cache, this.cache, a => this.avviso(a)); }
  lib_(m, ...a) { if (!['stato', 'aggiungi', 'togli', 'scansiona', 'daSentire', 'campione', 'imposta', 'cerca', 'assaggio', 'vociDi'].includes(m)) throw new Error('operazione sconosciuta'); if (m === 'aggiungi' || m === 'scansiona') this.annulla = { annullato: false }; return this.libreria()[m](...a, ...(m === 'scansiona' ? [this.annulla] : [])); }
  async libSentito(id, e) { const s = this.libreria().d.suoni[id]; if (!s) return; let x = null; if (!s.colpi) x = await this.squadra().fai({ op: 'sonoro', fai: 'esamina', file: s.file }).catch(() => ({ colpi: [] })); this.libreria().sentito(id, e, x); return { voce: s.voce, tipo: s.tipo }; }
  async vede(c) { // che luogo si vede nella clip, con memoria per ripresa e istante
    this.memV ??= new Map(); const v = this.p.media[c.video], d = c.a - c.da, N = Math.max(1, Math.min(4, Math.round(d / 2.5))), R = []; for (let i = 0; i < N; i++) { const t = c.da + d * (i + .5) / N, k = v.id + '|' + t.toFixed(1); if (!this.memV.has(k)) { const W = 320, H = Math.round(320 * v.altezza / v.larghezza / 2) * 2, b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', Math.max(0, Math.min(v.durata - .1, t)).toFixed(3), '-i', v.proxy || v.file, '-frames:v', '1', '-vf', `scale=${W}:${H}:flags=area,format=rgb24`, '-f', 'rawvideo', '-']); const r = await this.chiediOcchi({ w: W, h: H, rgb: b }, 'vede'); this.memV.set(k, { tutto: REG.corrisponde(r.tutto), terra: REG.corrisponde(r.terra) }); } R.push(this.memV.get(k)); }
    const m = (k) => { const o = {}; for (const r of R) for (const q in r[k]) o[q] = (o[q] || 0) + r[k][q] / R.length; return o; }; return { tutto: m('tutto'), terra: m('terra') };
  }
  passiDa(F, asp) { return PAS.trova(F, asp, this.p.par.sonoro); }
  async pcm16(id, da, a) { const t = this.p.take[id]; if (!t?.voce) return null; const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', String(Math.max(0, da)), '-t', String(a - da), '-i', t.voce, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-']); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); }
  async attacchi(id, eventi) { const t = this.p.take[id]; return t?.voce && eventi.length ? this.squadra().fai({ op: 'sonoro', fai: 'attacchi', file: t.voce, eventi }) : []; }
  async sonorizza(nome, dati, par) { this.annulla = { annullato: false }; const S = this.p.scene[nome], r = await REG.sonorizza(this, nome, dati, par, (p, t) => this.passo(t, p, nome)); S.musica = [...(S.musica || []).filter(m => !(m.auto && m.gruppo?.startsWith('ai') && !m.tieni)), ...r.agg]; S.proposte = r.proposte; S.luoghi = r.luoghi; S.daMixare = true; const c = {}; for (const a of r.agg) c[a.genere] = (c[a.genere] || 0) + 1; return { conta: c, note: r.note, luoghi: r.luoghi, proposte: r.proposte }; }
  async ambienteNuovo(o) { const x = await REG.creaStrato(this, o); if (!x) throw new Error('non ho un suono adatto: aggiungi una libreria o scegli un altro ambiente'); return x; }
  async riparaAmbiente({ file, video, da, dur, secondi, par, seme = 1, loop = true }) { // da un file, oppure dalla presa diretta saltando le battute
    const t = video && this.p.take[video], d = path.join(this.cache, 'suoni'); await fs.promises.mkdir(d, { recursive: true }); const u = path.join(d, `r-${Date.now().toString(36)}.wav`), f = t ? t.voce : file; if (!f) throw new Error('questa ripresa non ha audio'); const r = await this.squadra().fai({ op: 'sonoro', fai: 'ambiente', file: f, da, dur, secondi, par, seme, loop, uscita: u, allarga: true, vietati: t ? (t.battute || []).map(b => [b.s - .25 - (da || 0), b.e + .35 - (da || 0)]) : [] }); return { ...r, nome: 'Ambiente di ' + (t ? this.p.media[video].nome : path.basename(f)), ricetta: { file: t ? null : f, video, da, dur, par, seme, loop } }; }
  async colpoDi(voce, libId, seme = 1) { const l = this.libreria(), s = libId ? l.d.suoni[libId] : l.scegli(voce, { seme }); if (s) { if (!s.colpi) await this.libSentito(s.id, null); return { file: s.file, nome: s.nome, durata: s.dur, dur: s.dur, lib: s.id, voce: s.voce, tipo: s.tipo, liv: s.liv, picco: s.picco, colpi: s.colpi || [] }; } const d = path.join(this.cache, 'suoni'); await fs.promises.mkdir(d, { recursive: true }); const v = require('../ui/voci.js').per.get(voce); if (!v?.sintesi) return null; const r = await this.squadra().fai({ op: 'sonoro', fai: 'genera', sintesi: v.sintesi, seme, secondi: v.tipo === 'ambiente' ? 20 : 2, uscita: path.join(d, `g-${v.sintesi}-u${seme}-${Date.now().toString(36)}.wav`) }); return { ...r, dur: r.durata, nome: v.nome + ' (generato)', voce, tipo: v.tipo, generato: true, colpi: [] }; }
  /* ---- plugin VST3 ---- */
  async pluginCerca(C = []) { if (!VST.ce()) return { manca: true, L: [] }; const F = await VST.trova(C), L = []; let n = 0; await inParallelo(F, 3, async f => { L.push(...await VST.elenca(f)); this.passoMorbido('Cerco i plugin', ++n / F.length, path.basename(f)); }); return { L: L.filter(x => !x.errore), rotti: L.filter(x => x.errore).map(x => x.nome), cartelle: [...VST.DIR, ...C] }; }
  pluginFinestra(p) { return VST.finestra(p); }
  /* ---- colore ---- */
  chiediOcchi(f, op) { if (!this.occhi) { this.attO = new Map(); this.nO = 0; this.occhi = fork(path.join(__dirname, 'occhi.js'), [], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, stdio: ['ignore', 'ignore', 'pipe', 'ipc'] }); let er = ''; this.occhi.stderr.on('data', d => er = (er + d).slice(-400)); this.occhi.on('message', m => { const a = this.attO.get(m.id); this.attO.delete(m.id); m.ok ? a?.ok(m.r) : a?.no(new Error(m.err)); }); this.occhi.on('exit', () => { for (const a of this.attO.values()) a.no(new Error('analisi delle immagini interrotta ' + er)); this.attO.clear(); this.occhi = null; }); } return new Promise((ok, no) => { const id = ++this.nO; this.attO.set(id, { ok, no }); this.occhi.send({ id, op, f: { w: f.w, h: f.h, rgb: Buffer.from(f.rgb).toString('base64') } }); }); }
  async campiona(v, tempi, ingresso) { // fotogrammi dall'originale con le zone riconosciute
    this.camp ??= new Map(); const W = 192, H = Math.max(2, Math.round(192 * v.altezza / v.larghezza / 2) * 2), out = [];
    for (const t of tempi) { const k = v.id + '|' + t.toFixed(1); let c = this.camp.get(k); if (!c) { const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', Math.max(0, Math.min(v.durata - .1, t)).toFixed(3), '-i', v.file, '-frames:v', '1', '-vf', `scale=${W}:${H}:flags=area:in_color_matrix=${matrice(v)},format=rgb48le`, '-f', 'rawvideo', '-']); const u = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1))); if (u.length < W * H * 3) continue; c = { w: W, h: H, rgb: Float32Array.from(u, x => x / 65535) }; this.camp.set(k, c); if (this.camp.size > 400) this.camp.delete(this.camp.keys().next().value); } out.push(c); }
    const ing = ingresso || BIL.indovina(v, out).k, f = COL.crea({ ingresso: ing }), q = [0, 0, 0];
    for (const c of out) if (!c.cls || c.ing !== ing) { const u = new Uint8Array(c.rgb.length), L = []; for (let i = 0; i < u.length; i += 3) { f(c.rgb[i], c.rgb[i + 1], c.rgb[i + 2], q); u[i] = q[0] * 255; u[i + 1] = q[1] * 255; u[i + 2] = q[2] * 255; L.push(u[i + 1]); } L.sort((a, b) => a - b); const g = 200 / Math.max(40, L[L.length * .9 | 0]); for (let i = 0; i < u.length; i++) u[i] = Math.min(255, u[i] * g); const r = await this.chiediOcchi({ w: W, h: H, rgb: u }); c.cls = new Uint8Array(Buffer.from(r.cls, 'base64')); c.emb = r.emb; c.ing = ing; }
    return { fr: out.map(c => ({ w: c.w, h: c.h, rgb: c.rgb, cls: c.cls })), ing, emb: out.length ? out[0].emb.map((_, i) => out.reduce((s, c) => s + c.emb[i], 0) / out.length) : [] };
  }
  /* o: {scene:[nomi], ids:[clip o null], rif: id clip, bersaglio: salvataggio, look, par, tieniLook}
     Ogni ripresa riceve una correzione propria: cosi' clip girate con luci diverse arrivano allo stesso risultato. */
  async coloreAI(o) {
    this.annulla = { annullato: false }; const P = this.p, par = { ...P.par.colore, ...o.par }, sq = this.squadra(), ris = []; let fatte = 0; const conta = o.scene.reduce((s, n) => s + (P.scene[n]?.clip.length || 0) + (P.scene[n]?.sopra || []).filter(x => x.tipo === 'video').length, 0) || 1;
    for (const nome of o.scene) {
      const S = P.scene[nome]; if (!S) continue; const tutte = [...S.clip, ...(S.sopra || []).filter(x => x.tipo === 'video')], C = tutte.filter(c => (!o.ids || o.ids.includes(c.id)) && !c.coloreBlocco); if (!C.length) continue;
      const gr = new Map(); for (const c of tutte) { const k = par.dentroTake ? c.id : c.video; (gr.get(k) || gr.set(k, []).get(k)).push(c); } const serve = new Set(C.map(c => par.dentroTake ? c.id : c.video)), rc = o.rif && tutte.find(c => c.id === o.rif), kr = rc && (par.dentroTake ? rc.id : rc.video);
      const inf = new Map(); for (const [k, L] of gr) { const v = P.media[L[0].video], tp = []; for (const c of L) { const d = (c.a ?? c.da + c.dur * (c.vel || 1)) - c.da; for (const q of L.length > 3 ? [.5] : L.length > 1 ? [.25, .75] : [.12, .37, .62, .87]) tp.push(c.da + d * q); } const ing = L.find(c => c.colore?.ingresso && c.colore.ingressoMio)?.colore.ingresso; inf.set(k, { L, v, d: tp.reduce((s, _, i) => s, 0) + L.reduce((s, c) => s + T.dur({ ...c, a: c.a ?? c.da + c.dur }), 0), ...await this.campiona(v, tp.slice(0, 6), ing) }); this.passo('Guardo le inquadrature', fatte / conta, v.nome); }
      // ripresa di riferimento: quella scelta, altrimenti la piu' pulita con volti ben visibili
      let T0 = o.bersaglio, kR = null; if (!T0) { const pr = await Promise.all([...inf].map(async ([k, i]) => [k, await sq.fai({ op: 'colore', fai: 'prepara', fr: i.fr, ingresso: i.ing, par, base: kr === k ? { ...COL.BASE, ...rc.colore?.base } : null })])); const voto = ([k, r]) => k === kr ? 1e9 : (this.tipo(inf.get(k).v) === 'dettaglio' ? -.8 : 0) + Math.min(1, r.parte.pelle / .04) * 2 + Math.min(1, inf.get(k).d / 15) - Math.abs(r.base.esposizione) * .8 - Math.hypot(r.base.temperatura, r.base.tinta) / 60; pr.sort((a, b) => voto(b) - voto(a)); const [k, r] = pr[0]; kR = k; T0 = { T: r.T, parte: r.parte, emb: inf.get(k).emb, base: r.base }; }
      const rifL = rc ? rc.colore?.look : null; await Promise.all([...inf].filter(([k]) => serve.has(k)).map(async ([k, i]) => {
        let r; if (k === kR) r = { base: T0.base, prima: 0, dopo: 0, rif: true }; else r = await sq.fai({ op: 'colore', fai: 'verso', fr: i.fr, ingresso: i.ing, T: T0.T, parteT: T0.parte, par, sim: BIL.simile(i.emb, T0.emb) * (o.bersaglio ? .6 : 1) });
        for (const c of i.L) if (C.includes(c)) { const v = COL.completa(c.colore), L = o.look || (o.tieniLook ? v.look : rifL) || v.look; c.colore = { ...v, ingresso: i.ing, base: r.base, look: JSON.parse(JSON.stringify(L)), ai: { prima: r.prima, dopo: r.dopo, rif: !!r.rif } }; fatte++; } ris.push({ scena: nome, video: i.v.id, prima: r.prima, dopo: r.dopo, rif: !!r.rif }); this.passo('Abbino i colori', fatte / conta, i.v.nome); }));
      S.coloreRif = kR;
    }
    return ris;
  }
  async bersaglioDi(nome, id) { const S = this.p.scene[nome], c = [...S.clip, ...(S.sopra || [])].find(c => c.id === id), v = this.p.media[c.video], col = COL.completa(c.colore), d = (c.a ?? c.da + c.dur) - c.da, i = await this.campiona(v, [.2, .5, .8].map(q => c.da + d * q), c.colore?.ingresso); const r = await this.squadra().fai({ op: 'colore', fai: 'prepara', fr: i.fr, ingresso: i.ing, base: col.base }); return { T: r.T, parte: r.parte, emb: i.emb }; }
  async bersaglioImmagine(file) { const W = 192, b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-i', file, '-frames:v', '1', '-vf', `scale=${W}:-2:flags=area,format=rgb24`, '-f', 'rawvideo', '-']), H = Math.floor(b.length / W / 3), r = await this.chiediOcchi({ w: W, h: H, rgb: b }), fr = [{ w: W, h: H, rgb: Float32Array.from(b, x => x / 255), cls: new Uint8Array(Buffer.from(r.cls, 'base64')) }]; const q = await this.squadra().fai({ op: 'colore', fai: 'prepara', fr, ingresso: 'rec709', base: COL.BASE }); return { T: q.T, parte: q.parte, emb: r.emb }; }
  async immagine(file) { const d = path.join(this.cache, 'immagini'); await fs.promises.mkdir(d, { recursive: true }); const f = path.join(d, crypto.createHash('sha1').update(file).digest('hex').slice(0, 14) + '.png'); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', file, '-frames:v', '1', '-vf', "scale='min(3840,iw)':-1,format=rgba", f]); return f; }
  async assaggio(id) { const m = this.p.media[id], f = path.join(this.dir(m), 'assaggio2.wav'); if (!await esiste(f)) { const b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', String(Math.max(0, m.durata / 2 - 10)), '-t', '20', '-i', m.file, '-map', '0:a:0', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-']); await fs.promises.writeFile(f, mix.wav(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))))); } return f; }
  async stabilizza(id) { // sull'originale, una volta per ripresa
    const m = this.p.media[id], d = this.dir(m), f = path.join(d, 'stabile.mov'), q = path.join(d, 'stabile-leggera.mp4'); this.annulla = { annullato: false };
    if (!await esiste(f)) { this.passo('Studio i movimenti', .1, m.nome); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', m.file, '-map', '0:v:0', '-vf', 'vidstabdetect=shakiness=6:accuracy=12:result=mosse.trf', '-f', 'null', '-'], { cwd: d, segnale: this.annulla }); this.passo('Stabilizzo', .5, m.nome); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', m.file, '-map', '0:v:0', '-vf', 'vidstabtransform=input=mosse.trf:smoothing=20:interpol=bicubic:optzoom=1', '-c:v', 'libx264', '-preset', 'fast', '-crf', '10', '-pix_fmt', 'yuv420p10le', 'parte.mov'], { cwd: d, segnale: this.annulla }); await fs.promises.rename(path.join(d, 'parte.mov'), f); }
    if (!await esiste(q)) await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', f, '-vf', `scale='min(1280,iw)':-2:in_color_matrix=${matrice(m)}:out_color_matrix=bt709:out_range=tv,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-g', '12', '-bf', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', q]); m.stab = f; m.stabProxy = q;
  }
  async persona(id) { // la sagoma delle persone in tutta la ripresa, rifinita sui contorni dell'immagine
    const m = this.p.media[id], d = this.dir(m), f = path.join(d, 'persona2.mp4'), q = path.join(d, 'persona2-leggera.mp4'), N = 512; this.annulla = { annullato: false }; if (!await esiste(f) || !await esiste(q)) { const W = 960, H = Math.round(W * m.altezza / m.larghezza / 2) * 2, k = Math.max(m.larghezza, m.altezza), aw = Math.round(N * m.larghezza / k), ah = Math.round(N * m.altezza / k), { spawn } = require('child_process'), fps = String(m.fps), tot = Math.ceil(m.durata * m.fps);
      const a = spawn(FFMPEG, ['-v', 'error', '-nostdin', '-i', m.proxy, '-vf', `scale=${aw}:${ah}:flags=area,pad=${N}:${N}:(ow-iw)/2:(oh-ih)/2:0x7f7f7f,format=rgb24`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { windowsHide: true }), b = spawn(FFMPEG, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${N}x${N}`, '-r', fps, '-i', '-', '-vf', `crop=${aw}:${ah},scale=${W}:${H}:flags=bicubic:in_range=pc:out_range=tv,format=yuv420p`, '-r', fps, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', '12', '-bf', '0', f + '.parte.mp4'], { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true }); let er = ''; b.stderr.on('data', x => er = (er + x).slice(-600)); b.stdin.on('error', () => {}); const fine = new Promise((ok, no) => { b.on('close', c => c ? no(new Error('sagoma: ' + er)) : ok()); b.on('error', no); }); fine.catch(() => {}); this.annulla.ferma = () => { a.kill(); b.kill(); };
      const L = N * N * 3, Q = N * N; let buf = Buffer.alloc(0), n = 0, pr = null, or = null; const esce = async (x) => { if (!b.stdin.write(x)) await Promise.race([new Promise(ok => b.stdin.once('drain', ok)), fine]); }, medio = (p, c, d) => { const o = Buffer.alloc(Q); for (let i = 0; i < Q; i++) { const x = (p || c)[i], y = c[i], z = (d || c)[i]; o[i] = x > y ? (y > z ? y : x > z ? z : x) : (x > z ? x : y > z ? z : y); } return o; }; const butta = async (x) => { const r = Buffer.from((await this.chiediOcchi({ w: N, h: N, rgb: x }, 'persone')).m, 'base64'); for (let i = 0; i < r.length; i += Q) { const c = r.subarray(i, i + Q); if (or) await esce(medio(pr, or, c)); pr = or; or = c; } n += x.length / L; this.passo('Ritaglio la persona', n / tot, m.nome); }; for await (const x of a.stdout) { buf = buf.length ? Buffer.concat([buf, x]) : x; while (buf.length >= L * 8) { await butta(buf.subarray(0, L * 8)); buf = buf.subarray(L * 8); } } if (buf.length >= L) await butta(buf.subarray(0, Math.floor(buf.length / L) * L)); if (or) await esce(medio(pr, or, null)); b.stdin.end(); await fine; await fs.promises.rename(f + '.parte.mp4', f);
      const [LW, LH] = String(await esegui(media.FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', m.proxy])).trim().split(',').map(Number); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', m.proxy, '-i', f, '-filter_complex', `[0:v]setpts=N/(${m.fps})/TB[v];[1:v]scale=${LW}:${LH}:flags=bicubic,setsar=1,setpts=N/(${m.fps})/TB[m];[v][m]vstack`, '-r', fps, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-g', '12', '-bf', '0', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', q]); } m.persona = f; m.personaProxy = q;
  }
  async fotogrammi(id, da, a, fps, W) { const m = this.p.media[id], h = Math.round(W * m.altezza / m.larghezza / 2) * 2, b = await esegui(FFMPEG, ['-v', 'error', '-nostdin', '-ss', Math.max(0, da).toFixed(4), '-t', (a - da).toFixed(4), '-i', m.proxy || m.file, '-map', '0:v:0', '-vf', `fps=${fps}:start_time=0,scale=${W}:${h}:flags=area,format=rgba`, '-f', 'rawvideo', '-']); return b.length ? { w: W, h, d: new Uint8Array(b.buffer, b.byteOffset, b.length) } : null; }
  async scriviPng(nome, dati) { const d = path.join(this.cache, 'titoli'); await fs.promises.mkdir(d, { recursive: true }); const f = path.join(d, nome.replace(/[^\w-]/g, '') + '.png'); await fs.promises.writeFile(f, Buffer.from(dati)); return f; }
  resa(dir, q) { return new Resa({ W: q.larghezza, H: q.altezza, fps: q.fps, dir, media: id => this.p.media[id], luts: this.lut3d(), segnale: this.annulla }); }
  lut3d() { const o = {}; for (const k in this.p.luts) o[k] = { n: this.p.luts[k].n, d: Float32Array.from(new Float32Array(Uint8Array.from(Buffer.from(this.p.luts[k].d, 'base64')).buffer)) }; return o; }
  aggiungiLut(nome, testo) { const L = COL.leggiCubo(testo), id = 'lut' + Date.now().toString(36); this.p.luts[id] = { nome, n: L.n, d: Buffer.from(L.d.buffer).toString('base64') }; return id; }
  async fotogramma(nome, t, png) { const S = this.p.scene[nome], d = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'monta-')), f = path.join(this.cache, 'fotogramma.png'); try { await this.resa(d, this.sequenza(nome)).fotogramma(T.disponi(S.clip), this.conPng(S, png), t, f); return f; } finally { await fs.promises.rm(d, { recursive: true, force: true }); } }
  conPng(S, png = {}) { return (S.sopra || []).filter(o => o.tipo === 'video' || png[o.id]).sort((a, b) => (a.tr || 1) - (b.tr || 1)).map(o => ({ ...o, png: png[o.id] })); }
  sequenza(nome) {
    const P = this.p, S = P.scene[nome], v0 = P.media[S.clip[0]?.video]; if (!v0) return null; const conta = {}; for (const c of S.clip) { const f = P.media[c.video].fps; conta[f] = (conta[f] || 0) + 1; }
    const fps = Number(Object.entries(conta).sort((a, b) => b[1] - a[1])[0][0]), W = Math.max(...S.clip.map(c => P.media[c.video].larghezza)), m = S.clip.map(c => P.media[c.video]).find(x => x.larghezza === W);
    return { fps: S.formato?.fps || P.formato?.fps || fps, larghezza: P.formato?.larghezza || W, altezza: P.formato?.altezza || m.altezza };
  }
  sequenze(nomi, { mix: conMix } = {}) {
    const P = this.p, out = []; const clip = (v, da, a) => { const t = P.take[v.id]; return { video: v, da, a, nome: `${t.scena}${t.inquadratura ? ' / ' + t.inquadratura : ''} t${t.take} · ${v.nome}`, audio: (P.sync[v.id] || []).filter(s => s.pos + a > 0 && P.media[s.audio] && !this.incerto(s)).map(s => ({ media: P.media[s.audio], pos: s.pos + (s.deriva || 0) * 1e-6 * (da + a) / 2 })) }; };
    for (const n of nomi) {
      const S = P.scene[n]; if (S?.clip.length) out.push({ nome: `Scena ${n} - premontato`, ...this.sequenza(n), clip: S.clip.map(c => ({ ...clip(P.media[c.video], c.da, c.a), vel: c.vel || 1, trans: c.trans })), sopra: (S.sopra || []).filter(o => o.tipo === 'video').map(o => ({ ...o, video: P.media[o.video] })), mix: conMix ? S.mixFuori || S.mix : null });
      const g = (this.perScena().get(n) || []).slice().sort((a, b) => cmp(P.take[a.id].inquadratura, P.take[b.id].inquadratura) || P.take[a.id].take - P.take[b.id].take);
      if (g.length) out.push({ nome: `Scena ${n} - tutti i take a sync`, fps: g[0].fps, larghezza: g[0].larghezza, altezza: g[0].altezza, clip: g.map(v => clip(v, 0, v.durata)) });
    }
    return out;
  }
  async esporta({ cartella, scene, film, progetto, sincronizzati, sottotitoli, lut, unico, formato = 'h264', png = {}, suono = 'stereo', mixMulti, adm, cuffia }) {
    this.annulla = { annullato: false }; const P = this.p, fatti = [], N = esp.nomeFile, valide = scene.filter(n => P.scene[n]?.clip.length), tit = (n) => /^\d/.test(n) ? `Scena ${n}` : n; await fs.promises.mkdir(cartella, { recursive: true });
    for (const n of valide) if (film || progetto || mixMulti || cuffia) { if (!P.scene[n].mix || P.scene[n].mixFormato !== undefined && P.scene[n].mixFormato !== (P.formatoAudio || 'stereo') || P.scene[n].daMixare || !fs.existsSync(P.scene[n].mix)) { this.passo('Preparo il mix', 0, tit(n)); await this.mixaScena(n); } if (progetto || !unico) { const f = path.join(cartella, N(`${tit(n)} - mix.wav`)); await fs.promises.copyFile(P.scene[n].mix, f); P.scene[n].mixFuori = f; fatti.push(f); } }
    const fm = P.formatoAudio || 'stereo', nf = { '5.1': '5.1', '7.1': '7.1', '5.1.2': '5.1.2', '7.1.4': '7.1.4', atmos: '7.1.2' }[fm]; for (const n of valide) { const S = P.scene[n], cp = async (s, x) => { if (!s) return; const f = path.join(cartella, N(`${tit(n)} - ${x}.wav`)); await fs.promises.copyFile(s, f); fatti.push(f); }; if (mixMulti) await cp(S.mixMulti, 'mix ' + nf); if (cuffia) await cp(S.mixCuffia, 'mix cuffia 3D'); if (adm) { this.passo('Creo il master Atmos', 0, tit(n)); const f = path.join(cartella, N(`${tit(n)} - Atmos ADM.wav`)); await this.mixAtmos(n, f); fatti.push(f); } }
    if (progetto) { const f = path.join(cartella, N(P.nome) + ' - progetto.xml'); await fs.promises.writeFile(f, esp.xml(P.nome, this.sequenze(scene, { mix: true }))); fatti.push(f); }
    if (lut) { const d = path.join(cartella, 'Colore'); await fs.promises.mkdir(d, { recursive: true }); const L = this.lut3d(); for (const n of valide) for (const [i, c] of P.scene[n].clip.entries()) if (c.colore) { const f = path.join(d, N(`${tit(n)} - ${String(i + 1).padStart(3, '0')} - ${P.media[c.video].nome.replace(/\.[^.]+$/, '')}.cube`)); await fs.promises.writeFile(f, COL.testoCubo(COL.cubo(COL.crea(c.colore, L), 33), P.media[c.video].nome)); fatti.push(f); } }
    if (sottotitoli) { let T0 = 0; const tutti = []; for (const n of valide) { const r = this.righe(n); if (!unico && r.length) { const f = path.join(cartella, N(`${tit(n)}.srt`)); await fs.promises.writeFile(f, esp.srt(r)); fatti.push(f); } tutti.push(...r.map(x => ({ ...x, s: x.s + T0, e: x.e + T0 }))); T0 += T.disponi(P.scene[n].clip).tot; } if (unico && tutti.length) { const f = path.join(cartella, N(P.nome) + '.srt'); await fs.promises.writeFile(f, esp.srt(tutti)); fatti.push(f); } }
    if (film && valide.length) {
      const C0 = esp.CODEC[formato] || esp.CODEC.h264, largo = suono !== 'stereo' && fm !== 'stereo', mov = C0.est === '.mov', fonte = (S) => !largo ? S.mix : mov ? S.mixMulti : S.mix51 || S.mixMulti, C = largo && !mov ? { ...C0, a: ['-c:a', 'eac3', '-b:a', '640k'] } : C0, L = []; for (const n of valide) { const q = unico ? { ...this.sequenza(valide[0]) } : this.sequenza(n), D = T.disponi(P.scene[n].clip); L.push({ n, q, D, tot: Math.round(D.tot * q.fps) }); } const somma = L.reduce((s, x) => s + x.tot, 0) || 1; let fatto = 0, uniti = [], suoni = [];
      const radice = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'monta-')); try {
        for (const [j, x] of L.entries()) {
          const dir = path.join(radice, 's' + j); await fs.promises.mkdir(dir); const R = this.resa(dir, x.q), Z = R.pezzi(x.D), So = this.conPng(P.scene[x.n], png), pz = []; await inParallelo(Z, CPU >= 12 ? 3 : CPU >= 6 ? 2 : 1, async (z, i) => { const f = path.join(dir, `p${String(i).padStart(5, '0')}${C.est}`); pz[i] = f; await R.scrivi(z, So, f, [...C.v, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']); fatto += z.n; this.passo('Creo il filmato', fatto / somma * .97, tit(x.n)); });
          const au = path.join(dir, 'suono.wav'); await esegui(FFMPEG, ['-y', '-v', 'error', '-nostdin', '-i', fonte(P.scene[x.n]), '-af', `apad,atrim=end=${(x.tot / x.q.fps).toFixed(6)}`, '-c:a', 'pcm_s24le', au]); uniti.push(...pz); suoni.push(au);
          if (!unico || j === L.length - 1) { const f = path.join(cartella, N(unico ? P.nome : tit(x.n)) + C.est); await esp.unisci(uniti, suoni, f, C, radice, this.annulla); fatti.push(f); uniti = []; suoni = []; }
        } } finally { await fs.promises.rm(radice, { recursive: true, force: true }); } this.passoMorbido('Creo il filmato', 1);
    }
    if (sincronizzati) { const d = path.join(cartella, 'Take a sync'); await fs.promises.mkdir(d, { recursive: true }); const V = this.video().filter(v => scene.includes(P.take[v.id].scena) && P.take[v.id].voce && P.sync[v.id]?.length); for (let i = 0; i < V.length; i++) { const t = P.take[V[i].id], f = path.join(d, N(`${tit(t.scena)} ${t.inquadratura} take ${t.take} - ${V[i].nome.replace(/\.[^.]+$/, '')}.mov`)); await esp.sincronizzato(V[i], t.voce, f); fatti.push(f); this.passo('Creo i take a sync', (i + 1) / V.length, V[i].nome); } }
    return fatti;
  }
  righe(n) { const P = this.p, r = []; for (const p of T.disponi(P.scene[n].clip)) { const c = p.c, v = c.vel || 1; for (const b of P.take[c.video].battute || []) if (b.s >= c.da - .1 && b.e <= c.a + .2 && !b.esclusa) r.push({ s: p.t0 + Math.max(0, b.s - c.da) / v, e: p.t0 + (Math.min(b.e, c.a) - c.da) / v, t: b.t }); } return r; }
  async abbinaDettagli() { // a quale scena somiglia ogni video di dettaglio
    const P = this.p, D = this.video().filter(v => this.tipo(v) === 'dettaglio' && !P.take[v.id].proposta), R = []; if (!D.length) return; const visti = new Set(); for (const v of this.video()) { const t = P.take[v.id], k = t.scena + '|' + t.inquadratura; if (this.tipo(v) !== 'ripresa' || !t.scena || visti.has(k)) continue; visti.add(k); R.push({ s: t.scena, e: (await this.campiona(v, [v.durata / 2])).emb }); }
    let n = 0; for (const v of D) { const e = (await this.campiona(v, [v.durata / 2])).emb, q = R.map(r => ({ s: r.s, k: r.e.reduce((s, x, i) => s + x * e[i], 0) })).sort((a, b) => b.k - a.k)[0]; P.take[v.id].proposta = q ? { scena: q.s, somiglia: q.k } : null; this.passo('Guardo i dettagli', ++n / D.length, v.nome); }
  }
  // dalla Scansione alla timeline. q: {modo:'ai'|'fila', riprese:[id], dettagli:{id:scena}, musica:{id:scena}, dove:'coda'|'salti'}
  carica(q) {
    const P = this.p, nomi = [...new Set(q.riprese.map(id => P.take[id].scena).filter(Boolean))].sort(cmp); for (const n of Object.keys(P.scene)) if (!nomi.includes(n) && !q.tieni) delete P.scene[n];
    for (const n of nomi) { if (P.scene[n]) { P.scene[n].sopra = (P.scene[n].sopra || []).filter(o => !o.auto); P.scene[n].musica = (P.scene[n].musica || []).filter(o => !o.auto); } this.montaScena(n, { modo: q.modo, solo: q.riprese }); } const id = () => 'd' + Math.random().toString(36).slice(2, 9);
    for (const [v, n] of Object.entries(q.dettagli || {})) { const S = P.scene[n] ||= { clip: [], battute: [], alternative: [], note: [], musica: [], sopra: [], daMixare: true }, m = P.media[v]; S.sopra ||= []; if (!m) continue; const D = T.disponi(S.clip), salto = q.dove === 'salti' && D.slice(1).find((p, i) => P.take[p.c.video].inquadratura === P.take[D[i].c.video].inquadratura && !S.sopra.some(o => Math.abs(o.t0 + o.dur / 2 - p.t0) < 2)); const d = Math.min(3, m.durata * .8); if (salto) S.sopra.push({ id: id(), auto: true, tipo: 'video', tr: 1, video: v, da: (m.durata - d) / 2, dur: d, t0: Math.max(0, salto.t0 - d / 2), vel: 1, trasf: { adatta: 'riempi' } }); else S.clip.push({ id: id(), video: v, da: 0, a: m.durata, battute: [], dettaglio: true }); }
    const coda = {}; for (const [a, n] of Object.entries(q.musica || {})) { const S = P.scene[n], m = P.media[a]; if (!S || !m) continue; const mu = this.tipo(m) === 'musica'; S.musica.push({ id: id(), auto: true, genere: mu ? 'musica' : 'ambiente', file: m.file, nome: m.nome, durata: m.durata, inizio: mu ? coda[n] || 0 : 0, da: 0, volume: mu ? -16 : -26, abbassa: mu }); if (mu) coda[n] = (coda[n] || 0) + m.durata; }
    return Object.keys(P.scene);
  }
  async salva(file) { const t = file + '.tmp'; await fs.promises.writeFile(t, JSON.stringify(this.p)); await fs.promises.rename(t, file); }
  async apri(file) { const p = JSON.parse(await fs.promises.readFile(file, 'utf8')); if (!p.media || !p.take) throw new Error('questo file non è un progetto'); this.nuovo(); const base = this.p.par; Object.assign(this.p, p); this.p.par = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, { ...v, ...p.par?.[k] }])); for (const S of Object.values(this.p.scene)) S.sopra ??= []; this.dati.clear(); this.mancanti = []; for (const m of Object.values(this.p.media)) for (const f of m.files) if (!await esiste(f.file)) this.mancanti.push(f.file); return this.p; }
  chiudi() { this.sq?.chiudi(); this.testo?.kill(); this.occhi?.kill(); }
}
const sov = (v, a, pos) => Math.min(a.durata, pos + v.durata) - Math.max(0, pos);
module.exports = { Lavori };
