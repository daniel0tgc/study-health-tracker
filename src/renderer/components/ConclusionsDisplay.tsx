import React from 'react';
import { useSessionStore } from '../store/sessionStore';
import { Info, AlertTriangle, AlertCircle } from 'lucide-react';

export function ConclusionsDisplay() {
  const { conclusions } = useSessionStore();

  if (conclusions.length === 0) {
    return null;
  }

  const latestConclusion = conclusions[conclusions.length - 1];

  const getIcon = () => {
    switch (latestConclusion.severity) {
      case 'alert':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getBgColor = () => {
    switch (latestConclusion.severity) {
      case 'alert':
        return 'bg-red-900/20 border-red-500';
      case 'warning':
        return 'bg-yellow-900/20 border-yellow-500';
      default:
        return 'bg-blue-900/20 border-blue-500';
    }
  };

  return (
    <div className={`rounded-lg p-4 border-l-4 ${getBgColor()}`}>
      <div className="flex items-start gap-3">
        {getIcon()}
        <div className="flex-1">
          <p className="text-sm text-gray-200">{latestConclusion.message}</p>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(latestConclusion.timestamp).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
}
