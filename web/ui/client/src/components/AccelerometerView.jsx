import React from 'react';
import OrientationDisplay from './OrientationDisplay';
import Sensor3DViewer from './Sensor3DViewer';
import SensorChart from './SensorChart';
import '../styles/SensorView.css';

const AccelerometerView = ({ accelerometer, gyroscope, orientation, history }) => {
    const magnitude = Math.sqrt(accelerometer.x ** 2 + accelerometer.y ** 2 + accelerometer.z ** 2);

    return (
        <div className="dashboard-grid">
            <div className="left-section">
                {/* Header */}
                <div className="sensor-header">
                    <div className="sensor-header-glow" />
                    <div className="sensor-header-content">
                        <div className="sensor-header-icon">🧭</div>
                        <div>
                            <h2 className="sensor-header-title">Accelerometer Analysis</h2>
                            <p className="sensor-header-subtitle">Real-time acceleration & movement tracking</p>
                        </div>
                    </div>
                </div>

                {/* AXIS Cards */}
                <div className="top-cards-row">
                    {/* X Axis */}
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon" style={{ borderColor: 'var(--accent-danger)', color: 'var(--accent-danger)' }}>X</div>
                            <span className="sensor-card-label">Lateral</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{accelerometer.x.toFixed(2)}</span>
                            <span className="sensor-card-unit">m/s²</span>
                        </div>
                    </div>

                    {/* Y Axis */}
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>Y</div>
                            <span className="sensor-card-label">Vertical</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{accelerometer.y.toFixed(2)}</span>
                            <span className="sensor-card-unit">m/s²</span>
                        </div>
                    </div>

                    {/* Z Axis */}
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon" style={{ borderColor: 'var(--accent-success)', color: 'var(--accent-success)' }}>Z</div>
                            <span className="sensor-card-label">Forward</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{accelerometer.z.toFixed(2)}</span>
                            <span className="sensor-card-unit">m/s²</span>
                        </div>
                    </div>
                </div>

                {/* Analysis Card */}
                <div className="analysis-card">
                    <h3 className="analysis-title">📊 Movement Analysis</h3>
                    <div className="analysis-grid">
                        <div>
                            <p className="analysis-label">Total Magnitude</p>
                            <p className="analysis-value">{magnitude.toFixed(2)}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>m/s²</p>
                        </div>
                        <div>
                            <p className="analysis-label">Movement Status</p>
                            <div className="analysis-status-badge" style={{
                                background: magnitude > 2 ? 'hsla(0, 85%, 60%, 0.1)' : 'hsla(150, 80%, 50%, 0.1)',
                                color: magnitude > 2 ? 'var(--accent-danger)' : 'var(--accent-success)'
                            }}>
                                {magnitude > 2 ? '⚠️ High Activity' : '✅ Normal'}
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <SensorChart title="Accelerometer History" data={history} xKey="accelX" yKey="accelY" zKey="accelZ" />
                </div>
            </div>

            <div className="right-section">
                <OrientationDisplay orientation={orientation} />
                <Sensor3DViewer
                    accelerometer={accelerometer}
                    gyroscope={gyroscope}
                />
            </div>
        </div>
    );
};

export default AccelerometerView;
