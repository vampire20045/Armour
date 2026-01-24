import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const SensorChart = ({ title, data, xKey = "x", yKey = "y", zKey = "z" }) => {
    return (
        <div className="glass-card" style={{ height: '350px', width: '100%', minHeight: '350px', padding: '1.5rem' }}>
            <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>{title}</h3>
            <ResponsiveContainer width="100%" height="85%">
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsla(220, 20%, 50%, 0.1)" vertical={false} />
                    <XAxis dataKey="index" hide />
                    <YAxis
                        stroke="var(--text-dim)"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--card-bg)',
                            borderColor: 'var(--glass-border)',
                            borderRadius: '12px',
                            backdropFilter: 'blur(10px)',
                            boxShadow: 'var(--card-shadow)'
                        }}
                        itemStyle={{ fontSize: '12px', fontWeight: '600' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                    <Line
                        isAnimationActive={false}
                        type="monotone"
                        dataKey={xKey}
                        stroke="var(--accent-primary)"
                        dot={false}
                        strokeWidth={2}
                    />
                    {yKey !== xKey && (
                        <Line
                            isAnimationActive={false}
                            type="monotone"
                            dataKey={yKey}
                            stroke="var(--accent-secondary)"
                            dot={false}
                            strokeWidth={2}
                        />
                    )}
                    {zKey !== yKey && zKey !== xKey && (
                        <Line
                            isAnimationActive={false}
                            type="monotone"
                            dataKey={zKey}
                            stroke="var(--accent-success)"
                            dot={false}
                            strokeWidth={2}
                        />
                    )}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};


export default SensorChart;
