import { Canvas } from '@react-three/fiber';
import { Component, type ReactNode } from 'react';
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

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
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

  const isStormy = weather === 'stormy';
  const sunMultiplier = isStormy ? 0.32 : weather === 'sunny' ? 1.65 : 0.65;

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
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 1.65, 0.95], fov: 50, near: 0.1, far: 60 }}
        >
          <color attach="background" args={[palette.fogColor]} />
          <fog attach="fog" args={[palette.fogColor, 10, 30]} />

          <ambientLight
            color={palette.ambientColor}
            intensity={palette.ambientIntensity}
          />
          <directionalLight
            position={[-3.5, 5.5, -4.5]}
            shadow-normalBias={0.004}
            shadow-intensity={.68}
            shadow-radius={3}
            color={palette.sunColor}
            intensity={palette.sunIntensity * sunMultiplier}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-near={0.5}
            shadow-camera-far={20}
            shadow-camera-left={-4}
            shadow-camera-right={4}
            shadow-camera-top={4}
            shadow-camera-bottom={-4}
          />
          <directionalLight position={[-4, 1, 2]} color={palette.windowGlow} intensity={palette.isDarkTheme ? .65 : 1.55} />
          <hemisphereLight
            args={[
              palette.windowGlow,
              '#3d2c20',
              palette.isDarkTheme ? 0.32 : 0.5,
            ]}
          />

          <CameraRig />
          <WindowView timeOfDay={timeOfDay} weather={weather} season={season} />
          <DeskScene />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
