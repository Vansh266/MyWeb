import { stageProgress, timeline } from '../config/cameraTimeline';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils } from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useDeskLayout } from './deskLayout';

const windowView = { y: 1.65, z: .95, pitch: .004 };
const diaryView = { y: 1.18, z: 1.15, pitch: .894 };
const { lerp, damp, smoothstep } = MathUtils;

export function CameraRig() {
  const { compact, distance } = useDeskLayout();
  const initial = usePortfolioStore.getState().scrollProgress;
  const input = useRef(initial);
  const progress = useRef(initial);
  const focus = useRef(0);
  const sway = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const skip = () => {
      input.current = progress.current = 1;
      usePortfolioStore.getState().setScrollProgress(1);
    };
    window.addEventListener('portfolio:skip', skip);
    return () => window.removeEventListener('portfolio:skip', skip);
  }, []);

  useFrame(({ camera, pointer, size }, delta) => {
    const { scrollProgress, diaryOpen, animationsPaused } = usePortfolioStore.getState();
    const dt = Math.min(delta, .06);
    const follow = (a: number, b: number, rate: number) =>
      animationsPaused ? b : damp(a, b, rate, dt);

    // Smooth one reversible timeline. Interpolate the pitch itself so looking
    // down doesn't accelerate as the target gets closer to the camera.
    // Two short filters soften individual mouse-wheel steps as well as stops.
    input.current = follow(input.current, scrollProgress, 15);
    progress.current = follow(progress.current, input.current, 13);
    focus.current = follow(focus.current, diaryOpen ? 1 : 0, 6);
    const p = stageProgress(progress.current);
    const travel = smoothstep(p, 0, timeline.clear) ** 2.15;
    const retreat = smoothstep(p, timeline.pullback, timeline.window);
    const z = lerp(lerp(timeline.cloudStart, timeline.cloudEnd, travel), windowView.z, retreat);
    const t = smoothstep(p, timeline.tilt, timeline.desk);
    camera.userData.journey = p;
    const f = focus.current;
    const pitch = compact ? 1.15 : .96;
    const deskY = distance * Math.sin(pitch) + .05;
    const deskZ = distance * Math.cos(pitch) + (compact ? .09 : .1);
    const motion = animationsPaused ? 0 : (1 - t) * (1 - f);
    sway.current.x = follow(sway.current.x, pointer.x * motion * Math.min(.035, .022 * size.width / size.height), 5);
    sway.current.y = follow(sway.current.y, pointer.y * motion * .025, 5);
    camera.position.set(
      sway.current.x,
      lerp(lerp(windowView.y, deskY, t), diaryView.y, f) + sway.current.y,
      lerp(lerp(z, deskZ, t), diaryView.z, f)
    );
    camera.rotation.set(-lerp(lerp(windowView.pitch - .044 * (1 - travel), pitch, t), diaryView.pitch, f), 0, 0);
  }, -2);

  return null;
}
