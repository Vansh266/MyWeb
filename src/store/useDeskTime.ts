import { useSyncExternalStore } from 'react';
import { getEffectiveTime, usePortfolioStore } from './usePortfolioStore';

// Share the minute boundary across the clock, date card and HUD.
const listeners = new Set<() => void>();
const minute = () => Math.floor(Date.now() / 60000);
let timer: number;

function refresh() {
  window.clearTimeout(timer);
  listeners.forEach(listener => listener());
  timer = window.setTimeout(refresh, 60000 - Date.now() % 60000);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', refresh);
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    }
  };
}

export function useDeskTime() {
  const mode = usePortfolioStore(s => s.timeOverride);
  const set = usePortfolioStore(s => s.setTimeOverride);
  const now = new Date(useSyncExternalStore(subscribe, minute) * 60000);
  const hour = now.getHours();
  const digits = (hour % 12 || 12) + ':' + String(now.getMinutes()).padStart(2, '0');
  const period = hour < 12 ? 'AM' : 'PM';
  const light = getEffectiveTime(mode);
  const nextMode = light === 'night' || light === 'evening' ? 'morning' : 'night';
  return { now, digits, period, nextMode, toggle: () => set(nextMode) };
}
