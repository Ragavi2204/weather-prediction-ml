import React from 'react';
import { motion } from 'framer-motion';
import { Thermometer, Wind, Droplets, Sun, Sunrise, Sunset } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

const DetailCard = ({ icon: Icon, label, value, unit, description }) => (
    <div className="glass rounded-3xl p-6 flex flex-col border-white/5 hover:bg-white/10 transition-all duration-300 group relative overflow-hidden h-full">
        <div className="flex items-center justify-between mb-4">
             <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-cyan-500/30 transition-colors shadow-inner">
                <Icon className="text-cyan-400 w-5 h-5" />
            </div>
            <span className="text-white/20 text-[10px] uppercase tracking-widest font-bold">{label}</span>
        </div>
        <div className="flex-1 flex flex-col">
            <div className="text-2xl font-bold text-white tracking-tight mb-1">
                {value}<span className="text-cyan-400 text-lg ml-0.5">{unit}</span>
            </div>
            <p className="text-white/40 text-xs font-medium leading-relaxed">{description}</p>
        </div>
        {/* Subtle glow effect */}
        <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-cyan-600/5 blur-[30px] pointer-events-none group-hover:bg-cyan-600/10 transition-all duration-500"></div>
    </div>
);

const WeatherDetails = ({ data }) => {
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    if (!data) return null;

    const { feels_like, humidity, wind_speed, sunrise, sunset } = data;

    const details = [
        { icon: Thermometer, label: t.feels_like, value: Math.round(feels_like), unit: '°', description: t.real_feel },
        { icon: Droplets, label: t.humidity, value: humidity, unit: '%', description: t.humidity },
        { icon: Wind, label: t.wind, value: wind_speed, unit: ' km/h', description: t.wind },
        { icon: Sun, label: t.uv_index, value: 3, unit: '', description: t.uv_index },
    ];

    return (
        <div className="h-full flex flex-col space-y-8">
            <div className="grid grid-cols-2 gap-8 flex-1">
                {details.map((detail, idx) => (
                    <DetailCard key={idx} {...detail} />
                ))}
            </div>

            {/* Sunrise/Sunset - Premium Wide Card */}
            <div className="glass rounded-3xl p-8 border-white/5 relative overflow-hidden group">
                 <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center space-x-6">
                        <div className="flex flex-col">
                            <div className="flex items-center text-amber-400 font-bold tracking-widest text-[10px] uppercase mb-2">
                                <Sunrise className="w-3.5 h-3.5 mr-2" />
                                {t.sunrise}
                            </div>
                            <div className="text-2xl font-bold text-white tracking-tight">{sunrise}</div>
                        </div>
                         <div className="w-px h-10 bg-white/10 mx-2"></div>
                        <div className="flex flex-col">
                            <div className="flex items-center text-indigo-400 font-bold tracking-widest text-[10px] uppercase mb-2">
                                <Sunset className="w-3.5 h-3.5 mr-2" />
                                {t.sunset}
                            </div>
                            <div className="text-2xl font-bold text-white tracking-tight">{sunset}</div>
                        </div>
                    </div>
                    <div className="text-white/10 text-4xl font-black group-hover:text-white/20 transition-all duration-700 select-none uppercase tracking-widest">
                        {t.analysis}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WeatherDetails;
