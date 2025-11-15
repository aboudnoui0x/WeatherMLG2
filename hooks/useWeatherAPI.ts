import { useState, useCallback } from 'react';
import { CityOption, WeatherData } from '../types';

export const useWeatherAPI = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const searchCities = useCallback(async (cityName: string): Promise<CityOption[]> => {
    if (!cityName.trim()) return [];
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=5&language=en&format=json`);
      if (!response.ok) {
        throw new Error('Failed to fetch city data.');
      }
      const data = await response.json();
      return data.results || [];
    } catch (err: any) {
      setError(err.message || 'An error occurred while searching for cities.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getWeatherForCoords = useCallback(async (lat: number, lon: number, name?: string): Promise<WeatherData | null> => {
    setLoading(true);
    setError(null);
    try {
      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&temperature_unit=celsius&wind_speed_unit=kmh&timeformat=unixtime&forecast_days=1`);
      if (!weatherResponse.ok) {
        throw new Error('Failed to fetch weather data.');
      }
      const weatherData = await weatherResponse.json();
      
      let locationName = name || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
      let countryName = 'N/A';
      
      if(!name) {
          const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${locationName.split(',')[0]}&latitude=${lat}&longitude=${lon}&count=1`);
          if (geoResponse.ok) {
            const geoData = await geoResponse.json();
            if (geoData.results && geoData.results.length > 0) {
              locationName = geoData.results[0].name;
              countryName = geoData.results[0].country;
            }
          }
      } else {
        const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name.split(',')[0])}&count=1`);
         if (geoResponse.ok) {
            const geoData = await geoResponse.json();
             if (geoData.results && geoData.results.length > 0) {
              countryName = geoData.results[0].country || 'N/A';
            }
         }
      }


      return {
        temperature: Math.round(weatherData.current.temperature_2m),
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: Math.round(weatherData.current.wind_speed_10m),
        city: locationName,
        country: countryName,
        latitude: lat,
        longitude: lon,
      };
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching weather data.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, searchCities, getWeatherForCoords, setError };
};
