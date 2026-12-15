import { Html, RoundedBox, Shadow } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import type { DeskItemConfig } from '../../types/portfolio';

function paintDial() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(256, 256);
  const paper = ctx.createRadialGradient(0, 0, 140, 0, 0, 256);
  paper.addColorStop(0, '#fff3d2');
  paper.addColorStop(1, '#cfaa73');
  ctx.fillStyle = paper;
  ctx.fillRect(-256, -256, 512, 512);
  ctx.fillStyle = '#392716';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) {
    const angle = i * Math.PI / 30;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillRect(-2, -231, 4, i % 5 ? 9 : 21);
    ctx.restore();
    if (i % 5 === 0) {
      ctx.fillText(String(i / 5 || 12), Math.sin(angle) * 175, -Math.cos(angle) * 175 + 4);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
interface DeskClockProps {
  config: DeskItemConfig;
}

export function DeskClock({ config }: DeskClockProps) {
  const dial = useMemo(() => paintDial(), []);
  useEffect(() => () => dial.dispose(), [dial]);
  const hourHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);
  const secondHandRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [timeLabel, setTimeLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    if (!hovered) return;
    const timer = window.setInterval(() => {
      setTimeLabel(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hovered]);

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
      scale={config.scale}
      onClick={e => { e.stopPropagation(); setHovered(true); }}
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
      <Shadow position={[0, .001, 0]} scale={[.55, .38, 1]} opacity={.74} />
      <RoundedBox args={[.31, .05, .18]} radius={.018} position={[0, .025, 0]} castShadow receiveShadow>

        <meshStandardMaterial color="#3d312a" roughness={0.6} />
      </RoundedBox>

      {/* Clock Body */}
      <group position={[0, .203, 0]} rotation-x={-.46}>
        <mesh position={[0, 0, .032]}>
          <torusGeometry args={[.154, .015, 12, 48]} />
          <meshStandardMaterial color="#e1ad58" metalness={.24} />
        </mesh>
        <mesh position={[0, 0, .052]}>
          <sphereGeometry args={[.012, 16, 8]} />
          <meshStandardMaterial color="#cf8d37" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[.167, .167, .07, 48]} />
          <meshStandardMaterial color="#2b574f" metalness={.18} roughness={0.35} />
        </mesh>

        {/* Clock Face */}
        <mesh position={[0, 0, 0.036]}>
          <circleGeometry args={[0.14, 28]} />
          <meshStandardMaterial map={dial} roughness={.8} />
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
        <Html position={[0, 0.4, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="canvas-tooltip">
            {config.label} • {timeLabel}
          </div>
        </Html>
      )}
    </group>
  );
}
