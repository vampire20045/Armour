import { useState, useEffect, useRef } from 'react';
import './styles/App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ReportModal from './components/ReportModal';
import HealthDashboard from './components/HealthDashboard';
import AccelerometerView from './components/AccelerometerView';
import GyroscopeView from './components/GyroscopeView';
import EMGView from './components/EMGView';
import EDAView from './components/EDAView';
import PPGView from './components/PPGView';
import TemperatureView from './components/TemperatureView';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [accelerometer, setAccelerometer] = useState({ x: 0, y: 0, z: 0 });
  const [gyroscope, setGyroscope] = useState({ x: 0, y: 0, z: 0 });
  const [orientation, setOrientation] = useState('WAITING...');

  // Health vitals and additional sensors data
  const [healthData, setHealthData] = useState({
    heartRate: 72,
    temperature: 36.8,
    weight: 70.5,
    steps: 8234,
    activityScore: 78,
    avgHeartRate: 74,
    emg: 0,
    eda: 2.5,
    ppg: 0.5
  });

  // History for graphs (last 100 points)
  const [history, setHistory] = useState([]);

  // Seizure detection state
  const [seizureDetected, setSeizureDetected] = useState(false);
  const [seizureVitals, setSeizureVitals] = useState(null);
  const [notifications, setNotifications] = useState([]);

  // WebSocket connection status
  const [wsConnected, setWsConnected] = useState(false);

  // Recording + AI analysis state
  const [lastRecordingMeta, setLastRecordingMeta] = useState(null);
  const [reportData, setReportData]               = useState(null);
  const [isAnalyzing, setIsAnalyzing]             = useState(false);
  const [showReport, setShowReport]               = useState(false);

  const audioRef = useRef(null);

  const healthDataRef = useRef(healthData);
  const smoothedDataRef = useRef({});
  const dataQueueRef = useRef([]);
  const lastProcessedPointRef = useRef(null);

  // Recording session refs (written by DataLogger, read here without causing re-renders)
  const isRecordingRef   = useRef(false);
  const recordingDataRef = useRef([]);

  // EMA Smoothing Function
  const applySmoothing = (key, value, factor = 0.2) => {
    if (value === undefined || value === null) return value;
    if (smoothedDataRef.current[key] === undefined) {
      smoothedDataRef.current[key] = value;
    } else {
      smoothedDataRef.current[key] = (value * factor) + (smoothedDataRef.current[key] * (1 - factor));
    }
    return smoothedDataRef.current[key];
  };

  useEffect(() => {
    healthDataRef.current = healthData;
  }, [healthData]);

  // Seizure Detection Thresholds (NORMAL mode to prevent false positives)
  const THRESHOLDS = { accel: 25, gyro: 10, emg: 80, eda: 5 };

  // Seizure detection algorithm
  const detectSeizure = (accel, gyro, emg, eda) => {
    // Detect abnormal patterns in sensor data
    const accelMagnitude = Math.sqrt(accel.x ** 2 + accel.y ** 2 + accel.z ** 2);
    const gyroMagnitude = Math.sqrt(gyro.x ** 2 + gyro.y ** 2 + gyro.z ** 2);

    // Seizure indicators: high acceleration, high rotation, high EMG, and elevated EDA
    const highAcceleration = accelMagnitude > THRESHOLDS.accel;
    const highRotation = gyroMagnitude > THRESHOLDS.gyro;
    const highEMG = emg > THRESHOLDS.emg;
    const highEDA = eda > THRESHOLDS.eda;

    // Trigger seizure if multiple indicators are present
    return (highAcceleration && highRotation) || (highEMG && highEDA);
  };

  const handleDataPoint = (data) => {
    // Use server timestamp if available, fallback to Date.now()
    const timestamp = data.timestamp ? new Date(data.timestamp).getTime() : Date.now();

    // Update ACC
    if (data.accel) {
      setAccelerometer(data.accel);
    }
    // Update Gyro
    if (data.gyro) {
      setGyroscope(data.gyro);
    }
    // Update Vitals with smoothing
    const newHealthData = {};
    if (data.temp !== undefined) newHealthData.temperature = applySmoothing('temperature', data.temp, 0.1);
    if (data.emg !== undefined) newHealthData.emg = applySmoothing('emg', data.emg, 0.2);
    if (data.eda !== undefined) newHealthData.eda = applySmoothing('eda', data.eda, 0.1);
    if (data.heartrate !== undefined) newHealthData.heartRate = applySmoothing('heartRate', data.heartrate, 0.1);
    if (data.ppg !== undefined) newHealthData.ppg = applySmoothing('ppg', data.ppg, 0.3);

    if (Object.keys(newHealthData).length > 0) {
      setHealthData(prev => ({ ...prev, ...newHealthData }));
    }

    // Sync all to history in ONE point (using smoothed values from newHealthData)
    const historyPoint = { index: timestamp };
    if (data.accel) {
      historyPoint.accelX = applySmoothing('accelX', data.accel.x, 0.4);
      historyPoint.accelY = applySmoothing('accelY', data.accel.y, 0.4);
      historyPoint.accelZ = applySmoothing('accelZ', data.accel.z, 0.4);
    }
    if (data.gyro) {
      historyPoint.gyroX = applySmoothing('gyroX', data.gyro.x, 0.4);
      historyPoint.gyroY = applySmoothing('gyroY', data.gyro.y, 0.4);
      historyPoint.gyroZ = applySmoothing('gyroZ', data.gyro.z, 0.4);
    }
    if (newHealthData.temperature !== undefined) historyPoint.temperature = newHealthData.temperature;
    if (newHealthData.emg !== undefined) historyPoint.emg = newHealthData.emg;
    if (newHealthData.eda !== undefined) historyPoint.eda = newHealthData.eda;
    if (newHealthData.heartRate !== undefined) historyPoint.heartRate = newHealthData.heartRate;
    if (newHealthData.ppg !== undefined) historyPoint.ppg = newHealthData.ppg;

    lastProcessedPointRef.current = historyPoint;

    // Capture into recording buffer when a session is active
    if (isRecordingRef.current) {
      recordingDataRef.current.push({ ...historyPoint });
    }

    setHistory(prev => {
      const last = prev[prev.length - 1] || {};
      const newPoint = { ...last, ...historyPoint };
      const newHistory = [...prev, newPoint];
      // Keep only the last 100 points for better history view but limited for performance
      return newHistory.length > 100 ? newHistory.slice(-100) : newHistory;
    });
  };

  // Playback Interval for Smooth Graphs
  useEffect(() => {
    const interval = setInterval(() => {
      const queue = dataQueueRef.current;
      if (queue.length === 0) return;

      // Drain the entire queue every tick to keep latency near zero.
      // We process every sample (smoothing/recording need it) but defer
      // expensive re-renders to a single batched setState below.
      const batch = queue.splice(0, queue.length);
      for (const data of batch) {
        handleDataPoint(data);
      }
    }, 33); // ~30 FPS render cadence; queue is fully drained each tick

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8765');

    ws.onopen  = () => setWsConnected(true);
    ws.onerror = () => setWsConnected(false);
    ws.onclose = () => setWsConnected(false);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // Use server timestamp if available, fallback to Date.now()
        const timestamp = data.timestamp ? new Date(data.timestamp).getTime() : Date.now();

        switch (data.type) {
          case 'combined_data':
            // Instead of direct update, push to queue for smooth playback
            dataQueueRef.current.push(data);
            if (dataQueueRef.current.length > 100) {
              // Prevent memory leak if something goes wrong
              dataQueueRef.current.shift();
            }
            break;
          case 'seizure_alert':
            console.warn('🚨 AI SEIZURE ALERT:', data);
            setSeizureDetected(true);
            setSeizureVitals({
              ...healthDataRef.current,
              timestamp: data.timestamp || new Date().toLocaleTimeString(),
              source: 'AI Model',
              consecutiveCount: data.consecutive_count || 0
            });

            // Add to notifications
            const consecutiveInfo = data.consecutive_count ? ` (${data.consecutive_count} consecutive)` : '';
            setNotifications(prev => [{
              id: Date.now(),
              type: 'danger',
              message: data.message || `🚨 AI MODEL: Seizure activity detected!${consecutiveInfo} (Conf: ${((data.confidence || 0) * 100).toFixed(1)}%)`,
              time: 'Just now',
              read: false
            }, ...prev]);

            // Play alarm sound
            if (audioRef.current) {
              audioRef.current.play().catch(err => console.error('Audio play failed:', err));
            }
            break;
        }
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  // Seizure detection effect - DISABLED: Now using AI Model output from WebSocket
  /*
  useEffect(() => {
    const isSeizure = detectSeizure(accelerometer, gyroscope, healthData.emg, healthData.eda);
    if (isSeizure && !seizureDetected) {
       // ... local detection logic ...
    }
  }, [accelerometer, gyroscope, healthData.emg, healthData.eda]);
  */

  // Auto-reset seizure alert after 10 seconds if it was triggered by AI
  useEffect(() => {
    if (seizureDetected) {
      const timer = setTimeout(() => {
        setSeizureDetected(false);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [seizureDetected]);

  // ── Recording saved callback (called by DataLogger) ──────────────────────
  const handleRecordingSaved = (meta) => {
    setLastRecordingMeta(meta);
    setReportData(null);  // clear old report when a new session is recorded
  };

  // ── AI analysis ──────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!lastRecordingMeta || isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch('http://localhost:8766/analyze', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          filename:  lastRecordingMeta.filename,
          username:  lastRecordingMeta.username,
          startTime: lastRecordingMeta.startTime,
        }),
      });
      const data = await res.json();
      if (data.status === 'ok') {
        setReportData(data.report);
      } else {
        console.error('[Analyze] server error:', data.message);
      }
    } catch (err) {
      console.error('[Analyze] request failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <HealthDashboard
            healthData={healthData}
            history={history}
            accelerometer={accelerometer}
            gyroscope={gyroscope}
          />
        );
      case 'accelerometer':
        return (
          <AccelerometerView
            accelerometer={accelerometer}
            gyroscope={gyroscope}
            orientation={orientation}
            history={history}
          />
        );
      case 'gyroscope':
        return <GyroscopeView gyroscope={gyroscope} history={history} />;
      case 'emg':
        return <EMGView data={healthData.emg} history={history} />;
      case 'eda':
        return <EDAView data={healthData.eda} history={history} />;
      case 'ppg':
        return <PPGView data={healthData.ppg} history={history} />;
      case 'temperature':
        return <TemperatureView data={healthData.temperature} history={history} />;
      default:
        return (
          <HealthDashboard
            healthData={healthData}
            history={history}
            accelerometer={accelerometer}
            gyroscope={gyroscope}
          />
        );
    }
  };

  return (
    <>
      {/* Hidden audio element for alarm */}
      <audio ref={audioRef} loop>
        <source src="/beep-warning-6387.mp3" type="audio/mpeg" />
        {/* Fallback to data URL with simple beep tone */}
        <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVa/m77BdGQxInN7xwHEkBiyByvLZiTYIHGe67eeeTRALUKbj8LljHAY5k9fyy3krBSR2yPDekUAKFV6z6OunVRQKRp/g8r5sIQUxh9Hz04MzBiBuwO/jmEgND1Wv5u+wXRkMSJze8cBxJAYsgcry2Ik2CBxnuu3nm00QC1Cm4/C5YxwGOZPX8st5KwUkdsjw3pFAChVes+jrp1UUCkaf4PK+bCEFMYfR89ODMwYgbsDv45hIDQ9Vr+bvsF0ZDEic3vHAcSQGLIHK8tiJNggcZ7rt559NEAtQpuPwuWMcBjmT1/LLeSsFJHbI8N6RQAoVXrPo66dVFApGn+DyvmwhBTGH0fPTgzMGIG7A7+OYSA0PVa/m77BdGQxInN7xwHEkBiyByvLYiTYIHGe67eeeTRALUKbj8LljHAY5k9jyy3krBSR2yPDekUAKFV6z6OunVRQKRp/g8r5sIQUxh9Hz04MzBiBuwO/jmEgND1Wv5u+wXRkMSJze8cBxJAYsgcry2Ik2CBxnuu3nnUwQC1Cm4/C5YxwGOZPY8st5KwUkdsjw3pFAChVes+jrp1UUCkaf4PK+bCEFMYfR89ODMwYgbsDv45hIDQ9Vr+bvsF0ZDEic3vHAcSQGLIHK8tiJNggcZ7rt551MEAtQpuPwuWMcBjmT2PLLeSsFJHbI8N6RQAoVXrPo66dVFApGn+DyvmwhBTGH0fPTgzMGIG7A7+OYSA0PVa/m77BdGQxInN7xwHEkBiyByvLYiTYIHGe67eeeTRALUKbj8LljHAY5k9jyy3krBSR2yPDekUAKFV6z6OunVRQKRp/g8r5sIQUxh9Hz04MzBiBuwO/jmEgND1Wv5u+wXRkMSJze8cBxJAYsgcry2Ik2CBxnuu3nnkwQC1Cm4/C5YxwGOZPY8st5KwUkdsjw3pFAChVes+jrp1UUCkaf4PK+bCEFMYfR89ODMwYgbsDv45hIDQ9Vr+bvsF0ZDEic3vHAcSQGLIHK8tiJNggcZ7rt555MEAtQpuPwuWMcBjmT2PLLeSsFJHbI8N6RQAoVXrPo66dVFApGn+DyvmwhBTGH0fPTgzMGIG7A7+OYSA0PVa/m77BdGQxInN7xwHEkBiyByvLYiTYIHGe67eeeTRALUKbj8LljHAY5k9jyy3krBSR2yPDekUAKFV6z6OunVRQKRp/g8r5sIQUxh9Hz04MzBiBuwO/jmEgND1Wv5u+wXRkMSJze8cBxJAYsgcry2Ik2CBxnuu3nnkwQC1Cm4/C5YxwGOZPY8st5KwUkdsjw3pFAChVes+jrp1UUCkaf4PK+bCEFMYfR89ODMwYgbsDv45hIDQ9Vr+bvsF0ZDEic3vHAcSQGLIHK8tiJNggcZ7rt555MEAtQpuPwuWMcBjmT2PLLeSsFJHbI8N6RQAoVXrPo66dVFApGn+DyvmwhBTGH0fPTgzMGIG7A7+OYSA0PVa/m77BdGQxInN7xwHEkBiyByvLYiTYIHGe67eeeTRALUKbj8LljHAY5k9jyy3krBSR2yPDekUAKFV6z6OunVRQKRp/g8r5sIQUxh9Hz04MzBi==" type="audio/wav" />
      </audio>

      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      <div className="main-content">
        <Header
          currentView={currentView}
          seizureDetected={seizureDetected}
          notifications={notifications}
          setNotifications={setNotifications}
          isRecordingRef={isRecordingRef}
          recordingDataRef={recordingDataRef}
          onRecordingSaved={handleRecordingSaved}
          wsConnected={wsConnected}
          lastRecordingMeta={lastRecordingMeta}
          isAnalyzing={isAnalyzing}
          reportData={reportData}
          onAnalyze={handleAnalyze}
          onViewReport={() => setShowReport(true)}
        />
        {currentView === 'dashboard' ? (
          <HealthDashboard
            healthData={healthData}
            history={history}
            seizureDetected={seizureDetected}
            seizureVitals={seizureVitals}
            accelerometer={accelerometer}
            gyroscope={gyroscope}
          />
        ) : renderView()}
      </div>

      {showReport && reportData && (
        <ReportModal report={reportData} onClose={() => setShowReport(false)} />
      )}
    </>
  );
}

export default App;
