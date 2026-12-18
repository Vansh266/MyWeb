import { RoundedBox, Shadow } from '@react-three/drei';
import { useMemo } from 'react';
import { CatmullRomCurve3, Vector3 } from 'three';
import { useDeskTime } from '../../store/useDeskTime';
import { almanac, glass, keyboard, usePrint } from './stationery';

type XYZ = [number,number,number];

function Block({at,size,color,r=.006}:{at:XYZ;size:XYZ;color:string;r?:number}) {
  return <RoundedBox position={at} args={size} radius={r} smoothness={1} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={.85} />
  </RoundedBox>;
}

function Round({y,r,h,color,bottom=r}:{y:number;r:number;h:number;color:string;bottom?:number}) {
  return <mesh position-y={y} castShadow receiveShadow>
    <cylinderGeometry args={[r,bottom,h,32]} />
    <meshStandardMaterial color={color} roughness={.82} />
  </mesh>;
}

function Contact({w,d=w}:{w:number;d?:number}) {
  return <Shadow position-y={.002} scale={[w,d,1]} opacity={.62} />;
}

function Laptop() {
  const keys=usePrint(useMemo(()=>keyboard(),[]));
  const screen=usePrint(useMemo(()=>glass(),[]));
  return <group>
    <Contact w={1.35} d={.88} />
    <Block size={[.9,.038,.545]} at={[0,.023,0]} color="#898783" r={.017}/>
    <Block size={[.894,.012,.54]} at={[0,.042,0]} color="#cbc2b3" />
    <mesh position={[0,.049,-.062]} rotation-x={-Math.PI/2} receiveShadow>
      <planeGeometry args={[.811,.317]} />
      <meshStandardMaterial map={keys} />
    </mesh>
    <Block size={[.308,.003,.133]} at={[0,.049,.18]} color="#87837f" />
    <Block size={[.298,.003,.125]} at={[0,.051,.18]} color="#bab3aa" />
    <group position={[0,.04,-.25]} rotation-x={-.34}>
      <Block size={[.896,.526,.033]} at={[0,.263,0]} color="#b9b1a3" r={.016} />
      <Block size={[.88,.51,.011]} at={[0,.263,.016]} color="#262529" />
      <mesh position={[0,.27,.022]}>
        <planeGeometry args={[.84,.46]}/>
        <meshStandardMaterial map={screen} roughness={.45} />
      </mesh>
    </group>
  </group>;
}

function Calendar(){
  const {now}=useDeskTime();
  const y=now.getFullYear(),m=now.getMonth(),d=now.getDate();
  const map=usePrint(useMemo(()=>almanac(y,m,d),[y,m,d]));
  return <group>
    <Contact w={.6} d={.34} />
    <Block size={[.39,.015,.2]} at={[0,.011,0]} color="#603831" />
    <group position={[0,.135,0]} rotation-x={-.4}>
      <Block size={[.37,.277,.014]} at={[0,0,0]} color="#663f33"/>
      <mesh position-z={.008}>
        <planeGeometry args={[.36,.26]} />
        <meshStandardMaterial map={map} emissiveMap={map} emissive="#fff4c7" emissiveIntensity={.17} />
      </mesh>
      {[-.136,-.09,.09,.136].map(x=><mesh key={x} position={[x,.134,0]} rotation-y={Math.PI/2}>
        <torusGeometry args={[.021,.004,6,12]} />
        <meshStandardMaterial color="#483427"/>
      </mesh>)}
    </group>
  </group>;
}

function Plant() {
  return <group>
    <Contact w={.49}/>
    <Round y={.106} h={.21} r={.134} bottom={.097} color="#b25538" />
    <Round y={.19} h={.045} r={.144} color="#d47b52" />
    <Round y={.214} h={.006} r={.121} color="#4f3428" />
    {Array.from({length:15},(_,i)=>{
      const length=.135+.032*Math.cos(i*17);
      return <group key={i} position-y={.202} rotation-y={i*2.4}>
        <group rotation-z={.2+i*.081}>
          <mesh position-y={length} scale={[.049,length,.025]} castShadow>
            <sphereGeometry args={[1,12,9]} />
            <meshStandardMaterial color={['#a1b858','#789747','#b8c75a','#538347','#467156'][i%5]} />
          </mesh>
          <mesh position={[0,length,.024]} scale={[.002,length*.65,.002]}>
            <sphereGeometry args={[1,6,4]} />
            <meshStandardMaterial color="#c1ca74" />
          </mesh>
        </group>
      </group>;
    })}
  </group>;
}

function PenCup(){
  return <group>
    <Contact w={.36}/>
    <Round y={.1} r={.106} bottom={.095} h={.2} color="#8f392a" />
    <Round y={.2} r={.11} h={.013} color="#d98a4a" />
    <Round y={.207} r={.099} h={.003} color="#432d29" />
    {['#e4a339','#245957','#b24a2e','#edbe63','#314452','#80593b'].map((color,i)=>
      <group key={color} position={[(i-2.5)*.026,.2,Math.sin(i*9)*.05]} rotation={[Math.sin(i*4)*.18,0,(2.5-i)*.125]}>
        <Round y={.066} r={.012} h={.22+i*.014} color={color} />
        <Round y={.19+i*.007} r={.002} bottom={.012} h={.029} color="#eabd83" />
        <Round y={.206+i*.007} r={.002} h={.007} color="#342b29" />
      </group>)}
  </group>;
}

