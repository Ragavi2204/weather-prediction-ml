import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { motion } from 'framer-motion';
import { Globe, TrendingUp, Thermometer, AlertCircle, Info, Activity } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

// Mock data for top hottest cities
const hottestCitiesData = [
    { city: 'Kuwait', temp: 48, color: '#ef4444' },
    { city: 'Ahvaz', temp: 47, color: '#f97316' },
    { city: 'Death Valley', temp: 46, color: '#f59e0b' },
    { city: 'Doha', temp: 45, color: '#eab308' },
    { city: 'Mecca', temp: 44, color: '#84cc16' },
    { city: 'Dubai', temp: 43, color: '#10b981' },
];

const globalTempTrend = [
    { year: 1980, delta: 0.26 },
    { year: 1990, delta: 0.45 },
    { year: 2000, delta: 0.39 },
    { year: 2010, delta: 0.72 },
    { year: 2020, delta: 1.02 },
    { year: 2023, delta: 1.35 },
];

const CustomTooltip = ({ active, payload, label, t }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass px-4 py-3 border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl">
                <p className="text-white/40 text-[10px] uppercase tracking-widest font-bold mb-1">{label}</p>
                <p className={`text-xl font-bold tracking-tight ${payload[0].dataKey === 'delta' ? 'text-rose-400' : 'text-white'}`}>
                    {payload[0].value}<span className="text-white/40 ml-0.5">{payload[0].dataKey === 'delta' ? t.temp_anomaly : '°C'}</span>
                </p>
            </div>
        );
    }
    return null;
};

const Climate = ({ city }) => {
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
            
            <div className="glass rounded-[2.5rem] p-10 border-rose-500/10 relative overflow-hidden group bg-gradient-to-br from-rose-900/10 to-transparent">
                 <div className="flex flex-col space-y-8 relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center text-rose-400 font-bold tracking-widest text-xs uppercase mb-3">
                                <Globe className="w-4 h-4 mr-2" />
                                {t.climate_watch}
                            </div>
                            <h2 className="text-5xl font-bold tracking-tighter text-white drop-shadow-lg">
                                {t.science_analytics}
                            </h2>
                        </div>
                        <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center border border-rose-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                             <TrendingUp className="text-rose-500 w-8 h-8" />
                        </div>
                    </div>

                    <div className="p-8 glass rounded-[2rem] border-white/5 bg-black/20 flex items-start space-x-6 backdrop-blur-2xl">
                        <div className="w-12 h-12 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0 text-xl font-bold glow-accent">
                            ✨
                        </div>
                        <div className="flex-1">
                            <h4 className="text-rose-400 font-bold text-xs tracking-widest uppercase mb-2">{t.climate_intelligence}</h4>
                            <p className="text-white/80 text-base leading-relaxed max-w-4xl tracking-wide">
                                {t.climate_desc} {city && `(${city})`}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-600/10 blur-[120px] pointer-events-none transition-opacity duration-1000 group-hover:opacity-40"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <motion.div
                    whileHover={{ y: -5 }}
                    className="p-10 glass rounded-[2.5rem] border-white/5 relative overflow-hidden group shadow-2xl"
                >
                    <h3 className="text-2xl font-bold text-white tracking-tight mb-8 px-2 flex items-center">
                        <Thermometer className="w-6 h-6 mr-3 text-rose-500" />
                        {t.heat_records}
                    </h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={hottestCitiesData} layout="vertical" margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
                                <XAxis type="number" stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 700 }} domain={[0, 60]} axisLine={false} tickLine={false} />
                                <YAxis dataKey="city" type="category" stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip t={t} />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                                <Bar dataKey="temp" radius={[0, 10, 10, 0]} barSize={25} animationDuration={1500}>
                                    {hottestCitiesData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} opacity={0.8} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ y: -5 }}
                    className="p-10 glass rounded-[2.5rem] border-white/5 relative overflow-hidden group shadow-2xl"
                >
                    <h3 className="text-2xl font-bold text-white tracking-tight mb-8 px-2 flex items-center">
                        <Activity className="w-6 h-6 mr-3 text-rose-500" />
                        {t.surface_trend}
                    </h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={globalTempTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAnomaly" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 700 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 700 }} dx={-10} />
                                <Tooltip content={<CustomTooltip t={t} />} />
                                <Area type="monotone" dataKey="delta" stroke="#f43f5e" strokeWidth={4} fillOpacity={1} fill="url(#colorAnomaly)" animationDuration={2500} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            <div className="flex items-center space-x-6 p-8 glass rounded-[2.5rem] border-white/5 group hover:bg-white/5 transition-all">
                <div className="w-14 h-14 bg-rose-500/10 rounded-2xl flex items-center justify-center border border-rose-500/20 group-hover:bg-rose-500 group-hover:text-white transition-all text-rose-500">
                    <AlertCircle className="w-7 h-7" />
                </div>
                <div className="flex-1">
                    <h5 className="text-white font-bold tracking-tight text-lg mb-1">{t.science_analytics}</h5>
                    <p className="text-white/40 text-sm leading-relaxed max-w-4xl tracking-wide">
                        {t.climate_reference}
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

export default Climate;
