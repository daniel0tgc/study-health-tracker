/// <reference types="node" />

/**
 * Presage SmartSpectra SDK Bridge
 *
 * TypeScript wrapper for the native C++ addon that interfaces with
 * the Presage SmartSpectra C++ SDK.
 */

// Node.js built-in modules - using require for compatibility
const path = require('path');
const fs = require('fs');

export interface VitalsMetrics {
  heartRate: number; // BPM
  breathingRate: number; // RPM (breaths per minute)
  timestamp: number;
}

export type MetricsCallback = (metrics: VitalsMetrics) => void;

// Try to load the native addon
let nativeAddon: any = null;
let addonPath: string;

// Determine the addon path based on platform
const platform = process.platform;
const arch = process.arch;

if (platform === 'darwin') {
  addonPath = path.join(__dirname, `../build/Release/presage_wrapper.node`);
} else if (platform === 'linux') {
  addonPath = path.join(__dirname, `../build/Release/presage_wrapper.node`);
} else if (platform === 'win32') {
  addonPath = path.join(__dirname, `../build/Release/presage_wrapper.node`);
} else {
  addonPath = path.join(__dirname, `../build/Release/presage_wrapper.node`);
}

try {
  if (fs.existsSync(addonPath)) {
    nativeAddon = require(addonPath);
  } else {
    console.warn(`Native addon not found at ${addonPath}. Building required.`);
  }
} catch (error) {
  console.error('Failed to load native addon:', error);
}

export class PresageBridge {
  private apiKey: string;
  private isRunning: boolean = false;
  private metricsCallback: MetricsCallback | null = null;
  private nativeWrapper: any = null;

  constructor(apiKey: string) {
    this.apiKey = apiKey;

    if (!nativeAddon) {
      throw new Error(
        'Presage native addon not available. Please build the addon first:\n' +
        '  cd src/main/presage-bridge\n' +
        '  node-gyp rebuild\n' +
        '\n' +
        'Make sure the Presage SDK is installed:\n' +
        '  - Ubuntu/Linux: sudo apt install libsmartspectra-dev\n' +
        '  - macOS: Contact Presage support for macOS package\n'
      );
    }

    try {
      this.nativeWrapper = new nativeAddon.PresageWrapper(apiKey);
    } catch (error: any) {
      throw new Error(`Failed to create Presage wrapper: ${error.message}`);
    }
  }

  /**
   * Start monitoring vitals
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      throw new Error('Monitoring already started');
    }

    if (!this.apiKey) {
      throw new Error('API key not provided');
    }

    if (!this.nativeWrapper) {
      throw new Error('Native wrapper not initialized');
    }

    try {
      // Set up metrics callback
      this.nativeWrapper.setMetricsCallback((metrics: any) => {
        if (this.metricsCallback) {
          this.metricsCallback({
            heartRate: metrics.heartRate || 0,
            breathingRate: metrics.breathingRate || 0,
            timestamp: metrics.timestamp || Date.now(),
          });
        }
      });

      // Start the container
      const started = this.nativeWrapper.start();
      if (!started) {
        throw new Error('Failed to start Presage container');
      }

      this.isRunning = true;
    } catch (error: any) {
      throw new Error(`Failed to start monitoring: ${error.message}`);
    }
  }

  /**
   * Stop monitoring vitals
   */
  async stop(): Promise<void> {
    if (!this.isRunning) {
      return;
    }

    try {
      if (this.nativeWrapper) {
        this.nativeWrapper.stop();
      }
      this.isRunning = false;
    } catch (error: any) {
      throw new Error(`Failed to stop monitoring: ${error.message}`);
    }
  }

  /**
   * Register callback for metrics updates
   */
  onMetrics(callback: MetricsCallback): void {
    this.metricsCallback = callback;
  }

  /**
   * Get current status
   */
  getStatus(): { isRunning: boolean; hasApiKey: boolean } {
    if (!this.nativeWrapper) {
      return { isRunning: false, hasApiKey: !!this.apiKey };
    }

    try {
      return this.nativeWrapper.getStatus();
    } catch (error) {
      return { isRunning: this.isRunning, hasApiKey: !!this.apiKey };
    }
  }
}