function Shaker(){
  return <group>
    <Contact w={.51} />
    <Round y={.206} h={.41} r={.127} bottom={.101} color="#809a86"/>
    <Round y={.024} h={.037} r={.106} color="#334844" />
    <Round y={.415} h={.072} r={.136} color="#263639" />
    <Round y={.466} h={.045} r={.082} bottom={.136} color="#354847"/>
    <group position-z={.055}>
      <Round y={.486} h={.049} r={.043} color="#1c292d"/>
      <Block size={[.085,.032,.178]} at={[0,.52,-.036]} color="#e6944f" r={.012}/>
    </group>
    <mesh position={[0,.499,-.086]} rotation-y={Math.PI/2}>
      <torusGeometry args={[.053,.012,8,24]} />
      <meshStandardMaterial color="#1d3235" />
    </mesh>
    {[0,1,2,3,4].map(i=><mesh key={i} rotation-x={.064} position={[0,.112+i*.049,.109+i*.0032]}>
      <boxGeometry args={[i%2?.029:.057,.006,.004]} />
      <meshStandardMaterial color="#f8edcc"/>
    </mesh>)}
  </group>;
}

function Cord({points}:{points:XYZ[]}){
  const path=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
  return <mesh castShadow>
    <tubeGeometry args={[path,points.length*9,.006,7,false]} />
    <meshStandardMaterial color="#fffcf6" emissive="#ffeed8" emissiveIntensity={.24} />
  </mesh>;
}

function Earphones(){
  return <group>
    <Cord points={[[-.29,.01,-.18],[-.31,.009,.03],[-.15,.01,.14],[.13,.01,.17],[.28,.01,.04],[.15,.01,-.04],[-.02,.011,.02],[-.08,.01,.16],[.01,.01,.236],[.19,.01,.21],[.24,.024,.035],[.1,.01,-.16]]}/>
    <Cord points={[[.1,.01,-.16],[-.075,.01,-.138],[-.11,.01,-.061],[-.205,.014,-.059]]}/>
    <Cord points={[[.1,.01,-.16],[.04,.01,-.24],[-.07,.01,-.24],[-.155,.014,-.19]]}/>
    <group position={[-.29,.012,-.18]} rotation-x={-Math.PI/2}>
      <Round y={0} r={.013} h={.068} color="#fffaf3"/>
      <Round y={.056} r={.006} h={.045} color="#c4a267"/>
    </group>
    {[-.19,-.059].map((z,i)=><group key={z} position={[i?-.205:-.155,.024,z]} rotation-z={Math.PI/2}>
      <Round y={.018} r={.012} h={.081} color="#fffaf6"/>
      <mesh position-y={.068} scale={[.035,.029,.032]} castShadow>
        <sphereGeometry args={[1,16,12]}/>
        <meshStandardMaterial color="#ffffff" emissive="#eee7df" emissiveIntensity={.27} />
      </mesh>
      <mesh position={[.031,.069,0]} scale={[.004,.011,.018]}>
        <sphereGeometry args={[1,12,6]}/>
        <meshStandardMaterial color="#474747"/>
      </mesh>
    </group>)}
  </group>;
}

function Mouse(){
  return <group position={[.656,0,-.039]} rotation-y={-.12}>
    <Contact w={.33} d={.44} />
    <mesh position-y={.031} scale={[.087,.044,.14]} castShadow>
      <sphereGeometry args={[1,24,16]}/>
      <meshStandardMaterial color="#39373a"/>
    </mesh>
    <mesh position-y={.043} scale={[.083,.047,.131]} castShadow>
      <sphereGeometry args={[1,24,16]}/>
      <meshStandardMaterial color="#d8c8a9"/>
    </mesh>
    <mesh position={[0,.086,-.041]} rotation-z={Math.PI/2}>
      <cylinderGeometry args={[.022,.022,.016,12]} />
      <meshStandardMaterial color="#463a30"/>
    </mesh>
  </group>;
}

function Books(){
  return <group>
    {['#35484c','#98482e','#d6a259'].map((color,i)=><group key={color} position-y={i*.094} rotation-y={i*.13-.16}>
      <Block at={[0,.045,0]} size={[.53,.09,.366]} color={color}/>
      <Block at={[.012,.045,.006]} size={[.508,.067,.365]} color="#dfcca7"/>
    </group>)}
  </group>;
}

export function Workspace({compact}:{compact:boolean}){
  return <>
    <group position={[0,0,compact?-.93:-.56]} scale={compact ? .79:1}><Laptop /></group>
    <group position={compact?[-.55,0,-1.13]:[-.827,0,-.744]} scale={compact ? .68:1}><Plant /></group>
    <group position={compact?[-.56,0,-.499]:[-1.58,0,-.127]} scale={compact ? .74:1}><Shaker /></group>
    <group position={compact?[-.26,0,-.34]:[-.76,0,-.238]} scale={compact ? .7:1} rotation-y={.19}><Calendar /></group>
    <group position={compact?[.54,0,-.345]:[1.332,0,.153]} scale={compact ? .76:1}><PenCup/></group>
    <group position={compact?[.505,0,.376]:[.865,0,.51]} scale={compact ? .54:.96} rotation-y={compact?1.45:.12}><Earphones/></group>
    {!compact && <Mouse/>}
    {!compact && <group position={[-1.413,0,-.725]}><Books/></group>}
  </>;
}
