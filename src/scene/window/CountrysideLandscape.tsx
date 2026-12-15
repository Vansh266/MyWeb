import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { SeasonType, TimeOfDay, WeatherType } from '../../types/portfolio';
import { getMeadowTexture } from './painterlyTextures';

interface CountrysideLandscapeProps {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  season: SeasonType;
}

function getTerrainHeight(x: number, z: number): number {
  return (
    Math.sin(x * 0.28 + 0.6) * 0.32 +
    Math.cos(z * 0.22 - 0.3) * 0.28 +
    Math.sin((x + z) * 0.16) * 0.22 +
    Math.max(0, (-z - 7) * 0.08)
  );
}

/**
 * Stylized layered-foliage tree with organic silhouette and gentle wind sway.
 */
function StylizedTree({
  position,
  scale = 1,
  leafColor,
  shadowLeafColor,
  trunkColor,
}: {
  position: [number, number, number];
  scale?: number;
  leafColor: string;
  shadowLeafColor: string;
  trunkColor: string;
}) {
  const canopyRef = useRef<THREE.Group>(null);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);
  const phase = useMemo(() => position[0] * 1.3 + position[2] * 0.7, [position]);

  useFrame((state) => {
    if (!canopyRef.current || animationsPaused) return;
    const t = state.clock.elapsedTime;
    canopyRef.current.rotation.z = Math.sin(t * 1.1 + phase) * 0.035;
    canopyRef.current.rotation.x = Math.cos(t * 0.8 + phase) * 0.02;
  });

  return (
    <group position={position} scale={scale}>
      {/* Tapered Trunk */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.13, 0.95, 7]} />
        <meshStandardMaterial color={trunkColor} roughness={0.95} />
      </mesh>
      {/* Layered Irregular Canopy Clusters */}
      <group ref={canopyRef} position={[0, 1.05, 0]}>
        <mesh position={[-0.22, -0.05, 0.1]} castShadow>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color={shadowLeafColor} roughness={0.92} />
        </mesh>
        <mesh position={[0.26, -0.02, -0.06]} castShadow>
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color={leafColor} roughness={0.9} />
        </mesh>
        <mesh position={[0.02, 0.34, 0.02]} castShadow>
          <dodecahedronGeometry args={[0.46, 1]} />
          <meshStandardMaterial color={leafColor} roughness={0.88} />
        </mesh>
        <mesh position={[-0.14, 0.56, -0.08]}>
          <dodecahedronGeometry args={[0.3, 1]} />
          <meshStandardMaterial color={leafColor} roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Distant mountain ridge silhouette with atmospheric perspective.
 */
