// Comandi della finestra per la pagina: con l'app a tutto schermo non c'è la barra del sistema,
// quindi la pagina mostra una barretta (Finestra, Riduci, Chiudi) quando il mouse arriva in cima.
const { ipcMain } = require('electron');

function attach(win) {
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
