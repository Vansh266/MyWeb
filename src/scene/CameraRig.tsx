import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../store/usePortfolioStore';

/**
 * Window is at z = -1.15, y = 1.65.
 * At scrollProgress = 0, camera sits right inside the room looking directly
 * through the open window with curtains framing the left & right edges.
 * At scrollProgress = 1, camera tilts/glides smoothly down to the desk below.
 */
const WINDOW_POS = new THREE.Vector3(0, 1.65, 0.95);
const WINDOW_TARGET = new THREE.Vector3(0, 1.62, -6.0);

const DESK_POS = new THREE.Vector3(0, 1.48, 1.55);
const DESK_TARGET = new THREE.Vector3(0, 0.05, 0.12);

const DIARY_POS = new THREE.Vector3(0, 1.18, 1.15);
const DIARY_TARGET = new THREE.Vector3(0, 0.06, 0.25);

export function CameraRig() {
  const { camera, size } = useThree();
  const scrollProgress = usePortfolioStore((s) => s.scrollProgress);
  const diaryOpen = usePortfolioStore((s) => s.diaryOpen);
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);

  const desiredPos = useRef(new THREE.Vector3().copy(WINDOW_POS));
  const desiredTarget = useRef(new THREE.Vector3().copy(WINDOW_TARGET));
  const currentTarget = useRef(new THREE.Vector3().copy(WINDOW_TARGET));

  useFrame((state, delta) => {
    const isMobile = size.width < 640;
    const mobilePullback = isMobile ? 0.65 : 0;

    if (diaryOpen) {
      desiredPos.current.copy(DIARY_POS);
      desiredPos.current.z += mobilePullback * 0.5;
      desiredTarget.current.copy(DIARY_TARGET);
    } else {
      desiredPos.current.lerpVectors(WINDOW_POS, DESK_POS, scrollProgress);
      desiredPos.current.z += mobilePullback * scrollProgress;
      desiredTarget.current.lerpVectors(
        WINDOW_TARGET,
        DESK_TARGET,
        scrollProgress
      );
    }

    if (!animationsPaused && !diaryOpen) {
      desiredPos.current.x += state.pointer.x * 0.08;
      desiredPos.current.y += state.pointer.y * 0.05;
    }

    const damping = animationsPaused ? 1 : Math.min(1, delta * 5.0);
    camera.position.lerp(desiredPos.current, damping);
    currentTarget.current.lerp(desiredTarget.current, damping);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
