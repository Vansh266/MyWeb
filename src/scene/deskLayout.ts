import { useThree } from '@react-three/fiber';

export const screen = { x:-.21, y:.697, z:-.148, width:.8, height:.6 };

export function useDeskLayout() {
  const aspect = useThree(s => s.size.width / s.size.height);
  const compact = aspect < 1.12;
  const distance = Math.max(3.43, Math.min(4.05/aspect, 2.28/aspect+.84));
  return {compact, distance, aspect, originX:-(.94*aspect+1.14), originY:.072};
}
