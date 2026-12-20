// Motore audio nativo di Presa diretta (processo separato).
// Apre le schede audio direttamente (Core Audio su Mac, ASIO e WASAPI su Windows,
// PulseAudio/ALSA su Linux) con tutti i loro ingressi, cosa che il browser non permette:
// il browser passa al massimo 2 canali per dispositivo.
// Gira in un processo a parte: se un driver si blocca, l'app resta aperta.
// I campioni arrivano alla finestra da un canale diretto, interlacciati in Float32.

let A = null, errLoad = '';
try { A = require('audify'); } catch (e) { errLoad = String(e && e.message || e); }

// Solo per le prove: MOTORE_FINTO=16 simula una scheda con 16 ingressi (toni diversi).
const FINTO = Number(process.env.MOTORE_FINTO || 0);

let port = null;
const streams = new Map();

function apiList() {
  if (!A) return [];
  const R = A.RtAudioApi;
  if (process.platform === 'win32') return [[R.WINDOWS_ASIO, true], [R.WINDOWS_WASAPI, false]];
  if (process.platform === 'darwin') return [[R.MACOSX_CORE, false]];
  return [[R.UNSPECIFIED, false]];
}

function devices() {
  const out = [];
  if (FINTO) out.push({ id: 'finto:0', name: 'Scheda di prova', inputs: FINTO, asio: false, rates: [44100, 48000], pref: 48000 });
  for (const [api, asio] of apiList()) {
    try {
      const rt = new A.RtAudio(api);
      for (const d of rt.getDevices()) {
        if (d.inputChannels > 0) out.push({ id: api + ':' + d.id, name: (asio ? 'ASIO: ' : '') + d.name, inputs: d.inputChannels, asio, rates: d.sampleRates, pref: d.preferredSampleRate });
      }
    } catch { /* questa interfaccia di sistema non c'è */ }
  }
  return out;
}

function send(id, buf) {
  if (!port) return;
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  port.postMessage({ id, b: ab });
}

function close(id) {
  const s = streams.get(id);
  if (!s) return true;
  streams.delete(id);
  try { s.stop(); } catch {}
  return true;
}

function open(id, n, rate) {
  close(id);
  if (id.startsWith('finto:')) {
    const sr = rate || 48000, F = 512; let t = 0;
    const timer = setInterval(() => {
      const f = new Float32Array(F * n);
      for (let i = 0; i < F; i++, t++) for (let k = 0; k < n; k++) f[i * n + k] = 0.2 * Math.sin(2 * Math.PI * (110 * (k + 1)) * t / sr);
      send(id, Buffer.from(f.buffer));
    }, (F / sr) * 1000);
    streams.set(id, { stop: () => clearInterval(timer) });
    return sr;
  }
  if (!A) throw new Error('motore audio non disponibile: ' + errLoad);
  const [api, dev] = id.split(':').map(Number);
  const rt = new A.RtAudio(api);
  const info = rt.getDevices().find(d => d.id === dev);
  if (!info) throw new Error('dispositivo non trovato');
  const ch = Math.max(1, Math.min(n, info.inputChannels));
  const rates = info.sampleRates || [];
  const sr = rates.includes(rate) ? rate : (info.preferredSampleRate || rates[rates.length - 1] || 48000);
  rt.openStream(null, { deviceId: dev, nChannels: ch, firstChannel: 0 }, A.RtAudioFormat.RTAUDIO_FLOAT32, sr, 512, 'Presa diretta',
    buf => send(id, buf), null, 0,
    (type, msg) => {
      // scheda scollegata o driver bloccato: chiudiamo il motore, l'app riapre quello che resta
      if (type <= A.RtAudioErrorType.DEBUG_WARNING) return;
      if (port) port.postMessage({ err: id, msg: String(msg || type) });
      if (type >= A.RtAudioErrorType.DRIVER_ERROR) setTimeout(() => process.exit(2), 50);
    });
  rt.start();
  streams.set(id, { stop: () => { try { rt.stop(); } catch {} try { rt.closeStream(); } catch {} } });
  return sr;
}

const CMD = { devices, open, close, ping: () => ({ ok: !!A || !!FINTO, err: errLoad }) };

process.parentPort.on('message', e => {
  const m = e.data || {};
  if (m.port) { port = e.ports[0]; port.start(); return; }
  if (m.id == null) return;
  try {
    const f = CMD[m.cmd];
    if (!f) throw new Error('comando sconosciuto: ' + m.cmd);
    process.parentPort.postMessage({ re: m.id, val: f(...(m.args || [])) });
  } catch (err) {
    process.parentPort.postMessage({ re: m.id, err: String(err && err.message || err) });
  }
});
