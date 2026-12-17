import { useEffect, useState } from 'react';
import { usePortfolioStore } from './usePortfolioStore';

const hours = { morning: 9, afternoon: 14, evening: 18, night: 21 };

export function useDeskTime() {
  const mode = usePortfolioStore(s => s.timeOverride);
  const set = usePortfolioStore(s => s.setTimeOverride);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => {
      const next = new Date();
      setNow(last => Math.floor(+last / 60000) === Math.floor(+next / 60000) ? last : next);
    };
    const timer = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  const preview = mode !== 'auto';
  const hour = preview ? hours[mode] : now.getHours();
  const digits = (hour % 12 || 12) + ':' + String(now.getMinutes()).padStart(2, '0');
  const period = hour < 12 ? 'AM' : 'PM';
  const nextMode = period === 'AM' ? 'night' : 'morning';
  return { preview, digits, period, nextMode, toggle: () => set(nextMode) };
}
