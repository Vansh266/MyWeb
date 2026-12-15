import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import type { DeskItemConfig } from '../../types/portfolio';

interface DeskClockProps {
  config: DeskItemConfig;
}

export function DeskClock({ config }: DeskClockProps) {
  const hourHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);
  const secondHandRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [timeLabel, setTimeLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useFrame(() => {
    const now = new Date();
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
    const minutes = now.getMinutes() + seconds / 60;
    const hours = (now.getHours() % 12) + minutes / 60;

    if (secondHandRef.current) {
      secondHandRef.current.rotation.z = -(seconds / 60) * Math.PI * 2;
    }
    if (minuteHandRef.current) {
      minuteHandRef.current.rotation.z = -(minutes / 60) * Math.PI * 2;
    }
    if (hourHandRef.current) {
      hourHandRef.current.rotation.z = -(hours / 12) * Math.PI * 2;
    }
  });

  return (
    <group
      position={config.position}
      rotation={config.rotation ?? [0, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setTimeLabel(
          new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        );
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stand */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.04, 0.14]} />
        <meshStandardMaterial color="#3d312a" roughness={0.6} />
      </mesh>

      {/* Clock Body */}
      <group position={[0, 0.2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.07, 28]} />
          <meshStandardMaterial color="#c89d54" metalness={0.55} roughness={0.35} />
        </mesh>

        {/* Clock Face */}
        <mesh position={[0, 0, 0.036]}>
          <circleGeometry args={[0.14, 28]} />
          <meshStandardMaterial color="#faf6ee" roughness={0.8} />
        </mesh>

        {/* Hour Hand */}
        <group ref={hourHandRef} position={[0, 0, 0.041]}>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[0.014, 0.07, 0.005]} />
            <meshStandardMaterial color="#222222" />
          </mesh>
        </group>

        {/* Minute Hand */}
        <group ref={minuteHandRef} position={[0, 0, 0.044]}>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.01, 0.1, 0.005]} />
            <meshStandardMaterial color="#222222" />
          </mesh>
        </group>

        {/* Second Hand */}
        <group ref={secondHandRef} position={[0, 0, 0.047]}>
          <mesh position={[0, 0.052, 0]}>
            <boxGeometry args={[0.004, 0.11, 0.004]} />
            <meshStandardMaterial color="#c0392b" />
          </mesh>
        </group>
      </group>

      {hovered && (
        <Html position={[0, 0.45, 0]} center distanceFactor={5}>
          <div className="canvas-tooltip">
            {config.label} • {timeLabel}
          </div>
        </Html>
      )}
    </group>
  );
}
