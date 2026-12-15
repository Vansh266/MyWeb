import {
  BookOpen,
  Cloud,
  CloudLightning,
  CloudRain,
  LampDesk,
  Leaf,
  Moon,
  Pause,
  Play,
  Snowflake,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import {
  getEffectiveSeason,
  getEffectiveTime,
  getEffectiveWeather,
  usePortfolioStore,
} from '../store/usePortfolioStore';
import type { SeasonType, TimeOfDay, WeatherType } from '../types/portfolio';

export function HudControls() {
  const timeOverride = usePortfolioStore((s) => s.timeOverride);
  const weatherOverride = usePortfolioStore((s) => s.weatherOverride);
  const seasonOverride = usePortfolioStore((s) => s.seasonOverride);
  const lampOn = usePortfolioStore((s) => s.lampOn);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);

  const setTimeOverride = usePortfolioStore((s) => s.setTimeOverride);
  const setWeatherOverride = usePortfolioStore((s) => s.setWeatherOverride);
  const setSeasonOverride = usePortfolioStore((s) => s.setSeasonOverride);
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp);
  const openDiary = usePortfolioStore((s) => s.openDiary);
  const toggleAnimationsPaused = usePortfolioStore(
    (s) => s.toggleAnimationsPaused
  );

  const effectiveTime = getEffectiveTime(timeOverride);
  const effectiveSeason = getEffectiveSeason(seasonOverride);
  const effectiveWeather = getEffectiveWeather(weatherOverride, effectiveSeason);

  const cycleTime = () => {
    const order: Array<'auto' | TimeOfDay> = [
      'auto',
      'morning',
      'afternoon',
      'evening',
      'night',
    ];
    setTimeOverride(order[(order.indexOf(timeOverride) + 1) % order.length]);
  };

  const cycleWeather = () => {
    const order: Array<'auto' | WeatherType> = [
      'auto',
      'sunny',
      'cloudy',
      'rainy',
      'stormy',
      'snowy',
    ];
    setWeatherOverride(
      order[(order.indexOf(weatherOverride) + 1) % order.length]
    );
  };

  const cycleSeason = () => {
    const order: Array<'auto' | SeasonType> = [
      'auto',
      'spring',
      'summer',
      'autumn',
      'winter',
    ];
    setSeasonOverride(
      order[(order.indexOf(seasonOverride) + 1) % order.length]
    );
  };

  const TimeIcon =
    effectiveTime === 'night'
      ? Moon
      : effectiveTime === 'morning'
      ? Sunrise
      : effectiveTime === 'evening'
      ? Sunset
      : Sun;

  const WeatherIcon =
    effectiveWeather === 'snowy'
      ? Snowflake
      : effectiveWeather === 'rainy'
      ? CloudRain
      : effectiveWeather === 'stormy'
      ? CloudLightning
      : effectiveWeather === 'cloudy'
      ? Cloud
      : Sun;

  return (
    <header className="hud-header">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to portfolio content
      </a>

      <nav className="hud-bar" aria-label="Environment and diary controls">
        <button
          type="button"
          className="hud-btn"
          onClick={cycleTime}
          aria-label={`Time of day: ${
            timeOverride === 'auto' ? `Auto (${effectiveTime})` : timeOverride
          }. Click to switch.`}
        >
          <TimeIcon size={15} aria-hidden="true" />
          <span>
            {timeOverride === 'auto' ? `Auto · ${effectiveTime}` : timeOverride}
          </span>
        </button>

        <button
          type="button"
          className="hud-btn"
          onClick={cycleWeather}
          aria-label={`Weather: ${
            weatherOverride === 'auto'
              ? `Auto (${effectiveWeather})`
              : weatherOverride
          }. Click to switch.`}
        >
          <WeatherIcon size={15} aria-hidden="true" />
          <span>
            {weatherOverride === 'auto'
              ? `Auto · ${effectiveWeather}`
              : weatherOverride}
          </span>
        </button>

        <button
          type="button"
          className="hud-btn"
          onClick={cycleSeason}
          aria-label={`Season: ${
            seasonOverride === 'auto'
              ? `Auto (${effectiveSeason})`
              : seasonOverride
          }. Click to switch.`}
        >
          <Leaf size={15} aria-hidden="true" />
          <span>
            {seasonOverride === 'auto'
              ? `Auto · ${effectiveSeason}`
              : seasonOverride}
          </span>
        </button>

        <button
          type="button"
          className="hud-btn"
          onClick={toggleLamp}
          aria-pressed={lampOn}
        >
          <LampDesk size={15} aria-hidden="true" />
          <span>Lamp {lampOn ? 'On' : 'Off'}</span>
        </button>

        <button
          type="button"
          className="hud-btn"
          onClick={() => openDiary(0)}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>Diary</span>
        </button>

        <button
          type="button"
          className="hud-btn"
          onClick={toggleAnimationsPaused}
          aria-label={
            animationsPaused ? 'Play scene animations' : 'Pause scene animations'
          }
        >
          {animationsPaused ? (
            <Play size={15} aria-hidden="true" />
          ) : (
            <Pause size={15} aria-hidden="true" />
          )}
          <span>{animationsPaused ? 'Play' : 'Pause'}</span>
        </button>
      </nav>
    </header>
  );
}
