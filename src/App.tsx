import { Studio } from './components/Studio';
import { useStudio } from './store/useStudio';
import { stageProgress, timeline } from './config/cameraTimeline';
import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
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

function WindowIntro() {
  const introOpacity = usePortfolioStore(s => {
    const p = stageProgress(s.scrollProgress);
    return Math.max(0, Math.min(1, (p - timeline.window + .03) / .03, (timeline.tilt + .04 - p) / .04));
  });
  const cue = usePortfolioStore(s => stageProgress(s.scrollProgress) < .09);
  return (
    <>
      <div
        className="window-intro"
        style={{ opacity: introOpacity }}
        aria-hidden={introOpacity <= 0.05}
      >
        <h1 className="intro-heading">{PORTFOLIO_OWNER.greeting}</h1>
        <p className="intro-tagline">{PORTFOLIO_OWNER.tagline}</p>
      </div>
      {(cue || introOpacity > .5) && <div className="scroll-cue">
        <span>Scroll to explore</span>
        <ChevronDown size={16} aria-hidden="true" />
      </div>}
    </>
  );
}

export function App() {
  // Refresh auto presets when local time changes, including after returning to a hidden tab.
  const inRoom = useStudio(s=>s.view==='room');
  const busy = usePortfolioStore(s => s.diaryOpen || s.phase !== 'desk');
  const [, refresh] = useState(() => new Date().getHours());
  useEffect(() => {
    const tick = () => refresh(new Date().getHours());
    const timer = window.setInterval(tick, 10000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  const timeOverride = usePortfolioStore((s) => s.timeOverride);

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

  return (
    <div className="app-shell">
      <SceneRoot />
      {!busy && inRoom && <HudControls />}
      <Studio />

      <main id="main-content" className="scroll-stages" tabIndex={-1}>
        <section className="stage stage-window" aria-label="Open Window View">
          {!busy && inRoom && <WindowIntro />}
        </section>

        <section className="stage" aria-label="Interactive Desk" />
      </main>

      <DiaryReaderOverlay />
      <ItemInspectorModal />
    </div>
  );
}

export default App;
