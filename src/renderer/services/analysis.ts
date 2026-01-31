import { VitalsData, AnalysisConclusion } from '../../shared/types';

interface AnalysisConfig {
  elevatedHeartRateThreshold: number; // BPM
  irregularBreathingThreshold: number; // Coefficient of variation
  analysisWindowSeconds: number; // Rolling window for analysis
}

const DEFAULT_CONFIG: AnalysisConfig = {
  elevatedHeartRateThreshold: 100,
  irregularBreathingThreshold: 0.3,
  analysisWindowSeconds: 60,
};

export class AnalysisEngine {
  private config: AnalysisConfig;
  private vitalsBuffer: VitalsData[] = [];
  private lastAnalysisTime: number = 0;
  private analysisInterval: number = 30000; // Analyze every 30 seconds

  constructor(config: Partial<AnalysisConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Add vitals data point to buffer
   */
  addVitals(vitals: VitalsData): void {
    this.vitalsBuffer.push(vitals);

    // Keep only data within the analysis window
    const cutoffTime = Date.now() - this.config.analysisWindowSeconds * 1000;
    this.vitalsBuffer = this.vitalsBuffer.filter((v) => v.timestamp >= cutoffTime);
  }

  /**
   * Analyze current vitals and generate conclusion if needed
   */
  analyze(): AnalysisConclusion | null {
    const now = Date.now();

    // Don't analyze too frequently
    if (now - this.lastAnalysisTime < this.analysisInterval) {
      return null;
    }

    if (this.vitalsBuffer.length < 3) {
      // Need at least 3 data points for meaningful analysis
      return null;
    }

    this.lastAnalysisTime = now;

    const conclusion = this.generateConclusion();
    return conclusion;
  }

  /**
   * Generate analysis conclusion based on current vitals
   */
  private generateConclusion(): AnalysisConclusion | null {
    const recentVitals = this.vitalsBuffer.slice(-10); // Last 10 readings

    // Calculate averages
    const avgHR = recentVitals.reduce((sum, v) => sum + v.heartRate, 0) / recentVitals.length;
    const avgBR = recentVitals.reduce((sum, v) => sum + v.breathingRate, 0) / recentVitals.length;

    // Calculate variability (coefficient of variation)
    const hrStdDev = this.calculateStdDev(recentVitals.map((v) => v.heartRate));
    const brStdDev = this.calculateStdDev(recentVitals.map((v) => v.breathingRate));
    const hrCV = hrStdDev / avgHR;
    const brCV = brStdDev / avgBR;

    // Check for elevated heart rate
    if (avgHR > this.config.elevatedHeartRateThreshold) {
      const duration = this.getElevatedDuration();
      if (duration > 300000) { // 5 minutes
        return {
          message: `Your heart rate has been elevated (${Math.round(avgHR)} BPM) for over 5 minutes. Consider taking a short break to relax.`,
          timestamp: Date.now(),
          severity: 'alert',
        };
      } else if (duration > 120000) { // 2 minutes
        return {
          message: `I notice your heart rate is elevated at ${Math.round(avgHR)} BPM. Take a few deep breaths.`,
          timestamp: Date.now(),
          severity: 'warning',
        };
      }
    }

    // Check for irregular breathing
    if (brCV > this.config.irregularBreathingThreshold) {
      return {
        message: `Your breathing pattern seems irregular. Try to take slow, deep breaths to help you focus.`,
        timestamp: Date.now(),
        severity: 'warning',
      };
    }

    // Check for good focus state
    if (avgHR >= 60 && avgHR <= 85 && brCV < 0.15) {
      return {
        message: `Great focus! Your vitals are stable. Keep up the good work.`,
        timestamp: Date.now(),
        severity: 'info',
      };
    }

    // Check for very low heart rate (possible fatigue)
    if (avgHR < 55 && recentVitals.length >= 5) {
      return {
        message: `Your heart rate is quite low. Make sure you're staying alert and hydrated.`,
        timestamp: Date.now(),
        severity: 'info',
      };
    }

    // Default: no conclusion needed
    return null;
  }

  /**
   * Calculate standard deviation
   */
  private calculateStdDev(values: number[]): number {
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  /**
   * Get duration of elevated heart rate in milliseconds
   */
  private getElevatedDuration(): number {
    const threshold = this.config.elevatedHeartRateThreshold;
    let startTime: number | null = null;

    for (const vitals of this.vitalsBuffer) {
      if (vitals.heartRate > threshold) {
        if (startTime === null) {
          startTime = vitals.timestamp;
        }
      } else {
        if (startTime !== null) {
          // Reset if we drop below threshold
          startTime = null;
        }
      }
    }

    if (startTime === null) {
      return 0;
    }

    return Date.now() - startTime;
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<AnalysisConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Clear buffer
   */
  clear(): void {
    this.vitalsBuffer = [];
    this.lastAnalysisTime = 0;
  }
}
