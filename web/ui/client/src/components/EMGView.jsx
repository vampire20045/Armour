import React from 'react';
import SensorChart from './SensorChart';
import '../styles/SensorView.css';

const EMGView = ({ data, history }) => {
    return (
        <div className="dashboard-grid">
            <div className="left-section">
                {/* Header */}
                <div className="sensor-header">
                    <div className="sensor-header-glow" />
                    <div className="sensor-header-content">
                        <div className="sensor-header-icon">💪</div>
                        <div>
                            <h2 className="sensor-header-title">EMG Monitoring</h2>
                            <p className="sensor-header-subtitle">Electromyography - Muscle Activity Analysis</p>
                        </div>
                    </div>
                </div>

                {/* EMG Data Card */}
                <div className="top-cards-row">
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon">⚡</div>
                            <span className="sensor-card-label">Muscle Intensity</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{data.toFixed(1)}</span>
                            <span className="sensor-card-unit">µV</span>
                        </div>
                    </div>
                </div>

                {/* Analysis Card */}
                <div className="analysis-card">
                    <h3 className="analysis-title">📊 Muscle Analysis</h3>
                    <div className="analysis-grid">
                        <div>
                            <p className="analysis-label">Peak Amplitude</p>
                            <p className="analysis-value">{Math.max(...history.map(h => h.emg || 0)).toFixed(1)}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>µV</p>
                        </div>
                        <div>
                            <p className="analysis-label">Status</p>
                            <div className="analysis-status-badge" style={{
                                background: data > 40 ? 'hsla(0, 85%, 60%, 0.1)' : 'hsla(150, 80%, 50%, 0.1)',
                                color: data > 40 ? 'var(--accent-danger)' : 'var(--accent-success)'
                            }}>
                                {data > 40 ? '⚠️ High Load' : '✅ Relaxed'}
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <SensorChart title="EMG Signal" data={history} xKey="emg" yKey="emg" zKey="emg" />
                </div>
            </div>

            <div className="right-section">
                <div className="stats-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '700' }}>EMG Statistics</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="stats-item">
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>Average Intensity</p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                {(history.reduce((acc, curr) => acc + (curr.emg || 0), 0) / (history.length || 1)).toFixed(1)} µV
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EMGView;
