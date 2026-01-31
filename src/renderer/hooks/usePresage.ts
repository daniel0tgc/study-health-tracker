import { useEffect, useCallback } from 'react';
import { useSessionStore, VitalsData } from '../store/sessionStore';

declare global {
  interface Window {
    electronAPI: {
      startMonitoring: () => Promise<{ success: boolean; error?: string }>;
      stopMonitoring: () => Promise<{ success: boolean; error?: string }>;
      onVitalsUpdate: (callback: (vitals: { heartRate: number; breathingRate: number; timestamp: number }) => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  }
}

export function usePresage() {
  const { updateVitals, isMonitoring } = useSessionStore();

  useEffect(() => {
    if (!window.electronAPI) {
      console.error('Electron API not available');
      return;
    }

    // Set up vitals update listener
    window.electronAPI.onVitalsUpdate((vitals) => {
      const vitalsData: VitalsData = {
        heartRate: vitals.heartRate,
        breathingRate: vitals.breathingRate,
        timestamp: vitals.timestamp || Date.now(),
      };
      updateVitals(vitalsData);
    });

    // Cleanup on unmount
    return () => {
      if (window.electronAPI) {
        window.electronAPI.removeAllListeners('vitals-update');
      }
    };
  }, [updateVitals]);

  const startMonitoring = useCallback(async () => {
    if (!window.electronAPI) {
      throw new Error('Electron API not available');
    }
    const result = await window.electronAPI.startMonitoring();
    if (!result.success) {
      throw new Error(result.error || 'Failed to start monitoring');
    }
    return result;
  }, []);

  const stopMonitoring = useCallback(async () => {
    if (!window.electronAPI) {
      throw new Error('Electron API not available');
    }
    const result = await window.electronAPI.stopMonitoring();
    if (!result.success) {
      throw new Error(result.error || 'Failed to stop monitoring');
    }
    return result;
  }, []);

  return {
    startMonitoring,
    stopMonitoring,
    isMonitoring,
  };
}
