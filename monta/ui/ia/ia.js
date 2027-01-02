/* IA gratuite di Presa diretta 2.
   Tutto gira dentro l'app, sul computer o sul telefono: niente account, niente costi, niente audio mandato fuori.
   - Strumenti: YAMNet (Google, Apache-2.0) riconosce cassa, rullante, basso, chitarra, piano, voce…
   - Note e accordi: Basic Pitch (Spotify, Apache-2.0) trascrive l'audio in note.
   - Parti suonate: Magenta MusicRNN (Google, Apache-2.0) per batteria e melodie.
   - Pulizia della voce: RNNoise (Xiph, BSD) toglie il rumore e dice dove c'è voce.
   - Montaggio: face-api (MIT) trova i volti e la bocca che si muove in ogni videocamera.
   - Voce più pulita: DeepFilterNet3 (H. Schröter, MIT o Apache-2.0); RNNoise resta come riserva e per sapere dove si canta.
   - Chi parla o canta: LR-ASD (Liao Junhua, MIT) confronta la voce con le labbra. Pesi "AVA".
   - Testo e sottotitoli: Whisper base (OpenAI, MIT). È grande: si scarica solo al primo uso e resta sul dispositivo.
   - Motore delle ultime tre: ONNX Runtime Web (Microsoft, MIT).
   Tutte queste licenze permettono anche la vendita; i testi completi sono in ia/LICENZE.md.
   I modelli sono script nella cartella modelli/: si caricano con <script>, quindi funzionano anche
   offline, dall'app desktop (file://) e nell'anteprima. Se un modello manca, la funzione lancia un
   errore e l'app torna al suo metodo di sempre. */
