import React, { useState, useEffect } from "react";
import { PredictionChart } from "./components/PredictionChart";
import {
  Cloud, CloudRain, Wind, Droplets, Thermometer,
  ArrowRight, MapPin, Loader
} from "./components/icons";
import { getWeatherPrediction } from './services/geminiService';
import { PredictionResult, CityOption, WeatherData } from './types';
import { useWeatherAPI } from "./hooks/useWeatherAPI";

type ActiveTab = "home" | "predict" | "about";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [formData, setFormData] = useState({
    temperature: "",
    humidity: "",
    windSpeed: "",
  });
  
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predictLoading, setPredictLoading] = useState(false);
  const [predictError, setPredictError] = useState("");

  const { 
    loading: weatherAPILoading, 
    error: weatherAPIError, 
    searchCities, 
    getWeatherForCoords,
    setError: setWeatherAPIError
  } = useWeatherAPI();

  const [location, setLocation] = useState<Pick<WeatherData, 'city' | 'country' > | null>(null);
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null);
  const [citySearch, setCitySearch] = useState("");
  const [citySuggestions, setCitySuggestions] = useState<CityOption[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          handleGetWeatherByCoords(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.warn(`Geolocation error: ${error.message}`);
          setWeatherAPIError("Could not get location. Please search for a city.");
        },
        { timeout: 10000 }
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGetWeatherByCoords = async (lat: number, lon: number, name?: string) => {
    const data = await getWeatherForCoords(lat, lon, name);
    if (data) {
      setFormData({
        temperature: data.temperature.toString(),
        humidity: data.humidity.toString(),
        windSpeed: data.windSpeed.toString(),
      });
      setLocation({ city: data.city, country: data.country });
      setCoordinates({ lat: data.latitude, lon: data.longitude });
    }
  };

  const handleCitySearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setCitySearch(query);
    if (query.length > 2) {
        const suggestions = await searchCities(query);
        setCitySuggestions(suggestions);
        setShowSuggestions(true);
    } else {
        setCitySuggestions([]);
        setShowSuggestions(false);
    }
  };

  const handleSelectCity = (city: CityOption) => {
    handleGetWeatherByCoords(city.latitude, city.longitude, `${city.name}, ${city.country}`);
    setCitySearch("");
    setCitySuggestions([]);
    setShowSuggestions(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setPredictError("");
    setPrediction(null);

    const temp = parseFloat(formData.temperature);
    const hum = parseFloat(formData.humidity);
    const wind = parseFloat(formData.windSpeed);

    if (isNaN(temp) || isNaN(hum) || isNaN(wind)) {
        setPredictError("Please enter valid numbers for all fields.");
        return;
    }
    if (temp < -50 || temp > 50) {
        setPredictError("Temperature must be between -50 and 50°C.");
        return;
    }
    if (hum < 0 || hum > 100) {
        setPredictError("Humidity must be between 0 and 100%.");
        return;
    }
    if (wind < 0 || wind > 100) {
        setPredictError("Wind Speed must be between 0 and 100 km/h.");
        return;
    }

    setPredictLoading(true);
    try {
      const result = await getWeatherPrediction(temp, hum, wind);
      setPrediction(result);
    } catch (err: any) {
      setPredictError(err.message || "An error occurred during prediction.");
    } finally {
      setPredictLoading(false);
    }
  };

  const renderNavButton = (tab: ActiveTab, label: string) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`text-sm font-medium transition-colors ${
        activeTab === tab ? "text-blue-400" : "text-slate-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-300">
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">WeatherML</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {renderNavButton("home", "Home")}
            {renderNavButton("predict", "Predict")}
            {renderNavButton("about", "About")}
          </div>
        </div>
      </nav>

      <main>
        {activeTab === "home" && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
                  Predict Weather with{" "}
                  <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                    Artificial Intelligence
                  </span>
                </h1>
                <p className="text-xl text-slate-400 mb-8 leading-relaxed">
                  Leverage Google's Gemini AI, trained on vast weather patterns. Get accurate sunny or rainy predictions based on temperature, humidity, and wind speed.
                </p>
                <button
                  onClick={() => setActiveTab("predict")}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-8 py-4 text-lg rounded-lg font-semibold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all duration-300 transform hover:scale-105"
                >
                  Start Predicting <ArrowRight className="w-5 h-5" />
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl blur-3xl"></div>
                <div className="relative bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                      <Thermometer className="w-8 h-8 text-orange-400 mb-2" />
                      <p className="text-slate-400 text-sm">Temperature</p>
                      <p className="text-white text-2xl font-bold">-50 to 50°C</p>
                    </div>
                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                      <Droplets className="w-8 h-8 text-blue-400 mb-2" />
                      <p className="text-slate-400 text-sm">Humidity</p>
                      <p className="text-white text-2xl font-bold">0 to 100%</p>
                    </div>
                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700 col-span-2">
                      <Wind className="w-8 h-8 text-cyan-400 mb-2" />
                      <p className="text-slate-400 text-sm">Wind Speed</p>
                      <p className="text-white text-2xl font-bold">0 to 100 km/h</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "predict" && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 md:p-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Weather Prediction</h2>
              <p className="text-slate-400 mb-8">Enter weather parameters or search by city to get an instant prediction.</p>

              <div className="mb-8 space-y-4">
                 {weatherAPIError && !weatherAPILoading && (
                    <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4 text-yellow-400 text-sm">{weatherAPIError}</div>
                )}
                {location && (
                  <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-slate-400 text-sm">Current Location</p>
                      <p className="text-white font-semibold">{location.city}, {location.country}</p>
                    </div>
                  </div>
                )}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by city name..."
                    value={citySearch}
                    onChange={handleCitySearchChange}
                    className="w-full bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {weatherAPILoading && <Loader className="w-5 h-5 animate-spin absolute right-3 top-3 text-slate-400" />}

                  {showSuggestions && citySuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                        {citySuggestions.map((city) => (
                          <button
                            key={city.id}
                            onClick={() => handleSelectCity(city)}
                            className="w-full text-left px-4 py-3 hover:bg-slate-800 rounded transition-colors text-white text-sm"
                          >
                            <div className="font-medium">{city.name}</div>
                            <div className="text-slate-400 text-xs">
                              {city.admin1 && `${city.admin1}, `}{city.country}
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handlePredict} className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="temperature" className="text-white mb-2 block font-medium">Temperature (°C)</label>
                    <input id="temperature" name="temperature" type="number" step="any" placeholder="-50 to 50" value={formData.temperature} onChange={handleInputChange} className="w-full bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
                  </div>
                  <div>
                    <label htmlFor="humidity" className="text-white mb-2 block font-medium">Humidity (%)</label>
                    <input id="humidity" name="humidity" type="number" step="any" placeholder="0 to 100" value={formData.humidity} onChange={handleInputChange} className="w-full bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
                  </div>
                  <div>
                    <label htmlFor="windSpeed" className="text-white mb-2 block font-medium">Wind Speed (km/h)</label>
                    <input id="windSpeed" name="windSpeed" type="number" step="any" placeholder="0 to 100" value={formData.windSpeed} onChange={handleInputChange} className="w-full bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 p-3 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required />
                  </div>
                </div>

                {predictError && <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 text-red-400">{predictError}</div>}

                <button type="submit" disabled={predictLoading} className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white py-3 text-lg font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300">
                  {predictLoading ? <><Loader className="w-5 h-5 animate-spin" /> Predicting...</> : "Get Prediction"}
                </button>
              </form>

              {prediction && (
                <div className="mt-12 space-y-6 animate-in fade-in duration-500">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-slate-900/50 border-slate-700 p-6 rounded-lg">
                      <div className="flex items-center gap-4">
                        {prediction.result === "Sunny" ? (
                          <Cloud className="w-12 h-12 text-yellow-400" />
                        ) : (
                          <CloudRain className="w-12 h-12 text-blue-400" />
                        )}
                        <div>
                          <p className="text-slate-400 text-sm">Prediction</p>
                          <p className="text-white text-3xl font-bold">{prediction.result}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-900/50 border-slate-700 p-6 rounded-lg">
                      <p className="text-slate-400 text-sm mb-2">Confidence</p>
                      <p className="text-white text-3xl font-bold">{(prediction.confidence * 100).toFixed(1)}%</p>
                    </div>
                  </div>

                  <PredictionChart sunnyProb={prediction.sunnyProbability} rainyProb={prediction.rainyProbability} />

                  {coordinates && (
                    <div className="mt-6">
                      <h3 className="text-2xl font-bold text-white mb-4">Live Weather Map</h3>
                      <div className="bg-slate-900/50 border border-slate-700 p-0 overflow-hidden rounded-lg">
                        <iframe src={`https://embed.windy.com/embed2.html?lat=${coordinates.lat}&lon=${coordinates.lon}&zoom=6&level=surface&overlay=temperature`} width="100%" height="450" frameBorder="0" className="w-full rounded-lg" title="Live Weather Map"></iframe>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === "about" && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="space-y-8">
              <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 md:p-12">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">About WeatherML</h2>
                <p className="text-slate-300 text-lg leading-relaxed mb-6">
                  WeatherML is an advanced application that predicts weather conditions using Google's Gemini AI. Our model analyzes key weather parameters to provide accurate predictions.
                </p>
                <p className="text-slate-300 text-lg leading-relaxed">
                  The model analyzes temperature, humidity, and wind speed to determine whether conditions will be sunny or rainy with high confidence.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-lg">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                    <Cloud className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Accurate Predictions</h3>
                  <p className="text-slate-400 text-sm">High-accuracy predictions powered by the Gemini API</p>
                </div>

                <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-lg">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                    <Wind className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Real-time Analysis</h3>
                  <p className="text-slate-400 text-sm">Instant predictions based on current weather parameters</p>
                </div>

                <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-lg">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                    <Droplets className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Visual Insights</h3>
                  <p className="text-slate-400 text-sm">See how your input compares to training data</p>
                </div>
              </div>

              <div className="border-t border-slate-700 pt-8">
                <div className="text-center space-y-2">
                  <p className="text-slate-500 text-sm">
                    Developed by{" "}
                    <span className="text-slate-400 font-medium">
                      Team AbdAllah Noui, Megueddem Yacine, and KHADRAOUI AYA
                    </span>
                  </p>
                  <p className="text-slate-500 text-sm">
                    Under supervision: <span className="text-slate-400 font-medium">Prof. OUAAR Hanane</span>
                  </p>
                  <p className="text-slate-500 text-sm">
                    <span className="text-slate-400 font-medium">University Mohamed Khider – Biskra</span>
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-800 bg-slate-950/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400">
          <p>Developed for University Mohamed Khider – Biskra</p>
        </div>
      </footer>
    </div>
  );
}
