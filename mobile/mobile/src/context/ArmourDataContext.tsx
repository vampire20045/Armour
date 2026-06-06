import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Vibration } from "react-native";
import { getDefaultWsUrl } from "@/config/wsUrl";
import type {
  HealthData,
  HistoryPoint,
  LastSeizureEvent,
  NotificationItem,
  SeizureVitals,
  Vec3,
  WsCombinedPayload,
  WsSeizurePayload,
} from "@/types/armour";

type ArmourDataContextValue = {
  wsConnected: boolean;
  lastSampleAt: number | null;
  lastSeizureEvent: LastSeizureEvent | null;
  refreshStream: () => void;
  healthData: HealthData;
  history: HistoryPoint[];
  accelerometer: Vec3;
  gyroscope: Vec3;
  seizureDetected: boolean;
  seizureVitals: SeizureVitals | null;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  // Recording
  isRecording: boolean;
  startRecording: (username: string) => void;
  stopRecording: () => Promise<void>;
  recordingProgress: number;
  recordingElapsed: number;
  recordingUsername: string;
  lastRecordingMeta: LastRecordingMeta | null;
  // Analysis
  isAnalyzing: boolean;
  analysisReport: AnalysisReport | null;
  runAnalysis: () => Promise<void>;
};

const defaultHealth: HealthData = {
  heartRate: 72,
  temperature: 36.8,
  weight: 70.5,
  steps: 8234,
  activityScore: 78,
  avgHeartRate: 74,
  emg: 0,
  eda: 2.5,
  ppg: 0.5,
};

const RECORD_DURATION = 60; // seconds

const ArmourDataContext = createContext<ArmourDataContextValue | null>(null);

