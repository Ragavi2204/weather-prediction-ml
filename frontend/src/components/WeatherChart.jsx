import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass px-4 py-3 border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl">
                <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-1">{label}</p>
                <p className="text-xl font-bold text-white tracking-tight">
                    {Math.round(payload[0].value)}<span className="text-cyan-400 ml-0.5">°C</span>
                </p>
                <p className="text-cyan-400/60 text-[10px] font-medium mt-1 uppercase tracking-tight">{payload[0].payload.condition}</p>
            </div>
        );
    }
    return null;
};

const WeatherChart = ({ chartData }) => {
    if (!chartData || chartData.length === 0) return null;

    return (
        <div className="w-full h-[320px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid 
                        strokeDasharray="3 3" 
                        vertical={false} 
                        stroke="rgba(255,255,255,0.05)" 
                    />
                    <XAxis 
                        dataKey="time" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 600 }}
                        dy={10}
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 600 }}
                        dx={-10}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(34, 211, 238, 0.2)', strokeWidth: 2 }} />
                    <Area
                        type="monotone"
                        dataKey="temperature"
                        stroke="#22d3ee"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorTemp)"
                        animationDuration={2000}
                        dot={{ r: 4, fill: '#22d3ee', strokeWidth: 2, stroke: '#020617' }}
                        activeDot={{ r: 6, fill: '#22d3ee', strokeWidth: 0, shadow: '0 0 10px rgba(34, 211, 238, 0.8)' }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default WeatherChart;
