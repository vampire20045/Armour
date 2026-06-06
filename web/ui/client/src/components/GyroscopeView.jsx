import React from 'react';
import SensorChart from './SensorChart';
import '../styles/SensorView.css';

const GyroscopeView = ({ gyroscope, history }) => {
    const magnitude = Math.sqrt(gyroscope.x ** 2 + gyroscope.y ** 2 + gyroscope.z ** 2);

    return (
        <div className="dashboard-grid">
            <div className="left-section">
                {/* Header */}
                <div className="sensor-header">
                    <div className="sensor-header-glow" />
                    <div className="sensor-header-content">
                        <div className="sensor-header-icon">🔄</div>
                        <div>
                            <h2 className="sensor-header-title">Gyroscope Analysis</h2>
                            <p className="sensor-header-subtitle">Real-time rotational movement & angular velocity</p>
                        </div>
                    </div>
                </div>

                {/* AXIS Cards */}
                <div className="top-cards-row">
                    {/* X Rotation */}
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon" style={{ borderColor: 'var(--accent-danger)', color: 'var(--accent-danger)' }}>↻</div>
                            <span className="sensor-card-label">Pitch (X)</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{gyroscope.x.toFixed(3)}</span>
                            <span className="sensor-card-unit">rad/s</span>
                        </div>
                    </div>

                    {/* Y Rotation */}
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>⟲</div>
                            <span className="sensor-card-label">Yaw (Y)</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{gyroscope.y.toFixed(3)}</span>
                            <span className="sensor-card-unit">rad/s</span>
                        </div>
                    </div>

                    {/* Z Rotation */}
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon" style={{ borderColor: 'var(--accent-success)', color: 'var(--accent-success)' }}>⥁</div>
                            <span className="sensor-card-label">Roll (Z)</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{gyroscope.z.toFixed(3)}</span>
                            <span className="sensor-card-unit">rad/s</span>
                        </div>
                    </div>
                </div>

                {/* Analysis Card */}
                <div className="analysis-card">
                    <h3 className="analysis-title">🌀 Rotation Analysis</h3>
                    <div className="analysis-grid">
                        <div>
                            <p className="analysis-label">Angular Magnitude</p>
                            <p className="analysis-value">{magnitude.toFixed(3)}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>rad/s</p>
                        </div>
                        <div>
                            <p className="analysis-label">Rotation Status</p>
                            <div className="analysis-status-badge" style={{
                                background: magnitude > 1 ? 'hsla(0, 85%, 60%, 0.1)' : 'hsla(150, 80%, 50%, 0.1)',
                                color: magnitude > 1 ? 'var(--accent-danger)' : 'var(--accent-success)'
                            }}>
                                {magnitude > 1 ? '⚡ High Rotation' : '✅ Stable'}
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <SensorChart title="Gyroscope History" data={history} xKey="gyroX" yKey="gyroY" zKey="gyroZ" />
                </div>
            </div>

            <div className="right-section">
                <div className="stats-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '700' }}>Rotation Statistics</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="stats-item">
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>Max Pitch (X)</p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                {Math.max(...history.map(h => Math.abs(h.gyroX || 0))).toFixed(3)} rad/s
                            </p>
                        </div>
                        <div className="stats-item">
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>Max Yaw (Y)</p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                {Math.max(...history.map(h => Math.abs(h.gyroY || 0))).toFixed(3)} rad/s
                            </p>
                        </div>
                        <div className="stats-item">
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>Max Roll (Z)</p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                {Math.max(...history.map(h => Math.abs(h.gyroZ || 0))).toFixed(3)} rad/s
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GyroscopeView;
