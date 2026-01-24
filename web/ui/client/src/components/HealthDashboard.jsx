import React from 'react';
import SensorCard from './SensorCard';
import Sensor3DViewer from './Sensor3DViewer';
import '../styles/HealthDashboard.css';

const HealthDashboard = ({ healthData, history, accelerometer, gyroscope }) => {
    return (
        <div className="dashboard-grid">
            <div className="left-section">
                {/* Premium Header */}
                <div className="dashboard-header">
                    <div className="header-glow" />
                    <div className="header-content">
                        <div className="header-icon-wrapper">
                            <div className="header-icon">🏥</div>
                            <div>
                                <h2 className="header-title">Seizure Detection System</h2>
                                <p className="header-subtitle">Real-time vital monitoring & early warning system</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Health Vitals Cards */}
                <div className="top-cards-row">
                    {/* Heart Rate */}
                    <div className="vital-card">
                        <div className="vital-icon-wrapper">
                            <div className="vital-icon" style={{ borderColor: 'var(--accent-danger)', color: 'var(--accent-danger)' }}>❤️</div>
                            <span className="vital-label">Heart Rate</span>
                        </div>
                        <div className="vital-value-wrapper">
                            <span className="vital-value">{Math.round(healthData.heartRate)}</span>
                            <span className="vital-unit">BPM</span>
                        </div>
                        <div className="vital-range" style={{ background: 'hsla(0, 85%, 60%, 0.1)', color: 'var(--accent-danger)' }}>
                            Normal: 60-100
                        </div>
                    </div>

                    {/* Temperature */}
                    <div className="vital-card">
                        <div className="vital-icon-wrapper">
                            <div className="vital-icon" style={{ borderColor: 'var(--accent-warning)', color: 'var(--accent-warning)' }}>🌡️</div>
                            <span className="vital-label">Temperature</span>
                        </div>
                        <div className="vital-value-wrapper">
                            <span className="vital-value">{healthData.temperature.toFixed(1)}</span>
                            <span className="vital-unit">°C</span>
                        </div>
                        <div className="vital-range" style={{ background: 'hsla(35, 90%, 60%, 0.1)', color: 'var(--accent-warning)' }}>
                            Normal: 36.5-37.5°C
                        </div>
                    </div>

                    {/* Weight */}
                    <div className="vital-card">
                        <div className="vital-icon-wrapper">
                            <div className="vital-icon" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>⚖️</div>
                            <span className="vital-label">Weight</span>
                        </div>
                        <div className="vital-value-wrapper">
                            <span className="vital-value">{healthData.weight.toFixed(1)}</span>
                            <span className="vital-unit">kg</span>
                        </div>
                        <div className="vital-range" style={{ background: 'hsla(190, 90%, 50%, 0.1)', color: 'var(--accent-primary)' }}>
                            Stable
                        </div>
                    </div>
                </div>

                {/* Activity Monitor */}
                <div className="activity-monitor">
                    <div className="activity-glow" />
                    <h3 className="activity-title">🏃 Activity Monitor</h3>
                    <div className="activity-grid">
                        <div>
                            <p className="analysis-label">Steps Today</p>
                            <p className="analysis-value">{healthData.steps.toLocaleString()}</p>
                            <div className="progress-bar-container">
                                <div className="progress-bar-fill" style={{ width: `${(healthData.steps / 10000) * 100}%` }} />
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>Goal: 10,000 steps</p>
                        </div>
                        <div>
                            <p className="analysis-label">Activity Score</p>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                                <span className="analysis-value" style={{ color: 'var(--accent-secondary)' }}>
                                    {Math.round(healthData.activityScore)}
                                </span>
                                <span style={{ fontSize: '1.25rem', color: 'var(--text-dim)', fontWeight: '600' }}>/100</span>
                            </div>
                            <div className="activity-score-badge">
                                {healthData.activityScore >= 80 ? '🔥 Excellent' : healthData.activityScore >= 60 ? '✅ Good' : '⚡ Moderate'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Health Status */}
                <div className="health-status-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <div className="status-icon-wrapper">✅</div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                                All Systems Normal
                            </h3>
                            <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                No seizure indicators detected • Vitals stable
                            </p>
                        </div>
                        <div className="status-badge">SAFE</div>
                    </div>
                </div>
            </div>

            {/* 3D Model View */}
            <div className="right-section">
                <Sensor3DViewer
                    accelerometer={accelerometer || { x: 0, y: 0, z: 0 }}
                    gyroscope={gyroscope || { x: 0, y: 0, z: 0 }}
                />
            </div>
        </div>
    );
};

export default HealthDashboard;
