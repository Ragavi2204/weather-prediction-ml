import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, User, Bot } from 'lucide-react';
import { weatherService } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useCity } from '../context/CityContext';
import { translations } from '../i18n/translations';

const CHAT_TIMEOUT_MS = 10000;

const ChatBot = ({ currentWeather }) => {
    const { city } = useCity();
    const { selectedLanguage } = useLanguage();
    const t = translations[selectedLanguage] || translations.en;

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'ai',
            text: t.bot_greeting,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);
    const abortRef = useRef(null);

    // Update greeting when language changes
    useEffect(() => {
        setMessages(prev => {
            const newHistory = [...prev];
            if (newHistory.length > 0 && newHistory[0].role === 'ai') {
                newHistory[0].text = t.bot_greeting;
            }
            return newHistory;
        });
    }, [selectedLanguage, t.bot_greeting]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen, isLoading]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const newMessages = [...messages, { role: 'user', text: userMessage, time: currentTime }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        abortRef.current = new AbortController();
        const timeoutId = setTimeout(() => {
            if (abortRef.current) abortRef.current.abort();
        }, CHAT_TIMEOUT_MS);

        try {
            const res = await weatherService.chat(
                userMessage,
                city,
                currentWeather,
                selectedLanguage,
                abortRef.current.signal
            );

            clearTimeout(timeoutId);
            const botReply = res?.data || t.error;

            setMessages(prev => [...prev, {
                role: 'ai',
                text: botReply,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);

        } catch (err) {
            clearTimeout(timeoutId);
            const isAborted = err?.name === 'AbortError';
            const reply = isAborted ? t.loading : t.error;
            setMessages(prev => [...prev, { role: 'ai', text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <motion.button
                className="fixed bottom-10 right-10 w-16 h-16 bg-gradient-to-br from-rose-500 to-rose-700 rounded-2xl shadow-2xl flex items-center justify-center text-white z-50 border border-white/20"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 50 }}
                        className="fixed bottom-32 right-10 w-[420px] h-[650px] glass rounded-[2.5rem] shadow-2xl border-white/10 flex flex-col z-50 overflow-hidden"
                    >
                        <div className="p-6 border-b border-white/5 bg-gradient-to-b from-rose-500/10 to-transparent flex items-center space-x-4">
                            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-rose-500/30 text-2xl">🤖</div>
                            <div>
                                <h3 className="text-white font-bold text-lg">{t.weather_ai}</h3>
                                <div className="text-[10px] uppercase font-bold text-rose-400">{selectedLanguage === 'en' ? t.english_only : selectedLanguage.toUpperCase()}</div>
                            </div>
                        </div>

                        <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-none">
                            {messages.map((msg, idx) => (
                                <motion.div key={idx} className={`flex items-start space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center border border-white/10 ${msg.role === 'user' ? 'bg-rose-600/20' : 'bg-white/5'}`}>
                                        {msg.role === 'user' ? <User className="w-5 h-5 text-rose-400" /> : <Bot className="w-5 h-5 text-rose-500" />}
                                    </div>
                                    <div className="max-w-[80%]">
                                        <div className={`p-4 rounded-2xl text-[13px] leading-relaxed ${msg.role === 'user' ? 'bg-rose-600 text-white' : 'glass bg-black/40 text-white/95'}`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            {isLoading && (
                                <div className="flex items-start space-x-3">
                                    <Bot className="w-5 h-5 text-rose-500/50 animate-pulse" />
                                    <span className="text-white/20 text-xs italic">{t.thinking}</span>
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleSend} className="p-6 bg-black/20">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder={t.ask_anything}
                                    className="w-full glass bg-white/5 border border-white/10 rounded-2xl pl-12 pr-14 py-4 text-sm text-white focus:outline-none"
                                />
                                <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/10" />
                                <button type="submit" disabled={!input.trim() || isLoading} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center">
                                    <Send className="w-4 h-4 text-white" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default ChatBot;
