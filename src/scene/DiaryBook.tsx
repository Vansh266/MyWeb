import { Html, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function DiaryBook() {
  const diaryOpen = usePortfolioStore((s) => s.diaryOpen);
  const openDiary = usePortfolioStore((s) => s.openDiary);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);
  const coverPivotRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!coverPivotRef.current) return;
    const targetRotZ = diaryOpen ? Math.PI * 0.85 : 0;
    if (animationsPaused) {
      coverPivotRef.current.rotation.z = targetRotZ;
    } else {
      coverPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        coverPivotRef.current.rotation.z,
        targetRotZ,
        Math.min(1, delta * 6)
      );
    }
  });

  return (
    <group
      position={[0, 0.06, 0.25]}
      onClick={(e) => {
        e.stopPropagation();
        if (!diaryOpen) openDiary(0);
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
      {/* Back Cover */}
      <mesh position={[0, -0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.022, 0.98]} />
        <meshStandardMaterial color="#4f2d27" roughness={0.72} />
      </mesh>

      {/* Pages Block */}
      <mesh position={[0.01, 0.012, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.058, 0.92]} />
        <meshStandardMaterial color="#f6eedc" roughness={0.92} />
      </mesh>

      {/* Leather Spine */}
      <mesh position={[-0.37, 0.012, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.038, 0.98, 16]} />
        <meshStandardMaterial color="#3d201b" roughness={0.68} />
      </mesh>

      {/* Bookmark Ribbon */}
      <mesh position={[0.14, 0.015, 0.49]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.036, 0.004, 0.16]} />
        <meshStandardMaterial color="#b3392b" roughness={0.7} />
      </mesh>

      {/* Front Cover (pivots on left spine) */}
      <group ref={coverPivotRef} position={[-0.36, 0.048, 0]}>
        <mesh position={[0.36, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 0.024, 0.98]} />
          <meshStandardMaterial
            color={hovered ? '#6e3d35' : '#5c322b'}
            roughness={0.68}
          />
        </mesh>

        {/* Gold Border Frame */}
        <mesh position={[0.37, 0.013, 0]}>
          <boxGeometry args={[0.62, 0.002, 0.84]} />
          <meshStandardMaterial
            color="#cfa848"
            metalness={0.6}
            roughness={0.4}
            wireframe
          />
        </mesh>

        {/* Gold Embossed Cover Title */}
        <Text
          position={[0.38, 0.015, -0.14]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.075}
          color="#e8c872"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.12}
        >
          VANSH
        </Text>
        <Text
          position={[0.38, 0.015, -0.02]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.028}
          maxWidth={0.55}
          textAlign="center"
          color="#dec078"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.06}
        >
          MY JOURNEY, IDEAS & CREATIONS
        </Text>
      </group>

      {hovered && !diaryOpen && (
        <Html position={[0, 0.25, 0]} center distanceFactor={4}>
          <div className="canvas-tooltip">
            Vansh&apos;s Diary — Click to open
          </div>
        </Html>
      )}
    </group>
  );
}
