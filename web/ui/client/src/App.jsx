import { useState, useEffect, useRef } from 'react';
import './styles/App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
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

  // Buffering for high-frequency history updates
  const historyBufferRef = useRef([]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8765');

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const timestamp = Date.now();

        switch (data.type) {
          case 'accelerometer':
            const newAccel = { x: data.x, y: data.y, z: data.z };
            setAccelerometer(newAccel);
            // Buffer history update with namespaced keys
            historyBufferRef.current.push({
              accelX: data.x, accelY: data.y, accelZ: data.z,
              index: timestamp
            });
            break;
          case 'gyroscope':
            const newGyro = { x: data.x, y: data.y, z: data.z };
            setGyroscope(newGyro);
            // Buffer history update with namespaced keys
            historyBufferRef.current.push({
              gyroX: data.x, gyroY: data.y, gyroZ: data.z,
              index: timestamp
            });
            break;
          case 'orientation':
            setOrientation(data.value);
            break;
        }
      } catch (error) {
        console.error('Error parsing message:', error);
      }
    };

    // Periodic history sync (THROTTLE: 20Hz)
    const syncInterval = setInterval(() => {
      if (historyBufferRef.current.length === 0) return;

      setHistory(prev => {
        let newHistory = [...prev];
        // Batch all buffered points
        historyBufferRef.current.forEach(point => {
          const last = newHistory[newHistory.length - 1] || {};
          newHistory.push({ ...last, ...point });
        });
        historyBufferRef.current = [];
        return newHistory.slice(-100);
      });
    }, 50);

    return () => {
      ws.close();
      clearInterval(syncInterval);
    };
  }, []);

  // Simulate health vitals updates - merge with history throttling
  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = Date.now();
      const newHeartRate = 72 + Math.sin(timestamp / 5000) * 8 + Math.random() * 4;
      const newTemp = 36.8 + Math.sin(timestamp / 10000) * 0.3 + Math.random() * 0.1;
      const newEMG = Math.abs(Math.sin(timestamp / 1000) * 50) + Math.random() * 10;
      const newEDA = 2.5 + Math.sin(timestamp / 20000) * 0.5 + Math.random() * 0.1;
      const newPPG = 0.5 + Math.sin(timestamp / 500) * 0.4 + Math.random() * 0.05;

      setHealthData(prev => ({
        ...prev,
        heartRate: newHeartRate,
        temperature: newTemp,
        steps: prev.steps + Math.floor(Math.random() * 3),
        activityScore: Math.min(100, prev.activityScore + Math.random() * 0.5),
        emg: newEMG,
        eda: newEDA,
        ppg: newPPG
      }));

      // Add simulated data to the buffer instead of direct state update
      historyBufferRef.current.push({
        heartRate: newHeartRate,
        temperature: newTemp,
        emg: newEMG,
        eda: newEDA,
        ppg: newPPG,
        index: timestamp,
        type: 'simulated'
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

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
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      <div className="main-content">
        <Header />
        {renderView()}
      </div>
    </>
  );
}

export default App;
