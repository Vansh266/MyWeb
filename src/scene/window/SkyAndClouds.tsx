import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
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
  useFrame((_, delta) => {
    if (!flock.current) return;
    if (!paused) time.current += Math.min(delta, 0.1);
    const t = time.current;
    flock.current.children.forEach((bird, i) => {
      const solo = i === 3;
      const phase = t * (solo ? .85 : .64);
      const x = solo ? 36 - (phase + 8) % 72 : (phase + 22) % 52 - 26 + i * .46;
      bird.position.set(x, (solo ? 4 : 2.7) + Math.sin(t*.34 + i*.38)*.34 + (i%2)*.18,
        (solo ? -21 : -13) + Math.sin(t*.16+i*.3)*1.1);
      bird.children.forEach((wing, j) => {
        const flap = Math.sin(t*6+i*1.7) * Math.max(0, Math.sin(t*1.3+i));
        wing.rotation.z = (j ? 1 : -1) * (.32 + .8*flap);
      });
    });
  });

  if (weather !== 'sunny' && weather !== 'cloudy') return null;
  if (timeOfDay === 'night') return null;
  return (
    <group ref={flock}>
      {[0, .38, -.46, 1].map((x, i) => (
        <group key={x} position={[x, i * .14, 0]}>
          {[-1, 1].map(side => (
            <group key={side}>
              <mesh position={[side * .074, .012, 0]} scale={[.087, .015, .01]}>
                <sphereGeometry args={[1, 8, 4]} />
                <meshBasicMaterial color="#354757" fog={false} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
