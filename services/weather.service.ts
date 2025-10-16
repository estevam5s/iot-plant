import { WeatherForecast } from '@/types';

const WEATHER_API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY || '';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5';

export class WeatherService {
  async getCurrentWeather(lat: number, lon: number): Promise<WeatherForecast> {
    try {
      console.log('[Weather] Fetching current weather for', lat, lon);
      
      if (!WEATHER_API_KEY) {
        console.warn('[Weather] API key not configured, using mock data');
        return this.getMockWeather();
      }
      
      const response = await fetch(
        `${WEATHER_API_URL}/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`
      );
      
      if (!response.ok) {
        console.error('[Weather] API error:', response.status);
        return this.getMockWeather();
      }
      
      const data = await response.json();
      
      return {
        timestamp: new Date().toISOString(),
        temperature: data.main.temp,
        humidity: data.main.humidity,
        description: data.weather[0].description,
        willRain: this.checkIfWillRain(data.weather[0].main),
        precipitationProbability: 0,
        icon: data.weather[0].icon,
      };
    } catch (error) {
      console.error('[Weather] Failed to fetch current weather:', error);
      throw error;
    }
  }

  async getForecast(lat: number, lon: number, hours: number = 24): Promise<WeatherForecast[]> {
    try {
      console.log('[Weather] Fetching forecast for', lat, lon);
      
      if (!WEATHER_API_KEY) {
        console.warn('[Weather] API key not configured, using mock data');
        return this.getMockForecast(hours);
      }
      
      const response = await fetch(
        `${WEATHER_API_URL}/forecast?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`
      );
      
      if (!response.ok) {
        console.error('[Weather] API error:', response.status);
        return this.getMockForecast(hours);
      }
      
      const data = await response.json();
      
      const now = Date.now();
      const maxTime = now + hours * 60 * 60 * 1000;
      
      const forecasts: WeatherForecast[] = data.list
        .filter((item: any) => {
          const itemTime = new Date(item.dt * 1000).getTime();
          return itemTime >= now && itemTime <= maxTime;
        })
        .map((item: any) => ({
          timestamp: new Date(item.dt * 1000).toISOString(),
          temperature: item.main.temp,
          humidity: item.main.humidity,
          description: item.weather[0].description,
          willRain: this.checkIfWillRain(item.weather[0].main),
          precipitationProbability: item.pop ? item.pop * 100 : 0,
          icon: item.weather[0].icon,
        }));
      
      return forecasts;
    } catch (error) {
      console.error('[Weather] Failed to fetch forecast:', error);
      throw error;
    }
  }

  async willRainAt(lat: number, lon: number, targetTime: Date): Promise<boolean> {
    try {
      const forecasts = await this.getForecast(lat, lon, 120);
      
      const targetTimestamp = targetTime.getTime();
      const hourInMs = 60 * 60 * 1000;
      
      const relevantForecasts = forecasts.filter((forecast) => {
        const forecastTime = new Date(forecast.timestamp).getTime();
        return Math.abs(forecastTime - targetTimestamp) < hourInMs;
      });
      
      if (relevantForecasts.length === 0) {
        console.log('[Weather] No forecast data for target time');
        return false;
      }
      
      const willRain = relevantForecasts.some(
        (f) => f.willRain || f.precipitationProbability > 60
      );
      
      console.log(
        '[Weather] Rain prediction for',
        targetTime.toISOString(),
        ':',
        willRain
      );
      
      return willRain;
    } catch (error) {
      console.error('[Weather] Failed to check rain prediction:', error);
      return false;
    }
  }

  private checkIfWillRain(weatherMain: string): boolean {
    const rainConditions = ['Rain', 'Drizzle', 'Thunderstorm'];
    return rainConditions.includes(weatherMain);
  }

  private getMockWeather(): WeatherForecast {
    return {
      timestamp: new Date().toISOString(),
      temperature: 24,
      humidity: 65,
      description: 'partly cloudy',
      willRain: false,
      precipitationProbability: 10,
      icon: '02d',
    };
  }

  private getMockForecast(hours: number): WeatherForecast[] {
    const forecasts: WeatherForecast[] = [];
    const now = Date.now();
    
    for (let i = 0; i < Math.min(hours / 3, 8); i++) {
      forecasts.push({
        timestamp: new Date(now + i * 3 * 60 * 60 * 1000).toISOString(),
        temperature: 20 + Math.random() * 10,
        humidity: 50 + Math.random() * 30,
        description: 'partly cloudy',
        willRain: Math.random() > 0.8,
        precipitationProbability: Math.random() * 30,
        icon: '02d',
      });
    }
    
    return forecasts;
  }
}

export const weatherService = new WeatherService();
