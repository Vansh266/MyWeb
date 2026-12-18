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
    if (!geo.attributes.color) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(position.count * 3), 3));
    const color = geo.attributes.color;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const drop = 1 - uv.getY(i);
      const breeze = wind * drop * drop * (.5 + .3 * Math.sin(t * 1.2 - drop * 5) + .2 * Math.cos(t * 2 + u));
      const fold = u * 27 + .75 * Math.sin(u * 8 + drop * 3) + breeze;
      const gather = Math.sin(Math.PI * drop);
      const shade = .5 - .5 * Math.sin(fold);
      color.setXYZ(i, 1 - .51 * shade, .94 - .37 * shade, .78 - .19 * shade);
      position.setXYZ(i,
        (u - .5) * (.52 - .16 * gather) + side * (.052 * gather - .095 * breeze),
        1.09 - 2.36 * drop + .028 * drop * Math.cos(fold),
        .26 + .082 * THREE.MathUtils.smoothstep(drop, .65, .81) + .039 * Math.sin(fold) + .012 * Math.cos(fold * 2) + .095 * breeze
      );
    }
    color.needsUpdate = true;
    position.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <mesh position={[side * width * .916, 0, 0]} scale={[width, 1, 1]} receiveShadow>
      <planeGeometry ref={cloth} args={[1, 2.36, 56, 22]} />
      <meshStandardMaterial map={getLinenTexture()} color="#fff9f2" vertexColors transparent opacity={.94} side={THREE.DoubleSide} roughness={1} />
    </mesh>
  );
}
