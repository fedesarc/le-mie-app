// Ponte tra la finestra e il motore audio nativo (motore-audio.js).
// Il motore parte alla prima richiesta e, se si chiude (scheda scollegata, driver bloccato),
// la finestra viene avvisata e lo riapre alla richiesta successiva.
const { ipcMain, utilityProcess, MessageChannelMain, systemPreferences } = require('electron');
const path = require('path');

let eng = null, ready = null, seq = 0, getWin = () => null;
const wait = new Map();

function givePort() {
  const win = getWin();
  if (!eng || !win || win.isDestroyed()) return;
  const { port1, port2 } = new MessageChannelMain();
  eng.postMessage({ port: true }, [port1]);
  win.webContents.postMessage('audio:port', null, [port2]);
}

function start() {
  if (eng) return ready;
  eng = utilityProcess.fork(path.join(__dirname, 'motore-audio.js'), [], { serviceName: 'Presa diretta - motore audio', stdio: 'inherit' });
  ready = new Promise(ok => eng.once('spawn', ok)).then(givePort);
  eng.on('message', m => {
    const w = m && wait.get(m.re);
    if (!w) return;
    wait.delete(m.re);
    if (m.err) w.no(new Error(m.err)); else w.ok(m.val);
  });
  eng.on('exit', code => {
    eng = null;
    for (const w of wait.values()) w.no(new Error('motore audio chiuso'));
    wait.clear();
    const win = getWin();
    if (win && !win.isDestroyed()) win.webContents.send('audio:exit', code);
  });
  return ready;
}

async function call(cmd, ...args) {
  await start();
  const id = ++seq;
  return new Promise((ok, no) => {
    wait.set(id, { ok, no });
    eng.postMessage({ id, cmd, args });
    setTimeout(() => { if (wait.delete(id)) no(new Error('il motore audio non risponde')); }, 15000);
  });
}

function setup(winGetter) {
  getWin = winGetter;
  ipcMain.handle('audio:devices', () => call('devices'));
  ipcMain.handle('audio:open', (_e, id, n, rate) => call('open', String(id), Number(n), Number(rate)));
  ipcMain.handle('audio:close', (_e, id) => call('close', String(id)));
  ipcMain.handle('audio:ok', async () => { try { return (await call('ping')).ok; } catch { return false; } });
  ipcMain.handle('audio:access', async () => {
    if (process.platform === 'darwin') {
      for (const m of ['microphone', 'camera']) { try { await systemPreferences.askForMediaAccess(m); } catch {} }
    }
    return true;
  });
}

// quando la pagina si ricarica le serve un canale nuovo per i campioni
function attach(win) {
  win.webContents.on('did-finish-load', () => { if (eng) givePort(); });
}

module.exports = { setup, attach };
