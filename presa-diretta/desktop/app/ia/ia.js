/* IA gratuite di Presa diretta 2.
   Tutto gira dentro l'app, sul computer o sul telefono: niente account, niente costi, niente audio mandato fuori.
   - Strumenti: YAMNet (Google, Apache-2.0) riconosce cassa, rullante, basso, chitarra, piano, voce…
   - Note e accordi: Basic Pitch (Spotify, Apache-2.0) trascrive l'audio in note.
   - Parti suonate: Magenta MusicRNN (Google, Apache-2.0) per batteria e melodie.
   - Pulizia della voce: RNNoise (Xiph, BSD) toglie il rumore e dice dove c'è voce.
   - Montaggio: face-api (MIT) trova i volti e la bocca che si muove in ogni videocamera.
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

  // ---------- Pulizia della voce: RNNoise ----------
  let rnP = null;
  const rnnoise = () => rnP ??= (async () => {
    await script('pulizia.js');
    return await self.IApulizia.createRNNoise();
  })().catch(e => { rnP = null; throw e; });

  // y: voce senza rumore alla stessa frequenza; vad: per ogni 10 ms quanto è probabile che ci sia voce (0-1).
  async function pulisci(x, rate, prog) {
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
        const D = await f.detectAllFaces(cv, opz).withFaceLandmarks(true);
        out.push(D.map(d => {
          const b = d.detection.box, P = d.landmarks.positions, h = b.height || 1, W2 = cv.width, H2 = cv.height;
          return { x: (b.x + b.width / 2) / W2, y: (b.y + b.height / 2) / H2, s: Math.min(1, b.width * b.height / (W2 * H2)), m: Math.hypot(P[62].x - P[66].x, P[62].y - P[66].y) / h };
        }));
        prog?.((i + 1) / tempi.length);
      }
    } finally { v.removeAttribute('src'); v.load(); }
    return out;
  }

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

  self.IA = { strumenti, note, pulisci, volti, suona, c_e, versione: '1' };
})();
