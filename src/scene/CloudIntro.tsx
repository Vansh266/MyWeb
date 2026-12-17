import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, Group, PlaneGeometry, MathUtils, Mesh, MeshBasicMaterial } from 'three';
import { timeline } from '../config/cameraTimeline';
import { usePortfolioStore } from '../store/usePortfolioStore';
import type { SeasonType, TimeOfDay, WeatherType } from '../types/portfolio';

// Distance from the starting eye, horizontal and vertical offsets, height, roll.
// Offsets and height are expressed as fractions of the initial frustum height.
const banks = [
  [1.05, -.51, -.31, .94, -.17], [1.45, .54, -.24, .85, .13],
  [1.86, -.54, .39, .95, -.16], [2.18, .63, .42, .94, .5],
  [2.82, -.44, -.17, .88, .09], [3.24, .42, -.3, .95, -.08],
  [3.93, -.05, -.46, 1.03, -.06],
];
const tint = { morning: '#fff0dc', afternoon: '#fffaf3', evening: '#ffb899', night: '#5476ad' };

export function CloudIntro({ timeOfDay, weather, season }: {
  timeOfDay: TimeOfDay; weather: WeatherType; season: SeasonType;
}) {
  const texture = useTexture('/window/cloud.png');
  const aspect = useThree(s => s.size.width / s.size.height);
  const group = useRef<Group>(null);
  const elapsed = useRef(0);
  const target = useMemo(() => {
    const color = new Color(tint[timeOfDay]);
    if (season === 'winter') color.multiply(new Color('#eff6ff'));
    if (weather !== 'sunny') color.multiply(new Color(
      weather === 'stormy' ? '#79859a' : weather === 'rainy' ? '#adbcd2' : '#dce3ee'
    ));
    return color;
  }, [timeOfDay, weather, season]);
  const width = Math.max(1, aspect / 1.6);
  const spread = Math.max(.86, aspect / 1.6);
  const compact = aspect < .75;
  useFrame(({ camera }, delta) => {
    const root = group.current!;
    const p = camera.userData.journey;
    const paused = usePortfolioStore.getState().animationsPaused;
    if (!paused) elapsed.current += Math.min(delta, .06);
    const t = elapsed.current;
    root.children.forEach((child, i) => {
      const mesh = child as Mesh<PlaneGeometry, MeshBasicMaterial>;
      const distant = i === banks.length;
      mesh.visible = distant || (!(compact && i === 1) && p < timeline.clear && camera.position.z > mesh.position.z + .11);
      if (!mesh.visible) {
        mesh.userData.ready = false;
        return;
      }
      mesh.material.color.lerp(target, paused || !mesh.userData.ready ? 1 : 1 - Math.exp(-4 * delta));
      mesh.userData.ready = true;
      if (distant) {
        mesh.position.x = 5.4 + Math.sin(t * .09) * 1.4;
        return;
      }
      const [depth, x, y] = banks[i];
      const drift = .025 * Math.sin(t * (.26 + i * .025) + i * 2);
      // The banks part before crossing the near plane and stay clear on pullback.
      const pass = MathUtils.smoothstep(timeline.cloudStart - camera.position.z, 0, depth);
      mesh.position.x = depth * (x * spread + drift + Math.sign(x) * pass * width * .48);
      mesh.position.y = 1.65 + depth * (y + .015 * Math.sin(t * .38 + i) + Math.sign(y) * pass * .46);
    });
  });

  return (
    <group ref={group}>
      {banks.map(([depth, x, , size, angle], i) => (
        <mesh key={depth} position-z={timeline.cloudStart - depth} rotation-z={angle}
          scale-x={x > 0 ? -1 : 1} visible={false} renderOrder={10 - i}>
          <planeGeometry args={[depth * size * width * 1.5, depth * size * width]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} fog={false} />
        </mesh>
      ))}
      <mesh position={[5.4, 5.1, -20]}>
        <planeGeometry args={[6, 4]} />
        <meshBasicMaterial map={texture} transparent opacity={.28} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}
