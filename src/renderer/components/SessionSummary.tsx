import React from 'react';
import { useSessionStore, SessionData } from '../store/sessionStore';
import { X, TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface SessionSummaryProps {
  session: SessionData;
  onClose: () => void;
}

export function SessionSummary({ session, onClose }: SessionSummaryProps) {
  const formatDuration = (start: number, end?: number): string => {
    const duration = ((end || Date.now()) - start) / 1000;
    const mins = Math.floor(duration / 60);
    const secs = Math.floor(duration % 60);
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-gray-700 max-w-2xl w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Session Summary</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Duration */}
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-blue-400" />
              <h3 className="font-semibold text-white">Duration</h3>
            </div>
            <p className="text-xl text-gray-300">
              {formatDuration(session.startTime, session.endTime)}
            </p>
          </div>

          {/* Averages */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-sm text-gray-400 mb-1">Average Heart Rate</h3>
              <p className="text-2xl font-bold text-white">
                {session.averageHeartRate || 'N/A'}
                <span className="text-sm text-gray-400 ml-1">BPM</span>
              </p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="text-sm text-gray-400 mb-1">Average Breathing Rate</h3>
              <p className="text-2xl font-bold text-white">
                {session.averageBreathingRate || 'N/A'}
                <span className="text-sm text-gray-400 ml-1">RPM</span>
              </p>
            </div>
          </div>

          {/* Insights */}
          {session.conclusions.length > 0 && (
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold text-white mb-3">Key Insights</h3>
              <div className="space-y-2">
                {session.conclusions.map((conclusion, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded border-l-4 ${
                      conclusion.severity === 'alert'
                        ? 'bg-red-900/20 border-red-500'
                        : conclusion.severity === 'warning'
                        ? 'bg-yellow-900/20 border-yellow-500'
                        : 'bg-blue-900/20 border-blue-500'
                    }`}
                  >
                    <p className="text-sm text-gray-200">{conclusion.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-gray-400">
              <p>Data Points: <span className="text-white font-semibold">{session.vitals.length}</span></p>
            </div>
            <div className="text-gray-400">
              <p>Insights: <span className="text-white font-semibold">{session.conclusions.length}</span></p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
