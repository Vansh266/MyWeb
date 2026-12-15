import { RoundedBox, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { ENVIRONMENT_PALETTES } from '../config/environment';
import type { SeasonType, TimeOfDay, WeatherType } from '../types/portfolio';
import { WeatherParticles } from './WeatherParticles';
import { CountrysideLandscape } from './window/CountrysideLandscape';
import { Curtain } from './window/Curtain';
import { getWoodTexture } from './window/painterlyTextures';

type Triplet = [number, number, number];

function Rail({ at, size, tint = '#fff1d6' }: { at: Triplet; size: Triplet; tint?: string }) {
  const [x, y, z] = size;
  const vertical = y > x;
  return (
    <RoundedBox args={vertical ? [y, x, z] : size} position={at}
      rotation-z={vertical ? Math.PI / 2 : 0} radius={.007} smoothness={2} castShadow receiveShadow>
      <meshStandardMaterial map={getWoodTexture()} color={tint} roughness={.76} />
    </RoundedBox>
  );
}

function Casement({ side, width }: { side: number; width: number }) {
  // Angle each leaf outward, keeping the projected opening clear on narrow screens.
  const length = Math.hypot(.135 * width, .42);
  const inset = Math.min(.047, width * .052);
  return (
    <group position={[side * width, 0, -.01]} rotation-y={-side * Math.atan2(.42, .135 * width)}>
      <group position={[-side * length / 2, 0, 0]}>
        {[-1, 1].map(sign => (
          <group key={sign}>
            <Rail at={[sign * (length - inset) / 2, 0, 0]} size={[inset, 1.75, .046]} />
            <Rail at={[0, sign * .85, 0]} size={[length - inset * 2, .05, .046]} />
            <Rail at={[0, sign * .28, 0]} size={[length - inset * 2, .019, .024]} />
          </group>
        ))}
        {width > .85 && <Rail at={[0, 0, 0]} size={[.018, 1.65, .024]} />}
        <mesh>
          <planeGeometry args={[length - inset, 1.69]} />
          <meshBasicMaterial color="#427788" transparent opacity={.22} depthWrite={false} />
        </mesh>
        <mesh position={[-side * (length - inset) / 2, -.04, .036]} rotation-z={side * .22}>
          <capsuleGeometry args={[.013, .09, 5, 10]} />
          <meshStandardMaterial color="#e0ac55" metalness={.32} roughness={.37} />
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
  const aspect = useThree(s => s.size.width / s.size.height);
  const width = .94 * aspect;
  const plant = useTexture('/window/geranium.png');
  const { width: imageWidth, height: imageHeight } = plant.image as HTMLImageElement;
  const potHeight = Math.min(.34, width * .28);
  const wind = weather === 'stormy' ? 2 : weather === 'rainy' ? 1.45 : .8;
  const wall = ENVIRONMENT_PALETTES[timeOfDay].isDarkTheme ? '#544351' : '#debf93';

  return (
    <group>
      <group position={[0, 1.65, -1.15]}>
        {[-1, 1].map(side => (
          <group key={side}>
            <mesh position={[side * (width + 4.06), 0, -.04]} receiveShadow>
              <boxGeometry args={[8, 6, .13]} />
              <meshStandardMaterial color={wall} />
            </mesh>
            <mesh position={[0, side * 2.44, -.04]} receiveShadow>
              <boxGeometry args={[2 * width + .16, 3, .13]} />
              <meshStandardMaterial color={wall} />
            </mesh>
            <Rail at={[side * (width + .05), 0, 0]} size={[.1, 1.9, .21]} />
            <Rail at={[0, side * .923, 0]} size={[2 * width, .09, .21]} />
            <Rail at={[0, side * .893, .105]} size={[2 * width, .025, .032]} tint="#ffc989" />
            <Casement side={side} width={width} />
            <Curtain side={side} width={width} wind={wind} />
          </group>
        ))}
        <Rail at={[0, -.936, .102]} size={[2 * width + .32, .08, .36]} />
        <Rail at={[0, -.98, .21]} size={[2 * width + .28, .032, .099]} tint="#c88154" />
        <mesh position={[width * .64, -.898 + potHeight / 2, .163]} castShadow>
          <planeGeometry args={[potHeight * imageWidth / imageHeight, potHeight]} />
          <meshBasicMaterial map={plant} alphaTest={.4} toneMapped={false}
            color={{ night: '#6777a0', evening: '#ffb597', morning: '#ffedce', afternoon: '#ffffff' }[timeOfDay]} />
        </mesh>
      </group>
      <CountrysideLandscape timeOfDay={timeOfDay} weather={weather} season={season} />
      <WeatherParticles weather={weather} season={season} />
    </group>
  );
}
