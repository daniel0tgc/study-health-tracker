export interface VitalsData {
  heartRate: number;
  breathingRate: number;
  timestamp: number;
}

export interface AnalysisConclusion {
  message: string;
  timestamp: number;
  severity: 'info' | 'warning' | 'alert';
}

export interface SessionData {
  id: string;
  startTime: number;
  endTime?: number;
  vitals: VitalsData[];
  conclusions: AnalysisConclusion[];
  averageHeartRate?: number;
  averageBreathingRate?: number;
}
