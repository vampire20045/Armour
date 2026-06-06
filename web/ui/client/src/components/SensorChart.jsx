import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const SensorChart = ({ title, data, xKey = "x", yKey = "y", zKey = "z" }) => {
    return (
        <div className="glass-card" style={{ height: '350px', width: '100%', minHeight: '350px', padding: '1.75rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, right: 0, width: '150px', height: '150px', background: 'radial-gradient(circle, hsla(190, 80%, 50%, 0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <h3 className="card-title" style={{ marginBottom: '1.5rem', fontSize: '1.25rem', letterSpacing: '-0.02em' }}>{title}</h3>
            <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorX" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-secondary)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--accent-secondary)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorZ" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-success)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--accent-success)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsla(220, 20%, 50%, 0.05)" vertical={false} />
                    <XAxis dataKey="index" hide />
                    <YAxis
                        stroke="var(--text-dim)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: 'var(--text-dim)' }}
                        domain={['auto', 'auto']}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(10, 15, 25, 0.8)',
                            borderColor: 'var(--glass-border)',
                            borderRadius: '16px',
                            backdropFilter: 'blur(12px)',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            padding: '12px'
                        }}
                        itemStyle={{ fontSize: '13px', fontWeight: '600', padding: '2px 0' }}
                        cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                    />
                    <Legend
                        verticalAlign="top"
                        align="right"
                        iconType="circle"
                        wrapperStyle={{ paddingBottom: '20px', fontSize: '12px', fontWeight: '500' }}
                    />
                    <Area
                        isAnimationActive={false}
                        type="monotone"
                        dataKey={xKey}
                        stroke="var(--accent-primary)"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorX)"
                    />
                    {yKey !== xKey && (
                        <Area
                            isAnimationActive={false}
                            type="monotone"
                            dataKey={yKey}
                            stroke="var(--accent-secondary)"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorY)"
                        />
                    )}
                    {zKey !== yKey && zKey !== xKey && (
                        <Area
                            isAnimationActive={false}
                            type="monotone"
                            dataKey={zKey}
                            stroke="var(--accent-success)"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorZ)"
                        />
                    )}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};


export default React.memo(SensorChart);
