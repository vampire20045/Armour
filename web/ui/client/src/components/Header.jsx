import React, { useState } from 'react';
import '../styles/Header.css';
import DataLogger from './DataLogger';

const Header = ({
    currentView,
    seizureDetected,
    notifications,
    setNotifications,
    isRecordingRef,
    recordingDataRef,
    onRecordingSaved,
    wsConnected,
    lastRecordingMeta,
    isAnalyzing,
    reportData,
    onAnalyze,
    onViewReport,
}) => {
    const [showDropdown, setShowDropdown] = useState(false);

    const unreadCount = notifications.filter(n => !n.read).length;
    const toggleDropdown = () => setShowDropdown(!showDropdown);
    const markAllAsRead  = () =>
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));

    return (
        <div className="header-container">
            <div className="greeting">
                <h1 className="greeting-title">ARMOR</h1>
                <p className="greeting-subtitle">
                    POWERED BY  <span className="brand-highlight">PSOC AI</span>
                </p>
            </div>

            <div className="header-actions">
                {currentView !== 'dashboard' && (
                    <div className="header-search">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search health data..."
                            style={{
                                background: 'transparent', border: 'none',
                                color: 'var(--text-secondary)', fontSize: '0.9rem',
                                outline: 'none', width: '100%',
                            }}
                        />
                    </div>
                )}

                {/* ── System status pill ── */}
                <div className={`sys-status-pill${wsConnected ? ' ssp--ok' : ' ssp--offline'}`}>
                    <span className="ssp-dot" />
                    <span className="ssp-label">
                        {wsConnected ? 'All Systems Normal' : 'Sensor Offline'}
                    </span>
                </div>

                {/* ── Record button (DataLogger renders its own button + modals) ── */}
                <DataLogger
                    isRecordingRef={isRecordingRef}
                    recordingDataRef={recordingDataRef}
                    onSaved={onRecordingSaved}
                />

                {/* ── AI Analysis ── */}
                <button
                    className={`hdr-action-btn hdr-btn-ai${isAnalyzing ? ' hdr-btn-loading' : ''}${!lastRecordingMeta ? ' hdr-btn-dim' : ''}`}
                    onClick={onAnalyze}
                    disabled={!lastRecordingMeta || isAnalyzing}
                    title={lastRecordingMeta
                        ? `Analyse session: ${lastRecordingMeta.username}`
                        : 'Record a session first'}
                >
                    <span className="hdr-btn-icon">
                        {isAnalyzing ? <span className="hdr-spinner" /> : '🧠'}
                    </span>
                    <span>{isAnalyzing ? 'Analyzing…' : 'AI Analysis'}</span>
                </button>

                {/* ── Download Report ── */}
                <button
                    className={`hdr-action-btn hdr-btn-report${!reportData ? ' hdr-btn-dim' : ''}`}
                    onClick={onViewReport}
                    disabled={!reportData}
                    title={reportData ? 'View AI report' : 'Run AI Analysis first'}
                >
                    <span className="hdr-btn-icon">📄</span>
                    <span>Download Report</span>
                </button>

                {/* ── Notifications ── */}
                <div className="notification-wrapper" style={{ position: 'relative' }}>
                    <div
                        className="notification-btn"
                        onClick={toggleDropdown}
                        style={{
                            position: 'relative',
                            animation: (seizureDetected || unreadCount > 0)
                                ? 'pulse-notification 0.8s ease-in-out infinite' : 'none',
                            cursor: 'pointer',
                        }}
                    >
                        <span className="notification-icon" style={{
                            filter: seizureDetected ? 'hue-rotate(-60deg) saturate(2)' : 'none',
                        }}>🔔</span>

                        {(unreadCount > 0 || seizureDetected) && (
                            <div className="notification-dot" style={{
                                background: (seizureDetected || notifications.some(n => n.type === 'danger' && !n.read))
                                    ? '#dc2626' : '#f59e0b',
                                boxShadow: seizureDetected ? '0 0 12px rgba(220,38,38,0.8)' : 'none',
                                transform: seizureDetected ? 'scale(1.3)' : 'scale(1)',
                            }} />
                        )}

                        {seizureDetected && (
                            <div className="emergency-badge" style={{
                                position: 'absolute', top: '-8px', right: '-8px',
                                background: '#dc2626', color: '#fff', fontSize: '0.65rem',
                                fontWeight: '800', padding: '2px 6px', borderRadius: '10px',
                                border: '2px solid #991b1b',
                                boxShadow: '0 0 8px rgba(220,38,38,0.6)',
                                animation: 'pulse-badge 1s ease-in-out infinite',
                            }}>
                                ⚠️
                            </div>
                        )}
                    </div>

                    {showDropdown && (
                        <div className="notification-dropdown">
                            <div className="dropdown-header">
                                <h3>Notifications</h3>
                                {unreadCount > 0 && <span onClick={markAllAsRead}>Mark all as read</span>}
                            </div>
                            <div className="notification-list">
                                {notifications.length > 0 ? (
                                    notifications.map(notif => (
                                        <div key={notif.id}
                                            className={`notification-item ${notif.read ? 'read' : 'unread'} ${notif.type}`}>
                                            <div className="notif-icon">
                                                {notif.type === 'danger' ? '🚨' : notif.type === 'warning' ? '⚠️' : 'ℹ️'}
                                            </div>
                                            <div className="notif-content">
                                                <p className="notif-message">{notif.message}</p>
                                                <span className="notif-time">{notif.time}</span>
                                            </div>
                                            {!notif.read && <div className="unread-indicator" />}
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-notifications">No new notifications</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Header;

