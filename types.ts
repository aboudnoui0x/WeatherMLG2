export interface PredictionResult {
  result: 'Sunny' | 'Rainy';
  confidence: number;
  sunnyProbability: number;
  rainyProbability: number;
}

export interface CityOption {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}
