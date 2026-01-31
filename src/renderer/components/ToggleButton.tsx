import React, { useState } from 'react';
import { usePresage } from '../hooks/usePresage';
import { useSessionStore } from '../store/sessionStore';
import { Play, Square } from 'lucide-react';

export function ToggleButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { startMonitoring, stopMonitoring } = usePresage();
  const { isMonitoring, startSession, stopSession } = useSessionStore();

  const handleToggle = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (isMonitoring) {
        await stopMonitoring();
        stopSession();
      } else {
        await startMonitoring();
        startSession();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to toggle monitoring');
      console.error('Toggle error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={handleToggle}
        disabled={isLoading}
        className={`
          relative w-32 h-32 rounded-full flex items-center justify-center
          transition-all duration-300 transform hover:scale-105 active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isMonitoring
            ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/50'
            : 'bg-green-500 hover:bg-green-600 shadow-lg shadow-green-500/50'
          }
        `}
      >
        {isLoading ? (
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
        ) : isMonitoring ? (
          <Square className="w-12 h-12 text-white" fill="white" />
        ) : (
          <Play className="w-12 h-12 text-white" fill="white" />
        )}
      </button>

      <div className="text-center">
        <p className="text-lg font-semibold text-gray-200">
          {isMonitoring ? 'Monitoring Active' : 'Ready to Monitor'}
        </p>
        {error && (
          <p className="text-sm text-red-400 mt-2">{error}</p>
        )}
      </div>
    </div>
  );
}
