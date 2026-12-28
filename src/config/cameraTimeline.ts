import { MathUtils } from 'three';

export const timeline = {
  cloudStart: -2, cloudEnd: -6.35, clear: .29, pullback: .335,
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

export function journeyStage(p: number) {
  if (p < .025) return 'cloud-intro';
  if (p < timeline.clear) return 'cloud-traversal';
  if (p < timeline.pullback) return 'landscape-reveal';
  if (p < timeline.window) return 'window-reveal';
  if (p < timeline.tilt) return 'window-view';
  return p < timeline.desk ? 'window-to-desk' : 'desk';
}
