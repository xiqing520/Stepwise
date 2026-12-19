const { contextBridge, ipcRenderer } = require('electron');

  contextBridge.exposeInMainWorld('stepwiseUpdater', {
    checkForUpdate: (repository, timeout) =>
      ipcRenderer.invoke('stepwise:update-check', { repository, timeout }),
    download: (url, filename, digest, size) =>
      ipcRenderer.invoke('stepwise:update-download', { url, filename, digest, size }),
  });
