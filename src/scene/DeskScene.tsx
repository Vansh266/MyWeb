import { DiaryBook } from './DiaryBook';
import { DeskItemRegistry } from './items/DeskItemRegistry';

export function DeskScene() {
  return (
    <group position={[0, 0, 0]}>
      {/* Main Warm Cedar/Oak Desk Top */}
      <mesh position={[0, -0.06, 0.1]} receiveShadow castShadow>
        <boxGeometry args={[4.6, 0.12, 2.3]} />
        <meshStandardMaterial color="#7d5133" roughness={0.78} />
      </mesh>

      {/* Subtle Felt Desk Mat under the Diary */}
      <mesh position={[0, 0.004, 0.22]} receiveShadow>
        <boxGeometry args={[1.65, 0.008, 1.15]} />
        <meshStandardMaterial color="#344a3d" roughness={0.92} />
      </mesh>

      {/* Centerpiece Diary */}
      <DiaryBook />

      {/* Modular Interactive Desk Items */}
      <DeskItemRegistry />
    </group>
  );
}
