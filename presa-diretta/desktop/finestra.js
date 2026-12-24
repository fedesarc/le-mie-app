// Comandi della finestra per la pagina: con l'app a tutto schermo non c'è la barra del sistema,
// quindi la pagina mostra una barretta (Finestra, Riduci, Chiudi) quando il mouse arriva in cima.
const { ipcMain, app, shell } = require('electron');
const fs = require('fs');
const path = require('path');

// Windows: dopo ogni installazione o aggiornamento controlla che sul desktop ci sia un collegamento
// chiamato come l'app (senza "- Collegamento"); toglie i doppioni che puntano all'app e lo ricrea se manca.
function desktopLink() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  try {
    const name = app.getName(), exe = path.resolve(process.execPath).toLowerCase(), user = app.getPath('userData');
    let ver = app.getVersion();
    try { ver += '+' + fs.readFileSync(path.join(user, 'aggiornamenti', 'attiva.txt'), 'utf8').trim(); } catch {}
    const mark = path.join(user, 'collegamento.txt');
    try { if (fs.readFileSync(mark, 'utf8') === ver) return; } catch {}
    const desks = [app.getPath('desktop'), process.env.PUBLIC && path.join(process.env.PUBLIC, 'Desktop')].filter(Boolean);
    const ours = f => { try { return path.resolve(shell.readShortcutLink(f).target).toLowerCase() === exe; } catch { return false; } };
    let ok = false;
    for (const d of desks) {
      let list = []; try { list = fs.readdirSync(d); } catch { continue; }
      for (const f of list) {
        if (!/\.lnk$/i.test(f)) continue;
        const p = path.join(d, f);
        if (f.toLowerCase() === (name + '.lnk').toLowerCase()) { if (ours(p) && !ok) { ok = true; continue; } }
        if (ours(p)) { try { fs.unlinkSync(p); } catch {} }
      }
    }
    if (!ok) shell.writeShortcutLink(path.join(desks[0], name + '.lnk'), 'replace', { target: process.execPath, icon: process.execPath, iconIndex: 0, description: name });
    fs.writeFileSync(mark, ver);
  } catch (e) { console.warn('collegamento:', e.message); }
}

function attach(win) {
  setTimeout(desktopLink, 3000);
  // Cartelle come Documenti, Scrivania o Download: il browser le blocca e, senza risposta, l'app non salvava nulla.
  // Qui si consentono le cartelle dell'utente e i dischi esterni; restano bloccate la cartella Inizio e quelle di sistema.
  win.webContents.session.on('file-system-access-restricted', (_e, d, cb) => {
    const p = path.resolve(d.path || ''), home = path.resolve(app.getPath('home')), root = path.parse(p).root;
    const sys = [app.getPath('appData'), path.join(home, 'Library'), process.env.windir || 'C:\\Windows', process.env.ProgramFiles || 'C:\\Program Files'].filter(Boolean).map(x => path.resolve(x));
    const bad = p === home || p === root || sys.some(x => p === x || p.startsWith(x + path.sep));
    cb(bad ? 'tryAgain' : 'allow');
  });

  const st = () => ({ full: win.isFullScreen(), max: win.isMaximized() });
  const send = () => { try { win.webContents.send('win:stato', st()); } catch {} };
  for (const e of ['enter-full-screen', 'leave-full-screen', 'maximize', 'unmaximize']) win.on(e, send);
  win.webContents.on('did-finish-load', send);
  ipcMain.handle('win:cmd', (ev, cmd) => {
    if (ev.sender !== win.webContents) return null;
    if (cmd === 'close') win.close();
    else if (cmd === 'min') {
      // sul Mac una finestra a tutto schermo non si riduce a icona: prima esce dal tutto schermo
      if (win.isFullScreen()) { win.once('leave-full-screen', () => setTimeout(() => win.minimize(), 300)); win.setFullScreen(false); }
      else win.minimize();
    }
    else if (cmd === 'full') win.setFullScreen(!win.isFullScreen());
    else if (cmd === 'max') { if (win.isMaximized()) win.unmaximize(); else win.maximize(); }
    return st();
  });
}

module.exports = { attach };
