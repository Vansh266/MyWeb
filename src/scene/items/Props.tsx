import { RoundedBox, Shadow } from '@react-three/drei';
import { useMemo } from 'react';
import { CatmullRomCurve3, Vector3 } from 'three';
import { type ReactNode } from 'react';
import { activate, update, useStudio, type ObjectName } from '../../store/useStudio';
import { stageProgress, timeline } from '../../config/cameraTimeline';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { surface, usePrint } from './stationery';

export type XYZ = [number,number,number];

export function Block({at,size,color,r=.006}:{at:XYZ;size:XYZ;color:string;r?:number}) {
  return <RoundedBox position={at} args={size} radius={r} smoothness={1} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={.85} />
  </RoundedBox>;
}

export function Round({y,r,h,color,bottom=r}:{y:number;r:number;h:number;color:string;bottom?:number}) {
  return <mesh position-y={y} castShadow receiveShadow>
    <cylinderGeometry args={[r,bottom,h,32]} />
    <meshStandardMaterial color={color} roughness={.82} />
  </mesh>;
}

export function Contact({w,d=w}:{w:number;d?:number}) {
  return <Shadow position-y={.002} scale={[w,d,1]} opacity={.62} />;
}

export function Cord({points,color="#fff9e9",r=.006}:{points:XYZ[];color?:string;r?:number}){
  const path=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
  return <mesh castShadow>
    <tubeGeometry args={[path,points.length*9,r,7,false]} />
    <meshStandardMaterial color={color} />
  </mesh>;
}

export function Ball({at,size,color}:{at:XYZ;size:XYZ;color:string}) {
  return <mesh position={at} scale={size} castShadow receiveShadow>
    <sphereGeometry args={[1,20,14]}/><meshStandardMaterial color={color} roughness={.95}/>
  </mesh>;
}

export function Label({text,at,w,h,paper='#ffe6a0',ink='#60312a',angle=0}:{
  text:string;at:XYZ;w:number;h:number;paper?:string;ink?:string;angle?:number
}) {
  const map=usePrint(useMemo(()=>surface(384,384*h/w,c=>{
    c.fillStyle=paper; c.fillRect(0,0,384,c.canvas.height);
    c.font='bold italic '+Math.min(c.canvas.height*.63,610/text.length)+'px Georgia';
    c.textAlign='center'; c.textBaseline='middle'; c.fillStyle=ink;
    c.fillText(text,192,c.canvas.height*.5,356);
  }),[paper,ink,w,h,text]));
  return <mesh position={at} rotation-z={angle} castShadow>
    <planeGeometry args={[w,h]}/><meshStandardMaterial map={map}/>
  </mesh>;
}

function ready() {
  const state=usePortfolioStore.getState();
  return state.phase==='desk' && !state.diaryOpen && stageProgress(state.scrollProgress)>=timeline.desk && useStudio.getState().view==='room';
}
const tips:Partial<Record<ObjectName,string>>={
  Computer:'Power on',Camera:'See projects','ID card':'View résumé','Hire me':'Get in touch',
  'Puzzle cube':'Play a game','Pencil cup':'Open Paint','Résumé disk':'Download résumé',
  Earphones:'Open music player',Books:'Read the diary','Wall art':'View artwork',
  'Fairy lights':'Party lights',Radio:'Play or pause music',
};

export function Spot({name,at,angle=0,children,scale=1,print}:{
  name:ObjectName;at:XYZ;angle?:number;children:ReactNode;scale?:number;print?:number
}) {
  return <group position={at} rotation-y={angle} scale={scale}
    onPointerMove={e=>{
      if(!ready()) return;
      e.stopPropagation();
      if(e.nativeEvent.pointerType!=='touch') update({tip:{text:tips[name]??name,x:e.clientX,y:e.clientY}});
    }}
    onPointerOver={e=>e.stopPropagation()}
    onPointerOut={()=>{if(useStudio.getState().tip?.text===(tips[name]??name)) update({tip:undefined});}}
    onClick={e=>{e.stopPropagation(); if(ready() && e.delta<7) activate(name,print);}}>
    {children}
  </group>;
}
