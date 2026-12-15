import { Shadow, useCursor } from '@react-three/drei';
import { useDeskLayout } from '../deskLayout';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';

const neck = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, .08, 0), new THREE.Vector3(0, .44, -.045),
  new THREE.Vector3(.04, .66, -.01), new THREE.Vector3(.13, .69, .12),
  new THREE.Vector3(.16, .61, .19),
]);
const shade = [[.205, -.09], [.21, -.081], [.202, -.065], [.191, -.05],
  [.177, .01], [.16, .048], [.126, .083], [.078, .104], [.043, .11], [0, .11]]
  .map(([r, y]) => new THREE.Vector2(r, y));
const brass = { color: '#d9a253', metalness: .35, roughness: .38 };

export function DeskLamp({ config }: { config: DeskItemConfig }) {
  const { scale } = useDeskLayout();
  const lampOn = usePortfolioStore(s => s.lampOn);
  const toggleLamp = usePortfolioStore(s => s.toggleLamp);
  const paused = usePortfolioStore(s => s.animationsPaused);
  const [hovered, setHovered] = useState(false);
  const light = useRef<THREE.PointLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const enamel = useRef<THREE.MeshStandardMaterial>(null);
  useCursor(hovered);

  useFrame((_, delta) => {
    const target = lampOn ? (scale * (config.scale ?? 1)) ** 2 : 0;
    const value = paused ? target : THREE.MathUtils.damp(light.current!.intensity, target, 9, delta);
    light.current!.intensity = value;
    bulb.current!.emissiveIntensity = value * 3;
    enamel.current!.emissiveIntensity = value * .12 + (hovered ? .035 : 0);
  });

  return (
    <group position={config.position} rotation={config.rotation} scale={config.scale}
      onClick={e => { e.stopPropagation(); toggleLamp(); }}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}>
      <Shadow position={[0, .001, 0]} scale={[.59, .59, 1]} opacity={.75} />
      <mesh position={[0, .022, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[.17, .19, .04, 48]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, .04, 0]} scale={[.17, .05, .17]} castShadow>
        <sphereGeometry args={[1, 36, 16]} />
        <meshStandardMaterial color="#235448" roughness={.38} />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[neck, 36, .019, 12, false]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      {[.115, .17, .36].map(y => (
        <mesh key={y} position={[0, y, -.045 * (y - .08) / .36]}>
          <cylinderGeometry args={[.027, .03, .025, 20]} />
          <meshStandardMaterial {...brass} />
        </mesh>
      ))}
      <group position={[.19, .5, .21]} rotation={[-.16, 0, .26]}>
        <mesh castShadow>
          <latheGeometry args={[shade, 48]} />
          <meshStandardMaterial ref={enamel} color="#276854" emissive="#ffba59"
            roughness={.32} side={THREE.DoubleSide} />
        </mesh>
        {[[.207, -.086], [.18, 0], [.046, .11]].map(([r, y]) => (
          <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[r, .005, 8, 48]} />
            <meshStandardMaterial {...brass} />
          </mesh>
        ))}
        <mesh position={[0, -.06, 0]}>
          <sphereGeometry args={[.068, 24, 16]} />
          <meshStandardMaterial ref={bulb} color="#fff0ce" emissive="#ffcd68" />
        </mesh>
        <pointLight ref={light} position={[0, -.137, 0]} color="#ffbb62" intensity={0} distance={1.65 * scale} />
        <mesh position={[.18, -.18, 0]}>
          <cylinderGeometry args={[.004, .004, .2, 6]} />
          <meshStandardMaterial {...brass} />
        </mesh>
        <mesh position={[.18, -.28, 0]}>
          <sphereGeometry args={[.015, 12, 8]} />
          <meshStandardMaterial {...brass} />
        </mesh>
      </group>
    </group>
  );
}
