import { AdditiveBlending, Points } from 'three';
import { useFrame } from '@react-three/fiber';
import { getEffectiveTime, usePortfolioStore } from '../../store/usePortfolioStore';
import { useTexture } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import { useStudio, prints } from '../../store/useStudio';
import { Ball, Block, Contact, Cord, Label, Round, Spot, type XYZ } from './Props';
import { surface, usePrint } from './stationery';

const wood='#915739',cream='#ffe6bd',ink='#332c29',green='#315a54',red='#a34129',gold='#e0a74d';
const colors=[green,red,gold,'#50848b','#a9673e','#6b3d32',cream];

function Poster({index,x,y,w,h,angle}:{index:number;x:number;y:number;w:number;h:number;angle:number}){
  const image=useTexture(prints[index].src).image as HTMLImageElement;
  const poster=usePrint(useMemo(()=>surface(512,512*h/w,c=>{
    const height=c.canvas.height;
    c.fillStyle=['#ffebc7','#293636','#aa4b31','#ffffed'][index];
    c.fillRect(0,0,512,height);
    const scaled=Math.max(460/image.width,(height-114)/image.height);
    c.save(); c.beginPath(); c.rect(26,26,460,height-114); c.clip();
    c.drawImage(image,256-image.width*scaled/2,(height-62-image.height*scaled)/2,image.width*scaled,image.height*scaled);
    c.restore();
    c.fillStyle=index===0||index===3?'#3e3d2c':'#ffe8be';
    c.font='bold 46px Georgia'; c.textAlign='center';
    c.fillText(prints[index].title.toUpperCase(),256,height-31,456);
  }),[image,index,w,h]));
  return <Spot name="Wall art" at={[x,y,-1.105]} print={index}>
    <group rotation-z={angle}>
      <mesh castShadow receiveShadow><planeGeometry args={[w,h]}/><meshStandardMaterial map={poster}/></mesh>
      <Block at={[0,h/2,.004]} size={[.174,.051,.008]} color="#dfba83"/>
    </group>
  </Spot>;
}

