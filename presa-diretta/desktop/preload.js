// Espone alla pagina il motore audio nativo come window.studio.
// La pagina lo usa per elencare le schede audio con tutti i loro ingressi e riceverne i campioni.
const { contextBridge, ipcRenderer } = require('electron');

let onPcm = null, onExit = null;

ipcRenderer.on('audio:port', e => {
  const p = e.ports[0];
  p.onmessage = ev => {
    const m = ev.data || {};
    if (m.b && onPcm) onPcm(m.id, m.b);
  };
  p.start();
});
ipcRenderer.on('audio:exit', () => { if (onExit) onExit(); });

contextBridge.exposeInMainWorld('studio', {
  desktop: true,
  hasAudio: () => ipcRenderer.invoke('audio:ok'),
  devices: () => ipcRenderer.invoke('audio:devices'),
  open: (id, n, rate) => ipcRenderer.invoke('audio:open', id, n, rate),
  close: id => ipcRenderer.invoke('audio:close', id),
  askAccess: () => ipcRenderer.invoke('audio:access'),
  onPcm: fn => { onPcm = fn; },
  onEngineExit: fn => { onExit = fn; },
  // aggiornamento automatico della pagina (vedi aggiorna.js)
  versione: () => ipcRenderer.invoke('app:versione'),
  onAggiornamento: fn => ipcRenderer.on('app:agg', (_e, s) => fn(s)),
  ricarica: () => ipcRenderer.invoke('app:ricarica'),
  installer: () => ipcRenderer.invoke('app:installer'),
  // comandi della finestra (vedi finestra.js)
  finestra: cmd => ipcRenderer.invoke('win:cmd', cmd),
  onFinestra: fn => ipcRenderer.on('win:stato', (_e, s) => fn(s)),
});
