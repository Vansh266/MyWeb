import { RoundedBox } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils, MeshStandardMaterial } from 'three';
import { getEffectiveTime, usePortfolioStore } from '../store/usePortfolioStore';
import { DiaryBook } from './DiaryBook';
import { DeskItemRegistry } from './items/DeskItemRegistry';
import { Workspace } from './items/Workspace';
import { useDeskLayout } from './deskLayout';
import { getWoodTexture } from './window/painterlyTextures';

function WritingDesk({width,depth}:{width:number;depth:number}) {
  const board = useRef<MeshStandardMaterial>(null);
  const sun = useMemo(()=>({value:0}),[]);
  useFrame((_,dt)=>{
    const {timeOverride,weatherOverride,animationsPaused}=usePortfolioStore.getState();
    const time=getEffectiveTime(timeOverride);
    const clear=weatherOverride==='sunny'||weatherOverride==='auto';
    const strength=time==='night'?0:clear?1:.28;
    const value=board.current!.userData.sun;
    value.value=animationsPaused?strength:MathUtils.damp(value.value,strength,5,dt);
  });
  const edge=depth/2;
  const drawer=Math.min(.8,width*.27);
  return <group>
    <RoundedBox position-y={-.045} args={[width,.09,depth]} radius={.017} smoothness={2} receiveShadow castShadow>
      <meshStandardMaterial ref={board} map={getWoodTexture()} color="#dda98a" roughness={.92}
        userData={{sun}} onBeforeCompile={shader=>{
          shader.uniforms.sun = sun;
          shader.vertexShader='varying vec3 boardPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\nboardPoint = position;');
          shader.fragmentShader='varying vec3 boardPoint; uniform float sun;\n'+shader.fragmentShader.replace(
            '#include <color_fragment>',`
              #include <color_fragment>
              float x = boardPoint.x + .54 * boardPoint.z;
              float pane = smoothstep(-1.52,-1.46,x)*(1.-smoothstep(.78,.83,x));
              pane *= smoothstep(.026,.058,abs(x+.47));
              float beam = pane * smoothstep(-.06,-.015,boardPoint.y);
              diffuseColor.rgb *= mix(vec3(1.),mix(vec3(.61,.53,.58),vec3(1.26,1.18,1.08),beam),sun);
            `);
        }} />
    </RoundedBox>
    <mesh position={[0,-.077,edge]}>
      <boxGeometry args={[width-.024,.012,.004]}/>
      <meshStandardMaterial color="#542e21" />
    </mesh>
    {[-1,1].map(side=><group key={side} position-x={side*(width/2-drawer/2-.075)}>
      <mesh position-y={-.58} receiveShadow castShadow>
        <boxGeometry args={[drawer,1,depth-.16]}/>
        <meshStandardMaterial color="#563933" />
      </mesh>
      {[0,1,2].map(i=><group key={i} position={[0,-.248-i*.32,edge-.066]}>
        <RoundedBox args={[drawer-.021,.305,.042]} radius={.012} receiveShadow smoothness={1}>
          <meshStandardMaterial color="#bb856c" map={getWoodTexture()} />
        </RoundedBox>
        <RoundedBox args={[drawer*.34,.039,.058]} position={[0,.055,.047]} radius={.014} smoothness={1}>
          <meshStandardMaterial color="#b98a4e" metalness={.25} />
        </RoundedBox>
      </group>)}
    </group>)}
    <mesh position={[0,-.18,edge-.145]} receiveShadow>
      <boxGeometry args={[width-drawer*2-.16,.18,.12]}/>
      <meshStandardMaterial map={getWoodTexture()} color="#b46f53"/>
    </mesh>
    {[-.7,-.61,.23].map(y=><mesh key={y} position={[0,y,-1.065]} receiveShadow>
      <boxGeometry args={[11,.056,.035]}/>
      <meshStandardMaterial color="#ae7756" map={getWoodTexture()}/>
    </mesh>)}
    <mesh position={[0,-1.08,0]} rotation-x={-Math.PI/2} receiveShadow>
      <planeGeometry args={[14,10]} />
      <meshStandardMaterial color="#775045" map={getWoodTexture()} />
    </mesh>
  </group>;
}

export function DeskScene() {
  const { originX,originY } = useDeskLayout();
  const root=useRef<Group>(null);
  useFrame(({camera})=>{
    root.current!.visible = camera.userData.stage!=='cloud-intro' && camera.userData.stage!=='cloud-traversal';
  });
  return (
    <group ref={root} position={[originX,originY,0]}>
      <WritingDesk width={3.82} depth={2.03} />
      <DiaryBook />
      <DeskItemRegistry />
      <Workspace />
    </group>
  );
}
