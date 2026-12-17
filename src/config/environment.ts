import type {
  EnvironmentPalette,
  SeasonType,
  TimeOfDay,
  WeatherType,
} from '../types/portfolio';

export function resolveAutoTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

export function resolveAutoSeason(date: Date = new Date()): SeasonType {
  const month = date.getMonth();
  if (month === 11 || month <= 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'autumn';
}

export function resolveAutoWeather(_season: SeasonType): WeatherType {
  // Snow is a weather choice, independent of season.
  return 'sunny';
}

export const ENVIRONMENT_PALETTES: Record<TimeOfDay, EnvironmentPalette> = {
  morning: {
    skyTop: '#2c82d6',
    skyBottom: '#f7d8b5',
    fogColor: '#e8d8c5',
    sunColor: '#ffe0b2',
    sunIntensity: 1.55,
    ambientColor: '#cde0f5',
    ambientIntensity: 0.78,
    windowGlow: '#ffe6c7',
    isDarkTheme: false,
  },
  afternoon: {
    skyTop: '#0d7fd8',
    skyBottom: '#b8e7ff',
    fogColor: '#bfe6f7',
    sunColor: '#fff6dc',
    sunIntensity: 2.15,
    ambientColor: '#d9f0ff',
    ambientIntensity: 0.9,
    windowGlow: '#fff9ea',
    isDarkTheme: false,
  },
  evening: {
    skyTop: '#2d2b5f',
    skyBottom: '#ff8a5b',
    fogColor: '#d47c6a',
    sunColor: '#ff9666',
    sunIntensity: 1.35,
    ambientColor: '#a67b9c',
    ambientIntensity: 0.58,
    windowGlow: '#ffad7d',
    isDarkTheme: true,
  },
  night: {
    skyTop: '#070c1c',
    skyBottom: '#182b4d',
    fogColor: '#0f1a33',
    sunColor: '#a8c5ff',
    sunIntensity: 0.48,
    ambientColor: '#889ec9',
    ambientIntensity: 0.72,
    windowGlow: '#2c4875',
    isDarkTheme: true,
  },
};

export function windStrength(weather: WeatherType) {
  return weather === 'stormy' ? 1.7 : weather === 'rainy' ? 1.3 : .8;
}
