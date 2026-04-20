import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    timeout: 30000
});

// ✅ Interceptor: unwrap `data` from standard response wrapper
// On error: resolve with null so Promise.allSettled still works
apiClient.interceptors.response.use(
    (response) => {
        const resData = response?.data;
        if (!resData) return response;
        if (typeof resData === 'object' && 'success' in resData) {
            response.data = resData.data;
        }
        return response;
    },
    (error) => {
        if (axios.isCancel(error)) return Promise.reject(error);
        const msg = error?.response?.data?.message || error?.response?.data?.detail || error.message;
        console.warn("[API Error]", msg);
        // ✅ Resolve with null so Promise.allSettled can still process other calls
        return Promise.resolve({ data: null, isError: true, errorMessage: msg });
    }
);

// ✅ Smart fallback data (used when API fails to prevent null crash)
export const getFallbackCurrentWeather = (city) => ({
    city: city || "Unknown",
    temperature: null,
    condition: "Unavailable",
    high: null,
    low: null,
    feels_like: null,
    humidity: null,
    wind_speed: null,
    sunrise: "--",
    sunset: "--",
    confidence: 0,
    offline: true
});

export const getFallbackForecast = (city) => ({
    city: city || "Unknown",
    forecast: [],
    offline: true
});

export const weatherService = {
    getCurrentWeather: async (city, signal) => {
        return apiClient.get(`/weather/current/${encodeURIComponent(city)}`, { signal });
    },

    getForecast: async (city, signal) => {
        return apiClient.get(`/weather/hourly/${encodeURIComponent(city)}`, { signal });
    },

    getAirQuality: async (city, signal) => {
        const res = await apiClient.get(`/weather/air-quality/${encodeURIComponent(city)}`, { signal });
        return res.data;
    },

    getAlerts: async (city, signal) => {
        const res = await apiClient.get(`/weather/alerts/${encodeURIComponent(city)}`, { signal });
        return res.data || [];
    },

    getAIWeatherInsight: async (city, weatherData, signal) => {
        try {
            const response = await apiClient.post(`/weather/insight`, {
                city: city,
                temp: weatherData?.temperature,
                condition: weatherData?.condition,
                humidity: weatherData?.humidity,
                windSpeed: weatherData?.wind_speed
            }, { signal });
            return response.data?.insight || response.data || null;
        } catch (error) {
            if (axios.isCancel(error)) throw error;
            return null;
        }
    },

    chat: async (message, city = null, weatherData = null, language = 'en', signal) => {
        return apiClient.post(`/chat`, {
            message,
            city,
            weatherData,
            language
        }, { signal });
    }
};
