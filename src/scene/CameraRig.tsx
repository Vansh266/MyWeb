import { reduced, journeyStage, stageProgress, timeline } from '../config/cameraTimeline';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils } from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { update, useStudio } from '../store/useStudio';
import { screen, useDeskLayout } from './deskLayout';

const coarse = matchMedia('(pointer: coarse)').matches;
const windowView = { y: 1.65, z: .95, pitch: .004 };

const { lerp, damp, smoothstep } = MathUtils;

export function CameraRig() {
  const zoom = useRef(0);
  const pan = useRef(0);
  const { distance, originX, originY, aspect } = useDeskLayout();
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
    const {view,fast,pan:slide}=useStudio.getState();
    const dt = Math.min(delta, .06);
    const follow = (a: number, b: number, rate: number) =>
      animationsPaused ? b : damp(a, b, rate, dt);

    // Smooth one reversible timeline. Interpolate the pitch itself so looking
    // down doesn't accelerate as the target gets closer to the camera.
    // Two short filters soften individual mouse-wheel steps as well as stops.
    input.current = follow(input.current, view !== 'room' || diaryOpen || phase !== 'desk' ? 1 : scrollProgress, 15);
    progress.current = follow(progress.current, input.current, 13);
    focus.current = follow(focus.current, diaryOpen ? 1 : 0, 6);
    const p = stageProgress(progress.current);
    const travel = smoothstep(p, 0, timeline.pullback);
    const retreat = smoothstep(p, timeline.pullback, timeline.window);
    const z = lerp(lerp(timeline.cloudStart, timeline.cloudEnd, travel), windowView.z, retreat);
    const t = smoothstep(p, timeline.tilt, timeline.desk);
    camera.userData.stage = phase==='desk' ? journeyStage(p) : phase;
    const f = focus.current;
    const pitch = Math.atan(.64/distance) + .08*f;
    const motion = animationsPaused || coarse ? 0 : (1 - f);
    pan.current = follow(pan.current,aspect <= 1.55 ? slide*(1-f) : 0,6);
    sway.current.x = follow(sway.current.x, pointer.x * motion * Math.min(.035, .022 * size.width / size.height), 5);
    sway.current.y = follow(sway.current.y, pointer.y * motion * .025, 5);
    const duration = view === 'leave' ? 1.5 : fast ? .8 : 2;
    const step = animationsPaused || reduced ? 1 : dt / duration;
    zoom.current = MathUtils.clamp(zoom.current + (view==='enter'||view==='desktop'?step:-step),0,1);
    const push = smoothstep(zoom.current,0,1);
    // The 4:3 desktop occupies the same rectangle as the glass at the end of the push.
    const screenHeight = Math.min(.83,.92*aspect*.75);
    const closeZ = screen.z + screen.height/(2*Math.tan(MathUtils.degToRad(25))*screenHeight);
    camera.position.set(
      lerp(sway.current.x + (originX+pan.current)*t + .55*Math.sin(Math.PI*smoothstep(p,0,timeline.window)),originX+screen.x,push),
      lerp(lerp(windowView.y,originY+1.32+.2*f,t)+sway.current.y,originY+screen.y,push),
      lerp(lerp(z,distance,t),closeZ,push)
    );
    camera.rotation.set(-lerp(windowView.pitch-.044*(1-travel)+.044*travel*(1-retreat),pitch,t)*(1-push),0,0);
    if(view==='enter' && push===1) update({view:'desktop'});
    if(view==='leave' && push===0) update({view:'room'});
  }, -2);

  return null;
}
