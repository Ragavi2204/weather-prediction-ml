import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Thermometer, Cloud, Wind, Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

const CurrentWeather = ({ data }) => {
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    if (!data) return null;

    const { city, temperature, condition, high, low } = data;
    const isCloudy = condition.toLowerCase().includes('cloud');
    const isRainy = condition.toLowerCase().includes('rain');
    const isClear = condition.toLowerCase().includes('clear');

    const mainIcon = isRainy ? '🌧️' : (isCloudy ? '🌥️' : (isClear ? '☀️' : '🌥️'));

    return (
        <div className="relative glass rounded-[2rem] p-10 flex flex-col h-full border-white/5 shadow-2xl relative overflow-hidden group">
            <div className="flex justify-between items-start mb-10">
                <div>
                   <div className="flex items-center text-cyan-400 font-bold tracking-widest text-xs uppercase mb-3 drop-shadow-sm">
                        <MapPin className="w-3.5 h-3.5 mr-1.5" />
                        {t.live_status}
                    </div>
                    <h2 className="text-5xl font-bold tracking-tighter text-white drop-shadow-lg">{city}</h2>
                    <div className="flex items-center text-white/50 text-sm mt-3 font-medium">
                        <Calendar className="w-4 h-4 mr-2 opacity-50" />
                        {t.today}, {new Date().toLocaleDateString(selectedLanguage, { day: 'numeric', month: 'long' })}
                    </div>
                </div>
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                    <Cloud className="text-cyan-400 w-7 h-7" />
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center py-6">
                <div className="relative">
                    <div className="text-9xl font-bold tracking-tighter text-white text-glow mb-4 drop-shadow-2xl">
                        {Math.round(temperature)}<span className="text-cyan-400">°</span>
                    </div>
                </div>
                <div className="text-2xl font-semibold tracking-tight text-white/80 flex items-center space-x-3 mb-2 uppercase tracking-widest">
                    <span>{mainIcon}</span>
                    <span>{condition}</span>
                </div>
            </div>

            <div className="flex items-center justify-center space-x-12 mt-4 pt-8 border-t border-white/5">
                <div className="text-center group-hover:translate-x-2 transition-transform duration-500">
                    <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">{t.maximum}</p>
                    <p className="text-xl font-bold text-white tracking-tight">{Math.round(high)}°C</p>
                </div>
                 <div className="w-px h-8 bg-white/10"></div>
                <div className="text-center group-hover:-translate-x-2 transition-transform duration-500">
                    <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-1">{t.minimum}</p>
                    <p className="text-xl font-bold text-white tracking-tight">{Math.round(low)}°C</p>
                </div>
            </div>

            {/* Background Light Effect */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyan-600/10 blur-[100px] pointer-events-none group-hover:bg-cyan-600/15 transition-all duration-700"></div>
        </div>
    );
};

export default CurrentWeather;
