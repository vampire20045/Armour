import React from 'react';
import SensorChart from './SensorChart';
import '../styles/SensorView.css';

const EDAView = ({ data, history }) => {
    return (
        <div className="dashboard-grid">
            <div className="left-section">
                {/* Header */}
                <div className="sensor-header">
                    <div className="sensor-header-glow" />
                    <div className="sensor-header-content">
                        <div className="sensor-header-icon">⚡</div>
                        <div>
                            <h2 className="sensor-header-title">EDA Monitoring</h2>
                            <p className="sensor-header-subtitle">Electrodermal Activity - Skin Conductance & Stress</p>
                        </div>
                    </div>
                </div>

                {/* EDA Data Card */}
                <div className="top-cards-row">
                    <div className="sensor-card">
                        <div className="sensor-card-icon-wrapper">
                            <div className="sensor-card-icon">📏</div>
                            <span className="sensor-card-label">Skin Conductance</span>
                        </div>
                        <div className="sensor-card-value-wrapper">
                            <span className="sensor-card-value">{data.toFixed(2)}</span>
                            <span className="sensor-card-unit">µS</span>
                        </div>
                    </div>
                </div>

                {/* Analysis Card */}
                <div className="analysis-card">
                    <h3 className="analysis-title">📊 Stress Analysis</h3>
                    <div className="analysis-grid">
                        <div>
                            <p className="analysis-label">Basal Level</p>
                            <p className="analysis-value">{(history.reduce((acc, curr) => acc + (curr.eda || 0), 0) / (history.length || 1)).toFixed(2)}</p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>µS</p>
                        </div>
                        <div>
                            <p className="analysis-label">Level</p>
                            <div className="analysis-status-badge" style={{
                                background: data > 3.0 ? 'hsla(0, 85%, 60%, 0.1)' : 'hsla(150, 80%, 50%, 0.1)',
                                color: data > 3.0 ? 'var(--accent-danger)' : 'var(--accent-success)'
                            }}>
                                {data > 3.0 ? '⚠️ High' : '✅ Low'}
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <SensorChart title="EDA Trend" data={history} xKey="eda" yKey="eda" zKey="eda" />
                </div>
            </div>

            <div className="right-section">
                <div className="stats-card">
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--accent-primary)', fontWeight: '700' }}>EDA Statistics</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="stats-item">
                            <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '600' }}>Peak Conductance</p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                {Math.max(...history.map(h => h.eda || 0)).toFixed(2)} µS
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EDAView;
