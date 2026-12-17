import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { SeasonType } from '../../types/portfolio';

export function Ivy({ width, wind, season }: { width: number; wind: number; season: SeasonType }) {
  const map = useTexture('/window/ivy.png');
  const root = useRef<Group>(null);
  const phase = useRef(0);
  useFrame((_, dt) => {
    if (usePortfolioStore.getState().animationsPaused) return;
    phase.current += Math.min(dt, .06);
    root.current!.children.forEach((vine, i) => {
      const t = phase.current + i * 2;
      vine.rotation.z = wind * (.014 * Math.sin(1.6 * t) + .01 * Math.sin(.75 * t));
    });
  });
  return (
    <group ref={root}>
      {[-1, 1].map(side => {
        const length = Math.min(.88, width * .83) * (side === 1 ? .65 : 1);
        return (
          <group key={side} position={[side * width * .77, .93, .153]} scale-x={-side}>
            <mesh position={[length / 2, -length / 3, 0]}>
              <planeGeometry args={[length, length * 2 / 3]} />
              <meshStandardMaterial map={map} alphaTest={.38} roughness={1}
                color={season === 'autumn' ? '#ffac65' : '#fff7cb'} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
