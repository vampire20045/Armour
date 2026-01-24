import React from 'react';
import '../styles/Header.css';

const Header = () => {
    const currentHour = new Date().getHours();
    const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening';

    return (
        <div className="header-container">
            <div className="greeting">
                <h1 className="greeting-title">
                    {greeting}, Aryan! 👋
                </h1>
                <p className="greeting-subtitle">
                    Monitor your health vitals with <span className="brand-highlight">Armour</span>
                </p>
            </div>

            <div className="header-actions">
                <div className="header-search">
                    <span className="search-icon">🔍</span>
                    <span className="search-placeholder">Search health data...</span>
                </div>
                <div className="notification-btn">
                    <span className="notification-icon">🔔</span>
                    <div className="notification-dot" />
                </div>
            </div>
        </div>
    );
};

export default Header;
