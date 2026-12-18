import { RoomLighting } from './RoomLighting';
import { Canvas } from '@react-three/fiber';
import { Component, Suspense, type ReactNode } from 'react';
import { ENVIRONMENT_PALETTES } from '../config/environment';
import {
  getEffectiveSeason,
  getEffectiveTime,
  getEffectiveWeather,
  usePortfolioStore,
} from '../store/usePortfolioStore';
import { CameraRig } from './CameraRig';
import { DeskScene } from './DeskScene';
import { WindowView } from './WindowView';

function supportsWebGL() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!context;
  } catch {
    return false;
  }
}

const supported = supportsWebGL();
if (!supported) usePortfolioStore.setState({ fallback: true });

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() { usePortfolioStore.setState({ fallback: true }); }
  render() {
    if (!supported || this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function SceneRoot() {
  const timeOverride = usePortfolioStore((s) => s.timeOverride);
  const weatherOverride = usePortfolioStore((s) => s.weatherOverride);
  const seasonOverride = usePortfolioStore((s) => s.seasonOverride);

  const timeOfDay = getEffectiveTime(timeOverride);
  const season = getEffectiveSeason(seasonOverride);
  const weather = getEffectiveWeather(weatherOverride, season);
  const palette = ENVIRONMENT_PALETTES[timeOfDay];

  return (
    <div className="canvas-container" aria-hidden="true">
      <WebGLErrorBoundary
        fallback={
          <div className="webgl-fallback">
            <p>3D WebGL view is unavailable on this device. Use the top bar to open Vansh&apos;s Diary.</p>
          </div>
        }
      >
        <Canvas
          shadows="percentage"
          dpr={[1, window.innerWidth < 640 ? 1.25 : 1.6]}
          camera={{ position: [0, 1.65, 0.95], fov: 50, near: 0.1, far: 60 }}
        >
          <color attach="background" args={[palette.fogColor]} />
          <fog attach="fog" args={[palette.fogColor, 10, 30]} />

          <RoomLighting palette={palette} weather={weather} />
          <CameraRig />
          <WindowView timeOfDay={timeOfDay} weather={weather} season={season} />
          <Suspense fallback={null}><DeskScene /></Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
