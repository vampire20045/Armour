export type Vec3 = { x: number; y: number; z: number };

export type HistoryPoint = {
  index: number;
  accelX?: number;
  accelY?: number;
  accelZ?: number;
  gyroX?: number;
  gyroY?: number;
  gyroZ?: number;
  temperature?: number;
  emg?: number;
  eda?: number;
  heartRate?: number;
  ppg?: number;
};

export type HealthData = {
  heartRate: number;
  temperature: number;
  weight: number;
  steps: number;
  activityScore: number;
  avgHeartRate: number;
  emg: number;
  eda: number;
  ppg: number;
};

export type SeizureVitals = HealthData & {
  timestamp: string;
  source: string;
  consecutiveCount: number;
};

/** Last server-side seizure inference (persists after transient UI alert clears). */
export type LastSeizureEvent = {
  at: number;
  confidence: number;
  consecutive: number;
  message?: string;
};

export type NotificationItem = {
  id: number;
  type: "danger" | "warning" | "info";
  message: string;
  time: string;
  read: boolean;
};

export type WsCombinedPayload = {
  type: "combined_data";
  timestamp?: string;
  accel?: Vec3;
  gyro?: Vec3;
  temp?: number;
  emg?: number;
  eda?: number;
  heartrate?: number;
  ppg?: number;
};

export type WsSeizurePayload = {
  type: "seizure_alert";
  timestamp?: string;
  message?: string;
  confidence?: number;
  consecutive_count?: number;
};

export type AnalysisFinding = {
  sensor: string;
  observation: string;
  significance: string;
};

export type AnalysisReport = {
  patient: string;
  start_time: string;
  duration_s: number;
  points: number;
  filename: string;
  generated_at: string;
  stats: Record<string, { min: number; max: number; mean: number; std: number }>;
  ai: {
    overall_status: string;
    risk_level: string;
    summary: string;
    findings: AnalysisFinding[];
    recommendations: string[];
    notes: string;
  };
};

export type LastRecordingMeta = {
  filename: string;
  username: string;
  startTime: string;
};

export type WsMessage = WsCombinedPayload | WsSeizurePayload | { type: string };
