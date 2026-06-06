import React, { useEffect, useRef, useState } from 'react';

const LiveDataTerminal = ({ accelerometer, gyroscope, healthData }) => {
    const [logs, setLogs] = useState([]);
    const scrollRef = useRef(null);

    useEffect(() => {
        const timestamp = new Date().toLocaleTimeString();
        const newLogs = [];

        if (accelerometer.x !== 0 || accelerometer.y !== 0 || accelerometer.z !== 0) {
            newLogs.push(`[${timestamp}] ACC_X=${accelerometer.x.toFixed(3)} ACC_Y=${accelerometer.y.toFixed(3)} ACC_Z=${accelerometer.z.toFixed(3)}`);
        }
        if (gyroscope.x !== 0 || gyroscope.y !== 0 || gyroscope.z !== 0) {
            newLogs.push(`[${timestamp}] GYR_X=${gyroscope.x.toFixed(3)} GYR_Y=${gyroscope.y.toFixed(3)} GYR_Z=${gyroscope.z.toFixed(3)}`);
        }

        if (newLogs.length > 0) {
            setLogs(prev => [...prev.slice(-15), ...newLogs]);
        }
    }, [accelerometer, gyroscope]);

    // Update with health data occasionally
    useEffect(() => {
        const timestamp = new Date().toLocaleTimeString();
        setLogs(prev => [...prev.slice(-15), `[${timestamp}] EMG=${healthData.emg.toFixed(1)} EDA=${healthData.eda.toFixed(2)} TEMP=${healthData.temperature.toFixed(1)}`]);
    }, [healthData.heartRate]); // Use heartRate as a trigger for periodic update

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="glass-card" style={{
            height: '300px',
            background: 'rgba(5, 10, 20, 0.8)',
            border: '1px solid var(--accent-primary)',
            padding: '1rem',
            fontFamily: 'monospace',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <h3 style={{ color: 'var(--accent-primary)', marginBottom: '0.5rem', fontSize: '0.9rem', textTransform: 'uppercase' }}>Live Data Stream</h3>
            <div
                ref={scrollRef}
                style={{
                    flex: 1,
                    overflowY: 'auto',
                    fontSize: '0.8rem',
                    color: '#34d399',
                    lineHeight: '1.4'
                }}
            >
                {logs.map((log, i) => (
                    <div key={i} style={{ borderBottom: '1px solid rgba(52, 211, 153, 0.05)', padding: '2px 0' }}>
                        {log}
                    </div>
                ))}
            </div>
        </div>
    );
};

// Internal helper for state update to avoid stale closure (actually not needed if we use functional update)
export default LiveDataTerminal;
