// Processo principale Electron generato da prepara.py
const { app, BrowserWindow, session, shell, desktopCapturer } = require('electron');
const path = require('path');

const ALLOWED = new Set(['media', 'midi', 'midiSysex', 'fullscreen', 'pointerLock',
  'clipboard-sanitized-write', 'display-capture', 'speaker-selection', 'window-management',
  // salvare i progetti nella cartella scelta (showDirectoryPicker): senza questo la scelta falliva
  'fileSystem']);

app.setPath('userData', path.join(app.getPath('appData'), "Presa diretta 2"));
// motore audio nativo: tutti gli ingressi delle schede audio
const audio = require('./audio-nativo');

// aggiornamento automatico e discreto della pagina
const upd = require('./aggiorna').create({ sito: "https://fedesarc.github.io/le-mie-app/presa-diretta/", bundled: path.join(__dirname, 'app'), releases: "https://github.com/fedesarc/le-mie-app/releases/latest" });

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 800, minHeight: 500, fullscreen: true,
    title: "Presa diretta",
    backgroundColor: '#2a343a',
    icon: path.join(__dirname, 'app', 'icons', "icon-desktop.png"),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js') },
  });
  audio.attach(win);
  require('./finestra').attach(win);
  upd.load(win);
  upd.attach(win);

  // i link esterni si aprono nel browser di sistema
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (/^https?:/.test(url)) { e.preventDefault(); shell.openExternal(url); }
  });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  const s = session.defaultSession;
  s.setPermissionRequestHandler((_wc, perm, cb) => cb(ALLOWED.has(perm)));
  s.setPermissionCheckHandler((_wc, perm) => ALLOWED.has(perm));
  // condivisione schermo (getDisplayMedia)
  s.setDisplayMediaRequestHandler((_req, cb) => {
    desktopCapturer.getSources({ types: ['screen', 'window'] })
      .then(src => cb(src.length ? { video: src[0], audio: process.platform === 'win32' ? 'loopback' : undefined } : {}))
      .catch(() => cb({}));
  }, { useSystemPicker: true });
  audio.setup(() => win);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
