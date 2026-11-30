
import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, CloudSnow, CloudLightning, Loader2, Thermometer, Droplets } from 'lucide-react';

interface WeatherData {
  temperature: number;
  weatherCode: number;
}

const WeatherWidget = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError(true);
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Fetch weather from Open-Meteo (No API key required)
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=celsius`
          );
          
          if (!res.ok) throw new Error('Weather fetch failed');
          
          const data = await res.json();
          
          if (data.current) {
            setWeather({
              temperature: data.current.temperature_2m,
              weatherCode: data.current.weather_code
            });
          }
        } catch (err) {
          console.error("Weather widget error:", err);
          setError(true);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.warn("Location access denied for weather widget");
        setError(true);
        setLoading(false);
      }
    );
  }, []);

  const getWeatherConfig = (code: number) => {
    // WMO Weather interpretation codes (https://open-meteo.com/en/docs)
    if (code === 0) return { icon: Sun, color: 'text-amber-500', label: 'Clear' };
    if (code === 1 || code === 2 || code === 3) return { icon: Cloud, color: 'text-sky-400', label: 'Cloudy' };
    if (code === 45 || code === 48) return { icon: Cloud, color: 'text-gray-400', label: 'Foggy' };
    if (code >= 51 && code <= 67) return { icon: CloudRain, color: 'text-blue-500', label: 'Rain' };
    if (code >= 71 && code <= 77) return { icon: CloudSnow, color: 'text-cyan-300', label: 'Snow' };
    if (code >= 80 && code <= 82) return { icon: CloudRain, color: 'text-blue-600', label: 'Showers' };
    if (code >= 95) return { icon: CloudLightning, color: 'text-purple-500', label: 'Storm' };
    return { icon: Cloud, color: 'text-gray-400', label: 'Cloudy' };
  };

  if (loading) return (
    <div className="flex items-center gap-2 bg-white/50 dark:bg-slate-800/50 px-3 py-1.5 rounded-full border border-gray-100 dark:border-slate-700 animate-pulse">
        <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
        <span className="text-xs font-medium text-gray-400">Weather...</span>
    </div>
  );

  if (error || !weather) return null;

  const config = getWeatherConfig(weather.weatherCode);
  const Icon = config.icon;

  return (
    <div 
        className="group relative flex items-center gap-2 bg-sky-50 dark:bg-sky-900/20 px-3 py-1.5 rounded-full border border-sky-100 dark:border-sky-900/50 shadow-sm cursor-help animate-fadeIn"
        title={`Current weather: ${config.label}, ${Math.round(weather.temperature)}°C`}
    >
        <Icon className={`w-4 h-4 ${config.color}`} />
        <span className="text-sm font-bold text-sky-900 dark:text-sky-100">
            {Math.round(weather.temperature)}°
        </span>
        <span className="text-xs text-sky-700 dark:text-sky-300 hidden sm:inline border-l border-sky-200 dark:border-sky-700 pl-2 ml-1 font-medium">
            {config.label}
        </span>
        
        {/* Tooltip */}
        <div className="absolute top-full left-0 mt-2 hidden group-hover:block z-20 bg-gray-900 text-white text-xs rounded-lg p-2 shadow-lg whitespace-nowrap">
            Reading weather: {config.label}
        </div>
    </div>
  );
};

export default WeatherWidget;
