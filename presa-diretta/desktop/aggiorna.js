// Aggiornamento automatico e discreto dell'app per computer.
// La pagina dell'app (HTML, IA, icone) si aggiorna da sola da GitHub Pages: si scaricano solo i file cambiati,
// ognuno controllato con SHA-256, in una cartella nuova; la nuova versione si usa dalla prossima apertura
// (o subito, se la pagina lo chiede). Se cambia la parte nativa (motore audio), serve il nuovo installer:
// la pagina mostra solo un piccolo avviso accanto al numero di versione.
const { app, ipcMain, shell, net } = require('electron');
const path = require('path'), fs = require('fs'), crypto = require('crypto');

function create({ sito, bundled, releases }) {
  sito = process.env.PD_SITO || sito;
  const base = path.join(app.getPath('userData'), 'aggiornamenti'), ptr = path.join(base, 'attiva.txt');
  const read = d => { try { return JSON.parse(fs.readFileSync(path.join(d, 'versione.json'), 'utf8')); } catch { return null; } };
  const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  const own = read(bundled) || { versione: app.getVersion(), nativo: '' };
  const state = { versione: own.versione, installata: app.getVersion(), pronta: null, installer: null };
  let win = null, running = null, busy = false;

  // cartella della pagina da aprire: l'ultima scaricata, se è più nuova di quella installata e va con questo motore nativo
  function dir() {
    try {
      const name = fs.readFileSync(ptr, 'utf8').trim(), d = path.join(base, name), v = read(d);
      if (/^[\w.-]+$/.test(name) && v && v.nativo === own.nativo && cmp(v.versione, own.versione) > 0 && fs.existsSync(path.join(d, 'index.html'))) { state.versione = v.versione; return d; }
    } catch {}
    state.versione = own.versione; return bundled;
  }
  // toglie le versioni scaricate che non servono più (mai quella in uso)
  function clean() {
    try { const keep = new Set([path.basename(dir()), path.basename(running || '')]); for (const n of fs.readdirSync(base)) if (n !== 'attiva.txt' && !keep.has(n)) fs.rmSync(path.join(base, n), { recursive: true, force: true }); } catch {}
  }
  const sha = f => new Promise((ok, no) => { const h = crypto.createHash('sha256'); fs.createReadStream(f).on('error', no).on('data', d => h.update(d)).on('end', () => ok(h.digest('hex'))); });
  async function get(u) { const r = await net.fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status + ' ' + u); return Buffer.from(await r.arrayBuffer()); }
  const send = () => { try { win?.webContents.send('app:agg', { ...state }); } catch {} };

  async function check() {
    if (busy) return; busy = true;
    try {
      const rem = JSON.parse((await get(sito + 'versione.json?t=' + Date.now())).toString('utf8'));
      if (!rem || !rem.versione || !rem.file || typeof rem.file !== 'object') return;
      if (rem.nativo !== own.nativo) { if (cmp(rem.versione, app.getVersion()) > 0 && state.installer !== rem.versione) { state.installer = rem.versione; send(); } return; }
      const cur = dir();
      if (cmp(rem.versione, state.versione) <= 0 || !/^[\w.-]+$/.test(rem.versione)) return;
      const nuova = path.join(base, rem.versione + '-scarico'), fin = path.join(base, rem.versione);
      fs.rmSync(nuova, { recursive: true, force: true });
      for (const [rel, info] of Object.entries(rem.file)) {
        const h = Array.isArray(info) ? info[0] : info;
        if (typeof rel !== 'string' || rel.split('/').some(p => !p || p === '..' || p === '.') || path.isAbsolute(rel) || !/^[0-9a-f]{64}$/.test(h)) throw new Error('elenco dei file non valido');
        const dst = path.join(nuova, ...rel.split('/')); fs.mkdirSync(path.dirname(dst), { recursive: true });
        let done = false;
        for (const d of new Set([cur, bundled])) { const f = path.join(d, ...rel.split('/')); try { if (fs.existsSync(f) && await sha(f) === h) { fs.copyFileSync(f, dst); done = true; break; } } catch {} }
        if (!done) {
          const b = await get(sito + rel.split('/').map(encodeURIComponent).join('/'));
          if (crypto.createHash('sha256').update(b).digest('hex') !== h) throw new Error('file arrivato rovinato: ' + rel);
          fs.writeFileSync(dst, b);
        }
      }
      fs.writeFileSync(path.join(nuova, 'versione.json'), JSON.stringify(rem));
      if (fin !== running) fs.rmSync(fin, { recursive: true, force: true });
      fs.renameSync(nuova, fin);
      fs.writeFileSync(ptr, rem.versione);
      state.pronta = rem.versione; send();
    } catch (e) { console.warn('aggiornamento:', e.message); } finally { busy = false; }
  }

  ipcMain.handle('app:versione', () => ({ ...state }));
  ipcMain.handle('app:ricarica', () => { if (win && state.pronta) { load(win); state.pronta = null; } });
  ipcMain.handle('app:installer', () => shell.openExternal(releases));

  function load(w) { win = w; running = dir(); w.loadFile(path.join(running, 'index.html')); }
  function attach(w) {
    win = w;
    w.webContents.on('did-finish-load', send);
    setTimeout(() => { clean(); check(); }, 8000);
    setInterval(check, 3 * 3600 * 1000);
  }
  return { load, attach };
}

module.exports = { create };
