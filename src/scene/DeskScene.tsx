import { RoundedBox, Shadow } from '@react-three/drei';
import { diaryPlacement } from '../config/deskLayout';
import { DiaryBook } from './DiaryBook';
import { DeskItemRegistry } from './items/DeskItemRegistry';
import { useDeskLayout } from './deskLayout';

export function DeskScene() {
  const { compact, scale } = useDeskLayout();
  const book = compact ? diaryPlacement.compact : diaryPlacement.desktop;
  return (
    <group>
      <RoundedBox position={[0, -.048, .38]} args={[7, .096, 2.94]} radius={.035} smoothness={2} receiveShadow>
        <meshStandardMaterial color="#e9e4da" roughness={.94} />
      </RoundedBox>
      <group scale={scale}>
        <group position={[0, -.015 * book.scale, book.z]} scale={book.scale}>
          <Shadow position={[.016, .021, .017]} scale={[1.21, 1.52, 1]} opacity={.55} />
          <DiaryBook />
        </group>
        <DeskItemRegistry />
      </group>
    </group>
  );
}
