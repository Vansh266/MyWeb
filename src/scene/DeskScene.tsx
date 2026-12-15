import { RoundedBox, Shadow, useTexture } from '@react-three/drei';
import { DiaryBook } from './DiaryBook';
import { DeskItemRegistry } from './items/DeskItemRegistry';
import { useDeskLayout } from './deskLayout';
import { getLinenTexture } from './window/painterlyTextures';

export function DeskScene() {
  const wood = useTexture('/desk/wood.jpg');
  const { compact, scale } = useDeskLayout();
  const bookScale = compact ? .77 : 1;
  return (
    <group>
      <mesh position={[0, -.07, .38]} receiveShadow>
        <boxGeometry args={[7, .14, 2.94]} />
        <meshStandardMaterial map={wood} color="#e6d9d5" roughness={.86} />
      </mesh>
      <group scale={scale}>
        <group position={[0, 0, compact ? .13 : .18]} scale={bookScale}>
          <RoundedBox args={[1.18, .014, 1.24]} position={[0, .007, 0]} radius={.006} smoothness={2} receiveShadow>
            <meshStandardMaterial map={getLinenTexture()} color="#345952" roughness={1} />
          </RoundedBox>
          {[-1, 1].map(sign => (
            <group key={sign}>
              <mesh position={[sign * .556, .014, 0]}>
                <boxGeometry args={[.003, .001, 1.18]} />
                <meshStandardMaterial color="#bfaa77" />
              </mesh>
              <mesh position={[0, .014, sign * .586]}>
                <boxGeometry args={[1.115, .001, .003]} />
                <meshStandardMaterial color="#bfaa77" />
              </mesh>
            </group>
          ))}
          <Shadow position={[.015, .015, .02]} scale={[1.22, 1.55, 1]} opacity={.65} />
          <DiaryBook />
        </group>
        <DeskItemRegistry />
      </group>
    </group>
  );
}
