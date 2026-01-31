import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';
import { SessionData, VitalsData, AnalysisConclusion } from '../shared/types';

let db: Database.Database | null = null;

function getDbPath(): string {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'sessions.db');
}

export function initializeDatabase(): void {
  if (db) {
    return;
  }

  const dbPath = getDbPath();
  db = new Database(dbPath);

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      start_time INTEGER NOT NULL,
      end_time INTEGER,
      average_heart_rate REAL,
      average_breathing_rate REAL
    );

    CREATE TABLE IF NOT EXISTS vitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      heart_rate INTEGER NOT NULL,
      breathing_rate INTEGER NOT NULL,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS conclusions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      message TEXT NOT NULL,
      severity TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE INDEX IF NOT EXISTS idx_vitals_session ON vitals(session_id);
    CREATE INDEX IF NOT EXISTS idx_conclusions_session ON conclusions(session_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_time ON sessions(start_time);
  `);
}

export function saveSession(session: SessionData): void {
  if (!db) {
    initializeDatabase();
  }

  if (!db) {
    throw new Error('Database not initialized');
  }

  const insertSession = db.prepare(`
    INSERT OR REPLACE INTO sessions (id, start_time, end_time, average_heart_rate, average_breathing_rate)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertVitals = db.prepare(`
    INSERT INTO vitals (session_id, heart_rate, breathing_rate, timestamp)
    VALUES (?, ?, ?, ?)
  `);

  const insertConclusion = db.prepare(`
    INSERT INTO conclusions (session_id, message, severity, timestamp)
    VALUES (?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    insertSession.run(
      session.id,
      session.startTime,
      session.endTime || null,
      session.averageHeartRate || null,
      session.averageBreathingRate || null
    );

    for (const vital of session.vitals) {
      insertVitals.run(
        session.id,
        vital.heartRate,
        vital.breathingRate,
        vital.timestamp
      );
    }

    for (const conclusion of session.conclusions) {
      insertConclusion.run(
        session.id,
        conclusion.message,
        conclusion.severity,
        conclusion.timestamp
      );
    }
  });

  transaction();
}

export function getSessions(limit: number = 50): SessionData[] {
  if (!db) {
    initializeDatabase();
  }

  if (!db) {
    return [];
  }

  const sessions = db.prepare(`
    SELECT * FROM sessions
    ORDER BY start_time DESC
    LIMIT ?
  `).all(limit) as any[];

  const getVitals = db.prepare(`
    SELECT heart_rate, breathing_rate, timestamp
    FROM vitals
    WHERE session_id = ?
    ORDER BY timestamp ASC
  `);

  const getConclusions = db.prepare(`
    SELECT message, severity, timestamp
    FROM conclusions
    WHERE session_id = ?
    ORDER BY timestamp ASC
  `);

  return sessions.map((session) => ({
    id: session.id,
    startTime: session.start_time,
    endTime: session.end_time || undefined,
    averageHeartRate: session.average_heart_rate || undefined,
    averageBreathingRate: session.average_breathing_rate || undefined,
    vitals: getVitals.all(session.id).map((v: any) => ({
      heartRate: v.heart_rate,
      breathingRate: v.breathing_rate,
      timestamp: v.timestamp,
    })),
    conclusions: getConclusions.all(session.id).map((c: any) => ({
      message: c.message,
      severity: c.severity as 'info' | 'warning' | 'alert',
      timestamp: c.timestamp,
    })),
  }));
}

export function getSessionById(sessionId: string): SessionData | null {
  if (!db) {
    initializeDatabase();
  }

  if (!db) {
    return null;
  }

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId) as any;
  if (!session) {
    return null;
  }

  const getVitals = db.prepare(`
    SELECT heart_rate, breathing_rate, timestamp
    FROM vitals
    WHERE session_id = ?
    ORDER BY timestamp ASC
  `);

  const getConclusions = db.prepare(`
    SELECT message, severity, timestamp
    FROM conclusions
    WHERE session_id = ?
    ORDER BY timestamp ASC
  `);

  return {
    id: session.id,
    startTime: session.start_time,
    endTime: session.end_time || undefined,
    averageHeartRate: session.average_heart_rate || undefined,
    averageBreathingRate: session.average_breathing_rate || undefined,
    vitals: getVitals.all(sessionId).map((v: any) => ({
      heartRate: v.heart_rate,
      breathingRate: v.breathing_rate,
      timestamp: v.timestamp,
    })),
    conclusions: getConclusions.all(sessionId).map((c: any) => ({
      message: c.message,
      severity: c.severity as 'info' | 'warning' | 'alert',
      timestamp: c.timestamp,
    })),
  };
}

export function deleteSession(sessionId: string): void {
  if (!db) {
    initializeDatabase();
  }

  if (!db) {
    return;
  }

  const deleteSession = db.prepare('DELETE FROM sessions WHERE id = ?');
  const deleteVitals = db.prepare('DELETE FROM vitals WHERE session_id = ?');
  const deleteConclusions = db.prepare('DELETE FROM conclusions WHERE session_id = ?');

  const transaction = db.transaction(() => {
    deleteVitals.run(sessionId);
    deleteConclusions.run(sessionId);
    deleteSession.run(sessionId);
  });

  transaction();
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