(() => {
  'use strict';
  const BASE = (document.currentScript?.src || location.href).replace(/[^/]*$/, '');
  const caricati = {};
  const script = nome => caricati[nome] ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = BASE + nome;
    s.onload = ok;
    s.onerror = () => { delete caricati[nome]; s.remove(); ko(new Error('manca ' + nome)); };
    document.head.append(s);
  });
  const pausa = () => new Promise(r => setTimeout(r, 0));

  // I checkpoint Magenta vengono letti da memoria: intercetto solo gli indirizzi "ia-mem/".
  const MEM = {};
  let fetchFatto = false;
  function fetchDaMemoria() {
    if (fetchFatto) return; fetchFatto = true;
    const vero = self.fetch.bind(self);
    self.fetch = (u, o) => {
      const s = typeof u === 'string' ? u : u?.url || '';
      const k = s.indexOf('ia-mem/');
      if (k < 0) return vero(u, o);
      const r = MEM[s.slice(k)];
      return Promise.resolve(r ? new Response(r instanceof ArrayBuffer ? r : JSON.stringify(r)) : new Response('', { status: 404 }));
    };
  }
  // TensorFlow.js con la scheda grafica se c'è, altrimenti con il processore.
  let motoriP = null;
  const motori = () => motoriP ??= (async () => {
    fetchDaMemoria(); // Magenta si tiene una copia di fetch quando si carica: il filtro va messo prima
    await script('motori.js');
    const M = self.IAmotori;
    // senza "pack" le reti danno gli stessi risultati della CPU su tutte le schede grafiche (con pack Basic Pitch sbaglia le note)
    M.tf.env().set('WEBGL_PACK', false);
    try { if (!(await M.tf.setBackend('webgl'))) throw 0; } catch { await M.tf.setBackend('cpu'); }
    await M.tf.ready();
    return M;
  })().catch(e => { motoriP = null; throw e; });

  // Un modello impacchettato: descrizione + pesi in base64.
  async function modello(nome) {
    await script('modelli/' + nome + '.js');
    const m = self.IA_MODELLI?.[nome];
    if (!m) throw new Error('modello ' + nome + ' vuoto');
    if (!m.buf) {
      const s = atob(m.bin), u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      m.buf = u.buffer; m.bin = '';
    }
    return m;
  }
  // Alcune schede grafiche (e i driver software) fanno calcoli sbagliati con certe reti: ogni modello
  // fa una prova con risposta nota e, se la scheda sbaglia, si passa al processore (più lento ma esatto).
  async function controlla(M, nome, prova) {
    if (M.tf.getBackend() === 'cpu') return;
    let ok = false;
    try { ok = await prova(); } catch (e) { console.warn(e); }
    if (!ok) { console.warn('IA: la scheda grafica sbaglia con ' + nome + ', uso il processore'); await M.tf.setBackend('cpu'); await M.tf.ready(); }
  }
  const grafo = async (M, m) => M.tf.loadGraphModel(M.tf.io.fromMemory({
    modelTopology: m.topology, weightSpecs: m.specs, weightData: m.buf,
    format: m.format, signature: m.signature, userDefinedMetadata: m.userDefinedMetadata,
  }));

  // Cambia frequenza di campionamento (con il filtro del browser quando c'è).
  async function ricampiona(x, da, a) {
    if (da === a) return x;
    const n = Math.max(1, Math.round(x.length * a / da));
    try {
      const c = new OfflineAudioContext(1, n, a), b = c.createBuffer(1, x.length, da);
      b.copyToChannel(x, 0);
      const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start();
      return (await c.startRendering()).getChannelData(0);
    } catch {
      const y = new Float32Array(n), r = da / a;
      for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; y[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; }
      return y;
    }
  }

  // ---------- Strumenti: YAMNet ----------
  // Classi di AudioSet raggruppate negli strumenti che il mix automatico conosce.
  const GRUPPI = [
    ['kick', /^(Bass drum|Kick drum)$/],
    ['snare', /^(Snare drum|Rimshot|Drum roll)$/],
    ['hat', /^(Hi-hat|Cymbal|Crash cymbal|Ride cymbal)$/],
    ['drums', /^(Drum kit|Drum|Drum machine|Percussion|Tabla|Timpani|Tambourine|Bongo|Conga)$/],
    ['bass', /^(Bass guitar|Double bass)$/],
    ['gtr', /^(Guitar|Electric guitar|Acoustic guitar|Steel guitar, slide guitar|Strum|Plucked string instrument|Banjo|Mandolin|Ukulele|Sitar|Tapping \(guitar technique\))$/],
    ['keys', /^(Piano|Electric piano|Keyboard \(musical\)|Organ|Electronic organ|Hammond organ|Synthesizer|Sampler|Harpsichord|Accordion|Vibraphone|Marimba, xylophone|Glockenspiel)$/],
    ['vox', /^(Singing|Male singing|Female singing|Child singing|Choir|Vocal music|A capella|Rapping|Humming|Yodeling|Chant|Speech|Male speech, man speaking|Female speech, woman speaking|Narration, monologue|Whistling|Beatboxing)$/],
  ];
  // YAMNet gira con MediaPipe Audio. Il suo WebAssembly è dentro uno script (mediapipe/audio_wasm.js)
  // e passa da un indirizzo blob:, così niente scaricamenti dalla rete e funziona anche da file://.
  let yamP = null;
  const yamnet = () => yamP ??= (async () => {
    const m = await modello('strumenti');
    await script('audio.js'); await script('mediapipe/audio_wasm.js');
    const s = atob(self.IA_WASM_AUDIO), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    self.IA_WASM_AUDIO = '';
    const fs = { wasmLoaderPath: BASE + 'mediapipe/audio_wasm_internal.js', wasmBinaryPath: URL.createObjectURL(new Blob([u], { type: 'application/wasm' })) };
    const c = await self.IAaudio.AudioClassifier.createFromOptions(fs, { baseOptions: { modelAssetBuffer: new Uint8Array(m.buf) }, maxResults: -1 });
    const idx = GRUPPI.map(([k, re]) => [k, m.classi.map((n, i) => re.test(n) ? i : -1).filter(i => i >= 0)]);
    return { c, idx, n: m.classi.length };
  })().catch(e => { yamP = null; throw e; });

  async function strumenti(x, rate) {
    const { c, idx, n } = await yamnet(), y = await ricampiona(x, rate, 16000);
    let mx = 0; for (const v of y) mx = Math.max(mx, Math.abs(v));
    if (mx < 1e-4) return null;
    // media dei punteggi su tutti i pezzi da circa un secondo
    const p = new Float32Array(n), R = c.classify(y, 16000);
    let k = 0;
    for (const r of R) { const cat = r.classifications?.[0]?.categories || []; for (const q of cat) p[q.index] += q.score; k++; }
    if (!k) return null;
    for (let i = 0; i < n; i++) p[i] /= k;
    const tot = idx.map(([g, I]) => [g, I.reduce((a, i) => Math.max(a, p[i]), 0)]).sort((a, b) => b[1] - a[1]);
    const somma = tot.reduce((a, x) => a + x[1], 0) || 1;
    return { inst: tot[0][0], conf: tot[0][1] / somma, forza: tot[0][1], tutti: tot };
  }

  // Tutto quello che YAMNet sente (521 suoni): un elenco per ogni finestra di circa un secondo e la media sul pezzo.
  async function ascolta(x, rate, minimo = .03) {
    const { c, n } = await yamnet(), y = await ricampiona(x, rate, 16000), K = (self.IA_MODELLI.strumenti).classi; let mx = 0; for (const v of y) mx = Math.max(mx, Math.abs(v)); if (mx < 1e-4) return { finestre: [], media: [] };
    const k = Math.min(12, .5 / mx), R = c.classify(k > 1 ? y.map(v => v * k) : y, 16000), p = new Float32Array(n), fin = []; for (const r of R) { const cat = r.classifications?.[0]?.categories || [], L = []; for (const q of cat) { p[q.index] += q.score / R.length; if (q.score > minimo) L.push([q.index, K[q.index], q.score]); } fin.push({ t: (r.timestampMs || 0) / 1000, L: L.sort((a, b) => b[2] - a[2]).slice(0, 15) }); }
    return { finestre: fin, media: [...p].map((v, i) => [i, K[i], v]).filter(q => q[2] > .02).sort((a, b) => b[2] - a[2]).slice(0, 15) };
  }

  // ---------- Note: Basic Pitch ----------
  let bpP = null;
  const basicPitch = () => bpP ??= (async () => {
    const M = await motori(), m = await modello('basic-pitch'), bp = new M.BasicPitch(await grafo(M, m));
    await controlla(M, 'Basic Pitch', async () => {
      const x = new Float32Array(22050); for (let i = 0; i < x.length; i++) x[i] = Math.sin(2 * Math.PI * 440 * i / 22050) * 0.3;
      let F = null; M.tf.engine().startScope();
      try { await bp.evaluateModel(x, f => { F ??= f; }, () => {}); } finally { M.tf.engine().endScope(); }
      const fr = F?.[Math.min(20, (F?.length || 1) - 1)] || [];
      return fr.indexOf(Math.max(...fr)) === 48; // La 440 Hz = nota 69 = indice 48
    });
    return { M, bp };
  })().catch(e => { bpP = null; throw e; });

  // Restituisce le note: s inizio, d durata (secondi), p nota MIDI, a intensità 0-1.
  async function note(x, rate, prog, segnale) {
    const { M, bp } = await basicPitch(), y = await ricampiona(x, rate, 22050), F = [], O = [], C = [];
    M.tf.engine().startScope();
    try {
      await bp.evaluateModel(y, (f, o, c) => { F.push(...f); O.push(...o); C.push(...c); }, p => {
        if (segnale?.aborted) throw new Error('interrotto');
        prog?.(p);
      });
    } finally { M.tf.engine().endScope(); }
    const ev = M.noteFramesToTime(M.addPitchBendsToNoteEvents(C, M.outputToNotesPoly(F, O, 0.5, 0.3, 5)));
    return ev.map(n => ({ s: n.startTimeSeconds, d: n.durationSeconds, p: n.pitchMidi, a: n.amplitude }));
  }

  // ---------- Reti ONNX: girano in un Worker ----------
  const sgonfia = async b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
  let cervP = null, cervN = 0;
  const cervello = () => cervP ??= (async () => {
    await script('onnx.js');
    const O = self.IA_ONNX, att = new Map();
    const w = new Worker(URL.createObjectURL(new Blob([O.js], { type: 'text/javascript' })));
    const c = { reti: {}, chiudi(e) { c.morto = e || new Error('interrotto'); w.terminate(); cervP = null; for (const a of att.values()) a.ko(e || new Error('interrotto')); att.clear(); },
      chiama: (op, a, tr, su, segnale) => new Promise((ok, ko) => { if (c.morto) return ko(c.morto); if (segnale?.aborted) return ko(new Error('interrotto')); const id = ++cervN, stop = () => c.chiudi(); segnale?.addEventListener('abort', stop, { once: true }); const via = f => x => { segnale?.removeEventListener('abort', stop); f(x); }; att.set(id, { ok: via(ok), ko: via(ko), su }); w.postMessage({ id, op, a }, tr || []); }) };
    w.onmessage = e => { const m = e.data, a = att.get(m.id); if (!a) return; if (m.ok) { att.delete(m.id); a.ok(m.r); } else if (m.err != null) { att.delete(m.id); a.ko(new Error(m.err)); } else a.su?.(m); };
    w.onerror = e => c.chiudi(new Error(e.message || 'motore delle reti fermo'));
    const wasm = await sgonfia(O.wasm);
    await c.chiama('avvia', { mjs: O.mjs, wasm }, [wasm]);
    return c;
  })().catch(e => { cervP = null; throw e; });
  // Carica le reti di un modello piccolo (script in modelli/).
  async function reti(nome) {
    const c = await cervello();
    await (c.reti[nome] ??= (async () => { await script('modelli/' + nome + '.js'); const M = self.IA_MODELLI[nome].reti; for (const k in M) { const buf = await sgonfia(M[k]); await c.chiama('rete', { nome: k, buf }, [buf]); } })().catch(e => { delete c.reti[nome]; throw e; }));
    return c;
  }

  // ---------- Pulizia della voce: DeepFilterNet3, con RNNoise di riserva ----------
  let rnP = null;
  const rnnoise = () => rnP ??= (async () => {
    await script('pulizia.js');
    return await self.IApulizia.createRNNoise();
  })().catch(e => { rnP = null; throw e; });

  // y: voce senza rumore alla stessa frequenza; vad: per ogni 10 ms quanto è probabile che ci sia voce (0-1).
  async function pulisci(x, rate, prog, segnale) {
    const r = await rnPulisci(x, rate, p => prog?.(p * .3));
    try { const c = await reti('voce'), a = Float32Array.from(await ricampiona(x, rate, 48000)), y = await c.chiama('voce', { x: a }, [a.buffer], m => m.p != null && prog?.(.3 + .7 * m.p), segnale); return { y: await ricampiona(y, 48000, rate), vad: r.vad, rete: 'DeepFilterNet' }; }
    catch (e) { if (segnale?.aborted) throw e; console.warn('DeepFilterNet non usata:', e.message); return { ...r, rete: 'RNNoise' }; }
  }
  async function rnPulisci(x, rate, prog) {
    const R = 48000, N = 480, M = await rnnoise(), y = await ricampiona(x, rate, R);
    const st = M._rnnoise_create(0), p = M._malloc(N * 4), out = new Float32Array(y.length), v = new Float32Array(Math.ceil(y.length / N));
    try {
      for (let i = 0, f = 0; i < y.length; i += N, f++) {
        let h = M.HEAPF32.subarray(p >> 2, (p >> 2) + N);
        for (let k = 0; k < N; k++) h[k] = (y[i + k] || 0) * 32768;
        v[f] = M._rnnoise_process_frame(st, p, p);
        h = M.HEAPF32.subarray(p >> 2, (p >> 2) + N);
        for (let k = 0; k < N && i + k < y.length; k++) out[i + k] = h[k] / 32768;
        if (f % 400 === 399) { prog?.(i / y.length); await pausa(); }
      }
    } finally { M._rnnoise_destroy(st); M._free(p); }
    // la voce cantata ha pause brevi: allargo un po' le zone di voce
    const vad = new Float32Array(v.length);
    for (let f = 0; f < v.length; f++) { let m = 0; for (let k = Math.max(0, f - 6); k <= Math.min(v.length - 1, f + 6); k++) m = Math.max(m, v[k]); vad[f] = m; }
    return { y: await ricampiona(out, R, rate), vad };
  }

  // ---------- Volti: face-api ----------
  let faP = null;
  const faceapi = () => faP ??= (async () => {
    const M = await motori(), [a, b] = await Promise.all([modello('volti'), modello('bocca')]), f = M.faceapi;
    f.nets.tinyFaceDetector.loadFromWeightMap(M.tf.io.decodeWeights(a.buf, a.specs));
    f.nets.faceLandmark68TinyNet.loadFromWeightMap(M.tf.io.decodeWeights(b.buf, b.specs));
    await controlla(M, 'face-api', async () => {
      const c = document.createElement('canvas'); c.width = 160; c.height = 120;
      const g = c.getContext('2d'); g.fillStyle = '#777'; g.fillRect(0, 0, 160, 120);
      return (await f.detectAllFaces(c, new f.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 }))).length === 0; // un'immagine grigia non ha volti
    });
    return f;
  })().catch(e => { faP = null; throw e; });

  // Il rilevatore non vede i primi piani stretti: se non trova nessuno riprova con l'immagine rimpicciolita al centro di un fondo grigio.
  const largo = document.createElement('canvas');
  async function cerca(f, cv, opz, punti) {
    const vai = c => punti ? f.detectAllFaces(c, opz).withFaceLandmarks(true) : f.detectAllFaces(c, opz);
    let D = await vai(cv), W = cv.width, H = cv.height;
    const box = d => punti ? d.detection.box : d, pts = d => punti ? d.landmarks.positions.map(p => ({ x: p.x, y: p.y })) : null;
    if (D.length) return [...D].map(d => { const b = box(d).box || box(d); return { b: { x: b.x, y: b.y, width: b.width, height: b.height }, p: pts(d) }; });
    largo.width = W; largo.height = H; const g = largo.getContext('2d', { willReadFrequently: true }); g.fillStyle = 'rgb(110,110,110)'; g.fillRect(0, 0, W, H); g.drawImage(cv, W / 4, H / 4, W / 2, H / 2);
    D = await vai(largo); const q = (x, L) => (x - L / 4) * 2;
    return [...D].map(d => { const b = box(d).box || box(d); return { b: { x: q(b.x, W), y: q(b.y, H), width: b.width * 2, height: b.height * 2 }, p: pts(d)?.map(p => ({ x: q(p.x, W), y: q(p.y, H) })) }; });
  }

  // Per ogni istante: i volti visti, con grandezza (s, parte dell'immagine) e apertura della bocca (m).
  async function volti(src, tempi, prog, segnale) {
    const f = await faceapi(), v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.src = src;
    await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = () => ko(new Error('video illeggibile')); setTimeout(ok, 8000); });
    const W = 320, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), opz = new f.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }), out = [];
    try {
      for (let i = 0; i < tempi.length; i++) {
        if (segnale?.aborted) throw new Error('interrotto');
        const t = Math.max(0, Math.min(tempi[i], (v.duration || 1e9) - 0.05));
        if (Math.abs(v.currentTime - t) > 0.01) await new Promise(ok => { const z = setTimeout(ok, 3000); v.onseeked = () => { clearTimeout(z); ok(); }; v.currentTime = t; });
        if (!v.videoWidth) { out.push([]); continue; }
        cv.width = W; cv.height = Math.round(W * v.videoHeight / v.videoWidth);
        g.drawImage(v, 0, 0, cv.width, cv.height);
        const D = await cerca(f, cv, opz, true);
        out.push(D.map(d => {
          const b = d.b, P = d.p, h = b.height || 1, W2 = cv.width, H2 = cv.height;
          return { x: (b.x + b.width / 2) / W2, y: (b.y + b.height / 2) / H2, s: Math.min(1, b.width * b.height / (W2 * H2)), m: Math.hypot(P[62].x - P[66].x, P[62].y - P[66].y) / h };
        }));
        prog?.((i + 1) / tempi.length);
      }
    } finally { v.removeAttribute('src'); v.load(); }
    return out;
  }

  // ---------- Chi parla o canta: LR-ASD ----------
  // Per ogni finestra (secondi nel video, con la sua voce a 16 kHz) guarda 2 secondi di video e dice, per i tre volti più grandi,
  // quanto le labbra seguono la voce: p da 0 a 1. Restituisce [{t, v:[{x, y, s, p}]}].
  async function parlante(src, fin, prog, segnale, max = 1e9) {
    const c = await reti('parlante'), f = await faceapi(), v = document.createElement('video'), N = 50, out = [], t0 = performance.now();
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
    await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = () => ko(new Error('video illeggibile')); setTimeout(ok, 8000); });
    const pic = document.createElement('canvas'), pg = pic.getContext('2d', { willReadFrequently: true }), boc = document.createElement('canvas'), bg = boc.getContext('2d', { willReadFrequently: true }), opz = new f.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.3 });
    boc.width = boc.height = 112;
    try {
      for (let i = 0; i < fin.length; i++) {
        if (segnale?.aborted) throw new Error('interrotto');
        if (performance.now() - t0 > max) break; // computer lento: bastano le finestre già viste
        const { t, x } = fin[i], F = [];
        await new Promise(ok => { const z = setTimeout(ok, 4000); v.onseeked = () => { clearTimeout(z); ok(); }; v.currentTime = Math.max(0, t); });
        const vw = v.videoWidth, vh = v.videoHeight; if (!vw) continue;
        const W = Math.min(960, vw), H = Math.round(W * vh / vw);
        // fotogrammi: si lascia scorrere il video (saltare da un punto all'altro sarebbe molto più lento)
        await new Promise(ok => {
          const fine = () => { clearTimeout(z); v.pause(); ok(); }, z = setTimeout(fine, 6000);
          const presa = mt => { if (mt >= t - .05) F.push([mt - t, createImageBitmap(v, { resizeWidth: W, resizeHeight: H })]); if (mt - t >= N / 25 || v.ended) fine(); else prossimo(); };
          const prossimo = () => v.requestVideoFrameCallback ? v.requestVideoFrameCallback((_, m) => presa(m.mediaTime)) : setTimeout(() => presa(v.currentTime), 33);
          prossimo(); v.play().catch(fine);
        });
        for (const q of F) q[1] = await q[1].catch(() => null);
        const B = F.filter(q => q[1]); if (B.length < 12) { for (const q of B) q[1].close(); continue; }
        // volti in 4 punti della finestra, poi si segue ognuno per vicinanza (il volto si ritaglia intero, come nell'addestramento)
        pic.width = Math.min(640, W); pic.height = Math.round(pic.width * H / W); const tr = [];
        for (let z = 0; z < 4; z++) { const k = Math.round(z * (B.length - 1) / 3); pg.drawImage(B[k][1], 0, 0, pic.width, pic.height); const D = await cerca(f, pic, opz), q = pic.width; for (const d of D) { const b = d.b, n = { k, x: (b.x + b.width / 2) / q * W, y: (b.y + b.height / 2) / q * W, r: Math.max(b.width, b.height) / 2 / q * W }; const a = tr.find(a => a.at(-1).k < k && Math.hypot(a.at(-1).x - n.x, a.at(-1).y - n.y) < n.r * 1.2); if (a) a.push(n); else tr.push([n]); } }
        const L = tr.filter(a => a.length >= 2).sort((a, b) => b[0].r * b.length - a[0].r * a.length).slice(0, 3), ris = [];
        for (const a of L) { const im = new Uint8Array(N * 112 * 112);
          for (let n = 0; n < N; n++) { let j = 0; while (j < B.length - 1 && Math.abs(B[j + 1][0] - n / 25) < Math.abs(B[j][0] - n / 25)) j++; let p = a[0], q = a.at(-1); for (let u = 0; u < a.length - 1; u++) if (a[u].k <= j && a[u + 1].k >= j) { p = a[u]; q = a[u + 1]; } const w = q.k > p.k ? Math.max(0, Math.min(1, (j - p.k) / (q.k - p.k))) : 0, m = (a, b) => a + (b - a) * w, r = m(p.r, q.r), cx = m(p.x, q.x), cy = m(p.y, q.y);
            bg.fillStyle = 'rgb(110,110,110)'; bg.fillRect(0, 0, 112, 112); bg.drawImage(B[j][1], cx - r, cy - r, 2 * r, 2 * r, 0, 0, 112, 112); const d = bg.getImageData(0, 0, 112, 112).data; for (let u = 0, o = n * 12544; u < 12544; u++) im[o + u] = .299 * d[u * 4] + .587 * d[u * 4 + 1] + .114 * d[u * 4 + 2]; }
          const sc = await c.chiama('parlante', { x: Float32Array.from(x), v: im, n: N }, [im.buffer], null, segnale); let p = 0; for (const z of sc) p += 1 / (1 + Math.exp(-z)); ris.push({ x: a[0].x / W, y: a[0].y / H, s: Math.min(1, 4 * a[0].r ** 2 / (W * H)), p: p / sc.length, sc: segnale?.prova ? [...sc] : undefined }); }
        for (const q of B) q[1].close(); out.push({ t, v: ris }); prog?.((i + 1) / fin.length);
      }
    } finally { v.pause(); v.removeAttribute('src'); v.load(); }
    return out;
  }

  // ---------- Testo: Whisper ----------
  // I file (107 MB) stanno accanto all'app sul sito; l'app per computer li prende dallo stesso sito. Restano salvati nel dispositivo.
  const GR = { 'testo-ascolto.onnx': ['0b8fb1304b6109976038efff5ace81720e00386f3ff6b54ee8c75291ca0a1e11', 29120534], 'testo-scrittura.onnx': ['55781443df634071f4ae3e385d1e9c43a99802935be9788dc0cc3fe38c42d38a', 77563205], 'testo-parole.json': ['5dcd686687bb0d82075718b28fb8083fe2b1853c4c7f335295d6c6e6b93ce400', 677068] }, SITO = 'https://fedesarc.github.io/le-mie-app/presa-diretta/';
  const dbP = () => new Promise((ok, ko) => { const r = indexedDB.open('presa-diretta-ia', 1); r.onupgradeneeded = () => r.result.createObjectStore('file'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const db = async (m, f) => { const d = await dbP(); try { return await new Promise((ok, ko) => { const t = d.transaction('file', m), r = f(t.objectStore('file')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ko(t.error); }); } finally { d.close(); } };
  const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
  const testoPronto = async () => { try { const k = await db('readonly', s => s.getAllKeys()); return Object.entries(GR).every(([n, h]) => k.includes(n + '#' + h[0])); } catch { return false; } };
  async function grande(nome, su, segnale) {
    const [h, dim] = GR[nome], k = nome + '#' + h; try { const b = await db('readonly', s => s.get(k)); if (b?.byteLength === dim) { su(dim); return b; } } catch {}
    const base = /^https?:$/.test(location.protocol) ? BASE.replace(/ia\/$/, '') : SITO, r = await fetch(base + 'modelli-grandi/' + nome, { signal: segnale }); if (!r.ok) throw new Error('modello non disponibile (' + r.status + ')');
    const u = new Uint8Array(dim), rd = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; if (n + value.length > dim) throw new Error('file più grande del previsto'); u.set(value, n); n += value.length; su(n); }
    if (n !== dim || await sha(u) !== h) throw new Error('file arrivato rovinato, riprova'); // ogni file si controlla con la sua impronta
    try { await db('readwrite', s => s.put(u.buffer, k)); } catch (e) { console.warn('modello non salvato:', e?.message); }
    return u.buffer;
  }
  // x: audio mono; lingua: codice o null (la riconosce). su({p, m}) avanzamento, frase({s, e, t}) una frase alla volta.
  async function trascrivi(x, rate, lingua, su, frase, segnale) {
    const c = await cervello();
    await (c.reti.testo ??= (async () => { const tot = Object.values(GR).reduce((a, g) => a + g[1], 0), g = []; let fatto = 0;
      for (const n in GR) { g.push(await grande(n, q => su({ m: 'Scarico il modello della trascrizione (solo la prima volta)', p: (fatto + q) / tot }), segnale)); fatto += GR[n][1]; }
      su({ m: 'Preparo il modello', p: 1 }); const tok = JSON.parse(new TextDecoder().decode(g[2])).map(s => Uint8Array.from(atob(s), q => q.charCodeAt(0)));
      await c.chiama('parole', { tok }); await c.chiama('rete', { nome: 'testo_enc', buf: g[0] }, [g[0]]); await c.chiama('rete', { nome: 'testo_dec', buf: g[1] }, [g[1]]); })().catch(e => { delete c.reti.testo; throw e; }));
    const y = Float32Array.from(await ricampiona(x, rate, 16000)), i = lingua ? LINGUE.indexOf(lingua) : -1; let lg = lingua;
    const r = await c.chiama('testo', { x: y, lingua: i < 0 ? null : i }, [y.buffer], m => { if (m.f) frase?.(m.f); if (m.lang != null) lg = LINGUE[m.lang]; if (m.p != null) su({ m: 'Trascrivo', p: m.p }); }, segnale);
    return { frasi: r.f, lingua: lg || LINGUE[r.lang] };
  }
  const LINGUE = 'en zh de es ru ko fr ja pt tr pl ca nl ar sv it id hi fi vi he uk el ms cs ro da hu ta no th ur hr bg lt la mi ml cy sk te fa lv bn sr az sl kn et mk br eu is hy ne mn bs kk sq sw gl mr pa si km sn yo so af oc ka be tg sd gu am yi lo uz fo ht ps tk nn mt sa lb my bo tl mg as tt haw ln ha ba jw su'.split(' ');

  // ---------- Parti suonate: Magenta MusicRNN ----------
  const rnn = {};
  const reteRnn = nome => rnn[nome] ??= (async () => {
    const M = await motori(), m = await modello(nome);
    fetchDaMemoria();
    MEM[`ia-mem/${nome}/weights_manifest.json`] = [{ paths: ['pesi.bin'], weights: m.specs }];
    MEM[`ia-mem/${nome}/pesi.bin`] = m.buf;
    const r = new M.musicRnn.MusicRNN(`ia-mem/${nome}`, m.config);
    await r.initialize();
    const prima = M.tf.getBackend();
    await controlla(M, 'Magenta', async () => {
      const seme = nome === 'batteria'
        ? [[36, 0], [42, 2], [38, 4], [42, 6], [36, 8], [42, 10], [38, 12], [42, 14]].map(([pitch, q]) => ({ pitch, quantizedStartStep: q, quantizedEndStep: q + 1, isDrum: true }))
        : [[69, 0], [72, 2], [76, 4], [72, 6]].map(([pitch, q]) => ({ pitch, quantizedStartStep: q, quantizedEndStep: q + 2 }));
      const res = await r.continueSequence({ notes: seme, quantizationInfo: { stepsPerQuarter: 4 }, totalQuantizedSteps: 16 }, 32, 0.5, nome === 'melodia' ? ['Am', 'F'] : undefined);
      return res.notes.length > 0; // dopo un ritmo o una frase chiari la rete suona sempre qualcosa
    });
    if (M.tf.getBackend() !== prima) await r.initialize();
    return { M, r };
  })().catch(e => { delete rnn[nome]; throw e; });

  const NOMI = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  // Magenta batteria → pezzi della batteria dell'app.
  const PEZZI = { 36: 36, 35: 36, 38: 38, 40: 38, 37: 37, 42: 42, 44: 42, 46: 46, 45: 41, 47: 43, 48: 43, 50: 45, 49: 47, 57: 47, 51: 42, 52: 47, 53: 42, 55: 47, 59: 42, 43: 41, 58: 43 };

  // A: analisi del brano dell'app (battute, accordi, energia per battuta). Restituisce note {b battito, d durata in battiti, n nota, v 0-1}.
  async function suona(ruolo, A, ai, opz = {}) {
    const N = A.N, S = N * 4, bars = Math.min(A.bars, 128), temp = [0.85, 1, 1.15][ai.dens ?? 1], on = b => (A.en[b] ?? 0) > 0.12;
    const quant = (notes, steps) => ({ notes, quantizationInfo: { stepsPerQuarter: 4 }, totalQuantizedSteps: steps, tempos: [{ time: 0, qpm: A.bpm || 120 }] });
    const out = [];
    if (ruolo === 'drums') {
      const { r } = await reteRnn('batteria');
      // seme: la prima battuta scritta dal motore interno, così lo stile resta quello chiesto
      const seme = (opz.seme || []).filter(n => n.b < N).map(n => ({ pitch: n.n === 37 ? 38 : n.n === 47 ? 49 : n.n === 39 ? 38 : n.n === 44 ? 42 : n.n, quantizedStartStep: Math.round(n.b * 4), quantizedEndStep: Math.round(n.b * 4) + 1, isDrum: true }))
        .filter(n => n.quantizedStartStep < S);
      let ctx = seme.length ? seme : [{ pitch: 36, quantizedStartStep: 0, quantizedEndStep: 1, isDrum: true }, { pitch: 42, quantizedStartStep: 0, quantizedEndStep: 1, isDrum: true }];
      for (let b0 = 1; b0 < bars; b0 += 4) {
        const n = Math.min(4, bars - b0), res = await r.continueSequence(quant(ctx, S), n * S, temp);
        for (const x of res.notes) {
          const b = b0 + Math.floor(x.quantizedStartStep / S), s = x.quantizedStartStep % S, p = PEZZI[x.pitch] ?? 42;
          if (!on(b)) continue;
          const acc = s % 4 === 0 ? 1 : s % 2 === 0 ? 0.8 : 0.6, e = 0.55 + 0.45 * A.en[b];
          out.push({ b: b * N + s / 4, d: 0.25, n: p, v: Math.min(1, acc * e * (p === 42 || p === 46 ? 0.72 : 1)) });
        }
        ctx = res.notes.filter(x => x.quantizedStartStep >= (n - 1) * S).map(x => ({ ...x, quantizedStartStep: x.quantizedStartStep - (n - 1) * S, quantizedEndStep: x.quantizedEndStep - (n - 1) * S }));
        opz.prog?.(b0 / bars);
      }
      // la prima battuta è il seme
      for (const n of opz.seme || []) if (n.b < N && on(0)) out.push(n);
      return out;
    }
    if (ruolo === 'mel') {
      const { r } = await reteRnn('melodia');
      const acc = b => { const c = A.chords[b] || A.key || { r: 9, m: true }; return NOMI[c.r] + (c.m ? 'm' : ''); };
      const centro = opz.centro || 72;
      let ctx = [{ pitch: centro - 12 + ((A.chords[0]?.r ?? A.key?.r ?? 0) % 12), quantizedStartStep: 0, quantizedEndStep: 2 }];
      for (let b0 = 0; b0 < bars; b0 += 4) {
        const n = Math.min(4, bars - b0), ch = Array.from({ length: n }, (_, i) => acc(b0 + i));
        const res = await r.continueSequence(quant(ctx, 8), n * S, temp, ch);
        for (const x of res.notes) {
          const b = b0 + Math.floor(x.quantizedStartStep / S), s = x.quantizedStartStep % S;
          if (!on(b)) continue;
          let p = x.pitch; while (p > centro + 9) p -= 12; while (p < centro - 12) p += 12;
          out.push({ b: b * N + s / 4, d: Math.max(0.2, (x.quantizedEndStep - x.quantizedStartStep) / 4 * 0.95), n: p, v: 0.55 + 0.35 * A.en[b] });
        }
        const off = n * S - 8, last = res.notes.filter(x => x.quantizedStartStep >= off)
          .map(x => ({ pitch: x.pitch, quantizedStartStep: x.quantizedStartStep - off, quantizedEndStep: Math.min(8, x.quantizedEndStep - off) }));
        ctx = last.length ? last : [{ pitch: res.notes.at(-1)?.pitch ?? centro, quantizedStartStep: 0, quantizedEndStep: 2 }];
        opz.prog?.(b0 / bars);
      }
      return out;
    }
    throw new Error('Magenta non suona questo ruolo');
  }

  // Quali modelli ci sono (senza caricarli).
  async function c_e(nome) {
    if (self.IA_MODELLI?.[nome]) return true;
    try { await script('modelli/' + nome + '.js'); return true; } catch { return false; }
  }

  self.IA = { ascolta, strumenti, note, pulisci, volti, parlante, trascrivi, testoPronto, ricampiona, suona, c_e, versione: '2' };
})();