function MountainRidge({
  z,
  height,
  color,
  seed,
}: {
  z: number;
  height: number;
  color: string;
  seed: number;
}) {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(46, height, 48, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0) {
        const x = pos.getX(i);
        const ridge =
          Math.sin(x * 0.18 + seed) * 0.9 +
          Math.cos(x * 0.42 - seed * 1.7) * 0.45 +
          Math.sin(x * 0.85 + seed) * 0.18;
        pos.setY(i, y + ridge);
      }
    }
    g.computeVertexNormals();
    return g;
  }, [height, seed]);

  return (
    <mesh position={[0, height * 0.35 - 0.6, z]} geometry={geom}>
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

export function CountrysideLandscape({
  timeOfDay,
  weather,
  season,
}: CountrysideLandscapeProps) {
  const { size } = useThree();
  const isMobile = size.width < 640;
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);

  const isNight = timeOfDay === 'night';
  const isEvening = timeOfDay === 'evening';
  const isSnow = weather === 'snowy' || season === 'winter';
  const isStormy = weather === 'stormy';

  const meadowTexture = useMemo(() => getMeadowTexture(), []);

  // Undulating foreground/midground terrain
  const terrainGeom = useMemo(() => {
    const g = new THREE.PlaneGeometry(28, 16, 48, 32);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 9.5;
      pos.setY(i, getTerrainHeight(x, z));
    }
    g.computeVertexNormals();
    return g;
  }, []);

  // Instanced Grass Blades
  const grassCount = isMobile ? 160 : 380;
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const grassData = useMemo(() => {
    const items: Array<{
      x: number;
      y: number;
      z: number;
      scale: number;
      rotY: number;
    }> = [];
    for (let i = 0; i < grassCount; i++) {
      const x = (Math.random() - 0.5) * 14;
      const z = -2.8 - Math.random() * 6.8;
      const y = getTerrainHeight(x, z) - 0.45;
      items.push({
        x,
        y,
        z,
        scale: 0.7 + Math.random() * 0.85,
        rotY: Math.random() * Math.PI,
      });
    }
    return items;
  }, [grassCount]);

  // Instanced Wildflowers
  const flowerCount =
    season === 'winter' || isSnow ? 0 : isMobile ? 35 : season === 'spring' ? 120 : 75;
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const flowerData = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; scale: number }> = [];
    for (let i = 0; i < flowerCount; i++) {
      const x = (Math.random() - 0.5) * 12;
      const z = -2.8 - Math.random() * 6.2;
      const y = getTerrainHeight(x, z) - 0.34;
      items.push({ x, y, z, scale: 0.6 + Math.random() * 0.6 });
    }
    return items;
  }, [flowerCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!flowerRef.current || flowerCount === 0) return;
    flowerData.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.setScalar(f.scale);
      dummy.updateMatrix();
      flowerRef.current!.setMatrixAt(i, dummy.matrix);
      const col = new THREE.Color(
        i % 3 === 0 ? '#fff9db' : i % 3 === 1 ? '#ffd166' : '#f7b2c4'
      );
      flowerRef.current!.setColorAt(i, col);
    });
    flowerRef.current.instanceMatrix.needsUpdate = true;
    if (flowerRef.current.instanceColor) {
      flowerRef.current.instanceColor.needsUpdate = true;
    }
  }, [flowerData, flowerCount, dummy]);

  useFrame((state) => {
    if (!grassRef.current) return;
    const t = animationsPaused ? 0 : state.clock.elapsedTime;
    for (let i = 0; i < grassData.length; i++) {
      const g = grassData[i];
      dummy.position.set(g.x, g.y, g.z);
      dummy.rotation.set(
        Math.sin(t * 1.6 + g.x * 0.8 + g.z) * 0.14,
        g.rotY,
        Math.cos(t * 1.3 + g.x) * 0.08
      );
      dummy.scale.set(g.scale, g.scale, g.scale);
      dummy.updateMatrix();
      grassRef.current.setMatrixAt(i, dummy.matrix);
    }
    grassRef.current.instanceMatrix.needsUpdate = true;
  });

  const meadowColor = isSnow
    ? '#e6eff7'
    : isNight
    ? '#182e29'
    : season === 'autumn'
    ? '#b5843d'
    : season === 'spring'
    ? '#78c24c'
    : '#68b044';

  const grassColor = isSnow
    ? '#dce8f2'
    : isNight
    ? '#1d3830'
    : season === 'autumn'
    ? '#c48f3b'
    : '#7ed152';

  const leafMain = isSnow
    ? '#c9dae8'
    : isNight
    ? '#162b26'
    : season === 'autumn'
    ? '#d96b27'
    : season === 'spring'
    ? '#5fb356'
    : '#3c8545';

  const leafShadow = isSnow
    ? '#9cb3c9'
    : isNight
    ? '#0e1c19'
    : season === 'autumn'
    ? '#9e4119'
    : '#275c32';

  const ridgeNear = isSnow
    ? '#a7bfd4'
    : isNight
    ? '#132136'
    : isEvening
    ? '#6c5a7a'
    : isStormy
    ? '#425263'
    : '#4e8a6b';

  const ridgeFar = isSnow
    ? '#c2d3e3'
    : isNight
    ? '#0f192b'
    : isEvening
    ? '#876d85'
    : isStormy
    ? '#546475'
    : '#76ab9d';

  const birdsRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!birdsRef.current || animationsPaused || isNight || isStormy) return;
    const t = state.clock.elapsedTime;
    birdsRef.current.position.x = ((t * 0.42) % 16) - 8;
    birdsRef.current.position.y = 2.85 + Math.sin(t * 1.4) * 0.16;
  });

  return (
    <group>
      {/* Rolling Painterly Meadow Terrain */}
      <mesh
        position={[0, -0.48, -9.5]}
        geometry={terrainGeom}
        receiveShadow
      >
        <meshStandardMaterial
          map={isSnow ? null : meadowTexture}
          color={meadowColor}
          roughness={0.94}
        />
      </mesh>

      {/* Instanced Swaying Grass Blades */}
      <instancedMesh
        ref={grassRef}
        args={[undefined, undefined, grassCount]}
      >
        <coneGeometry args={[0.045, 0.28, 3]} />
        <meshStandardMaterial color={grassColor} roughness={0.9} />
      </instancedMesh>

      {/* Instanced Wildflowers */}
      {flowerCount > 0 && (
        <instancedMesh
          ref={flowerRef}
          args={[undefined, undefined, flowerCount]}
        >
          <dodecahedronGeometry args={[0.04, 0]} />
          <meshStandardMaterial roughness={0.8} />
        </instancedMesh>
      )}

      {/* Countryside Cottage (Midground Focal Detail) */}
      <group position={[2.45, getTerrainHeight(2.45, -10.8) - 0.35, -10.8]}>
        {/* Cottage Walls */}
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.52, 0.65]} />
          <meshStandardMaterial
            color={isNight ? '#403d3c' : '#f4ead5'}
            roughness={0.9}
          />
        </mesh>
        {/* Pitched Roof */}
        <mesh
          position={[0, 0.68, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
        >
          <coneGeometry args={[0.68, 0.42, 4]} />
          <meshStandardMaterial
            color={isSnow ? '#dce6f0' : '#9c432d'}
            roughness={0.85}
          />
        </mesh>
        {/* Chimney */}
        <mesh position={[0.2, 0.78, -0.15]}>
          <boxGeometry args={[0.12, 0.28, 0.12]} />
          <meshStandardMaterial color="#6e5c52" roughness={0.9} />
        </mesh>
        {/* Warm Cottage Window (glows at night/evening) */}
        <mesh position={[-0.18, 0.28, 0.33]}>
          <planeGeometry args={[0.16, 0.16]} />
          <meshStandardMaterial
            color={isNight || isEvening ? '#ffd070' : '#567894'}
            emissive={isNight || isEvening ? '#ffb84d' : '#000000'}
            emissiveIntensity={isNight || isEvening ? 1.8 : 0}
          />
        </mesh>
      </group>

      {/* Foreground & Midground Stylized Trees */}
      <StylizedTree
        position={[-2.35, getTerrainHeight(-2.35, -5.8) - 0.45, -5.8]}
        scale={1.35}
        leafColor={leafMain}
        shadowLeafColor={leafShadow}
        trunkColor="#5c3e28"
      />
      <StylizedTree
        position={[-3.6, getTerrainHeight(-3.6, -8.5) - 0.45, -8.5]}
        scale={1.05}
        leafColor={leafMain}
        shadowLeafColor={leafShadow}
        trunkColor="#5c3e28"
      />
      <StylizedTree
        position={[3.45, getTerrainHeight(3.45, -9.2) - 0.45, -9.2]}
        scale={1.15}
        leafColor={leafMain}
        shadowLeafColor={leafShadow}
        trunkColor="#5c3e28"
      />
      <StylizedTree
        position={[1.35, getTerrainHeight(1.35, -11.5) - 0.45, -11.5]}
        scale={0.95}
        leafColor={leafMain}
        shadowLeafColor={leafShadow}
        trunkColor="#5c3e28"
      />

      {/* Layered Distant Mountain Silhouettes */}
      <MountainRidge z={-17.5} height={3.6} color={ridgeNear} seed={1.2} />
      <MountainRidge z={-20.5} height={4.6} color={ridgeFar} seed={3.7} />

      {/* Distant Birds */}
      {!isNight && !isStormy && (
        <group ref={birdsRef} position={[0, 2.85, -12.5]}>
          {[0, 0.4, -0.32].map((offset, idx) => (
            <mesh
              key={idx}
              position={[offset, idx * 0.14, -idx * 0.25]}
              rotation={[0, 0, 0.18]}
            >
              <boxGeometry args={[0.16, 0.022, 0.04]} />
              <meshBasicMaterial color="#2f3b4c" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
