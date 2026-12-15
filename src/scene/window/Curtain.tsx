import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { getLinenTexture } from './painterlyTextures';

export function Curtain({ side, width, wind }: { side: number; width: number; wind: number }) {
  const cloth = useRef<THREE.PlaneGeometry>(null);
  const time = useRef(0);
  const paused = usePortfolioStore(s => s.animationsPaused);
  const dirty = useRef(true);

  useFrame((_, delta) => {
    if (paused && !dirty.current) return;
    dirty.current = false;
    if (!paused) time.current += Math.min(delta, .08);
    const t = time.current + side * 1.8;
    const geo = cloth.current!;
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const drop = 1 - uv.getY(i);
      const breeze = wind * drop * drop * (.5 + .3 * Math.sin(t * 1.2 - drop * 5) + .2 * Math.cos(t * 2 + u));
      const fold = u * 27 + .75 * Math.sin(u * 8 + drop * 3) + breeze;
      const gather = Math.sin(Math.PI * drop);
      position.setXYZ(i,
        (u - .5) * (.4 - .085 * gather) + side * (.052 * gather - .065 * breeze),
        1.09 - 2.36 * drop + .028 * drop * Math.cos(fold),
        .26 + .082 * THREE.MathUtils.smoothstep(drop, .65, .81) + .039 * Math.sin(fold) + .012 * Math.cos(fold * 2) + .095 * breeze
      );
    }
    position.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh position={[side * width * .94, 0, 0]} scale={[width, 1, 1]} receiveShadow>
      <planeGeometry ref={cloth} args={[1, 2.36, 56, 22]} />
      <meshStandardMaterial map={getLinenTexture()} color="#ffebcd" side={THREE.DoubleSide} roughness={1} />
    </mesh>
  );
}
