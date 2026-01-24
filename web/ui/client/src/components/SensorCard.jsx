import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const SensorCard = ({ title, value, unit, icon, color, dataKey, history }) => {
  return (
    <div className="glass-card stat-card" style={{ padding: '1.25rem' }}>
      <div className="stat-header" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--text-dim)', fontWeight: '600', fontSize: '0.9rem' }}>
        <div className="stat-icon" style={{
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '8px',
          background: `hsla(${color}, 80%, 50%, 0.1)`,
          color: `hsl(${color}, 80%, 60%)`,
          border: `1px solid hsla(${color}, 80%, 50%, 0.2)`
        }}>
          {icon}
        </div>
        {title}
      </div>

      <div className="stat-content" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <div className="stat-value" style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1' }}>
            {value?.toFixed(2) || '0.00'}
          </div>
          <div className="stat-unit" style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.25rem', fontWeight: '500' }}>
            {unit}
          </div>
        </div>

        <div style={{ width: '80px', height: '35px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <Line type="monotone" dataKey={dataKey} stroke={`hsl(${color}, 80%, 60%)`} strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default SensorCard;
