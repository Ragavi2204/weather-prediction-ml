import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [selectedLanguage, setSelectedLanguage] = useState(() => {
        return localStorage.getItem('weather_ai_lang') || 'en';
    });

    const setLanguage = (lang) => {
        setSelectedLanguage(lang);
        localStorage.setItem('weather_ai_lang', lang);
    };

    return (
        <LanguageContext.Provider value={{ selectedLanguage, setLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
