import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process
// to use the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Monitoring control
  startMonitoring: () => ipcRenderer.invoke('start-monitoring'),
  stopMonitoring: () => ipcRenderer.invoke('stop-monitoring'),

  // Vitals data
  onVitalsUpdate: (callback: (vitals: { heartRate: number; breathingRate: number }) => void) => {
    ipcRenderer.on('vitals-update', (_event, vitals) => callback(vitals));
  },

  // Remove listeners
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  },

  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: any) => ipcRenderer.invoke('save-settings', settings),

  // Database
  saveSession: (session: any) => ipcRenderer.invoke('save-session', session),
});
