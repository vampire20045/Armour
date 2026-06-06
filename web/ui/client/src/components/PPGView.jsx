import React from 'react';
import SensorChart from './SensorChart';
import Heart3DViewer from './Heart3DViewer';
import '../styles/SensorView.css';

const PPGView = ({ data, history }) => {
    // Use the latest heart rate from history or default to 0
    const latestPoint = history[history.length - 1] || {};
    const heartRate = Math.round(latestPoint.heartRate || 0);

    return (
        <div className="dashboard-grid">
            <div className="left-section">
                {/* Header */}
                <div className="sensor-header">
                    <div className="sensor-header-glow" />
                    <div className="sensor-header-content">
                        <div className="sensor-header-icon">❤️</div>
                        <div>
                            <h2 className="sensor-header-title">PPG Monitoring</h2>
                            <p className="sensor-header-subtitle">Photoplethysmography - Blood Flow & Pulse Waveform</p>
                        </div>
                    </div>
                </div>

                {/* PPG Data Card */}
                <div className="top-cards-row">
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon">📈</div>
                            <span className="sensor-card-label">Pulse Intensity</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{data.toFixed(3)}</span>
                            <span className="sensor-card-unit">rel. units</span>
                        </div>
                    </div>
                </div>

                {/* Analysis Card */}
                <div className="analysis-card">
                    <h3 className="analysis-title">📊 Pulse Analysis</h3>
                    <div className="analysis-grid">
                        <div>
                            <p className="analysis-label">Est. Heart Rate</p>
                            <p className="analysis-value">{heartRate}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>BPM</p>
                        </div>
                        <div>
                            <p className="analysis-label">Signal Quality</p>
                            <div className="analysis-status-badge" style={{
                                background: 'hsla(150, 80%, 50%, 0.1)',
                                color: 'var(--accent-success)'
                            }}>
                                EXCELLENT
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <SensorChart title="PPG Waveform" data={history} xKey="ppg" yKey="ppg" zKey="ppg" />
                </div>
            </div>

            <div className="right-section">
                <Heart3DViewer pulseRate={heartRate} />

                <div className="stats-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '700' }}>PPG Statistics</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="stats-item">
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>Mean Amplitude</p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                {(history.reduce((acc, curr) => acc + (curr.ppg || 0), 0) / (history.length || 1)).toFixed(3)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PPGView;
