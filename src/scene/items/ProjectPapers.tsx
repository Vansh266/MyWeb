import { Shadow, useCursor, useTexture } from '@react-three/drei';
import { useState } from 'react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';

export function ProjectPapers({ config }: { config: DeskItemConfig }) {
  const inspect = usePortfolioStore(s => s.setInspectedItemId);
  const [hovered, setHovered] = useState(false);
  const ideas = useTexture('/desk/ideas.jpg');
  useCursor(hovered);

  return (
    <group position={config.position} rotation={config.rotation} scale={config.scale}
      onClick={e => { e.stopPropagation(); inspect(config.id); }}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}>
      <Shadow position={[.01, .001, .015]} scale={[.68, .86, 1]} opacity={.55} />
      {[.24, -.13, 0].map((angle, i) => (
        <mesh key={angle} position={[0, .005 + i * .008, 0]} rotation-y={angle} receiveShadow castShadow>
          <boxGeometry args={[.435, .007, .58]} />
          <meshStandardMaterial color={i ? '#f4e2bb' : '#c6a477'} />
        </mesh>
      ))}
      <mesh position={[0, .025, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[.435, .58]} />
        <meshStandardMaterial map={ideas} color="#dfd6cd" roughness={1} emissive="#ffce87" emissiveIntensity={hovered ? .13 : 0} />
      </mesh>
      {/* Lacquered sketch pencil resting across the lower margin. */}
      <group position={[.035, .038, .205]} rotation-z={Math.PI / 2} rotation-y={.1}>
        <mesh castShadow>
          <cylinderGeometry args={[.013, .013, .35, 6]} />
          <meshStandardMaterial color="#255852" />
        </mesh>
        <mesh position={[0, .196, 0]}>
          <coneGeometry args={[.013, .045, 8]} />
          <meshStandardMaterial color="#edbf82" />
        </mesh>
        <mesh position={[0, .218, 0]}>
          <coneGeometry args={[.004, .014, 8]} />
          <meshStandardMaterial color="#36261e" />
        </mesh>
        <mesh position={[0, -.17, 0]}>
          <cylinderGeometry args={[.014, .014, .034, 12]} />
          <meshStandardMaterial color="#cc964c" metalness={.3} />
        </mesh>
      </group>
    </group>
  );
}
