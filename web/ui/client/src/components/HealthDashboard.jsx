import SensorCard from './SensorCard';
import SensorChart from './SensorChart';
import '../styles/HealthDashboard.css';

const HealthDashboard = ({ healthData, history, seizureDetected, seizureVitals, accelerometer, gyroscope }) => {
    return (
        <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="left-section">
                {/* Seizure Detection Status Box - Always Visible */}
                <div className="seizure-status-box" style={{
                    background: seizureDetected
                        ? 'linear-gradient(135deg, #dc2626, #991b1b)'
                        : 'linear-gradient(135deg, hsla(150, 80%, 50%, 0.15), hsla(150, 80%, 35%, 0.1))',
                    border: seizureDetected
                        ? '2px solid #fca5a5'
                        : '2px solid hsla(150, 80%, 50%, 0.3)',
                    borderRadius: 'var(--border-radius-lg)',
                    padding: '2rem',
                    marginBottom: '2rem',
                    animation: seizureDetected ? 'pulse-alert 1s ease-in-out infinite' : 'none',
                    boxShadow: seizureDetected
                        ? '0 0 40px rgba(220, 38, 38, 0.6)'
                        : '0 8px 32px -8px hsla(150, 80%, 50%, 0.3)',
                    transition: 'all 0.3s ease'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{
                            fontSize: '3rem',
                            animation: seizureDetected ? 'rotate 2s linear infinite' : 'none'
                        }}>
                            {seizureDetected ? '🚨' : '✅'}
                        </div>
                        <div style={{ flex: 1 }}>
                            <h2 style={{
                                fontSize: '2rem',
                                fontWeight: '800',
                                color: seizureDetected ? '#fff' : 'var(--accent-success)',
                                marginBottom: '0.5rem',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em'
                            }}>
                                {seizureDetected ? '⚠️ SEIZURE DETECTED' : 'All Systems Normal'}
                            </h2>
                            <p style={{
                                fontSize: '1.1rem',
                                color: seizureDetected ? '#fca5a5' : 'var(--text-secondary)',
                                fontWeight: '600'
                            }}>
                                {seizureDetected
                                    ? `Emergency Response Activated • Time: ${seizureVitals?.timestamp}`
                                    : 'Real-time monitoring active • No abnormalities detected'}
                            </p>
                        </div>
                    </div>

                    {/* Vitals at Seizure Time - Only show when seizure detected */}
                    {seizureDetected && seizureVitals && (
                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1.5rem',
                            background: 'rgba(0, 0, 0, 0.3)',
                            borderRadius: '12px',
                            border: '1px solid rgba(252, 165, 165, 0.3)'
                        }}>
                            <h3 style={{
                                fontSize: '1.2rem',
                                fontWeight: '700',
                                color: '#fca5a5',
                                marginBottom: '1rem'
                            }}>Vitals at Detection:</h3>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                gap: '1rem'
                            }}>
                                <div>
                                    <p style={{ color: '#fca5a5', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Heart Rate</p>
                                    <p style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '700' }}>{Math.round(seizureVitals.heartRate)} BPM</p>
                                </div>
                                <div>
                                    <p style={{ color: '#fca5a5', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Temperature</p>
                                    <p style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '700' }}>{seizureVitals.temperature.toFixed(1)}°C</p>
                                </div>
                                <div>
                                    <p style={{ color: '#fca5a5', fontSize: '0.85rem', marginBottom: '0.25rem' }}>EMG</p>
                                    <p style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '700' }}>{seizureVitals.emg.toFixed(1)} µV</p>
                                </div>
                                <div>
                                    <p style={{ color: '#fca5a5', fontSize: '0.85rem', marginBottom: '0.25rem' }}>EDA</p>
                                    <p style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '700' }}>{seizureVitals.eda.toFixed(2)} µS</p>
                                </div>
                                <div>
                                    <p style={{ color: '#fca5a5', fontSize: '0.85rem', marginBottom: '0.25rem' }}>PPG</p>
                                    <p style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '700' }}>{seizureVitals.ppg.toFixed(2)}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>



                {/* Real-time Vitals Grid */}
                <div className="top-cards-row" style={{
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    filter: seizureDetected ? 'saturate(1.5) hue-rotate(-10deg)' : 'none'
                }}>
                    <SensorCard
                        title="Heart Rate"
                        value={healthData.heartRate}
                        unit="BPM"
                        icon="❤️"
                        color={seizureDetected ? "0" : "350"}
                        dataKey="heartRate"
                        history={history}
                    />
                    <SensorCard
                        title="Body Temp"
                        value={healthData.temperature}
                        unit="°C"
                        icon="🌡️"
                        color={seizureDetected ? "0" : "40"}
                        dataKey="temperature"
                        history={history}
                    />
                    <SensorCard
                        title="EMG Signal"
                        value={healthData.emg}
                        unit="µV"
                        icon="💪"
                        color={seizureDetected ? "0" : "190"}
                        dataKey="emg"
                        history={history}
                    />
                    <SensorCard
                        title="EDA Response"
                        value={healthData.eda}
                        unit="µS"
                        icon="⚡"
                        color={seizureDetected ? "0" : "210"}
                        dataKey="eda"
                        history={history}
                    />
                </div>



                {/* row 1: Movement */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1.75rem',
                    marginTop: '1.75rem',
                    filter: seizureDetected ? 'saturate(1.5) hue-rotate(-10deg)' : 'none'
                }}>
                    <SensorChart
                        title="Live Acceleration (m/s²)"
                        data={history}
                        xKey="accelX"
                        yKey="accelY"
                        zKey="accelZ"
                    />
                    <SensorChart
                        title="EMG Signal Waveform"
                        data={history}
                        xKey="emg"
                        yKey="emg"
                        zKey="emg"
                    />
                </div>

                {/* row 2: PPG & Temperature */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1.75rem',
                    marginTop: '1.75rem',
                    filter: seizureDetected ? 'saturate(1.5) hue-rotate(-10deg)' : 'none'
                }}>
                    <SensorChart
                        title="Heart Rate"
                        data={history}
                        xKey="ppg"
                        yKey="ppg"
                        zKey="ppg"
                    />
                    <SensorChart
                        title="Body Temp History (°C)"
                        data={history}
                        xKey="temperature"
                        yKey="temperature"
                        zKey="temperature"
                    />
                </div>

                {/* row 3: EMG & EDA */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1.75rem',
                    marginTop: '1.75rem',
                    filter: seizureDetected ? 'saturate(1.5) hue-rotate(-10deg)' : 'none'
                }}>

                    <SensorChart
                        title="EDA Response Waveform"
                        data={history}
                        xKey="eda"
                        yKey="eda"
                        zKey="eda"
                    />
                </div>
            </div>
        </div>
    );
};

export default HealthDashboard;
