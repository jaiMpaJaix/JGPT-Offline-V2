const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('jgptDesktop', {
  isDesktop: true,
  getRuntimeInfo: () => ipcRenderer.invoke('jgpt:runtime-info'),
  listModels: () => ipcRenderer.invoke('jgpt:list-models'),
  downloadModel: (payload) => ipcRenderer.invoke('jgpt:download-model', payload),
  cancelDownload: () => ipcRenderer.invoke('jgpt:cancel-download'),
  deleteModel: (fileName) => ipcRenderer.invoke('jgpt:delete-model', fileName),
  importLocalGguf: () => ipcRenderer.invoke('jgpt:import-gguf'),
  installEngine: () => ipcRenderer.invoke('jgpt:install-engine'),
  startEngine: (payload) => ipcRenderer.invoke('jgpt:start-engine', payload),
  stopEngine: () => ipcRenderer.invoke('jgpt:stop-engine'),
  openModelsFolder: () => ipcRenderer.invoke('jgpt:open-models-folder'),
  onProgress: (callback) => {
    const handler = (_, data) => callback(data);
    ipcRenderer.on('jgpt:progress', handler);
    return () => ipcRenderer.removeListener('jgpt:progress', handler);
  },
  onEngineStatus: (callback) => {
    const handler = (_, data) => callback(data);
    ipcRenderer.on('jgpt:engine-status', handler);
    return () => ipcRenderer.removeListener('jgpt:engine-status', handler);
  }
});
