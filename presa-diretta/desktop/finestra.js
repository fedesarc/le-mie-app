// Comandi della finestra per la pagina: con l'app a tutto schermo non c'è la barra del sistema,
// quindi la pagina mostra una barretta (Finestra, Riduci, Chiudi) quando il mouse arriva in cima.
const { ipcMain, app, shell } = require('electron');
const fs = require('fs');
const path = require('path');

// Windows: a ogni avvio controlla che sul desktop ci sia un solo collegamento, chiamato come l'app
// (senza "- Collegamento"), che apra questa installazione. Toglie gli altri collegamenti a Presa diretta,
// anche quelli vecchi che puntano a installazioni precedenti, e lo ricrea se manca.
function desktopLink() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  const log = [];
  try {
    // la versione portatile gira da una cartella temporanea: il collegamento deve aprire il suo file .exe vero
    const run = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    const name = app.getName(), want = (name + '.lnk').toLowerCase(), exe = path.resolve(run).toLowerCase();
    const re = /presa[\s_-]*diretta/i, user = app.getPath('desktop');
    const desks = [user, process.env.PUBLIC && path.join(process.env.PUBLIC, 'Desktop')].filter(Boolean);
    const target = f => { try { return path.resolve(shell.readShortcutLink(f).target).toLowerCase(); } catch { return ''; } };
    let keep = null;
    for (const d of desks) {
      let list = []; try { list = fs.readdirSync(d); } catch { continue; }
      for (const f of list) {
        if (!/\.lnk$/i.test(f)) continue;
        const p = path.join(d, f), t = target(p);
        if (!re.test(f) && t !== exe) continue;
        if (t !== exe && t && !t.endsWith('.exe')) continue; // un collegamento a una cartella o a un file dell'utente resta
        if (!keep && f.toLowerCase() === want && (t === exe || (path.basename(t) === path.basename(exe) && fs.existsSync(t) && path.dirname(t) === path.dirname(exe)))) { keep = p; log.push('tenuto ' + p); continue; }
        log.push('trovato ' + f + ' -> ' + (t || '?'));
        try { fs.unlinkSync(p); log.push('tolto ' + p); } catch (e) { log.push('non tolto ' + p + ': ' + e.message); }
      }
    }
    // Icona: Windows ricorda le icone per percorso e dopo un aggiornamento continua a mostrare quella vecchia.
    // A ogni versione nuova l'icona si copia con un nome nuovo e i collegamenti (desktop, Start, barra delle applicazioni) puntano a quella.
    const ud = app.getPath('userData'), ver = app.getVersion(), mark = path.join(ud, 'icona-versione.txt');
    let icon = run, fresh = false;
    try {
      const src = path.join(__dirname, 'app', 'icons', 'icon.ico'), dst = path.join(ud, 'icona-' + ver + '.ico');
      if (fs.existsSync(src)) {
        if (!fs.existsSync(dst)) fs.copyFileSync(src, dst);
        icon = dst;
        for (const f of fs.readdirSync(ud)) if (/^icona-.*\.ico$/i.test(f) && path.join(ud, f) !== dst) try { fs.unlinkSync(path.join(ud, f)); } catch {}
      }
      fresh = (fs.existsSync(mark) ? fs.readFileSync(mark, 'utf8').trim() : '') !== ver;
    } catch (e) { log.push('icona: ' + e.message); }
    const p = keep || path.join(user, name + '.lnk');
    if (!keep || fresh) {
      // 'create' crea o sovrascrive ('replace' invece non fa niente se il collegamento non c'è: era questo il difetto)
      const ok = shell.writeShortcutLink(p, 'create', { target: run, cwd: path.dirname(run), icon, iconIndex: 0, description: name });
      log.push((ok && fs.existsSync(p) ? 'creato ' : 'NON creato ') + p);
    }
    if (fresh) {
      // gli altri collegamenti a questa installazione: menu Start e app fissate sulla barra delle applicazioni
      const ad = process.env.APPDATA || '', pd = process.env.ProgramData || '';
      const dirs = [path.join(ad, 'Microsoft', 'Windows', 'Start Menu', 'Programs'), path.join(pd, 'Microsoft', 'Windows', 'Start Menu', 'Programs'), path.join(ad, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar'), path.join(ad, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'StartMenu')];
      for (const d of dirs) {
        let list = []; try { list = fs.readdirSync(d); } catch { continue; }
        for (const f of list) {
          if (!/\.lnk$/i.test(f)) continue;
          const q = path.join(d, f);
          if (target(q) !== exe) continue;
          try { log.push((shell.writeShortcutLink(q, 'update', { icon, iconIndex: 0 }) ? 'icona aggiornata ' : 'icona NON aggiornata ') + q); } catch (e) { log.push('icona ' + q + ': ' + e.message); }
        }
      }
      // chiede a Windows di rileggere le icone
      try { require('child_process').spawn(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'ie4uinit.exe'), ['-show'], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); log.push('icone di Windows aggiornate'); } catch (e) { log.push('ie4uinit: ' + e.message); }
      try { fs.writeFileSync(mark, ver); } catch {}
    }
  } catch (e) { log.push('errore: ' + e.message); }
  try { fs.writeFileSync(path.join(app.getPath('userData'), 'collegamento.txt'), new Date().toISOString() + '\n' + log.join('\n')); } catch {}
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
