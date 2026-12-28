import { create } from 'zustand';
import {
  resolveAutoSeason,
  resolveAutoTimeOfDay,
  resolveAutoWeather,
} from '../config/environment';
import type { SeasonType, TimeOfDay, WeatherType } from '../types/portfolio';

interface PortfolioState {
  timeOverride: 'auto' | TimeOfDay;
  weatherOverride: 'auto' | WeatherType;
  seasonOverride: 'auto' | SeasonType;
  lampOn: boolean;
  diaryOpen: boolean;
  fallback: boolean;
  phase: 'desk' | 'pickup' | 'opening' | 'reading' | 'turning' | 'closing' | 'return';
  displayed: number;
  activePageIndex: number;
  inspectedItemId: string | null;
  scrollProgress: number;
  animationsPaused: boolean;

  setTimeOverride: (mode: 'auto' | TimeOfDay) => void;
  setWeatherOverride: (mode: 'auto' | WeatherType) => void;
  setSeasonOverride: (mode: 'auto' | SeasonType) => void;
  toggleLamp: () => void;
  openDiary: (pageIndex?: number) => void;
  closeDiary: () => void;
  setActivePageIndex: (index: number) => void;
  setInspectedItemId: (id: string | null) => void;
  setScrollProgress: (progress: number) => void;
  toggleAnimationsPaused: () => void;
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const usePortfolioStore = create<PortfolioState>((set) => ({
  timeOverride: 'auto',
  weatherOverride: 'auto',
  seasonOverride: 'auto',
  lampOn: ['evening','night'].includes(resolveAutoTimeOfDay()),
  diaryOpen: false,
  activePageIndex: 1, displayed: 1, phase: 'desk', fallback: false,
  inspectedItemId: null,
  scrollProgress: 0,
  animationsPaused: prefersReducedMotion,

  setTimeOverride: (timeOverride) => set({ timeOverride }),

  setWeatherOverride: (weatherOverride) => set({ weatherOverride }),

  setSeasonOverride: (seasonOverride) => set({ seasonOverride }),

  toggleLamp: () => set((state) => ({ lampOn: !state.lampOn })),

  openDiary: (pageIndex) =>
    set(state => ({
      diaryOpen: true,
      activePageIndex: pageIndex ?? state.activePageIndex,
      inspectedItemId: null,
    })),

  closeDiary: () => set({ diaryOpen: false }),

  setActivePageIndex: (activePageIndex) => set({ activePageIndex }),

  setInspectedItemId: (inspectedItemId) => set({ inspectedItemId }),

  setScrollProgress: (scrollProgress) =>
    set({ scrollProgress: Math.max(0, Math.min(1, scrollProgress)) }),

  toggleAnimationsPaused: () =>
    set((state) => ({ animationsPaused: !state.animationsPaused })),
}));

export function getEffectiveTime(
  timeOverride: 'auto' | TimeOfDay
): TimeOfDay {
  return timeOverride === 'auto' ? resolveAutoTimeOfDay() : timeOverride;
}

export function getEffectiveSeason(
  seasonOverride: 'auto' | SeasonType
): SeasonType {
  return seasonOverride === 'auto' ? resolveAutoSeason() : seasonOverride;
}

export function getEffectiveWeather(
  weatherOverride: 'auto' | WeatherType,
  season: SeasonType
): WeatherType {
  return weatherOverride === 'auto'
    ? resolveAutoWeather(season)
    : weatherOverride;
}
