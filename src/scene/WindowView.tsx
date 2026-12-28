import { Ivy } from './window/Ivy';
import { RoundedBox, useTexture } from '@react-three/drei';
import { BoxGeometry, EdgesGeometry } from 'three';
import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { windStrength } from '../config/environment';
import type { SeasonType, TimeOfDay, WeatherType } from '../types/portfolio';
import { WeatherParticles } from './WeatherParticles';
import { CountrysideLandscape } from './window/CountrysideLandscape';
import { Curtain } from './window/Curtain';
import { getPlasterTexture, getWoodTexture } from './window/painterlyTextures';

type Triplet = [number, number, number];

function Rail({ at, size, tint = '#e4ac83' }: { at: Triplet; size: Triplet; tint?: string }) {
  const [x, y, z] = size;
  const vertical = y > x;
  const outline = useMemo(() => {
    const box = new BoxGeometry(Math.max(x,y),Math.min(x,y),z);
    const lines = new EdgesGeometry(box);
    box.dispose();
    return lines;
  }, [x,y,z]);
  useEffect(() => () => outline.dispose(), [outline]);
  return (
    <RoundedBox args={vertical ? [y, x, z] : size} position={at}
      rotation-z={vertical ? Math.PI / 2 : 0} radius={.007} smoothness={2} castShadow receiveShadow>
      <lineSegments geometry={outline}>
        <lineBasicMaterial color="#513729" transparent opacity={.53} />
      </lineSegments>
      <meshStandardMaterial map={getWoodTexture()} color={tint} roughness={.76} />
    </RoundedBox>
  );
}

function Casement({ side, width }: { side: number; width: number }) {
  // Angle each leaf outward, keeping the projected opening clear on narrow screens.
  const length = Math.hypot(.135 * width, .42);
  const inset = Math.min(.052, width * .061);
  return (
    <group position={[side * width, 0, -.01]} rotation-y={-side * Math.atan2(.42, .135 * width)}>
      <group position={[-side * length / 2, 0, 0]}>
        {[-1, 1].map(sign => (
          <group key={sign}>
            <Rail at={[sign * (length - inset) / 2, 0, 0]} size={[inset*1.27, 1.75, .056]} />
            <Rail at={[0, sign * .85, 0]} size={[length - inset * 2, .05, .046]} />
            <Rail at={[0, sign * .28, 0]} size={[length - inset * 2, .027, .036]} />
          </group>
        ))}
        {width > .85 && <Rail at={[0, 0, 0]} size={[.024, 1.65, .035]} />}
        <mesh>
          <planeGeometry args={[length - inset, 1.69]} />
          <meshBasicMaterial color="#307b80" transparent opacity={.2} depthWrite={false} />
        </mesh>
        {[-.57,0,.57].map((y,i)=><group key={y}>
          <mesh position={[side*(length-inset)/2,y,.036]}>
            <cylinderGeometry args={[.014,.014,.103,12]} />
            <meshStandardMaterial color="#664631" />
          </mesh>
          <mesh position={[0,y,.003]}>
            <planeGeometry args={[length-inset*2,.52]}/>
            <shaderMaterial transparent depthWrite={false}
              vertexShader={`varying vec2 st;
                void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
              uniforms={{ offset: {value: i*.14} }}
              fragmentShader={`varying vec2 st;
                uniform float offset;
                void main(){
                  float x=st.x-.54*st.y+offset;
                  float gleam=smoothstep(.22,.23,x)*(1.-smoothstep(.34,.35,x))
                    +smoothstep(.38,.39,x)*(1.-smoothstep(.415,.42,x));
                  gl_FragColor=vec4(1.,.97,.84,.14*gleam);
                }`} />
          </mesh>
        </group>)}
        <mesh position={[-side*(length-inset)/2,-.016,.034]}>
          <boxGeometry args={[inset,.17,.012]} />
          <meshStandardMaterial color="#533e2f"/>
        </mesh>
        <mesh position={[-side * (length - inset) / 2, -.04, .055]} rotation-z={side * .22}>
          <capsuleGeometry args={[.017, .111, 5, 10]} />
          <meshStandardMaterial color="#e0ac55" metalness={.32} roughness={.37} />
        </mesh>
      </group>
    </group>
  );
}

interface WindowViewProps {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  season: SeasonType;
}

export function WindowView({ timeOfDay, weather, season }: WindowViewProps) {
  const aspect = useThree(s => s.size.width / s.size.height);
  const width = .94 * aspect;
  const plant = useTexture('/window/geranium.png');
  const { width: imageWidth, height: imageHeight } = plant.image as HTMLImageElement;
  const potHeight = Math.min(.34, width * .28);
  const wind = windStrength(weather);
  const wall = '#e7bd8d';

  return (
    <group>
      <group position={[0, 1.65, -1.15]}>
        <Rail at={[0, 1.078, .26]} size={[width * 2.38, .027, .027]} />
        <Ivy width={width} wind={wind} season={season} />
        {[-1, 1].map(side => (
          <group key={side}>
            <mesh position={[side * (width + 4.06), 0, -.04]} receiveShadow>
              <boxGeometry args={[8, 9, .13]} />
              <meshStandardMaterial color={wall} map={getPlasterTexture()} />
            </mesh>
            <mesh position={[0, side * 4.44, -.04]} receiveShadow>
              <boxGeometry args={[2 * width + .16, 7, .13]} />
              <meshStandardMaterial color={wall} map={getPlasterTexture()} />
            </mesh>
            <Rail at={[side * (width + .05), 0, 0]} size={[.1, 1.9, .21]} />
            <Rail at={[0, side * .923, 0]} size={[2 * width, .09, .21]} />
            <Rail at={[0, side * .893, .105]} size={[2 * width, .025, .032]} tint="#ffc989" />
            <Rail at={[side*(width+.021),0,.12]} size={[.027,1.82,.048]} tint="#ffe1a1" />
            <Rail at={[0,side*.875,.113]} size={[2*width,.021,.047]} tint="#804636" />
            <Casement side={side} width={width} />
            <Curtain side={side} width={width} wind={wind} />
          </group>
        ))}
        <Rail at={[0, -.936, .102]} size={[2 * width + .32, .08, .36]} />
        <Rail at={[0, -.98, .21]} size={[2 * width + .28, .032, .099]} tint="#c88154" />
        <Rail at={[0,-1.02,.126]} size={[2*width+.23,.062,.198]} tint="#a76346" />
        <mesh position={[width * .64, -.898 + potHeight / 2, .163]} castShadow>
          <planeGeometry args={[potHeight * imageWidth / imageHeight, potHeight]} />
          <meshStandardMaterial map={plant} alphaTest={.43} roughness={1} />
        </mesh>
      </group>
      <CountrysideLandscape timeOfDay={timeOfDay} weather={weather} season={season} />
      <WeatherParticles weather={weather} season={season} />
    </group>
  );
}
