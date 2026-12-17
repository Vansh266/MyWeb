import { RoundedBox, Shadow, useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import { MathUtils, type MeshStandardMaterial, type PointLight } from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';
import { useDeskLayout } from '../deskLayout';

export function DeskLamp({ config }: { config: DeskItemConfig }) {
  const on = usePortfolioStore(s => s.lampOn);
  const toggle = usePortfolioStore(s => s.toggleLamp);
  const [hovered, hover] = useState(false);
  const { scale } = useDeskLayout();
  const light = useRef<PointLight>(null);
  const diffuser = useRef<MeshStandardMaterial>(null);
  const power = useRef(0);
  useCursor(hovered);

  useFrame((_, dt) => {
    const target = Number(on);
    power.current = usePortfolioStore.getState().animationsPaused
      ? target : MathUtils.damp(power.current, target, 7, dt);
    light.current!.intensity = power.current * 1.28 * scale ** 2;
    diffuser.current!.emissiveIntensity = 3 * power.current;
  });

  return (
    <group position={config.position} rotation={config.rotation} scale={config.scale}
      onPointerOver={e => { e.stopPropagation(); hover(true); }}
      onPointerOut={() => hover(false)}
      onClick={e => { e.stopPropagation(); toggle(); }}>
      <Shadow position={[0, .002, 0]} scale={[.5, .5, 1]} opacity={.6} />
      <mesh position={[0, .019, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[.14, .15, .036, 48]} />
        <meshStandardMaterial color="#41474a" roughness={.86} />
      </mesh>
      <mesh position={[0, .26, -.045]} castShadow>
        <cylinderGeometry args={[.013, .016, .46, 16]} />
        <meshStandardMaterial color="#464c4d" />
      </mesh>
      <mesh position={[0, .038, .087]}>
        <cylinderGeometry args={[.018, .018, .006, 24]} />
        <meshStandardMaterial color="#e8dfc8" emissive="#ffbf71" emissiveIntensity={on ? .8 : 0} />
      </mesh>
      <group position={[0, .486, .099]} rotation={[-.16, 0, .17]}>
        <RoundedBox args={[.116, .046, .365]} radius={.022} smoothness={3} castShadow>
          <meshStandardMaterial color={hovered ? '#667674' : '#353e40'} roughness={.81} />
        </RoundedBox>
        <RoundedBox args={[.097, .016, .32]} position={[0, -.022, .012]} radius={.007}>
          <meshStandardMaterial ref={diffuser} color="#ede5d4" emissive="#ffce80" />
        </RoundedBox>
        <pointLight ref={light} position={[-.12, -.096, .115]} color="#ffce8a" distance={3.1 * scale} />
      </group>
    </group>
  );
}
