import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import CurrentWeather from '../components/CurrentWeather';
import WeatherDetails from '../components/WeatherDetails';
import WeeklyForecast from '../components/WeeklyForecast';
import WeatherChart from '../components/WeatherChart';
import { weatherService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

const Home = ({ currentWeather, forecastData, loading, cityNotFound }) => {
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;
    const [aiInsight, setAiInsight] = useState("");
    const [isInsightLoading, setIsInsightLoading] = useState(false);

    useEffect(() => {
        if (currentWeather && !loading && !currentWeather.offline && currentWeather.city) {
            setIsInsightLoading(true);
            setAiInsight("");
            weatherService.getAIWeatherInsight(currentWeather.city, currentWeather)
                .then(res => setAiInsight(res))
                .catch(() => setAiInsight(""))
                .finally(() => setIsInsightLoading(false));
        } else {
            setAiInsight("");
        }
    }, [currentWeather?.city, loading]);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse p-4">
                <div className="h-32 bg-white/5 rounded-3xl border border-white/10 flex items-center justify-center">
                    <span className="text-white/20 text-xs font-bold uppercase tracking-widest">{t.loading}</span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="h-96 bg-white/5 rounded-3xl border border-white/10" />
                    <div className="h-96 bg-white/5 rounded-3xl border border-white/10" />
                </div>
                <div className="h-64 bg-white/5 rounded-3xl border border-white/10" />
            </div>
        );
    }

    if (cityNotFound || !currentWeather || !currentWeather.city) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <div className="text-6xl mb-6">🌫️</div>
                <h2 className="text-2xl font-bold text-white mb-2">{t.city_not_found}</h2>
                <p className="text-white/50 text-sm max-w-md">
                    {t.error}
                </p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-10"
        >
            <div className="relative group p-1 rounded-[2rem] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-[2px]"></div>
                <div className="relative glass rounded-[1.9rem] p-8 flex items-center space-x-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20 glow-accent shrink-0 text-3xl">
                        ✨
                    </div>
                    <div className="flex-1">
                        <h4 className="text-cyan-400 font-bold text-sm tracking-widest uppercase mb-1 drop-shadow-sm">
                            {t.ai_analysis}
                        </h4>
                        <div className={`text-white/90 text-lg leading-relaxed ${isInsightLoading ? 'opacity-50 animate-pulse' : ''}`}>
                            {isInsightLoading
                                ? t.ai_analyzing
                                : aiInsight || `${currentWeather.city} ${t.loading}...`
                            }
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
                <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.3 }}>
                    <CurrentWeather data={currentWeather} />
                </motion.div>
                <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.3 }}>
                    <WeatherDetails data={currentWeather} />
                </motion.div>
            </div>

            <div className="glass rounded-[2rem] p-8 border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="flex items-center justify-between mb-8 px-2">
                    <div>
                        <h3 className="text-2xl font-bold tracking-tight text-white">{t.weather_trends}</h3>
                        <p className="text-white/40 text-sm mt-1">{t.hourly_forecast}</p>
                    </div>
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-cyan-500/30 transition-colors">
                        📊
                    </div>
                </div>
                {forecastData && forecastData.length > 0
                    ? <WeatherChart chartData={forecastData} />
                    : <p className="text-white/30 text-sm text-center py-8">{t.unavailability}</p>
                }
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-600/5 blur-[100px] pointer-events-none"></div>
            </div>

            <WeeklyForecast forecastData={forecastData} />

            <div className="flex justify-center pt-10">
                <div className="flex items-center space-x-2 px-4 py-2 glass rounded-full border-white/10 text-[10px] tracking-widest uppercase text-white/40">
                    <span className={`w-1.5 h-1.5 rounded-full ${currentWeather?.offline ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]'}`}></span>
                    <span>{currentWeather?.offline ? t.offline : t.connected}</span>
                </div>
            </div>
        </motion.div>
    );
};

export default Home;