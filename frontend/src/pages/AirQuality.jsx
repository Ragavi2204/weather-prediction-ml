import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wind, Activity, Zap, AlertTriangle, Info, MapPin } from 'lucide-react';
import { weatherService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

const AQICard = ({ title, value, unit, status, colorClass, delay, icon: Icon }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, duration: 0.5 }}
        className="glass rounded-3xl p-6 flex flex-col border-white/5 hover:bg-white/10 transition-all duration-300 group relative overflow-hidden"
    >
        <div className="flex justify-between items-start mb-6">
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-rose-500/30 transition-colors shadow-inner">
                <Icon className="text-rose-400 w-5 h-5" />
            </div>
            {status && (
                <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-white/10 backdrop-blur-md ${colorClass}`}>
                    {status}
                </span>
            )}
        </div>
        <div className="flex-1 flex flex-col">
            <div className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">{title}</div>
            <div className="flex items-baseline space-x-1 mb-2">
                <span className="text-3xl font-black text-white tracking-tighter">{value}</span>
                <span className="text-white/20 text-xs font-bold uppercase">{unit}</span>
            </div>
        </div>
        <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-rose-600/5 blur-[30px] pointer-events-none group-hover:bg-rose-600/10 transition-all duration-500"></div>
    </motion.div>
);

const AirQuality = ({ city }) => {
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const getAQIStatus = (aqi) => {
        switch (aqi) {
            case 1: return { label: t.good, color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500', glow: 'shadow-emerald-500/20' };
            case 2: return { label: t.fair, color: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500', glow: 'shadow-rose-500/20' };
            case 3: return { label: t.moderate, color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500', glow: 'shadow-amber-500/20' };
            case 4: return { label: t.poor, color: 'text-orange-400', border: 'border-orange-500/30', bg: 'bg-orange-500', glow: 'shadow-orange-500/20' };
            case 5: return { label: t.very_poor, color: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500', glow: 'shadow-rose-500/20' };
            default: return { label: t.unknown, color: 'text-gray-400', border: 'border-gray-500/30', bg: 'bg-gray-500', glow: 'shadow-gray-500/20' };
        }
    };

    useEffect(() => {
        const fetchAQI = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await weatherService.getAirQuality(city);
                setData({
                    city: res.city,
                    aqi: res.list[0].main.aqi,
                    components: res.list[0].components
                });
            } catch (err) {
                console.error("AQI fetch err", err);
                setError(t.unavailability);
            } finally {
                setLoading(false);
            }
        };
        if (city) fetchAQI();
    }, [city, t.unavailability]);

    if (loading) return (
         <div className="flex h-[60vh] items-center justify-center">
            <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin glow-accent"></div>
        </div>
    );

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
            <div className="glass rounded-[2.5rem] p-10 border-white/5 relative overflow-hidden group bg-gradient-to-br from-rose-500/5 to-transparent">
                 <div className="flex flex-col md:flex-row md:items-center justify-between relative z-10 space-y-6 md:space-y-0">
                    <div>
                        <div className="flex items-center text-rose-400 font-bold tracking-widest text-xs uppercase mb-3">
                            <Activity className="w-4 h-4 mr-2" />
                            {t.environmental_analysis}
                        </div>
                        <h2 className="text-5xl font-bold tracking-tighter text-white drop-shadow-lg flex items-center">
                            {city} <span className="text-white/20 ml-4 font-normal text-3xl">AQI</span>
                        </h2>
                    </div>

                    {data && (
                        <div className={`p-6 px-10 rounded-[2rem] glass ${getAQIStatus(data.aqi).border} shadow-2xl flex items-center space-x-6 hover:scale-105 transition-all duration-500`}>
                            <div className="relative">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-black text-white ${getAQIStatus(data.aqi).bg} ${getAQIStatus(data.aqi).glow} shadow-lg`}>
                                    {data.aqi}
                                </div>
                            </div>
                            <div>
                                <span className={`block text-2xl font-black tracking-tight ${getAQIStatus(data.aqi).color}`}>{getAQIStatus(data.aqi).label}</span>
                                <span className="text-white/40 text-xs font-bold tracking-widest uppercase">{t.global_rating}: {data.aqi}/5</span>
                            </div>
                        </div>
                    )}
                </div>
                <div className="absolute top-0 right-0 w-[50%] h-full bg-gradient-to-l from-rose-500/5 to-transparent pointer-events-none"></div>
            </div>

            {error ? (
                <div className="p-10 glass border-rose-500/20 rounded-[2rem] text-rose-300 text-center flex flex-col items-center space-y-4">
                    <AlertTriangle className="w-12 h-12 text-rose-500 opacity-50" />
                    <p className="font-bold tracking-wide">{error}</p>
                </div>
            ) : data ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AQICard icon={Zap} title={t.pm25} value={data.components.pm2_5} unit="μg/m³" delay={0.1} />
                    <AQICard icon={Wind} title={t.pm10} value={data.components.pm10} unit="μg/m³" delay={0.2} />
                    <AQICard icon={Info} title={t.co} value={data.components.co} unit="μg/m³" delay={0.3} />
                    <AQICard icon={Activity} title={t.no2} value={data.components.no2} unit="μg/m³" delay={0.4} />
                    <AQICard icon={Zap} title={t.o3} value={data.components.o3} unit="μg/m³" delay={0.5} />
                    <AQICard icon={Activity} title={t.so2} value={data.components.so2} unit="μg/m³" delay={0.6} />
                </div>
            ) : null}

            <div className="flex items-center space-x-4 p-8 glass rounded-[2rem] border-white/5 opacity-60 hover:opacity-100 transition-opacity">
                <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center shrink-0">
                    <Info className="w-5 h-5 text-white/40" />
                </div>
                <p className="text-white/60 text-xs leading-relaxed max-w-2xl">
                    {t.health_disclaimer}
                </p>
            </div>
        </motion.div>
    );
};

export default AirQuality;
