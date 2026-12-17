import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';
import type { SeasonType, WeatherType } from '../types/portfolio';

interface WeatherParticlesProps {
  weather: WeatherType;
  season: SeasonType;
}

const PARTICLE_COUNT = window.innerWidth < 640 ? 110 : 260;

export function WeatherParticles({ weather, season }: WeatherParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);

  const showAutumnLeaves =
    season === 'autumn' && (weather === 'sunny' || weather === 'cloudy');
  const activeMode =
    weather === 'snowy'
      ? 'snow'
      : weather === 'rainy' || weather === 'stormy'
      ? 'rain'
      : showAutumnLeaves
      ? 'leaves'
      : 'none';

  const sprite = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 48;
    const ctx = canvas.getContext('2d')!;
    ctx.translate(24, 24);
    ctx.rotate(activeMode === 'leaves' ? -.7 : .15);
    ctx.scale(activeMode === 'rain' ? .14 : activeMode === 'leaves' ? .52 : 1, 1);
    const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, 23);
    soft.addColorStop(0, 'white');
    soft.addColorStop(.5, '#ffffffcd');
    soft.addColorStop(1, '#ffffff00');
    ctx.fillStyle = soft;
    ctx.fillRect(-24, -24, 48, 48);
    return new THREE.CanvasTexture(canvas);
  }, [activeMode]);
  useEffect(() => () => sprite.dispose(), [sprite]);

  const { positions, speeds } = useMemo(() => {
    let seed = 42;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const spd = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3] = (random() - 0.5) * 14;
      pos[i * 3 + 1] = random() * 8 - 1;
      pos[i * 3 + 2] = -2.2 - random() * 9;
      spd[i] = 0.6 + random() * 1.1;
    }
    return { positions: pos, speeds: spd };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current || activeMode === 'none' || animationsPaused) return;
    const attr = pointsRef.current.geometry.getAttribute(
      'position'
    ) as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const fallRate =
      activeMode === 'rain' ? 7.2 : activeMode === 'leaves' ? 0.9 : 1.15;
    const windDrift =
      activeMode === 'rain' ? 0.6 : activeMode === 'leaves' ? 0.85 : 0.35;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      arr[idx + 1] -= speeds[i] * fallRate * delta;
      arr[idx] +=
        Math.sin(state.clock.elapsedTime * 0.9 + i) * windDrift * delta;

      if (arr[idx + 1] < -1.2) {
        arr[idx + 1] = 6.8;
        arr[idx] = (Math.random() - 0.5) * 14;
      }
    }
    attr.needsUpdate = true;
  });

  if (activeMode === 'none') return null;

  const color =
    activeMode === 'snow'
      ? '#ffffff'
      : activeMode === 'leaves'
      ? '#d97736'
      : '#9ec5ff';

  const size =
    activeMode === 'snow' ? 6 : activeMode === 'leaves' ? 11 : 14;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={activeMode === 'rain' ? 0.65 : 0.88}
        map={sprite}
        depthWrite={false}
        sizeAttenuation={false}
      />
    </points>
  );
}
