'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('captureLauncher', {
  getState: () => ipcRenderer.invoke('capture:launcher:get'),
  open: () => ipcRenderer.invoke('capture:launcher:action', 'open'),
  retry: () => ipcRenderer.invoke('capture:launcher:action', 'retry'),
  finish: () => ipcRenderer.invoke('capture:launcher:action', 'finish'),
  checkUpdates: () => ipcRenderer.invoke('capture:launcher:action', 'check-updates'),
  downloadUpdate: () => ipcRenderer.invoke('capture:launcher:action', 'download-update'),
  back: () => ipcRenderer.invoke('capture:launcher:action', 'back'),
  getExtensionSetup: () => ipcRenderer.invoke('capture:launcher:extension:get'),
  openExtensions: () => ipcRenderer.invoke('capture:launcher:extension:action', 'extensions'),
  openExtensionFolder: () => ipcRenderer.invoke('capture:launcher:extension:action', 'folder'),
  closeExtensionSetup: () => ipcRenderer.invoke('capture:launcher:extension:action', 'close'),
  onState: (listener) => {
    ipcRenderer.on('capture:launcher:state', (_event, state) => listener(state));
  },
});
