import React from 'react';

const OrientationDisplay = ({ orientation }) => {
    return (
        <div className="glass-card orientation-display">
            <h3 className="card-title" style={{ alignSelf: 'flex-start' }}>Device Orientation</h3>
            <div style={{ fontSize: '3rem' }}>
                {getIconForOrientation(orientation)}
            </div>
            <div className="orientation-text">
                {orientation || 'UNKNOWN'}
            </div>
        </div>
    );
};

const getIconForOrientation = (orientation) => {
    switch (orientation?.trim()) {
        case 'ORIENTATION_UP': return '⬆️';
        case 'ORIENTATION_DOWN': return '⬇️';
        case 'ORIENTATION_LEFT': return '⬅️';
        case 'ORIENTATION_RIGHT': return '➡️';
        case 'ORIENTATION_FRONT': return '⏺️'; // Facing user
        case 'ORIENTATION_BACK': return '🔄';
        default: return '❓';
    }
};

export default OrientationDisplay;
