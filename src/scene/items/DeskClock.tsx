import { RoundedBox, Shadow, useCursor } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CanvasTexture, Color, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { useDeskTime } from '../../store/useDeskTime';
import { getEffectiveTime, usePortfolioStore } from '../../store/usePortfolioStore';
import type { DeskItemConfig } from '../../types/portfolio';

function display(digits: string, period: string, preview: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#20292c';
  ctx.fillRect(0, 0, 768, 256);
  ctx.fillStyle = '#fff5dc';
  ctx.textAlign = 'center';
  ctx.font = 'bold 166px Consolas, monospace';
  ctx.fillText(digits, 267, 180, 489);
  ctx.fillStyle = preview ? '#ffd28c' : '#b9e6d8';
  ctx.font = 'bold 86px system-ui';
  ctx.fillText(period, 636, 139);
  ctx.font = 'bold 35px system-ui';
  ctx.fillText(preview ? 'PREVIEW' : 'LOCAL', 636, 194);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function DeskClock({ config }: { config: DeskItemConfig }) {
  const { digits, period, preview, toggle } = useDeskTime();
  const [hovered, hover] = useState(false);
  const screen = useRef<MeshBasicMaterial>(null);
  const mode = getEffectiveTime(usePortfolioStore(s => s.timeOverride));
  const tint = useMemo(() => new Color(mode === 'night' ? '#ffd9ae' : '#ffffff'), [mode]);
  const texture = useMemo(() => display(digits, period, preview), [digits, period, preview]);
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
      <group position={[0,.123,0]} rotation-x={-.62}>
        <RoundedBox args={[.55,.205,.118]} radius={.033} smoothness={3} castShadow>
          <meshStandardMaterial color={hovered ? '#646f70' : '#343a3d'} roughness={.83} />
        </RoundedBox>
        <mesh position={[0,0,.0595]}>
          <planeGeometry args={[.476,.158]} />
          <meshBasicMaterial ref={screen} map={texture} toneMapped={false} />
        </mesh>
        <RoundedBox args={[.073,.014,.038]} position={[.16,.105,0]} radius={.006}>
          <meshStandardMaterial color="#889390" />
        </RoundedBox>
      </group>
    </group>
  );
}
