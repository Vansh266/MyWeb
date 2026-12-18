import { journeyStage, stageProgress, timeline } from '../config/cameraTimeline';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils } from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useDeskLayout } from './deskLayout';

const coarse = matchMedia('(pointer: coarse)').matches;
const windowView = { y: 1.65, z: .95, pitch: .004 };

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
    const { scrollProgress, diaryOpen, animationsPaused, phase } = usePortfolioStore.getState();
    const dt = Math.min(delta, .06);
    const follow = (a: number, b: number, rate: number) =>
      animationsPaused ? b : damp(a, b, rate, dt);

    // Smooth one reversible timeline. Interpolate the pitch itself so looking
    // down doesn't accelerate as the target gets closer to the camera.
    // Two short filters soften individual mouse-wheel steps as well as stops.
    input.current = follow(input.current, diaryOpen || phase !== 'desk' ? 1 : scrollProgress, 15);
    progress.current = follow(progress.current, input.current, 13);
    focus.current = follow(focus.current, diaryOpen ? 1 : 0, 6);
    const p = stageProgress(progress.current);
    const travel = smoothstep(p, 0, timeline.pullback);
    const retreat = smoothstep(p, timeline.pullback, timeline.window);
    const z = lerp(lerp(timeline.cloudStart, timeline.cloudEnd, travel), windowView.z, retreat);
    const t = smoothstep(p, timeline.tilt, timeline.desk);
    camera.userData.stage = phase==='desk' ? journeyStage(p) : phase;
    const f = focus.current;
    const pitch = compact ? 1.12 : .83;
    const deskY = distance * Math.sin(pitch) + .05;
    // The side angle develops during the tilt, then straightens for reading.
    const yaw = compact ? 0 : -.245 * t * (1 - f);
    const arm = distance * Math.cos(pitch);
    const deskZ = arm * Math.cos(yaw) + (compact ? -.018 : .06);
    const motion = animationsPaused || coarse ? 0 : (1 - t) * (1 - f);
    sway.current.x = follow(sway.current.x, pointer.x * motion * Math.min(.035, .022 * size.width / size.height), 5);
    sway.current.y = follow(sway.current.y, pointer.y * motion * .025, 5);
    camera.position.set(
      sway.current.x + arm * Math.sin(yaw) + .55 * Math.sin(Math.PI * smoothstep(p, 0, timeline.window)),
      lerp(lerp(windowView.y, deskY, t), deskY + .055, f) + sway.current.y,
      lerp(lerp(z, deskZ, t), deskZ + .08, f)
    );
    camera.rotation.set(-lerp(lerp(windowView.pitch - .044 * (1 - travel) + .044 * travel * (1 - retreat), pitch, t), pitch - .12, f), yaw, 0, 'YXZ');
  }, -2);

  return null;
}
