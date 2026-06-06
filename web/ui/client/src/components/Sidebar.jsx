import React from 'react';
import '../styles/Sidebar.css';

const Sidebar = ({ currentView, onNavigate }) => {
    return (
        <div className="sidebar">
            <div className="logo-section">
                <div className="logo-wrapper">
                    <div className="logo-inner">
                        <img
                            src="/logo.png"
                            alt="Armour Logo"
                            className="logo-img"
                        />
                    </div>
                    <span className="brand-name">
                        ARMOUR
                    </span>
                </div>
            </div>

            <div className="nav-icons">
                <div
                    className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
                    onClick={() => onNavigate('dashboard')}
                    title="Health Dashboard"
                >
                    <img src='/home.png' alt="Home" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>🏠</span>
                </div>
                <div
                    className={`nav-item ${currentView === 'accelerometer' ? 'active' : ''}`}
                    onClick={() => onNavigate('accelerometer')}
                    title="Accelerometer"
                >
                    <img src="/acclerometer.png" alt="Acc" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>🏃</span>
                </div>
                <div
                    className={`nav-item ${currentView === 'gyroscope' ? 'active' : ''}`}
                    onClick={() => onNavigate('gyroscope')}
                    title="Gyroscope"
                >
                    <img src="/gyroscope.png" alt="Gyro" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>🔄</span>
                </div>
                <div
                    className={`nav-item ${currentView === 'emg' ? 'active' : ''}`}
                    onClick={() => onNavigate('emg')}
                    title="EMG Monitoring"
                >
                    <img src="/emg.png" alt="EMG" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>💪</span>
                </div>
                <div
                    className={`nav-item ${currentView === 'eda' ? 'active' : ''}`}
                    onClick={() => onNavigate('eda')}
                    title="EDA Monitoring"
                >
                    <img src="/eda.png" alt="EDA" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>⚡</span>
                </div>
                <div
                    className={`nav-item ${currentView === 'ppg' ? 'active' : ''}`}
                    onClick={() => onNavigate('ppg')}
                    title="PPG Monitoring"
                >
                    <img src="/heart.png" alt="PPG" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>❤️</span>
                </div>
                <div
                    className={`nav-item ${currentView === 'temperature' ? 'active' : ''}`}
                    onClick={() => onNavigate('temperature')}
                    title="Body Temperature"
                >
                    <img src="/temperature.png" alt="Temp" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                    <span style={{ display: 'none' }}>🌡️</span>
                </div>
                <div className="nav-item" title="Settings">
                    <span>⚙️</span>
                </div>
            </div>

            <div className="user-profile-sidebar" style={{ marginTop: 'auto' }}>
                <div className="avatar-wrapper">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" className="avatar-img" />
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
