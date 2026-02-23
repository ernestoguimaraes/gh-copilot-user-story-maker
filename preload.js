const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('api', {
  sendMessage: (message) => ipcRenderer.invoke('send-to-copilot', message),
  onResponseChunk: (callback) => ipcRenderer.on('copilot-response-chunk', (event, data) => callback(data)),
  onResponseComplete: (callback) => ipcRenderer.on('copilot-response-complete', () => callback()),
  onError: (callback) => ipcRenderer.on('copilot-error', (event, data) => callback(data)),
  onReady: (callback) => ipcRenderer.on('copilot-ready', () => callback()),
  retryInitialization: () => ipcRenderer.send('retry-copilot-init')
});
