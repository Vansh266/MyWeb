import { useThree } from '@react-three/fiber';

export function useDeskLayout() {
  const aspect = useThree(s => s.size.width / s.size.height);
  const compact = aspect < 1.12;
  // Keep the entire clock and lamp within the narrower portrait frustum.
  const distance = compact ? 1.98 : 2.69;
  const scale = compact ? Math.min(.82, aspect * 1.25) : Math.min(1, aspect / 1.71);
  return { compact, distance, scale, aspect };
}
