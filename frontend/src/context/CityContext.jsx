import React, { createContext, useState, useContext, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const CityContext = createContext();

export const CityProvider = ({ children }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialCity = searchParams.get('city') || ''; // No default city as per production requirements
    const [city, setCity] = useState(initialCity);

    const updateCity = (newCity) => {
        setCity(newCity);
        setSearchParams({ city: newCity });
    };

    // Sync with URL params if they change elsewhere
    useEffect(() => {
        const urlCity = searchParams.get('city');
        if (urlCity && urlCity !== city) {
            setCity(urlCity);
        }
    }, [searchParams]);

    return (
        <CityContext.Provider value={{ city, updateCity }}>
            {children}
        </CityContext.Provider>
    );
};

export const useCity = () => {
    const context = useContext(CityContext);
    if (!context) {
        throw new Error('useCity must be used within a CityProvider');
    }
    return context;
};