function Lights(){
  const party=useStudio(s=>s.party);
  const halo=usePrint(useMemo(()=>surface(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fffceb'); g.addColorStop(.2,'#ffb5457f');g.addColorStop(1,'#ff932300');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  }),[]));
  const points=useMemo(()=>Array.from({length:33},(_,i):XYZ=>[-3.28+i*.132,1.746-Math.abs(Math.sin(Math.PI*i/16))*.457,-.934]),[]);
  return <Spot name="Fairy lights" at={[0,0,0]}>
    <Cord points={points} color="#563b29" r={.009}/>
    {points.map((p,i)=><group key={i} position={p}>
      <mesh position-y={-.025}><sphereGeometry args={[.025,10,8]}/><meshBasicMaterial color={party?['#ff5d40','#77ffb3','#78bbff','#ff8ceb'][i%4]:'#fff6b2'}/></mesh>
      <sprite position={[0,-.025,.017]} scale={.225}><spriteMaterial map={halo} depthWrite={false} blending={AdditiveBlending} /></sprite>
    </group>)}
    <Block at={[.741,1.235,-1.087]} size={[.131,.194,.065]} color={cream}/>
    <Block at={[.741,1.235,-1.042]} size={[.069,.112,.04]} color={party?red:green}/>
    <pointLight position={[-.841,1.41,-.675]} intensity={.45} color={party?'#ff5577':'#ffb357'} distance={2.1}/>
  </Spot>;
}

function Dust(){
  const dust=useRef<Points>(null);
  const coords=useMemo(()=>Float32Array.from({length:270},(_,i)=>{
    const n=Math.sin(i*37.221)*10519;
    return (n-Math.floor(n))*[4.7,2.5,1.15][i%3];
  }),[]);
  useFrame((_,dt)=>{
    if(usePortfolioStore.getState().animationsPaused)return;
    const points=dust.current!;
    points.userData.time=(points.userData.time??0)+dt;
    points.rotation.y=.058*Math.sin(points.userData.time*.33);
    points.position.y=.064*Math.sin(points.userData.time*.47);
  });
  return <points ref={dust} position={[-1.93,0,-.87]}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[coords,3]}/></bufferGeometry>
    <pointsMaterial color="#fff3ba" transparent opacity={.48} size={.013} depthWrite={false} blending={AdditiveBlending}/>
  </points>;
}

export function Wall(){
  const night=usePortfolioStore(s=>getEffectiveTime(s.timeOverride)==='night');
  return <>
    <Poster index={2} x={-1.977} y={1.869} w={.541} h={.814} angle={.048}/>
    <Poster index={0} x={-1.153} y={1.933} w={.931} h={.698} angle={-.036}/>
    <Poster index={1} x={-.307} y={1.865} w={.609} h={.855} angle={.053}/>
    <Poster index={3} x={.339} y={1.862} w={.54} h={.673} angle={-.097}/>
    <Lights/>
    <Dust/>
    <pointLight color="#ffd990" position={[1.88,1.71,.035]} intensity={night ? .19 : 1.4} distance={3.25}/>
    <Block at={[-2.187,-.92,-1.066]} size={[10,.155,.073]} color={wood}/>
    <Spot name="Trophy" at={[-1.655,.212,-.663]}>
      <Round y={.031} h={.062} r={.101} color={ink}/>
      <Round y={.12} h={.14} r={.024} bottom={.059} color={gold}/>
      <Round y={.251} h={.171} r={.113} bottom={.042} color={gold}/>
      {[-1,1].map(i=><mesh key={i} position={[i*.092,.26,0]}><torusGeometry args={[.054,.012,8,20]}/><meshStandardMaterial color={gold}/></mesh>)}
    </Spot>
  </>;
}

function Radio(){
  const playing=useStudio(s=>s.playing);
  return <Spot name="Radio" at={[-2.405,.662,-.215]} angle={.19}>
    <Block at={[0,.249,0]} size={[.947,.491,.32]} color="#50463e" r={.039}/>
    <Block at={[0,.247,.15]} size={[.91,.429,.059]} color={ink} r={.021}/>
    <Block at={[0,.59,0]} size={[.521,.04,.052]} color={ink}/>
    {[-1,1].map(i=><group key={i} position-x={i*.285}>
      <Block at={[-i*.041,.517,0]} size={[.035,.124,.05]} color={ink}/>
      <Ball at={[0,.227,.185]} size={[.153,.153,.021]} color="#b19d80"/>
      <Ball at={[0,.227,.194]} size={[.138,.138,.024]} color="#211f1c"/>
      <Ball at={[0,.227,.208]} size={[.061,.061,.018]} color="#524a3f"/>
    </group>)}
    <Label text="FM  98.6" at={[0,.34,.187]} w={.272} h={.076} paper={playing?'#ffbd63':'#b79c6c'}/>
    <Block at={[0,.185,.181]} size={[.239,.158,.026]} color="#83725f"/>
    <Block at={[0,.185,.197]} size={[.155,.064,.015]} color={ink}/>
    {colors.map((_,i)=><Block key={i} at={[(i-3)*.049,.51,.087]} size={[.039,.046,.078]} color={i===0?red:cream}/>)}
  </Spot>;
}

export function Shelf(){
  const globe=usePrint(useMemo(()=>surface(512,256,c=>{
    c.fillStyle='#6ca79a'; c.fillRect(0,0,512,256);
    c.strokeStyle='#e0f4be77';
    for(let x=0;x<512;x+=32)c.strokeRect(x,0,32,256);
    for(let y=0;y<256;y+=32)c.strokeRect(0,y,512,32);
    c.fillStyle='#ebb864';
    for(let i=0;i<48;i++){
      c.beginPath(); c.ellipse(120*Math.floor(i/12)+50+36*Math.cos(i*13),111+58*Math.sin(i*.23),20,17,0,0,Math.PI*2);c.fill();
    }
  }),[]));
  return <group>
    {[-3.114,-2.017].map(x=><Block key={x} at={[x,-.224,-.281]} size={[.082,1.69,1.341]} color={wood}/>)}
    {[-.996,-.478,.055,.607].map(y=><Block key={y} at={[-2.57,y,-.285]} size={[1.264,.09,1.388]} color={wood}/>)}
    <Spot name="Books" at={[-3.007,0,.104]}>
      {Array.from({length:30},(_,i)=>{
        const h=.35+.08*Math.sin(i*7);
        return <group key={i} position={[(i%10)*.096,.1-Math.floor(i/10)*.53,.029*Math.sin(i*8)]}>
          <Block at={[0,h/2,0]} size={[.092,h,.426]} color={colors[i%7]}/>
          <Block at={[0,h*.68,.212]} size={[.062,.035,.01]} color={i%3?cream:gold}/>
        </group>;
      })}
    </Spot>
    <Radio/>
    <ByTheDesk/>
    <Spot name="Globe" at={[-2.679,.652,-.776]}>
      <Round y={.03} h={.057} r={.175} bottom={.197} color={ink}/>
      <Round y={.232} h={.451} r={.037} bottom={.059} color={gold}/>
      <mesh position-y={.69} rotation-z={.27}><sphereGeometry args={[.298,40,28]}/><meshStandardMaterial map={globe}/></mesh>
      <mesh position-y={.69}><torusGeometry args={[.333,.018,8,40]}/><meshStandardMaterial color={gold}/></mesh>
    </Spot>
  </group>;
}

function ByTheDesk(){
  return <>
    <Spot name="Backpack" at={[2.404,-1.069,-.379]} angle={-.48}>
      <Contact w={1.25} d={.88}/>
      <Block at={[0,.526,0]} size={[.787,1.045,.424]} color="#3f6056" r={.196}/>
      <Block at={[0,.327,.197]} size={[.682,.508,.249]} color="#56786a" r={.118}/>
      <Block at={[0,.779,.13]} size={[.716,.446,.235]} color="#638170" r={.112}/>
      <Cord points={[[-.128,.997,0],[-.091,1.142,0],[.09,1.142,0],[.128,.997,0]]} r={.024} color={wood}/>
      {[-1,1].map(side=><group key={side} position-x={side*.224}>
        <Block at={[0,.641,.281]} size={[.071,.333,.087]} color={wood} r={.028}/>
        <Block at={[0,.573,.337]} size={[.089,.077,.028]} color={gold}/>
      </group>)}
      <Label text="✦" w={.114} h={.11} at={[0,.796,.251]}/>
    </Spot>
    <Spot name="Toy box" at={[2.419,-1.069,.33]} angle={-.23}>
      <Block at={[0,.238,0]} size={[.818,.468,.566]} color={wood} r={.04}/>
      <Block at={[0,.473,0]} size={[.849,.069,.592]} color={gold}/>
      <Label text="TOYS" w={.259} h={.108} at={[0,.333,.284]}/>
      {colors.slice(0,4).map((color,i)=><group key={color} rotation-z={.3*Math.sin(5*i)} position={[-.288+i*.193,.567,.067]}>
        <Block at={[0,0,0]} size={[.169,.154,.154]} color={color} r={.024}/>
        <Label text={'PLAY'[i]} w={.123} h={.115} at={[0,0,.079]} paper={cream}/>
      </group>)}
    </Spot>
  </>;
}

function Bear(){
  const fur='#c68245',light='#ffd690';
  return <Spot name="Teddy" at={[1.173,0,-.128]} angle={-.25}>
    <Contact w={.785} d={.535}/>
    <Ball at={[0,.208,0]} size={[.171,.192,.128]} color={fur}/>
    <Ball at={[0,.197,.063]} size={[.123,.148,.1]} color={light}/>
    <Ball at={[0,.458,0]} size={[.218,.192,.171]} color={fur}/>
    {[-1,1].map(s=><group key={s} scale-x={s}>
      <Ball at={[.159,.595,0]} size={[.081,.081,.052]} color={fur}/>
      <Ball at={[.159,.595,.028]} size={[.053,.053,.032]} color="#e59c68"/>
      <Ball at={[.083,.484,.159]} size={[.018,.022,.014]} color={ink}/>
      <Ball at={[.079,.493,.171]} size={[.006,.007,.004]} color={cream}/>
      <Ball at={[.151,.097,.118]} size={[.094,.102,.11]} color={fur}/>
      <Ball at={[.151,.097,.188]} size={[.069,.069,.049]} color={light}/>
      <Ball at={[.162,.241,.063]} size={[.076,.094,.081]} color={fur}/>
      <Ball at={[.052,.302,.173]} size={[.053,.052,.026]} color={red}/>
    </group>)}
    <Ball at={[0,.412,.153]} size={[.093,.066,.041]} color={light}/>
    <Ball at={[0,.427,.192]} size={[.032,.021,.011]} color={ink}/>
    <Ball at={[0,.301,.189]} size={[.031,.031,.019]} color="#83251b"/>
  </Spot>;
}

export function Keepsakes(){
  return <>
    <Bear/>
    <Spot name="Coffee mug" at={[1.423,0,.616]} angle={-.236}>
      <Contact w={.49}/>
      <Round y={.142} r={.141} bottom={.109} h={.271} color={red}/>
      <Round y={.279} r={.143} h={.009} color={cream}/>
      <Round y={.285} r={.13} h={.003} color="#512e20"/>
      <mesh position={[.145,.145,0]} castShadow><torusGeometry args={[.087,.022,8,24]}/><meshStandardMaterial color={red}/></mesh>
      <Ball at={[0,.137,.123]} size={[.046,.046,.01]} color={gold}/>
    </Spot>
    <Spot name="Puzzle cube" at={[-.667,.126,.139]} angle={-.414}>
      <Block at={[0,0,0]} size={[.249,.249,.249]} color={ink}/>
      {Array.from({length:9},(_,i)=>{
        const x=(i%3-1)*.082,y=(Math.floor(i/3)-1)*.082;
        return <group key={i}>
          <Block at={[x,y,.125]} size={[.074,.074,.009]} color={colors[(i*3)%7]}/>
          <Block at={[x,.125,y]} size={[.074,.009,.074]} color={colors[(i+2)%7]}/>
          <Block at={[-.125,x,y]} size={[.009,.074,.074]} color={colors[(i*2+1)%7]}/>
        </group>;
      })}
    </Spot>
    <Spot name="Camera" at={[-1.092,0,.133]} angle={.322}>
      <Contact w={.48}/>
      <Block at={[0,.116,0]} size={[.397,.22,.145]} color={ink} r={.021}/>
      <Block at={[0,.209,0]} size={[.401,.055,.151]} color={edgeMetal}/>
      <Block at={[.031,.254,0]} size={[.123,.048,.119]} color={ink}/>
      <group position={[.033,.113,.073]} rotation-x={Math.PI/2}>
        <Round y={.018} r={.102} h={.082} color={edgeMetal}/>
        <Round y={.083} r={.093} h={.064} color={ink}/>
        <Round y={.117} r={.068} h={.01} color={green}/>
        <Round y={.124} r={.047} h={.005} color="#172729"/>
      </group>
    </Spot>
    <Spot name="Toy car" at={[.853,0,.124]} angle={.2}>
      <Block at={[0,.064,0]} size={[.261,.074,.113]} color={red} r={.019}/>
      <Block at={[0,.113,0]} size={[.15,.057,.105]} color={green} r={.02}/>
      <Block at={[0,.139,0]} size={[.128,.014,.109]} color={cream}/>
      {[-1,1].map(i=><Ball key={i} at={[i*.076,.034,.038]} size={[.034,.034,.033]} color={ink}/>)}
    </Spot>
    <Spot name="Robot" at={[-1.428,.001,-.095]} angle={.13}>
      <Block at={[0,.107,0]} size={[.143,.146,.092]} color={green} r={.016}/>
      <Block at={[0,.239,0]} size={[.174,.122,.115]} color={cream} r={.018}/>
      <Block at={[0,.238,.057]} size={[.138,.071,.012]} color={ink}/>
      {[-1,1].map(i=><group key={i}>
        <Ball at={[i*.036,.238,.065]} size={[.014,.014,.006]} color={gold}/>
        <Ball at={[i*.039,.027,0]} size={[.035,.029,.056]} color={ink}/>
        <Ball at={[i*.086,.109,0]} size={[.021,.054,.022]} color={red}/>
      </group>)}
      <Round y={.316} r={.008} h={.064} color={ink}/>
      <Ball at={[0,.351,0]} size={[.018,.018,.018]} color={red}/>
    </Spot>
    {[0,1].map(i=><Spot key={i} name={i?'Résumé disk':'Games disk'} at={[.04+i*.233,.012,.126]} angle={i?.084:-.15}>
      <Block at={[0,0,0]} size={[.211,.019,.214]} color={ink}/>
      <Block at={[0,.01,.032]} size={[.176,.004,.122]} color={cream}/>
      <Block at={[0,.011,-.077]} size={[.129,.004,.063]} color={edgeMetal}/>
      <Block at={[0,.013,.072]} size={[.176,.003,.02]} color={i?green:red}/>
      <group rotation-x={-Math.PI/2}><Label text={i?'CV':'Games'} at={[0,-.018,.015]} w={.126} h={.063} paper={cream}/></group>
    </Spot>)}

    <Spot name="Toy van" at={[.669,1.011,-.422]} angle={-.328}>
      <Block at={[0,.114,0]} size={[.41,.155,.183]} color={gold} r={.032}/>
      <Block at={[0,.19,0]} size={[.394,.035,.192]} color={cream} r={.015}/>
      {[-1,1].map(i=><Ball key={i} at={[i*.123,.044,.042]} size={[.046,.046,.07]} color={ink}/>)}
      {[-1,0,1].map(i=><Block key={i} at={[i*.12,.137,0]} size={[.1,.064,.189]} color={green}/>)}
    </Spot>
  </>;
}
const edgeMetal='#bdab91';
