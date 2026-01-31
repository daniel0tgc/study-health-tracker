import { create } from 'zustand';
import { VitalsData, AnalysisConclusion, SessionData } from '../../shared/types';

export type { VitalsData, AnalysisConclusion, SessionData };

interface SessionState {
  isMonitoring: boolean;
  currentVitals: VitalsData | null;
  currentSession: SessionData | null;
  sessionHistory: SessionData[];
  conclusions: AnalysisConclusion[];

  // Actions
  startSession: () => void;
  stopSession: () => void;
  updateVitals: (vitals: VitalsData) => void;
  addConclusion: (conclusion: AnalysisConclusion) => void;
  addSessionToHistory: (session: SessionData) => void;
  clearCurrentSession: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  isMonitoring: false,
  currentVitals: null,
  currentSession: null,
  sessionHistory: [],
  conclusions: [],

  startSession: () => {
    const session: SessionData = {
      id: `session-${Date.now()}`,
      startTime: Date.now(),
      vitals: [],
      conclusions: [],
    };
    set({
      isMonitoring: true,
      currentSession: session,
      conclusions: [],
    });
  },

  stopSession: () => {
    const { currentSession } = get();
    if (currentSession) {
      // Calculate averages
      if (currentSession.vitals.length > 0) {
        const avgHR = currentSession.vitals.reduce((sum, v) => sum + v.heartRate, 0) / currentSession.vitals.length;
        const avgBR = currentSession.vitals.reduce((sum, v) => sum + v.breathingRate, 0) / currentSession.vitals.length;
        currentSession.averageHeartRate = Math.round(avgHR);
        currentSession.averageBreathingRate = Math.round(avgBR);
      }
      currentSession.endTime = Date.now();

      set((state) => ({
        isMonitoring: false,
        sessionHistory: [...state.sessionHistory, currentSession],
        currentSession: null,
      }));
    } else {
      set({ isMonitoring: false });
    }
  },

  updateVitals: (vitals: VitalsData) => {
    set((state) => {
      const updatedSession = state.currentSession
        ? {
            ...state.currentSession,
            vitals: [...state.currentSession.vitals, vitals],
          }
        : null;

      return {
        currentVitals: vitals,
        currentSession: updatedSession,
      };
    });
  },

  addConclusion: (conclusion: AnalysisConclusion) => {
    set((state) => {
      const updatedSession = state.currentSession
        ? {
            ...state.currentSession,
            conclusions: [...state.currentSession.conclusions, conclusion],
          }
        : null;

      return {
        conclusions: [...state.conclusions, conclusion],
        currentSession: updatedSession,
      };
    });
  },

  addSessionToHistory: (session: SessionData) => {
    set((state) => ({
      sessionHistory: [...state.sessionHistory, session],
    }));
  },

  clearCurrentSession: () => {
    set({
      currentSession: null,
      currentVitals: null,
      conclusions: [],
    });
  },
}));
