import { useTexture } from '@react-three/drei';
import { useMemo } from 'react';
import { screen } from '../deskLayout';
import { Ball, Block, Contact, Cord, Label, Round, Spot } from './Props';
import { keyboard, surface, usePrint } from './stationery';

const ivory='#efdfbf', edge='#c7b297', dark='#423930';

function Monitor() {
  const photo=useTexture('/window/hillside.jpg');
  const wallpaper=usePrint(useMemo(()=>surface(800,600,c=>{
    const image=photo.image as HTMLImageElement;
    const width=image.height*4/3;
    c.drawImage(image,(image.width-width)/2,0,width,image.height,0,0,800,600);
    c.fillStyle='#214f4c'; c.fillRect(0,564,800,36);
    c.fillStyle='#dcab53'; c.fillRect(0,564,108,36);
    c.fillStyle='#2c3432'; c.font='bold italic 23px Georgia'; c.fillText('✦ start',12,590);
    ['Music','Projects','Bin','Résumé','Games','Contact'].forEach((name,i)=>{
      const x=i<3?53:746,y=38+i%3*98;
      c.fillStyle='#493934'; c.fillRect(x-19,y,41,33);
      c.fillStyle=['#f7e8ce','#ffcf5e','#b7d7c9'][i%3]; c.fillRect(x-21,y-3,40,32);
      c.fillStyle='#305854'; c.font='bold 27px serif'; c.textAlign='center'; c.fillText(['♫','✦','♧','≡','◆','✉'][i],x,y+23);
      c.fillStyle='white'; c.font='bold 18px Tahoma'; c.shadowColor='#292426'; c.shadowBlur=5; c.fillText(name,x,y+53);
    });
    c.fillStyle='#2315151a';
    for(let y=0;y<600;y+=4) c.fillRect(0,y,800,1);
  }),[photo]));
  return <group position={[screen.x,screen.y,screen.z]}>
    <Spot name="Computer" at={[0,0,0]}>
      <group position={[0,-screen.y,-.26]}>
        <Contact w={1.45} d={1.13}/>
        <Block at={[0,.05,0]} size={[.87,.099,.56]} color={edge} r={.04}/>
        <Round y={.133} h={.11} r={.26} bottom={.213} color={dark}/>
      </group>
      <Block at={[0,-.02,-.467]} size={[.938,.81,.566]} color={edge} r={.099}/>
      <Block at={[0,-.037,-.169]} size={[1.07,.925,.298]} color={ivory} r={.047}/>
      <Block at={[0,.001,-.036]} size={[.92,.717,.05]} color="#ae957b" r={.024}/>
      <Block at={[0,0,-.012]} size={[.863,.663,.018]} color="#493e34" r={.009}/>
      <mesh>
        <planeGeometry args={[screen.width,screen.height]}/>
        <meshBasicMaterial map={wallpaper} toneMapped={false}/>
      </mesh>
      <Label at={[0,-.421,-.014]} text="Meadow" paper="#484238" ink="#ffeabc" w={.195} h={.049}/>
      {[.214,.258,.302,.346].map(x=><Block key={x} at={[x,-.426,-.009]} size={[.031,.019,.024]} color={edge}/>)}
      <Block at={[.442,-.42,-.016]} size={[.076,.064,.039]} color="#a59480"/>
      <mesh position={[.442,-.42,.005]}><circleGeometry args={[.013,16]}/><meshBasicMaterial color="#75ff78"/></mesh>
      {Array.from({length:12},(_,i)=><Block key={i} at={[.534,.248-i*.021,-.197]} size={[.008,.008,.131]} color="#76634f" r={.003}/>)}
    </Spot>
    <Spot name="Hire me" at={[.51,-.264,.014]}>
      <Label at={[.015,0,0]} text="Hire me!" w={.191} h={.151} angle={-.117}/>
    </Spot>
    <Spot name="Reminder" at={[.51,-.264,.014]}>
      <Label at={[-.797,-.193,.013]} text="Call home ♡" w={.231} h={.109} paper="#ffa89b" angle={.051}/>
    </Spot>
    <Spot name="ID card" at={[-.518,0,.034]}>
      {[-1,1].map(s=><Cord key={s} points={[[s*.045,.403,-.286],[s*.04,.439,-.01],[s*.04,.32,.018],[0,-.11,0]]} color="#244842" r={.012}/>)}
      <Block at={[0,-.238,0]} size={[.168,.239,.021]} color="#41392f" r={.01}/>
      <Label at={[0,-.239,.012]} text=" " w={.149} h={.221} paper="#fff6d9"/>
      <Label at={[0,-.298,.018]} text="VANSH" w={.15} h={.051} paper="#245555" ink="#fff7d7"/>
      <Ball at={[0,-.182,.019]} size={[.031,.031,.005]} color="#bf6644"/>
      <Ball at={[0,-.239,.019]} size={[.054,.029,.005]} color="#bf6644"/>
      <Block at={[0,-.125,.023]} size={[.05,.03,.018]} color="#c8a262"/>
    </Spot>
  </group>;
}

function Tower(){
  return <Spot name="Computer" at={[.662,0,-.55]}>
    <Contact w={.842} d={1.12}/>
    <Block at={[0,.508,0]} size={[.52,.993,.782]} color={edge} r={.034}/>
    <Block at={[0,.511,.365]} size={[.526,.986,.106]} color={ivory} r={.024}/>
    {[.883,.772,.661].map((y,i)=><group key={y} position={[0,y,.422]}>
      <Block at={[0,0,0]} size={[.435,.102,.022]} color={i===1?edge:dark}/>
      <Block at={[0,.018,.012]} size={[.376,.022,.005]} color={i===1?'#937c69':'#231f1f'}/>
      <Block at={[.146,-.027,.015]} size={[.065,.013,.009]} color={edge}/>
    </group>)}
    <Block at={[0,.49,.413]} size={[.42,.141,.023]} color={edge}/>
    <Label at={[-.072,.491,.428]} text="V • 98" w={.189} h={.081} paper="#1e474b" ink="#ffe3b9"/>
    <Ball at={[.133,.49,.429]} size={[.049,.049,.015]} color="#526f64"/>
    {Array.from({length:10},(_,i)=><Block at={[0,.117+i*.024,.42]} size={[.369,.012,.009]} key={i} color="#877563"/>)}
  </Spot>;
}

export function Computer(){
  const keys=usePrint(useMemo(()=>keyboard(),[]));
  return <>
    <Monitor/><Tower/>
    <Spot name="Keyboard" at={[-.254,0,.593]} angle={.039}>
      <Contact w={1.42} d={.727}/>
      <Block at={[0,.031,0]} size={[1.051,.054,.423]} color={edge} r={.02}/>
      <group rotation-x={.095} position-y={.061}>
        <Block at={[0,0,0]} size={[1.05,.043,.42]} color={ivory} r={.015}/>
        <mesh position-y={.023} rotation-x={-Math.PI/2} receiveShadow>
          <planeGeometry args={[.994,.356]}/><meshStandardMaterial map={keys}/>
        </mesh>
      </group>
    </Spot>
    <Cord color="#504335" points={[[.542,.053,.45],[.469,.039,.219],[.512,.016,.101],[.628,.015,-.194]]}/>
    <Cord color="#6f5e4b" points={[[-.573,.069,.404],[-.48,.014,.189],[-.49,.019,-.122],[.377,.017,-.274]]}/>
  </>;
}
