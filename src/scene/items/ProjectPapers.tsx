import { Html } from '@react-three/drei';
import { useState } from 'react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';

interface ProjectPapersProps {
  config: DeskItemConfig;
}

export function ProjectPapers({ config }: ProjectPapersProps) {
  const setInspectedItemId = usePortfolioStore((s) => s.setInspectedItemId);
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={[
        config.position[0],
        config.position[1] + (hovered ? 0.025 : 0),
        config.position[2],
      ]}
      rotation={config.rotation ?? [0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setInspectedItemId(config.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Bottom Sheet */}
      <mesh position={[0, 0.008, 0]} rotation={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.42, 0.012, 0.56]} />
        <meshStandardMaterial color="#ede6d6" roughness={0.9} />
      </mesh>
      {/* Middle Sheet */}
      <mesh position={[0.01, 0.02, -0.01]} rotation={[0, -0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.42, 0.012, 0.56]} />
        <meshStandardMaterial color="#f5efe2" roughness={0.9} />
      </mesh>
      {/* Top Sheet with ink lines */}
      <group position={[-0.005, 0.032, 0.005]} rotation={[0, 0.03, 0]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[0.42, 0.012, 0.56]} />
          <meshStandardMaterial color="#fbf8f1" roughness={0.85} />
        </mesh>
        {/* Title bar */}
        <mesh position={[0, 0.007, -0.18]}>
          <boxGeometry args={[0.26, 0.002, 0.025]} />
          <meshStandardMaterial color="#4a5568" />
        </mesh>
        {/* Faux handwritten lines */}
        {[-0.08, -0.02, 0.04, 0.1, 0.16].map((zOffset, idx) => (
          <mesh key={idx} position={[-0.02, 0.007, zOffset]}>
            <boxGeometry args={[0.3 - (idx % 2) * 0.06, 0.002, 0.012]} />
            <meshStandardMaterial color="#718096" />
          </mesh>
        ))}
      </group>

      {hovered && (
        <Html position={[0, 0.22, 0]} center distanceFactor={5}>
          <div className="canvas-tooltip">
            {config.label} (click to read)
          </div>
        </Html>
      )}
    </group>
  );
}
