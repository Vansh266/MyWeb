import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';

interface DeskLampProps {
  config: DeskItemConfig;
}

export function DeskLamp({ config }: DeskLampProps) {
  const lampOn = usePortfolioStore((s) => s.lampOn);
  const toggleLamp = usePortfolioStore((s) => s.toggleLamp);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);
  const [hovered, setHovered] = useState(false);
  const shadeRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!shadeRef.current) return;
    const targetRotX = lampOn ? 0.45 : 0.34;
    if (animationsPaused) {
      shadeRef.current.rotation.x = targetRotX;
    } else {
      shadeRef.current.rotation.x = THREE.MathUtils.lerp(
        shadeRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 10)
      );
    }
  });

  return (
    <group
      position={config.position}
      rotation={config.rotation ?? [0, 0, 0]}
      scale={config.scale ?? 1}
      onClick={(e) => {
        e.stopPropagation();
        toggleLamp();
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
      {/* Brass Lamp Base */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.2, 0.06, 24]} />
        <meshStandardMaterial color="#8c6d3f" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Lower Arm */}
      <mesh position={[0, 0.24, -0.02]} rotation={[0.15, 0, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.42, 12]} />
        <meshStandardMaterial color="#a6834e" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Upper Arm */}
      <mesh position={[0, 0.48, 0.08]} rotation={[-0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.017, 0.017, 0.34, 12]} />
        <meshStandardMaterial color="#a6834e" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Ghibli Forest-Green Shade */}
      <group ref={shadeRef} position={[0, 0.56, 0.2]} rotation={[0.45, 0, 0]}>
        <mesh castShadow>
          <coneGeometry args={[0.17, 0.22, 24, 1, true]} />
          <meshStandardMaterial
            color={hovered ? '#3c7a57' : '#2d5a3f'}
            roughness={0.45}
            side={2}
          />
        </mesh>
        {/* Warm Bulb */}
        <mesh position={[0, -0.04, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial
            color={lampOn ? '#fff2c2' : '#999999'}
            emissive={lampOn ? '#ffca66' : '#000000'}
            emissiveIntensity={lampOn ? 2.4 : 0}
          />
        </mesh>
        {lampOn && (
          <pointLight
            position={[0, -0.1, 0.05]}
            color="#ffd180"
            intensity={2.6}
            distance={4.5}
            decay={2}
            castShadow
          />
        )}
      </group>

      {hovered && (
        <Html position={[0, 0.85, 0.1]} center distanceFactor={4}>
          <div className="canvas-tooltip">
            {config.label}: {lampOn ? 'On (click to turn off)' : 'Off (click to turn on)'}
          </div>
        </Html>
      )}
    </group>
  );
}
