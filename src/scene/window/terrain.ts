import * as T from 'three';
// Project the painted horizon onto progressively nearer slopes along the
// window's sight lines. Vegetation samples this exact surface for its roots.
export function terrain(u: number, v: number, width: number, height: number) {
  const ridge = .43 + .012 * Math.sin(u * 23);
  const slope = T.MathUtils.smoothstep(v, .01, ridge);
  const d = 11 + 29 * slope;
  return new T.Vector3((u - .5) * width, (v - .5) * height + (height - 38.4) * .16, -40)
    .multiplyScalar(d / 40).add(new T.Vector3(0, 1.65, .95));
}
