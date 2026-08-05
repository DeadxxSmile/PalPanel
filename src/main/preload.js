// PalPanel — preload bridge.
// The only surface the renderer can reach: window controls, state persistence,
// file open/save, and clipboard. No node APIs leak past this file.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {

  window: {
    minimize:     ()   => ipcRenderer.invoke('window:minimize'),
    maximize:     ()   => ipcRenderer.invoke('window:maximize'),
    close:        ()   => ipcRenderer.invoke('window:close'),
    isMaximized:  ()   => ipcRenderer.invoke('window:isMaximized'),
    onMaximized:  (cb) => ipcRenderer.on('window:maximized', (_, val) => cb(val)),
    offMaximized: (cb) => ipcRenderer.removeListener('window:maximized', cb),
  },

  state: {
    load:  ()      => ipcRenderer.invoke('state:load'),
    save:  (state) => ipcRenderer.invoke('state:save', state),
    clear: ()      => ipcRenderer.invoke('state:clear'),
  },

  file: {
    open:      ()        => ipcRenderer.invoke('file:open'),
    saveIni:   (text)    => ipcRenderer.invoke('file:saveIni', text),
    saveSav:   (changed) => ipcRenderer.invoke('file:saveSav', changed),
    savStatus: ()        => ipcRenderer.invoke('file:savStatus'),
  },

  clipboard: {
    write: (text) => ipcRenderer.invoke('clipboard:write', text),
  },
})
