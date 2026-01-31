import React from 'react';
import { useSessionStore } from '../store/sessionStore';
import { Heart, Wind } from 'lucide-react';

export function VitalsDisplay() {
  const { currentVitals, currentSession } = useSessionStore();

  if (!currentVitals) {
    return (
      <div className="text-center text-gray-400 py-8">
        <p>Waiting for vitals data...</p>
      </div>
    );
  }

  const sessionDuration = currentSession
    ? Math.floor((Date.now() - currentSession.startTime) / 1000)
    : 0;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Session Timer */}
      <div className="text-center">
        <p className="text-sm text-gray-400 mb-1">Session Duration</p>
        <p className="text-2xl font-mono font-bold text-white">
          {formatTime(sessionDuration)}
        </p>
      </div>

      {/* Vitals Cards */}
      <div className="grid grid-cols-2 gap-4">
        {/* Heart Rate */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Heart className="w-6 h-6 text-red-400" />
            <h3 className="text-sm font-medium text-gray-400">Heart Rate</h3>
          </div>
          <p className="text-3xl font-bold text-white">
            {currentVitals.heartRate}
            <span className="text-lg text-gray-400 ml-1">BPM</span>
          </p>
        </div>

        {/* Breathing Rate */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <Wind className="w-6 h-6 text-blue-400" />
            <h3 className="text-sm font-medium text-gray-400">Breathing Rate</h3>
          </div>
          <p className="text-3xl font-bold text-white">
            {currentVitals.breathingRate}
            <span className="text-lg text-gray-400 ml-1">RPM</span>
          </p>
        </div>
      </div>

      {/* Data Points Count */}
      {currentSession && (
        <div className="text-center text-sm text-gray-500">
          <p>{currentSession.vitals.length} data points collected</p>
        </div>
      )}
    </div>
  );
}
