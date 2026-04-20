import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ProModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-md bg-[#0f172a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10"
                >
                    {/* Header Gradient */}
                    <div className="h-32 bg-gradient-to-br from-blue-600 to-indigo-800 p-6 flex items-start justify-between">
                        <div>
                            <div className="inline-flex items-center space-x-2 bg-black/20 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full backdrop-blur-md mb-2">
                                <span className="text-yellow-400">★</span> <span>Premium</span>
                            </div>
                            <h2 className="text-2xl font-bold text-white tracking-tight">WeatherAI Pro</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-black/20 text-white/80 hover:bg-black/40 hover:text-white transition-colors cursor-pointer z-20 relative"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>

                    {/* Pricing & Features */}
                    <div className="p-8 pb-10">
                        <div className="flex items-baseline space-x-1 mb-8">
                            <span className="text-5xl font-black text-white">$9</span>
                            <span className="text-white/50 text-lg font-medium">/month</span>
                        </div>

                        <ul className="space-y-4 mb-8">
                            {[
                                "14 Day Extended Forecast",
                                "Severe Weather Alerts via SMS",
                                "AI Clothing & Activity Suggestions",
                                "Live Satellite Weather Maps",
                                "Historical Climate Analytics"
                            ].map((feature, idx) => (
                                <li key={idx} className="flex items-center text-white/80 text-sm font-medium">
                                    <svg className="w-5 h-5 text-blue-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    {feature}
                                </li>
                            ))}
                        </ul>

                        <button className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-0.5" onClick={onClose}>
                            Subscribe Now
                        </button>
                        <button className="w-full mt-4 py-3 rounded-xl bg-transparent hover:bg-white/5 text-white/60 hover:text-white font-medium transition-all" onClick={onClose}>
                            Maybe Later
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ProModal;
