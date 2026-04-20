import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ChatBot from './components/ChatBot';
import Home from './pages/Home';
import AirQuality from './pages/AirQuality';
import Climate from './pages/Climate';
import ErrorBoundary from './components/ErrorBoundary';
import { weatherService, getFallbackCurrentWeather, getFallbackForecast } from './services/api';
import { AlertTriangle, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CityProvider, useCity } from './context/CityContext';
import { LanguageProvider } from './context/LanguageContext';

/**
 * Main Layout Component
 * Manages shared weather state to ensure "Single Source of Truth"
 */
function Layout() {
    const { city, updateCity } = useCity();
    const [currentWeather, setCurrentWeather] = useState(null);
    const [forecastData, setForecastData] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cityNotFound, setCityNotFound] = useState(false);
    const abortControllerRef = useRef(null);
    const debounceRef = useRef(null);


    const fetchWeatherData = useCallback(async (targetCity) => {
        // Abort previous in-flight request
        if (abortControllerRef.current) abortControllerRef.current.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        setCityNotFound(false);
        // ✅ Immediately clear stale data to avoid showing wrong city info
        setCurrentWeather(null);
        setForecastData([]);
        setAlerts([]);

        try {
            // ✅ Use Promise.allSettled — individual failures don't block the rest
            const [curResult, forecastResult, alertsResult] = await Promise.allSettled([
                weatherService.getCurrentWeather(targetCity, controller.signal),
                weatherService.getForecast(targetCity, controller.signal),
                weatherService.getAlerts(targetCity, controller.signal)
            ]);

            // Current Weather
            if (curResult.status === 'fulfilled') {
                const rawData = curResult.value?.data;
                if (rawData && rawData.city) {
                    setCurrentWeather(rawData);
                } else {
                    // API returned null/empty — city not found or API error
                    setCityNotFound(true);
                    setCurrentWeather(getFallbackCurrentWeather(targetCity));
                }
            } else {
                // Rejected (cancelled or network error)
                if (!controller.signal.aborted) {
                    setCityNotFound(true);
                    setCurrentWeather(getFallbackCurrentWeather(targetCity));
                }
            }

            // Forecast
            if (forecastResult.status === 'fulfilled') {
                const forecastRaw = forecastResult.value?.data;
                setForecastData(forecastRaw?.forecast || []);
            } else {
                setForecastData([]);
            }

            // Alerts
            if (alertsResult.status === 'fulfilled') {
                setAlerts(alertsResult.value?.data || alertsResult.value || []);
            } else {
                setAlerts([]);
            }

        } catch (err) {
            if (controller.signal.aborted) return; // Intentionally cancelled
            console.error("[Layout] Fetch Error:", err);
            setCityNotFound(true);
            setCurrentWeather(getFallbackCurrentWeather(targetCity));
            setForecastData([]);
            setAlerts([]);
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }, []);

    // ✅ Debounced city fetch — 300ms delay prevents rapid API calls
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            fetchWeatherData(city);
        }, 300);

        return () => {
            clearTimeout(debounceRef.current);
            if (abortControllerRef.current) abortControllerRef.current.abort();
        };
    }, [city, fetchWeatherData]);

    const handleSearch = (newCity) => {
        updateCity(newCity);
    };

    const quickCities = ['Chennai', 'Sivakasi', 'Madurai'];

    return (
        <div className="min-h-screen selection:bg-rose-500/30 relative text-white">
            {/* Unified Premium Background */}
            <div className="premium-bg"></div>

            {/* Global Alert Banner */}
            <AnimatePresence>
                {alerts && alerts.length > 0 && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="fixed top-0 left-0 w-full z-[100] bg-rose-600/90 backdrop-blur-md border-b border-rose-400/20 overflow-hidden"
                    >
                        <div className="max-w-[1400px] mx-auto px-6 py-2.5 flex items-center justify-between text-white font-bold tracking-tight text-sm">
                            <div className="flex items-center space-x-3">
                                <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ repeat: Infinity, duration: 1.5 }}
                                >
                                    <AlertTriangle className="w-4 h-4" />
                                </motion.div>
                                <span className="uppercase tracking-widest text-[10px] font-black opacity-80 bg-black/20 px-2 py-0.5 rounded">Critical Alert:</span>
                                <span>{alerts[0]?.message}</span>
                            </div>
                            <div className="hidden md:flex items-center space-x-2 text-white/90 font-medium italic text-xs">
                                <span>Advice: {alerts[0]?.advice}</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Top Navigation */}
            <ErrorBoundary>
                <Navbar onSearch={handleSearch} alerts={alerts} />
            </ErrorBoundary>

            {/* Quick Cities Buttons */}
            <div className="max-w-[1400px] mx-auto px-6 pt-24 pb-0 flex items-center space-x-3 relative z-20">
                {quickCities.map(c => (
                    <button 
                        key={c}
                        onClick={() => handleSearch(c)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                            city === c ? 'bg-rose-500 border-rose-500 text-white' : 'bg-white/5 border-white/10 text-white/40 hover:border-rose-500/30'
                        }`}
                    >
                        <MapPin className="w-3 h-3 inline mr-1" />
                        {c}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <main className="max-w-[1400px] mx-auto px-6 pt-8 pb-20 relative z-10 transition-all duration-500">
                <ErrorBoundary>
                    <Routes>
                        <Route
                            path="/"
                            element={
                                <Home
                                    currentWeather={currentWeather}
                                    forecastData={forecastData}
                                    loading={loading}
                                    cityNotFound={cityNotFound}
                                />
                            }
                        />
                        <Route path="/air-quality" element={<AirQuality city={city} />} />
                        <Route path="/climate" element={<Climate city={city} />} />
                    </Routes>
                </ErrorBoundary>
            </main>

            {/* Floating ChatBot - Receives LIVE data to ensure consistency */}
            <ErrorBoundary>
                <ChatBot
                    currentWeather={currentWeather}
                    forecastData={forecastData}
                    alerts={alerts}
                />
            </ErrorBoundary>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <LanguageProvider>
                <CityProvider>
                    <Layout />
                </CityProvider>
            </LanguageProvider>
        </BrowserRouter>
    );
}

export default App;
