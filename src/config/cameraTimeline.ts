import { MathUtils } from 'three';

export const timeline = {
  cloudStart: -2, cloudEnd: -6.6, clear: .31, pullback: .40,
  window: .56, tilt: .65, desk: .86,
};

export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function stageProgress(scroll: number) {
  return reduced ? MathUtils.lerp(timeline.window, 1, scroll) : scroll;
}

export function skipToDesk() {
  window.dispatchEvent(new Event('portfolio:skip'));
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
}
