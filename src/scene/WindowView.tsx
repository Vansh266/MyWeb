import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ENVIRONMENT_PALETTES } from '../config/environment';
import { usePortfolioStore } from '../store/usePortfolioStore';
import type { SeasonType, TimeOfDay, WeatherType } from '../types/portfolio';
import { WeatherParticles } from './WeatherParticles';
import { CountrysideLandscape } from './window/CountrysideLandscape';
import { getLinenTexture, getWoodTexture } from './window/painterlyTextures';
import { SkyAndClouds } from './window/SkyAndClouds';

interface CurtainProps {
  position: [number, number, number];
  side: 'left' | 'right';
  color: string;
  linenTexture: THREE.CanvasTexture;
}

function Curtain({ position, side, color, linenTexture }: CurtainProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);

  const basePositions = useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.95, 2.35, 22, 30);
    return Float32Array.from(geom.attributes.position.array);
  }, []);

  useFrame((state) => {
    if (!meshRef.current || animationsPaused) return;
    const pos = meshRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const t = state.clock.elapsedTime;
    const dir = side === 'left' ? 1 : -1;

    // Multi-frequency organic wind gusts instead of mechanical oscillation
    const gust =
      Math.sin(t * 0.65) * 0.55 +
      Math.sin(t * 1.45 + 1.2) * 0.3 +
      Math.cos(t * 2.3) * 0.15;

    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const heightFactor = Math.pow(Math.max(0, (1.175 - by) / 2.35), 1.25);

      // Vertical fabric pleats + traveling wind ripples
      const pleat = Math.sin(bx * 18.0) * 0.025;
      const ripple =
        Math.sin(t * 1.9 + by * 2.7 + bx * 3.4) * 0.07 * heightFactor +
        Math.cos(t * 1.15 - by * 1.8) * 0.04 * heightFactor;
      const drift = (0.055 + gust * 0.055) * heightFactor * dir;

      arr[i * 3] = bx + drift * 0.42;
      arr[i * 3 + 2] = pleat + ripple + Math.abs(drift) * 0.52;
    }
    pos.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <planeGeometry args={[0.95, 2.35, 22, 30]} />
      <meshStandardMaterial
        map={linenTexture}
        color={color}
        roughness={0.9}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function CasementShutter({
  side,
  frameColor,
  woodTexture,
}: {
  side: 'left' | 'right';
  frameColor: string;
  woodTexture: THREE.CanvasTexture;
}) {
  const isLeft = side === 'left';
  const hingeX = isLeft ? -1.56 : 1.56;
  const openAngle = isLeft ? 1.18 : -1.18;
  const panelOffset = isLeft ? 0.42 : -0.42;

  return (
    <group position={[hingeX, 0.02, 0.04]} rotation={[0, openAngle, 0]}>
      <group position={[panelOffset, 0, 0]}>
        <mesh position={[0, 0.92, 0]} castShadow>
          <boxGeometry args={[0.84, 0.06, 0.05]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.92, 0]} castShadow>
          <boxGeometry args={[0.84, 0.06, 0.05]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        <mesh position={[-0.39, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 1.9, 0.05]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        <mesh position={[0.39, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 1.9, 0.05]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.76, 0.03, 0.035]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <boxGeometry args={[0.76, 0.03, 0.035]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.03, 1.82, 0.035]} />
          <meshStandardMaterial map={woodTexture} color={frameColor} roughness={0.72} />
        </mesh>
        {/* Subtle brass casement latch */}
        <mesh position={[isLeft ? 0.36 : -0.36, 0, 0.03]}>
          <boxGeometry args={[0.025, 0.08, 0.025]} />
          <meshStandardMaterial color="#b58d3d" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Subtle glass reflection */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[0.76, 1.8]} />
          <meshStandardMaterial
            color="#d8f0ff"
            transparent
            opacity={0.16}
            roughness={0.08}
            metalness={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

interface WindowViewProps {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  season: SeasonType;
}

export function WindowView({ timeOfDay, weather, season }: WindowViewProps) {
  const palette = ENVIRONMENT_PALETTES[timeOfDay];
  const woodTexture = useMemo(() => getWoodTexture(), []);
  const linenTexture = useMemo(() => getLinenTexture(), []);

  const isNight = timeOfDay === 'night';
  const showSunbeam =
    !isNight && (weather === 'sunny' || weather === 'cloudy');

  return (
    <group>
      {/* Window Frame positioned right in front of the viewer at z = -1.15 */}
      <group position={[0, 1.65, -1.15]}>
        {/* Warm wooden windowsill */}
        <mesh position={[0, -0.98, 0.11]} receiveShadow castShadow>
          <boxGeometry args={[3.48, 0.08, 0.36]} />
          <meshStandardMaterial map={woodTexture} color="#8f623e" roughness={0.68} />
        </mesh>

        {/* Small potted plant on the windowsill */}
        <group position={[1.15, -0.84, 0.12]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.06, 0.14, 14]} />
            <meshStandardMaterial color="#b35c3e" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.12, 0]} castShadow>
            <dodecahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial
              color={season === 'autumn' ? '#c97832' : '#3c7d44'}
              roughness={0.9}
            />
          </mesh>
          {(season === 'spring' || season === 'summer') && (
            <mesh position={[0.04, 0.21, 0.05]}>
              <dodecahedronGeometry args={[0.03, 0]} />
              <meshStandardMaterial color="#f7b2c4" roughness={0.7} />
            </mesh>
          )}
        </group>

        {/* Top & Side Wooden Frame */}
        <mesh position={[0, 1.02, 0]} castShadow>
          <boxGeometry args={[3.42, 0.095, 0.24]} />
          <meshStandardMaterial map={woodTexture} color="#6b472b" roughness={0.74} />
        </mesh>
        <mesh position={[-1.62, 0.02, 0]} castShadow>
          <boxGeometry args={[0.12, 2.08, 0.24]} />
          <meshStandardMaterial map={woodTexture} color="#6b472b" roughness={0.74} />
        </mesh>
        <mesh position={[1.62, 0.02, 0]} castShadow>
          <boxGeometry args={[0.12, 2.08, 0.24]} />
          <meshStandardMaterial map={woodTexture} color="#6b472b" roughness={0.74} />
        </mesh>

        {/* Open Casement Shutters */}
        <CasementShutter
          side="left"
          frameColor="#e8decb"
          woodTexture={woodTexture}
        />
        <CasementShutter
          side="right"
          frameColor="#e8decb"
          woodTexture={woodTexture}
        />

        {/* Interior Wall Trim */}
        <mesh position={[-2.9, 0.1, -0.02]}>
          <boxGeometry args={[2.5, 4.4, 0.18]} />
          <meshStandardMaterial
            color={palette.isDarkTheme ? '#1e2433' : '#e8decb'}
            roughness={0.92}
          />
        </mesh>
        <mesh position={[2.9, 0.1, -0.02]}>
          <boxGeometry args={[2.5, 4.4, 0.18]} />
          <meshStandardMaterial
            color={palette.isDarkTheme ? '#1e2433' : '#e8decb'}
            roughness={0.92}
          />
        </mesh>
        <mesh position={[0, 1.85, -0.02]}>
          <boxGeometry args={[3.5, 1.6, 0.18]} />
          <meshStandardMaterial
            color={palette.isDarkTheme ? '#1e2433' : '#e8decb'}
            roughness={0.92}
          />
        </mesh>

        {/* Curtain Rod */}
        <mesh position={[0, 1.15, 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 3.65, 12]} />
          <meshStandardMaterial color="#4a3629" metalness={0.45} roughness={0.45} />
        </mesh>

        {/* Warm Diagonal Sunbeam Entering the Room */}
        {showSunbeam && (
          <mesh
            position={[0.25, -0.35, 0.55]}
            rotation={[-0.42, 0.18, -0.15]}
          >
            <planeGeometry args={[2.2, 2.4]} />
            <meshBasicMaterial
              color={palette.sunColor}
              transparent
              opacity={weather === 'cloudy' ? 0.04 : 0.085}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>

      {/* Organic Wind-Driven Linen Curtains */}
      <Curtain
        position={[-1.42, 1.72, -0.96]}
        side="left"
        color={palette.isDarkTheme ? '#4a556e' : '#faf3e6'}
        linenTexture={linenTexture}
      />
      <Curtain
        position={[1.42, 1.72, -0.96]}
        side="right"
        color={palette.isDarkTheme ? '#4a556e' : '#faf3e6'}
        linenTexture={linenTexture}
      />

      {/* Exterior Vista */}
      <SkyAndClouds timeOfDay={timeOfDay} weather={weather} />
      <CountrysideLandscape
        timeOfDay={timeOfDay}
        weather={weather}
        season={season}
      />
      <WeatherParticles weather={weather} season={season} />
    </group>
  );
}
