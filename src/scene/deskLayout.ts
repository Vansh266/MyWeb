import { useThree } from '@react-three/fiber';

export function useDeskLayout() {
  const aspect = useThree(s => s.size.width / s.size.height);
  const compact = aspect < 1.12;
  // Keep the entire clock and lamp within the narrower portrait frustum.
  const distance = compact ? 1.78 : 2.04;
  const scale = compact ? .65 * Math.min(1, aspect / .46) : Math.min(1, aspect / 1.38);
  return { compact, distance, scale, aspect };
}
