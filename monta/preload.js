'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron'), c = (k) => (...a) => ipcRenderer.invoke(k, ...a).catch(e => { throw new Error(String(e.message).replace(/^Error invoking remote method '[^']*': (Error: )?/, '')); });
contextBridge.exposeInMainWorld('api', { fai: c('fai'), stato: c('stato'), modifica: c('modifica'), ferma: c('ferma'), scegli: c('scegli'), mostra: c('mostra'), progetto: c('progetto'), veglia: c('veglia'), colori: c('colori'), percorso: (f) => webUtils.getPathForFile(f),
  avanzamento: (f) => ipcRenderer.on('avanzamento', (_, a) => f(a)), menu: (f) => ipcRenderer.on('menu', (_, a) => f(a)) });
