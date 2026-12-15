import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { TimeOfDay, WeatherType } from '../../types/portfolio';

// Keep the painted clouds still. Only independent sky elements move.
export function SkyAndClouds({ timeOfDay, weather }: {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
}) {
  const paused = usePortfolioStore(s => s.animationsPaused);
  const flock = useRef<Group>(null);
  const time = useRef(0);
  const stars = useMemo(() => {
    const points = new Float32Array(360);
    for (let i = 0; i < points.length; i += 3) {
      points[i] = Math.sin(i * 37) * 9;
      points[i + 1] = 2 + 5 * Math.abs(Math.sin(i * 16.7));
      points[i + 2] = -12;
    }
    return points;
  }, []);

  useFrame((_, delta) => {
    if (!flock.current || paused) return;
    time.current += Math.min(delta, 0.1);
    const t = time.current;
    flock.current.position.set((t * .58 + 14) % 34 - 17, 2.2 + .22 * Math.sin(t * .5), -11);
    flock.current.children.forEach((bird, i) => {
      bird.scale.y = .65 + .5 * Math.sin(t * 4 + i);
    });
  });

  if (weather !== 'sunny' && weather !== 'cloudy') return null;
  if (timeOfDay === 'night') {
    return weather === 'sunny' ? (
      <group>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[stars, 3]} />
          </bufferGeometry>
          <pointsMaterial fog={false} size={.048} color="#fffbe2" />
        </points>
        <mesh position={[-1.35, 6.18, -11]}>
          <circleGeometry args={[.29, 36]} />
          <meshBasicMaterial color="#fffae2" fog={false} toneMapped={false} />
        </mesh>
      </group>
    ) : null;
  }
  return (
    <group ref={flock} position={[-3, 2.2, -11]}>
      {[0, .38, -.46].map((x, i) => (
        <group key={x} position={[x, i * .14, 0]}>
          {[-1, 1].map(side => (
            <mesh key={side} position={[side * .057, .026, 0]} scale={[.07, .011, .01]} rotation-z={side * .44}>
              <sphereGeometry args={[1, 8, 4]} />
              <meshBasicMaterial color="#354757" fog={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
