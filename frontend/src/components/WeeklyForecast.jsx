import React from 'react';
import { motion } from 'framer-motion';
import { Cloud, Sun, CloudRain, Wind } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

const ForecastCard = ({ day, temp, condition, delay }) => {
    const isRainy = condition.toLowerCase().includes('rain');
    const isCloudy = condition.toLowerCase().includes('cloud') || condition.toLowerCase().includes('mist');
    const isClear = condition.toLowerCase().includes('clear') || condition.toLowerCase().includes('sun');

    const Icon = isRainy ? CloudRain : (isCloudy ? Cloud : Sun);
    const iconColor = isRainy ? 'text-blue-400' : (isCloudy ? 'text-white/60' : 'text-amber-400');

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay, duration: 0.5 }}
            className="glass rounded-3xl p-6 min-w-[160px] flex flex-col items-center border-white/5 hover:bg-white/10 transition-all duration-300 group cursor-pointer"
        >
            <span className="text-white/30 text-[10px] uppercase tracking-widest font-bold mb-4">{day}</span>
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:border-cyan-500/30 transition-colors mb-4 shadow-inner">
                <Icon className={`${iconColor} w-6 h-6`} />
            </div>
            <div className="text-2xl font-bold text-white tracking-tight mb-1">{Math.round(temp)}°</div>
            <span className="text-white/40 text-[10px] uppercase font-medium">{condition}</span>
        </motion.div>
    );
};

const WeeklyForecast = ({ forecastData }) => {
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    if (!forecastData || forecastData.length === 0) return null;

    const displayData = forecastData.slice(0, 8);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h3 className="text-2xl font-bold tracking-tight text-white">{t.daily_outlook}</h3>
                <div className="flex items-center space-x-2 text-cyan-400 font-bold tracking-widest text-[10px] uppercase">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                    <span>{t.proactive_forecast}</span>
                </div>
            </div>
            
            <div className="flex space-x-6 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent snap-x">
                {displayData.map((item, idx) => (
                    <ForecastCard
                        key={idx}
                        day={item.time}
                        temp={item.temperature}
                        condition={item.condition}
                        delay={idx * 0.1}
                    />
                ))}
            </div>
        </div>
    );
};

export default WeeklyForecast;
