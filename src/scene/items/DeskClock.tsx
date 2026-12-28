import { RoundedBox, Shadow, useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, Color, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { useDeskTime } from '../../store/useDeskTime';
import { getEffectiveTime, usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';

function display(digits: string, period: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#100e18';
  ctx.fillRect(0,0,768,256);
  ctx.fillStyle = '#ff1739';
  ctx.shadowColor = '#ff002f';
  ctx.shadowBlur = 9;
  ctx.font = 'bold 48px system-ui';
  ctx.fillText(period,22,124);
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const bar=new Path2D('M0 0L12 -12H76L88 0L76 12H12Z');
  [...digits.padStart(5)].forEach((char,i) => {
    const x=144+i*146-(i>2?78:0);
    if(char===':') {
      for(const y of [86,148]) ctx.fillRect(x, y, 24, 24);
    } else if(char!==' ') {
      const bars=[[2,34,0],[94,36,1],[94,130,1],[2,222,0],[-2,130,1],[-2,36,1],[2,128,0]];
      for(const key of segments[Number(char)]) {
        const [dx,y,vertical]=bars[key.charCodeAt(0)-97];
        ctx.save();
        ctx.translate(x+dx,y);
        ctx.rotate(vertical*Math.PI/2);
        ctx.fill(bar);
        ctx.restore();
      }
    }
  });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function DeskClock({ config }: { config: DeskItemConfig }) {
  const { digits, period, toggle } = useDeskTime();
  const [hovered, hover] = useState(false);
  const screen = useRef<MeshBasicMaterial>(null);
  const mode = getEffectiveTime(usePortfolioStore(s => s.timeOverride));
  const tint = useMemo(() => new Color(mode === 'night' ? '#ffd9ae' : '#ffffff'), [mode]);
  const texture = useMemo(() => display(digits, period), [digits, period]);
  useEffect(() => () => texture.dispose(), [texture]);
  useCursor(hovered);
  useFrame((_, dt) => {
    screen.current!.color.lerp(tint, usePortfolioStore.getState().animationsPaused ? 1 : 1 - Math.exp(-4 * dt));
  });

  return (
    <group position={config.position} rotation={config.rotation} scale={config.scale}
      onPointerOver={e => { e.stopPropagation(); hover(true); }}
      onPointerOut={() => hover(false)}
      onClick={e => { e.stopPropagation(); toggle(); }}>
      <Shadow position={[0,.001,0]} scale={[.79,.38,1]} opacity={.65} />
      <RoundedBox args={[.43,.035,.146]} position={[0,.018,0]} radius={.015}>
        <meshStandardMaterial color="#363b3b" />
      </RoundedBox>
      <group position={[0,.123,0]} rotation-x={-.31}>
        <RoundedBox args={[.55,.205,.118]} radius={.019} smoothness={3} castShadow>
          <meshStandardMaterial color={hovered ? '#646f70' : '#1e1c24'} roughness={.83} />
        </RoundedBox>
        <mesh position={[-.024,0,.0595]}>
          <planeGeometry args={[.468,.17]} />
          <meshBasicMaterial ref={screen} map={texture} toneMapped={false} />
        </mesh>
        {[-.055,0,.055].map(y=>(
          <mesh key={y} position={[.239,y,.06]} rotation-x={Math.PI/2}>
            <cylinderGeometry args={[.014,.016,.009,20]} />
            <meshStandardMaterial color="#474450" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
