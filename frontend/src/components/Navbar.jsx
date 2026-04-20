import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, X, Cloud, Wind, Droplets, Bell, Languages, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCity } from '../context/CityContext';
import { useLanguage } from '../context/LanguageContext';
import { translations } from '../i18n/translations';

const Navbar = ({ onSearch, alerts }) => {
    const { city } = useCity();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [searchInput, setSearchInput] = useState('');
    const location = useLocation();
    const { selectedLanguage, setLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            onSearch(searchInput.trim());
        }
    };

    useEffect(() => {
        setSearchInput(city);
    }, [city]);

    const navLinks = [
        { name: t.dashboard, path: '/' },
        { name: t.air_quality, path: '/air-quality' },
        { name: t.predict, path: '/climate' },
    ];

    const languages = [
        { name: "English", code: "en" },
        { name: "Tamil", code: "ta" },
        { name: "Hindi", code: "hi" },
        { name: "Malayalam", code: "ml" },
        { name: "Telugu", code: "te" },
        { name: "Kannada", code: "kn" },
        { name: "French", code: "fr" },
        { name: "Spanish", code: "es" },
        { name: "Arabic", code: "ar" }
    ];

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
            <div className="max-w-[1400px] mx-auto flex items-center justify-between glass rounded-2xl px-6 py-3 border-white/5 shadow-2xl relative overflow-hidden group">
                
                <Link to="/" className="flex items-center space-x-2 z-10">
                    <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-rose-700 rounded-xl flex items-center justify-center shadow-lg shadow-rose-900/20 group-hover:scale-110 transition-transform duration-500">
                        <Cloud className="text-white w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-white hidden sm:block">
                        Weather<span className="text-rose-500">AI</span>
                    </span>
                </Link>

                <form onSubmit={handleSubmit} className="flex-1 max-w-md mx-8 hidden md:block relative z-10">
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder={`${t.search}: ${city}...`}
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-12 pr-4 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:bg-white/10 transition-all duration-300 backdrop-blur-md"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-rose-500 transition-colors" />
                    </div>
                </form>

                <div className="hidden lg:flex items-center space-x-1 z-10">
                    <div className="relative group/lang mr-4">
                        <select 
                            value={selectedLanguage}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold text-white outline-none outline-none appearance-none cursor-pointer"
                        >
                            {languages.map(lang => (
                                <option key={lang.code} value={lang.code} className="bg-[#0f172a] text-white">
                                    {lang.name}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-white/40 pointer-events-none" />
                    </div>

                    <div className="relative group/bell mr-4">
                        <button className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-rose-400 hover:border-rose-500/30 transition-all duration-300 relative">
                            <Bell className="w-5 h-5" />
                            {alerts && alerts.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 border-2 border-black rounded-full animate-pulse flex items-center justify-center text-[8px] font-black text-white">
                                    {alerts.length}
                                </span>
                            )}
                        </button>
                        
                        <div className="absolute top-full right-0 mt-3 w-64 glass rounded-2xl p-4 border-white/10 opacity-0 invisible group-hover/bell:opacity-100 group-hover/bell:visible transition-all duration-300 shadow-2xl z-50 bg-black/80 backdrop-blur-xl">
                            <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] mb-3">{t.critical_alert}</h4>
                            {alerts && alerts.length > 0 ? (
                                <div className="space-y-4">
                                    {alerts.map((alert, idx) => (
                                        <div key={idx} className="flex flex-col space-y-1 my-2">
                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded w-fit ${alert.severity === 'HIGH' ? 'bg-rose-500 text-white' : 'bg-rose-950/50 text-rose-400'}`}>
                                                {alert.type}
                                            </span>
                                            <p className="text-[12px] text-white font-medium leading-[1.4]">{alert.message}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[11px] text-white/20 italic text-center py-2">{t.no_alerts}</p>
                            )}
                        </div>
                    </div>

                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                                location.pathname === link.path
                                    ? 'bg-rose-600/10 text-rose-500 border border-rose-500/20'
                                    : 'text-white/60 hover:text-white hover:bg-white/5'
                            }`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                <button 
                    className="md:hidden p-2 text-white/70 hover:text-white z-20"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="md:hidden mt-4 glass rounded-2xl p-4 border-white/10 shadow-2xl"
                    >
                        <div className="flex flex-col space-y-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.path}
                                    onClick={() => setIsMenuOpen(false)}
                                    className={`px-4 py-3 rounded-xl text-sm ${location.pathname === link.path ? 'bg-rose-600/20 text-rose-500' : 'text-white/60'}`}
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
