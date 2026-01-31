import React, { useEffect, useRef, useState } from 'react';
import { ToggleButton } from './components/ToggleButton';
import { VitalsDisplay } from './components/VitalsDisplay';
import { ConclusionsDisplay } from './components/ConclusionsDisplay';
import { SessionSummary } from './components/SessionSummary';
import { Settings } from './components/Settings';
import { useSessionStore } from './store/sessionStore';
import { AnalysisEngine } from './services/analysis';
import { useElevenLabs } from './hooks/useElevenLabs';
import { Settings as SettingsIcon } from 'lucide-react';

function App() {
  const { currentVitals, isMonitoring, currentSession, addConclusion, stopSession } = useSessionStore();
  const analysisEngineRef = useRef<AnalysisEngine | null>(null);
  const { speak } = useElevenLabs();
  const [showSummary, setShowSummary] = useState(false);
  const [summarySession, setSummarySession] = useState<any>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Initialize analysis engine
  useEffect(() => {
    analysisEngineRef.current = new AnalysisEngine();
    return () => {
      analysisEngineRef.current?.clear();
    };
  }, []);

  // Analyze vitals when they update
  useEffect(() => {
    if (!currentVitals || !isMonitoring || !analysisEngineRef.current) {
      return;
    }

    analysisEngineRef.current.addVitals(currentVitals);
    const conclusion = analysisEngineRef.current.analyze();

    if (conclusion) {
      addConclusion(conclusion);
      // Voice feedback is handled by useElevenLabs hook
    }
  }, [currentVitals, isMonitoring, addConclusion]);

  // Handle session stop and save to database
  useEffect(() => {
    if (!isMonitoring && currentSession) {
      setSummarySession(currentSession);
      setShowSummary(true);

      // Save session to database
      if (window.electronAPI && 'saveSession' in window.electronAPI) {
        (window.electronAPI as any).saveSession(currentSession).catch((err: any) => {
          console.error('Error saving session:', err);
        });
      }
    }
  }, [isMonitoring, currentSession]);

  const handleCloseSummary = () => {
    setShowSummary(false);
    setSummarySession(null);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <button
            onClick={() => setShowSettings(true)}
            className="absolute top-0 right-0 text-gray-400 hover:text-white transition-colors"
            title="Settings"
          >
            <SettingsIcon className="w-6 h-6" />
          </button>
          <h1 className="text-4xl font-bold mb-2">Study Health Tracker</h1>
          <p className="text-gray-400">Monitor your focus and wellness while studying</p>
        </div>

        {/* Main Content */}
        <div className="bg-gray-900 rounded-lg border border-gray-800 p-8">
          {/* Toggle Button */}
          <div className="mb-8">
            <ToggleButton />
          </div>

          {/* Vitals Display */}
          {isMonitoring && (
            <div className="mb-6">
              <VitalsDisplay />
            </div>
          )}

          {/* Conclusions */}
          {isMonitoring && (
            <div className="mb-6">
              <ConclusionsDisplay />
            </div>
          )}

          {/* Instructions */}
          {!isMonitoring && (
            <div className="text-center text-gray-400 space-y-2">
              <p>Click the button above to start monitoring your vitals</p>
              <p className="text-sm">Make sure your webcam is accessible and you're positioned 1-2 feet away</p>
            </div>
          )}
        </div>
      </div>

      {/* Session Summary Modal */}
      {showSummary && summarySession && (
        <SessionSummary session={summarySession} onClose={handleCloseSummary} />
      )}

      {/* Settings Modal */}
      <Settings isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

export default App;
