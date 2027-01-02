'use strict';
const { app, BrowserWindow, ipcMain, dialog, protocol, shell, Menu, powerSaveBlocker } = require('electron');
const fs = require('fs'), path = require('path'), { Readable } = require('stream'), { Lavori } = require('./motore/lavori');
if (process.env.PM_DATI) app.setPath('userData', process.env.PM_DATI);
protocol.registerSchemesAsPrivileged([{ scheme: 'pm', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true, codeCache: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('disable-renderer-backgrounding');
let win, L, fileProg = null, sospensione = null, chiudo = false;
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm' };
const auto = () => path.join(app.getPath('userData'), 'ultimo.monta');

// pagina e file temporanei dallo stesso indirizzo, cosi' l'IA puo' leggere i fotogrammi; fuori da queste due cartelle non si legge nulla
async function servi(req) {
  const u = new URL(req.url), rel = decodeURIComponent(u.pathname).replace(/^\/+/, ''), cache = rel.startsWith('cache/');
  const base = cache ? L.cache : path.join(__dirname, 'ui'), f = path.normalize(path.join(base, cache ? rel.slice(6) : rel || 'index.html'));
  if (!f.startsWith(base + path.sep)) return new Response('', { status: 403 });
  let st; try { st = await fs.promises.stat(f); } catch { return new Response('', { status: 404 }); }
  const h = { 'content-type': TIPI[path.extname(f).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes' }, r = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  let a = 0, b = st.size - 1, status = 200; if (r) { a = r[1] ? +r[1] : st.size - +r[2]; b = r[1] && r[2] ? Math.min(+r[2], b) : b; status = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`; }
  h['content-length'] = String(Math.max(0, b - a + 1)); return new Response(st.size ? Readable.toWeb(fs.createReadStream(f, { start: a, end: b })) : '', { status, headers: h });
}
const METODI = ['importa', 'sincronizza', 'copieLeggere', 'voci', 'trascrivi', 'organizza', 'montaScena', 'mixaScena', 'sincronizzaAMano', 'ascolto', 'picchi', 'provaAudio', 'pulita', 'esporta', 'durataDi', 'abbinaDettagli', 'carica', 'audioAI', 'coloreAI', 'bersaglioDi', 'bersaglioImmagine', 'immagine', 'assaggio', 'stabilizza', 'scriviPng', 'aggiungiLut', 'fotogramma', 'imposta', 'sequenza', 'fotogrammi', 'persona', 'lib_', 'libSentito', 'passiDa', 'pcm16', 'attacchi', 'sonorizza', 'ambienteNuovo', 'riparaAmbiente', 'colpoDi', 'pluginCerca', 'rawStato', 'rawConverti', 'rawResolve', 'rawAspetta', 'rawImporta', 'pluginFinestra'];
const titolo = () => win.setTitle(`${L.p.nome} — Monta`);
ipcMain.handle('fai', async (_, m, ...a) => { if (!METODI.includes(m)) throw new Error('operazione sconosciuta'); const r = await L[m](...a); return ['importa', 'sincronizza', 'organizza'].includes(m) ? null : r; });
ipcMain.handle('stato', () => ({ p: L.p, cache: L.cache, mancanti: L.mancanti || [], versione: app.getVersion() }));
ipcMain.handle('modifica', (_, c) => { for (const k of ['nome', 'stile', 'lingua', 'lufs', 'formato', 'ordine', 'formatoAudio', 'pluginVoce', 'pluginTutto']) if (k in c) L.p[k] = c[k]; if (c.par) for (const g in c.par) if (L.p.par[g]) L.p.par[g] = c.par[g] === null ? {} : { ...L.p.par[g], ...c.par[g] }; if (c.media) for (const id in c.media) if (L.p.media[id]) L.p.media[id].genere = c.media[id].genere; if (c.take) for (const id in c.take) if (L.p.take[id]) Object.assign(L.p.take[id], c.take[id]); if (c.scene) for (const n in c.scene) c.scene[n] === null ? delete L.p.scene[n] : L.p.scene[n] = { ...L.p.scene[n], ...c.scene[n] }; if (c.copioni) Object.assign(L.p.copioni, c.copioni); if (c.conferma) for (const s of L.p.sync[c.conferma] || []) { s.confermato = true; s.livello = 'sicuro'; } if (c.togli) { delete L.p.media[c.togli]; delete L.p.take[c.togli]; delete L.p.sync[c.togli]; for (const k in L.p.sync) L.p.sync[k] = L.p.sync[k].filter(s => s.audio !== c.togli); for (const s of Object.values(L.p.scene)) s.clip = s.clip.filter(q => q.video !== c.togli); } titolo(); });
const fColori = () => path.join(app.getPath('userData'), 'colori.json'); // colori salvati: valgono per tutti i progetti
ipcMain.handle('colori', async (_, L2) => { if (L2) { await fs.promises.writeFile(fColori() + '.tmp', JSON.stringify(L2)); await fs.promises.rename(fColori() + '.tmp', fColori()); return L2; } try { return JSON.parse(await fs.promises.readFile(fColori(), 'utf8')); } catch { return []; } });
ipcMain.handle('ferma', () => { L.annulla.annullato = true; L.annulla.ferma?.(); });
ipcMain.handle('scegli', async (_, cosa) => {
  const o = { cartella: { properties: ['openDirectory', 'multiSelections'], title: 'Scegli la cartella delle riprese' }, file: { properties: ['openFile', 'multiSelections'], title: 'Scegli i file' }, uscita: { properties: ['openDirectory', 'createDirectory'], title: 'Dove salvo i file' }, musica: { properties: ['openFile', 'multiSelections'], title: 'Scegli musica o ambienti', filters: [{ name: 'Audio', extensions: ['wav', 'mp3', 'aif', 'aiff', 'flac', 'm4a', 'ogg'] }] }, immagine: { properties: ['openFile'], title: 'Scegli un’immagine', filters: [{ name: 'Immagini', extensions: ['jpg', 'jpeg', 'png', 'tif', 'tiff', 'webp', 'bmp'] }] }, lut: { properties: ['openFile'], title: 'Scegli una LUT', filters: [{ name: 'LUT 3D', extensions: ['cube'] }] }, programma: { properties: ['openFile'], title: 'Scegli il programma' }, libreria: { properties: ['openDirectory', 'multiSelections'], title: 'Scegli le cartelle dei suoni' }, testo: { properties: ['openFile'], filters: [{ name: 'Testo', extensions: ['txt', 'fountain', 'md'] }] } }[cosa];
  const r = await dialog.showOpenDialog(win, o); if (r.canceled) return null; if (cosa === 'lut') return { nome: path.basename(r.filePaths[0], path.extname(r.filePaths[0])), testo: await fs.promises.readFile(r.filePaths[0], 'utf8') }; if (cosa === 'immagine' || cosa === 'programma') return r.filePaths[0]; if (cosa === 'testo') return fs.promises.readFile(r.filePaths[0], 'utf8'); return cosa === 'uscita' ? r.filePaths[0] : r.filePaths;
});
ipcMain.handle('mostra', (_, f) => { shell.showItemInFolder(f); });
ipcMain.handle('veglia', (_, si) => { if (si && sospensione == null) sospensione = powerSaveBlocker.start('prevent-app-suspension'); if (!si && sospensione != null) { powerSaveBlocker.stop(sospensione); sospensione = null; } });
ipcMain.handle('progetto', async (_, op) => {
  const filtri = [{ name: 'Progetto Monta', extensions: ['monta', 'presamontaggio'] }];
  if (op === 'nuovo') { L.nuovo(); fileProg = null; }
  if (op === 'apri') { const r = await dialog.showOpenDialog(win, { filters: filtri, properties: ['openFile'] }); if (r.canceled) return false; await L.apri(r.filePaths[0]); fileProg = r.filePaths[0]; }
  if (op === 'riprendi') { if (!fs.existsSync(auto())) return false; await L.apri(auto()); }
  if (op === 'salva' || op === 'salvaCome') { if (!fileProg || op === 'salvaCome') { const r = await dialog.showSaveDialog(win, { filters: filtri, defaultPath: L.p.nome + '.monta' }); if (r.canceled) return false; fileProg = r.filePath; L.p.nome = path.basename(fileProg, path.extname(fileProg)); } await L.salva(fileProg); }
  if (op === 'auto') await L.salva(auto());
  titolo(); return true;
});
app.whenReady().then(() => {
  L = new Lavori(path.join(app.getPath('userData'), 'lavorazione'), a => win && !win.isDestroyed() && win.webContents.send('avanzamento', a)); L.casa = app.getPath('userData');
  protocol.handle('pm', servi);
  win = new BrowserWindow({ width: 1440, height: 900, minWidth: 1080, minHeight: 680, backgroundColor: '#12171a', show: false, icon: path.join(__dirname, 'build', 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, spellcheck: false } });
  const v = (label, acc, op) => ({ label, accelerator: acc, click: () => win.webContents.send('menu', op) });
  Menu.setApplicationMenu(Menu.buildFromTemplate([...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []), { label: 'File', submenu: [v('Nuovo progetto', 'CmdOrCtrl+N', 'nuovo'), v('Apri…', 'CmdOrCtrl+O', 'apri'), v('Salva', 'CmdOrCtrl+S', 'salva'), v('Salva come…', 'CmdOrCtrl+Shift+S', 'salvaCome'), { type: 'separator' }, v('Importa cartella…', 'CmdOrCtrl+I', 'importa'), ...(process.platform === 'darwin' ? [] : [{ type: 'separator' }, { role: 'quit', label: 'Esci' }])] },
    { label: 'Modifica', submenu: [{ label: 'Annulla', accelerator: 'CmdOrCtrl+Z', click: () => win.webContents.send('menu', 'annulla') }, { label: 'Ripeti', accelerator: 'CmdOrCtrl+Shift+Z', click: () => win.webContents.send('menu', 'ripeti') }, { type: 'separator' }, { role: 'cut', label: 'Taglia' }, { role: 'copy', label: 'Copia' }, { role: 'paste', label: 'Incolla' }, { role: 'selectAll', label: 'Seleziona tutto' }] },
    { label: 'Vista', submenu: [{ role: 'togglefullscreen', label: 'Schermo intero' }, { role: 'resetZoom', label: 'Dimensione normale' }, { role: 'zoomIn', label: 'Ingrandisci' }, { role: 'zoomOut', label: 'Riduci' }, { role: 'toggleDevTools', label: 'Strumenti di controllo' }] }]));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault());
  win.once('ready-to-show', () => { if (!process.env.PM_PROVA) win.maximize(); win.show(); });
  win.on('close', async e => { if (chiudo) return; e.preventDefault(); chiudo = true; try { if (Object.keys(L.p.media).length) await L.salva(auto()); } catch {} L.chiudi(); win.destroy(); });
  win.loadURL('pm://app/index.html');
  if (process.env.PM_PROVA && !app.isPackaged) require(process.env.PM_PROVA)({ win, L, app });
});
app.on('window-all-closed', () => app.quit());
