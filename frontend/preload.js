const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  isElectron: true,
  getApiPort: () => ipcRenderer.invoke('get-api-port'),
  onApiPortChanged: (callback) => {
    ipcRenderer.on('api-port-changed', (_event, port) => callback(port));
  },
  getOsSettings: () => ipcRenderer.invoke('get-os-settings'),
  saveOsSettings: (settings) => ipcRenderer.invoke('save-os-settings', settings),
  getShortcutStatus: () => ipcRenderer.invoke('get-shortcut-status'),
  onShortcutStatusChanged: (callback) => {
    ipcRenderer.on('shortcut-status-changed', (_event, status) => callback(status));
  },
  getVault: () => ipcRenderer.invoke('get-vault'),
  syncVault: (entities) => ipcRenderer.send('sync-vault', entities),
  onVaultSynced: (callback) => {
    ipcRenderer.on('vault-synced', (_event, entities) => callback(entities));
  }
});
