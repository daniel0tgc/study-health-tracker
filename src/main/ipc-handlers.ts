import { ipcMain, app } from 'electron';
import { PresageBridge } from './presage-bridge/presage-wrapper';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { initializeDatabase, saveSession } from '../database/db';

// Load environment variables
dotenv.config();

let presageBridge: PresageBridge | null = null;
let isMonitoring = false;

// Settings file path
const settingsPath = path.join(app.getPath('userData'), 'settings.json');

function getSettings(): any {
  try {
    if (fs.existsSync(settingsPath)) {
      const fileSettings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      // Merge with environment variables (env takes precedence)
      return {
        presageApiKey: process.env.PRESAGE_API_KEY || fileSettings.presageApiKey || '',
        elevenLabsApiKey: process.env.ELEVENLABS_API_KEY || fileSettings.elevenLabsApiKey || '',
        elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID || fileSettings.elevenLabsVoiceId || '21m00Tcm4TlvDq8ikWAM',
        alertThresholds: fileSettings.alertThresholds || {
          elevatedHeartRate: 100,
          irregularBreathing: 0.3,
        },
      };
    }
  } catch (error) {
    console.error('Error reading settings:', error);
  }
  return {
    presageApiKey: process.env.PRESAGE_API_KEY || '',
    elevenLabsApiKey: process.env.ELEVENLABS_API_KEY || '',
    elevenLabsVoiceId: process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM',
    alertThresholds: {
      elevatedHeartRate: 100,
      irregularBreathing: 0.3,
    },
  };
}

function saveSettings(settings: any): void {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export function setupIpcHandlers(): void {
  // Initialize database
  initializeDatabase();

  // Start monitoring
  ipcMain.handle('start-monitoring', async () => {
    if (isMonitoring) {
      return { success: false, error: 'Already monitoring' };
    }

    try {
      const settings = getSettings();
      if (!settings.presageApiKey) {
        return { success: false, error: 'Presage API key not configured' };
      }

      if (!presageBridge) {
        presageBridge = new PresageBridge(settings.presageApiKey);
      }

      await presageBridge.start();
      isMonitoring = true;

      // Set up callback for vitals updates
      presageBridge.onMetrics((metrics) => {
        const mainWindow = require('electron').BrowserWindow.getAllWindows()[0];
        if (mainWindow) {
          mainWindow.webContents.send('vitals-update', {
            heartRate: metrics.heartRate,
            breathingRate: metrics.breathingRate,
            timestamp: Date.now(),
          });
        }
      });

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // Stop monitoring
  ipcMain.handle('stop-monitoring', async (_event, sessionData?: any) => {
    if (!isMonitoring) {
      return { success: false, error: 'Not monitoring' };
    }

    try {
      if (presageBridge) {
        await presageBridge.stop();
      }
      isMonitoring = false;

      // Save session to database if provided
      if (sessionData) {
        try {
          saveSession(sessionData);
        } catch (dbError) {
          console.error('Error saving session to database:', dbError);
        }
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // Get settings
  ipcMain.handle('get-settings', () => {
    return getSettings();
  });

  // Save settings
  ipcMain.handle('save-settings', (_event, settings: any) => {
    saveSettings(settings);
    return { success: true };
  });

  // Save session to database
  ipcMain.handle('save-session', (_event, session: any) => {
    try {
      saveSession(session);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });
}
