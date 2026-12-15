import { ChevronDown } from 'lucide-react';
import { useEffect } from 'react';
import { DiaryReaderOverlay } from './components/DiaryReaderOverlay';
import { HudControls } from './components/HudControls';
import { ItemInspectorModal } from './components/ItemInspectorModal';
import { ENVIRONMENT_PALETTES } from './config/environment';
import { PORTFOLIO_OWNER } from './config/portfolio';
import { SceneRoot } from './scene/SceneRoot';
import {
  getEffectiveTime,
  usePortfolioStore,
} from './store/usePortfolioStore';

export function App() {
  const timeOverride = usePortfolioStore((s) => s.timeOverride);
  const scrollProgress = usePortfolioStore((s) => s.scrollProgress);
  const setScrollProgress = usePortfolioStore((s) => s.setScrollProgress);

  const effectiveTime = getEffectiveTime(timeOverride);
  const palette = ENVIRONMENT_PALETTES[effectiveTime];

  useEffect(() => {
    document.documentElement.dataset.theme = palette.isDarkTheme
      ? 'dark'
      : 'light';
  }, [palette.isDarkTheme]);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(window.scrollY / maxScroll);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [setScrollProgress]);

  const introOpacity = Math.max(0, 1 - scrollProgress * 2.8);

  return (
    <div className="app-shell">
      <SceneRoot />
      <HudControls />

      <main id="main-content" className="scroll-stages" tabIndex={-1}>
        <section className="stage stage-window" aria-label="Open Window View">
          <div
            className="window-intro"
            style={{ opacity: introOpacity }}
            aria-hidden={introOpacity <= 0.05}
          >
            <h1 className="intro-heading">{PORTFOLIO_OWNER.greeting}</h1>
            <p className="intro-tagline">{PORTFOLIO_OWNER.tagline}</p>
            <div className="scroll-cue">
              <span>Scroll to explore</span>
              <ChevronDown size={16} aria-hidden="true" />
            </div>
          </div>
        </section>

        <section className="stage" aria-label="Interactive Desk" />
      </main>

      <DiaryReaderOverlay />
      <ItemInspectorModal />
    </div>
  );
}

export default App;
