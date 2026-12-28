import { bookCloth, usePrint } from './items/stationery';
import { framing, reading } from '../config/journal';
import { diaryPlacement } from '../config/deskLayout';
import { useDeskLayout } from './deskLayout';
import { usePaper } from './journalTexture';
import { Leaves } from './Leaves';
import { Shadow, Html, RoundedBox, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { getEffectiveTime, usePortfolioStore } from '../store/usePortfolioStore';

export function DiaryBook() {
  const cover = usePrint(useMemo(() => bookCloth(), []));
  const vista = useTexture('/window/hillside.jpg');
  const inset = useMemo(() => {
    const map = vista.clone();
    map.colorSpace = THREE.SRGBColorSpace;
    map.needsUpdate = true;
    return map;
  }, [vista]);
  useEffect(() => () => inset.dispose(), [inset]);
  const diaryOpen = usePortfolioStore((s) => s.diaryOpen);
  const openDiary = usePortfolioStore((s) => s.openDiary);
  const { aspect, originX, originY } = useDeskLayout();
  const placement = diaryPlacement;
  const home = placement.scale;
  const root = useRef<THREE.Group>(null);
  const contact = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const tint = useMemo(() => new THREE.Color(), []);
  const inside = useRef<THREE.MeshBasicMaterial>(null);
  const index = usePaper(0,true);
  const busy = usePortfolioStore(s => s.phase !== 'desk' || s.diaryOpen);
  const coverPivotRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ camera }, delta) => {
    const { lampOn, timeOverride, phase, animationsPaused, fallback, displayed, activePageIndex } = usePortfolioStore.getState();
    const { smoothstep, lerp, clamp } = THREE.MathUtils;
    if (fallback) return;
    if (inside.current) {
      const night=getEffectiveTime(timeOverride)==='night';
      tint.set(night ? lampOn ? '#ffdfba' : '#c5d3ed' : lampOn ? '#fff2da' : '#ffffff');
      inside.current.color.copy(tint);
    }
    const settling = phase === 'turning' || (phase==='reading' && displayed!==activePageIndex);
    const dt = animationsPaused ? reading.duration : Math.min(delta,.08);
    const time = elapsed.current = clamp(elapsed.current + (diaryOpen || settling ? dt : -dt),0,reading.duration);
    const lift = smoothstep(time,0,reading.lift);
    const open = smoothstep(time,reading.lift,reading.duration);
    const next = time===0 ? 'desk' : time===reading.duration ? (phase==='turning' ? 'turning' : 'reading')
      : diaryOpen ? (open ? 'opening' : 'pickup') : (open ? 'closing' : 'return');
    if (phase!==next) usePortfolioStore.setState({ phase: next });
    const book = root.current!;
    const { single, height } = framing(aspect);
    const size = height * reading.distance * 2 * Math.tan(THREE.MathUtils.degToRad(25)) / .92;
    const d = reading.distance + size*.043;
    const pitch = -camera.rotation.x;
    book.scale.setScalar(lerp(home,size,lift));
    book.position.set(
      lerp(placement.x,camera.position.x-originX+(single ? 0 : .36*size*open),lift),
      lerp(.036*home,camera.position.y-originY-Math.sin(pitch)*d,lift)+.095*Math.sin(lift*Math.PI),
      lerp(placement.z,camera.position.z-Math.cos(pitch)*d,lift)
    );
    book.rotation.x = (Math.PI/2-pitch)*lift;
    book.rotation.y = -.095*(1-lift);
    contact.current!.scale.setScalar(home*(1-lift));
    contact.current!.visible = lift<.98;
    coverPivotRef.current!.rotation.z = open*Math.PI;
    coverPivotRef.current!.position.y = lerp(.058,.028,open);
  }, -1);

  return <>
    <group ref={contact} position={[placement.x,.003,placement.z]}>
      <Shadow scale={[1.21,1.52,1]} opacity={.55} />
    </group>
    <group ref={root}
      onClick={(e) => {
        e.stopPropagation();
        if (!busy) { document.body.style.cursor='auto'; setHovered(false); openDiary(); }
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (busy) return;
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Back Cover */}
      <mesh position={[0, -0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.022, 0.98]} />
        <meshStandardMaterial color="#173936" roughness={0.72} />
      </mesh>

      {/* Pages Block */}
      <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.058, 0.92]} />
        <meshStandardMaterial color="#f6eedc" roughness={0.92} />
      </mesh>

      {/* Leather Spine */}
      <mesh position={[-.37, .012, 0]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.038, 0.038, 0.98, 16]} />
        <meshStandardMaterial color="#153637" roughness={0.68} />
      </mesh>

      {/* Bookmark Ribbon */}
      <mesh position={[0.14, 0.015, 0.49]} rotation={[.33, 0, 0]}>
        <boxGeometry args={[0.036, 0.004, 0.16]} />
        <meshStandardMaterial color="#b3392b" roughness={0.7} />
      </mesh>

      {busy && <Leaves back={index} tint={tint} />}
      {/* Front Cover (pivots on left spine) */}
      <group ref={coverPivotRef} position={[-0.36, 0.048, 0]}>
        {busy && <mesh position={[.36,-.014,0]} rotation-x={-Math.PI/2}>
          <planeGeometry args={[.72,.92]} />
          <meshBasicMaterial ref={inside} side={THREE.BackSide} map={index} toneMapped={false} />
        </mesh>}
        <RoundedBox args={[.76, .024, .98]} radius={.009} smoothness={2} position={[.36, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#224d46" roughness={.8} />
        </RoundedBox>
        <mesh position={[.382,.0136,.007]} rotation-x={-Math.PI/2} receiveShadow>
          <planeGeometry args={[.509,.278]} />
          <meshStandardMaterial map={inset} emissiveMap={inset} emissive="#fff4dc" emissiveIntensity={.28} />
        </mesh>
        <mesh position={[.36, .0125, 0]} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[.745, .965]} />
          <meshStandardMaterial map={cover} roughness={.84} emissiveMap={cover} emissive="#fff2ce" emissiveIntensity={hovered ? .52 : .23} />
        </mesh>
      </group>

      {hovered && !busy && (
        <Html position={[0, 0.25, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="canvas-tooltip">
            Vansh&apos;s Diary — Click to open
          </div>
        </Html>
      )}
    </group>
  </>;
}