export function ArmourDataProvider({ children }: { children: React.ReactNode }) {
  const [streamGeneration, setStreamGeneration] = useState(0);
  const [wsConnected, setWsConnected] = useState(false);
  const [lastSampleAt, setLastSampleAt] = useState<number | null>(null);
  const [lastSeizureEvent, setLastSeizureEvent] = useState<LastSeizureEvent | null>(null);
  const [accelerometer, setAccelerometer] = useState<Vec3>({ x: 0, y: 0, z: 0 });
  const [gyroscope, setGyroscope] = useState<Vec3>({ x: 0, y: 0, z: 0 });
  const [healthData, setHealthData] = useState<HealthData>(defaultHealth);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [seizureDetected, setSeizureDetected] = useState(false);
  const [seizureVitals, setSeizureVitals] = useState<SeizureVitals | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Recording & Analysis state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const [recordingUsername, setRecordingUsername] = useState("");
  const [lastRecordingMeta, setLastRecordingMeta] = useState<LastRecordingMeta | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);

  const healthDataRef = useRef(healthData);
  const smoothedDataRef = useRef<Record<string, number>>({});
  const dataQueueRef = useRef<WsCombinedPayload[]>([]);
  const lastProcessedPointRef = useRef<HistoryPoint | null>(null);

  const recordingDataRef = useRef<HistoryPoint[]>([]);
  const recordingStartTimeRef = useRef<number | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    healthDataRef.current = healthData;
  }, [healthData]);

  const refreshStream = useCallback(() => {
    dataQueueRef.current = [];
    setStreamGeneration((g) => g + 1);
  }, []);

  const applySmoothing = useCallback((key: string, value: number, factor = 0.2) => {
    if (smoothedDataRef.current[key] === undefined) {
      smoothedDataRef.current[key] = value;
    } else {
      smoothedDataRef.current[key] =
        value * factor + smoothedDataRef.current[key] * (1 - factor);
    }
    return smoothedDataRef.current[key];
  }, []);

  const handleDataPoint = useCallback(
    (data: WsCombinedPayload) => {
      const timestamp = data.timestamp
        ? new Date(data.timestamp).getTime()
        : Date.now();

      if (data.accel) setAccelerometer(data.accel);
      if (data.gyro) setGyroscope(data.gyro);

      const newHealthData: Partial<HealthData> = {};
      if (data.temp !== undefined)
        newHealthData.temperature = applySmoothing("temperature", data.temp, 0.1);
      if (data.emg !== undefined) newHealthData.emg = applySmoothing("emg", data.emg, 0.2);
      if (data.eda !== undefined) newHealthData.eda = applySmoothing("eda", data.eda, 0.1);
      if (data.heartrate !== undefined)
        newHealthData.heartRate = applySmoothing("heartRate", data.heartrate, 0.1);
      if (data.ppg !== undefined) newHealthData.ppg = applySmoothing("ppg", data.ppg, 0.3);

      if (Object.keys(newHealthData).length > 0) {
        setHealthData((prev) => ({ ...prev, ...newHealthData }));
      }

      const historyPoint: HistoryPoint = { index: timestamp };
      if (data.accel) {
        historyPoint.accelX = applySmoothing("accelX", data.accel.x, 0.4);
        historyPoint.accelY = applySmoothing("accelY", data.accel.y, 0.4);
        historyPoint.accelZ = applySmoothing("accelZ", data.accel.z, 0.4);
      }
      if (data.gyro) {
        historyPoint.gyroX = applySmoothing("gyroX", data.gyro.x, 0.4);
        historyPoint.gyroY = applySmoothing("gyroY", data.gyro.y, 0.4);
        historyPoint.gyroZ = applySmoothing("gyroZ", data.gyro.z, 0.4);
      }
      if (newHealthData.temperature !== undefined)
        historyPoint.temperature = newHealthData.temperature;
      if (newHealthData.emg !== undefined) historyPoint.emg = newHealthData.emg;
      if (newHealthData.eda !== undefined) historyPoint.eda = newHealthData.eda;
      if (newHealthData.heartRate !== undefined)
        historyPoint.heartRate = newHealthData.heartRate;
      if (newHealthData.ppg !== undefined) historyPoint.ppg = newHealthData.ppg;

      lastProcessedPointRef.current = historyPoint;

      // Capture into recording buffer
      if (isRecording) {
        recordingDataRef.current.push({ ...historyPoint });
      }

      setHistory((prev) => {
        const last = prev[prev.length - 1] ?? {};
        const newPoint: HistoryPoint = { ...last, ...historyPoint };
        const next = [...prev, newPoint];
        return next.length > 100 ? next.slice(-100) : next;
      });

      setLastSampleAt(timestamp);
    },
    [applySmoothing, isRecording]
  );

  // Recording Actions
  const startRecording = useCallback((name: string) => {
    if (isRecording) return;
    recordingDataRef.current = [];
    recordingStartTimeRef.current = Date.now();
    setRecordingUsername(name);
    setRecordingProgress(0);
    setRecordingElapsed(0);
    setIsRecording(true);

    recordingTimerRef.current = setInterval(() => {
      if (!recordingStartTimeRef.current) return;
      const elapsed = (Date.now() - recordingStartTimeRef.current) / 1000;
      const clamped = Math.min(elapsed, RECORD_DURATION);
      setRecordingElapsed(clamped);
      setRecordingProgress((clamped / RECORD_DURATION) * 100);

      if (elapsed >= RECORD_DURATION) {
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
        // Can't call async stopRecording directly in setInterval easily without issues
        // so we just let it sit at 100% and wait for explicit stop or auto-stop logic
      }
    }, 100);
  }, [isRecording]);

  const stopRecording = useCallback(async () => {
    if (!isRecording) return;
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    setIsRecording(false);

    const collected = [...recordingDataRef.current];
    const backendUrl = getBackendUrl();

    try {
      const res = await fetch(`${backendUrl}/save-recording`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: recordingUsername.trim(),
          data: collected,
        }),
      });
      const result = await res.json();
      if (result.status === "ok") {
        const meta: LastRecordingMeta = {
          filename: result.filename,
          username: recordingUsername.trim(),
          startTime: new Date(recordingStartTimeRef.current!).toISOString(),
        };
        setLastRecordingMeta(meta);
        setAnalysisReport(null);
      }
    } catch (err) {
      console.error("[Recording] failed to save:", err);
    }
  }, [isRecording, recordingUsername]);

  // Auto-stop recording
  useEffect(() => {
    if (isRecording && recordingElapsed >= RECORD_DURATION) {
      stopRecording();
    }
  }, [isRecording, recordingElapsed, stopRecording]);

  const runAnalysis = useCallback(async () => {
    if (!lastRecordingMeta || isAnalyzing) return;
    setIsAnalyzing(true);
    const backendUrl = getBackendUrl();
    try {
      const res = await fetch(`${backendUrl}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: lastRecordingMeta.filename,
          username: lastRecordingMeta.username,
          startTime: lastRecordingMeta.startTime,
        }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setAnalysisReport(data.report);
      }
    } catch (err) {
      console.error("[Analysis] failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [lastRecordingMeta, isAnalyzing]);

  useEffect(() => {
    const id = setInterval(() => {
      if (dataQueueRef.current.length > 0) {
        const pullCount = dataQueueRef.current.length > 20 ? 3 : 1;
        for (let i = 0; i < pullCount; i++) {
          const raw = dataQueueRef.current.shift();
          if (raw) handleDataPoint(raw);
        }
      }
    }, 40);
    return () => clearInterval(id);
  }, [handleDataPoint]);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;
    let isComponentMounted = true;

    const connectWs = () => {
      const url = getDefaultWsUrl();
      ws = new WebSocket(url);

      ws.onopen = () => {
        console.log("[WS] Connected to", url);
        if (isComponentMounted) setWsConnected(true);
      };
      
      ws.onclose = (e) => {
        console.log("[WS] Disconnected:", e.code, e.reason);
        if (isComponentMounted) {
          setWsConnected(false);
          // Auto-reconnect after 3 seconds
          reconnectTimeout = setTimeout(connectWs, 3000);
        }
      };
      
      ws.onerror = (e) => {
        console.error("[WS] Error occurred");
        // onerror is usually followed by onclose, so we don't need to trigger reconnect here
      };

      ws.onmessage = (event) => {
        try {
          const parsed: unknown = JSON.parse(String(event.data));
          if (!parsed || typeof parsed !== "object" || !("type" in parsed)) return;
          const data = parsed as { type: string };

          if (data.type === "combined_data") {
            dataQueueRef.current.push(data as WsCombinedPayload);
            if (dataQueueRef.current.length > 100) dataQueueRef.current.shift();
            return;
          }

          if (data.type === "seizure_alert") {
            const alert = data as WsSeizurePayload;
            const conf = alert.confidence ?? 0;
            const consec = alert.consecutive_count ?? 0;

            setLastSeizureEvent({
              at: Date.now(),
              confidence: conf,
              consecutive: consec,
              message: alert.message,
            });

            setSeizureDetected(true);
            setSeizureVitals({
              ...healthDataRef.current,
              timestamp: alert.timestamp ?? new Date().toLocaleTimeString(),
              source: "Inference engine",
              consecutiveCount: consec,
            });

            const consecutiveInfo = consec ? ` · ${consec} consecutive hits` : "";
            const confPct = (conf * 100).toFixed(0);

            setNotifications((prev) => [
              {
                id: Date.now(),
                type: "danger",
                message:
                  alert.message ??
                  `Seizure-equivalent pattern (inference ${confPct}%${consecutiveInfo}). Correlation required.`,
                time: "Just now",
                read: false,
              },
              ...prev,
            ]);
            Vibration.vibrate([0, 400, 120, 400, 120, 600]);
          }
        } catch {
          /* ignore parse errors */
        }
      };
    };

    connectWs();

    return () => {
      isComponentMounted = false;
      clearTimeout(reconnectTimeout);
      if (ws) {
        ws.onclose = null; // Prevent reconnect loop on unmount
        ws.close();
      }
    };
  }, [streamGeneration]);

  useEffect(() => {
    if (!seizureDetected) return;
    const t = setTimeout(() => setSeizureDetected(false), 10_000);
    return () => clearTimeout(t);
  }, [seizureDetected]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo<ArmourDataContextValue>(
    () => ({
      wsConnected,
      lastSampleAt,
      lastSeizureEvent,
      refreshStream,
      healthData,
      history,
      accelerometer,
      gyroscope,
      seizureDetected,
      seizureVitals,
      notifications,
      markAllNotificationsRead,
      isRecording,
      startRecording,
      stopRecording,
      recordingProgress,
      recordingElapsed,
      recordingUsername,
      lastRecordingMeta,
      isAnalyzing,
      analysisReport,
      runAnalysis,
    }),
    [
      wsConnected,
      lastSampleAt,
      lastSeizureEvent,
      refreshStream,
      healthData,
      history,
      accelerometer,
      gyroscope,
      seizureDetected,
      seizureVitals,
      notifications,
      markAllNotificationsRead,
      isRecording,
      startRecording,
      stopRecording,
      recordingProgress,
      recordingElapsed,
      recordingUsername,
      lastRecordingMeta,
      isAnalyzing,
      analysisReport,
      runAnalysis,
    ]
  );

  return (
    <ArmourDataContext.Provider value={value}>{children}</ArmourDataContext.Provider>
  );
}

export function useArmourData(): ArmourDataContextValue {
  const ctx = useContext(ArmourDataContext);
  if (!ctx) throw new Error("useArmourData must be used within ArmourDataProvider");
  return ctx;
}
