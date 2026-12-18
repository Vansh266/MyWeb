import { Shadow, useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Vector2, CanvasTexture, SRGBColorSpace, DoubleSide, MathUtils, type MeshStandardMaterial, type PointLight } from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';
import { useDeskLayout } from '../deskLayout';

const profile = [
  [.001,0],[.13,0],[.132,.012],[.116,.03],[.078,.046],[.06,.05],[.06,.058],[.043,.065],
  [.039,.083],[.057,.108],[.065,.142],[.06,.18],[.043,.206],[.044,.215],[.033,.222],
  [.032,.247],[.05,.267],[.038,.273],[.028,.291],[.036,.33],[.035,.352],[.022,.389],[.03,.46],
].map(([r,y])=>new Vector2(r,y));

function linen() {
  const c=document.createElement('canvas');
  c.width=1024;
  c.height=256;
  const pen=c.getContext('2d')!;
  const wash=pen.createLinearGradient(0,0,0,256);
  wash.addColorStop(0,'#d49c60');
  wash.addColorStop(.42,'#fff1c6');
  wash.addColorStop(1,'#e9ad67');
  pen.fillStyle=wash;
  pen.fillRect(0,0,1024,256);
  pen.fillStyle='#763b191d';
  for(let i=0;i<2500;i++) {
    pen.fillRect(i*19.8%1024,i*i*.4%256,1,78);
    pen.fillRect(i*17.2%1024,i*3.8%256,40,1);
  }
  const map=new CanvasTexture(c);
  map.colorSpace=SRGBColorSpace;
  return map;
}

export function DeskLamp({ config }: { config: DeskItemConfig }) {
  const on = usePortfolioStore(s => s.lampOn);
  const toggle = usePortfolioStore(s => s.toggleLamp);
  const [hovered, hover] = useState(false);
  const { scale } = useDeskLayout();
  const light = useRef<PointLight>(null);
  const diffuser = useRef<MeshStandardMaterial>(null);
  const power = useRef(0);
  const cloth=useMemo(() => linen(),[]);
  useEffect(()=>()=>cloth.dispose(),[cloth]);
  useCursor(hovered);

  useFrame((_, dt) => {
    const target = Number(on);
    power.current = usePortfolioStore.getState().animationsPaused
      ? target : MathUtils.damp(power.current, target, 7, dt);
    light.current!.intensity = power.current * .86 * scale ** 2;
    diffuser.current!.emissiveIntensity = 1.75 * power.current;
  });

  return (
    <group position={config.position} rotation={config.rotation} scale={config.scale}
      onPointerOver={e => { e.stopPropagation(); hover(true); }}
      onPointerOut={() => hover(false)}
      onClick={e => { e.stopPropagation(); toggle(); }}>
      <Shadow position={[0, .002, 0]} scale={[.5, .5, 1]} opacity={.6} />
      <mesh castShadow receiveShadow>
        <latheGeometry args={[profile,64]} />
        <meshStandardMaterial color={hovered ? '#71432b' : '#46261d'} roughness={.54} />
      </mesh>
      {[[.203,.426],[.139,.72],[.048,.267],[.059,.055]].map(([r,y])=>(
        <mesh key={y} position-y={y} rotation-x={Math.PI/2}>
          <torusGeometry args={[r,.005,8,64]} />
          <meshStandardMaterial color="#9b592c" metalness={.24} roughness={.62} />
        </mesh>
      ))}
      <mesh position-y={.573} castShadow>
        <cylinderGeometry args={[.139,.203,.294,64,1,true]} />
        <meshStandardMaterial ref={diffuser} map={cloth} side={DoubleSide} roughness={1}
          emissiveMap={cloth} emissive="#ffbc56" />
      </mesh>
      <mesh position-y={.692} rotation-x={-Math.PI/2}>
        <circleGeometry args={[.145,64]} />
        <meshStandardMaterial color="#ead6a7" roughness={1} emissive="#ffce83" emissiveIntensity={on ? 1.4 : 0} />
      </mesh>
      <mesh position-y={.49}>
        <sphereGeometry args={[.047,24,16]} />
        <meshStandardMaterial color="#fff0d0" emissive="#ffbe64" emissiveIntensity={on?3:0} />
      </mesh>
      <pointLight ref={light} position={[0,.385,.035]} color="#ffba65" distance={2.3 * scale} />
    </group>
  );
}
