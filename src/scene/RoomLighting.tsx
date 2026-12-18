import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, Group, Light, MathUtils } from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';
import type { EnvironmentPalette, WeatherType } from '../types/portfolio';

export function RoomLighting({ palette, weather }: { palette: EnvironmentPalette; weather: WeatherType }) {
  const group = useRef<Group>(null);
  const resolution = useThree(s => s.size.width < 640 ? 512 : 1024);
  const lights = useMemo(() => {
    const sun = weather === 'stormy' ? .32 : weather === 'sunny' ? 1.78 : .65;
    return [
      { color: new Color(palette.ambientColor), strength: palette.ambientIntensity },
      { color: new Color(palette.sunColor), strength: palette.sunIntensity * sun },
      { color: new Color(palette.windowGlow), strength: palette.isDarkTheme ? .65 : 1.55 },
      { color: new Color(palette.windowGlow), strength: palette.isDarkTheme ? .32 : .5 },
    ];
  }, [palette, weather]);

  useFrame((_, dt) => {
    const root = group.current!;
    const amount = !root.userData.ready || usePortfolioStore.getState().animationsPaused ? 1 : 1 - Math.exp(-dt * 4);
    root.userData.ready = true;
    root.children.forEach((child, i) => {
      const light = child as Light;
      light.color.lerp(lights[i].color, amount);
      light.intensity = MathUtils.lerp(light.intensity, lights[i].strength, amount);
    });
  });
  return (
    <group ref={group}>
      <ambientLight />
      <directionalLight position={[-3.2, 4.7, -4.5]} castShadow
        shadow-normalBias={.004} shadow-intensity={.77} shadow-radius={3}
        shadow-mapSize-width={resolution} shadow-mapSize-height={resolution}
        shadow-camera-far={20} shadow-camera-left={-2.9} shadow-camera-right={2.9}
        shadow-camera-top={3} shadow-camera-bottom={-3} />
      <directionalLight position={[-4, 1, 2]} />
      <hemisphereLight groundColor="#3d2c20" />
    </group>
  );
}
