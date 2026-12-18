import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Group, MathUtils, ShaderMaterial } from 'three';
import { timeline } from '../config/cameraTimeline';
import { windStrength } from '../config/environment';
import { usePortfolioStore } from '../store/usePortfolioStore';
import type { WeatherType } from '../types/portfolio';
import { hillsideLight, type useHillside } from './window/useHillside';

// Depth, lateral and vertical offsets, height and roll in the starting frustum.
const banks = [
  [1.05,-.24,-.018,.94,-.09], [1.42,.38,-.15,.84,.14],
  [1.87,-.52,.49,.69,.22], [2.28,.61,.46,.72,-.14],
  [2.9,-.53,-.07,.66,-.22], [3.34,.6,-.12,.71,.24],
  [4.22,-.05,-.22,.83,-.08],
];

export function CloudIntro({ uniforms, weather }: {
  uniforms: ReturnType<typeof useHillside>; weather: WeatherType;
}) {
  const aspect = useThree(s => s.size.width / s.size.height);
  const group = useRef<Group>(null);
  const elapsed = useRef(0);
  const width = Math.max(1,aspect/1.65);
  const spread = Math.max(.6,aspect/1.78);
  const material = useMemo(() => new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      ${hillsideLight}
      varying vec2 st;
      void main(){
        // The teal sky has almost no red. Use that contrast to retain the
        // moving brush edges of the left cloud without importing the hillside.
        float x = mix(.084,.56,st.x);
        float drop = (1.-st.y)*.39;
        float limit = .17+x*.50;
        drop -= 1.24*max(drop-limit,0.);
        vec3 rgb=texture2D(painting,vec2(x,1.-drop)).rgb;
        float edge=smoothstep(.055,.88,rgb.r);
        float mask=smoothstep(0.,.18,st.x)*smoothstep(0.,.2,1.-st.x)
          *smoothstep(0.,.24,st.y)*smoothstep(0.,.045,1.-st.y);
        vec3 cloud=mix(vec3(.76,.89,.91),rgb,smoothstep(.36,.91,rgb.r));
        gl_FragColor=vec4(illuminate(cloud),edge*mask);
        #include <colorspace_fragment>
      }`,
  }), [uniforms]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ camera }, delta) => {
    const root = group.current!;
    root.visible = camera.userData.stage==='cloud-intro' || camera.userData.stage==='cloud-traversal';
    if (!root.visible) return;
    if (!usePortfolioStore.getState().animationsPaused) elapsed.current += Math.min(delta,.06)*windStrength(weather);
    const t=elapsed.current;
    root.children.forEach((mesh,i) => {
      const [depth,x,y]=banks[i];
      mesh.visible = camera.position.z > mesh.position.z+.11 && !(aspect<.75 && i===1);
      if (!mesh.visible) return;
      const pass=MathUtils.smoothstep(timeline.cloudStart-camera.position.z,depth*.26,depth);
      const drift=.026*Math.sin(t*(.26+i*.025)+i*2);
      mesh.position.x=depth*(x*spread+drift+Math.sign(x)*pass*.51*width);
      mesh.position.y=1.65+depth*(y+.016*Math.sin(t*.38+i)+Math.sign(y)*pass*.39);
    });
  });
  return <group ref={group}>
    {banks.map(([depth,x,y,size,angle],i) => (
      <mesh key={depth} position-z={timeline.cloudStart-depth} rotation-z={angle}
        scale-x={x>0 ? -1 : 1} scale-y={y>0 ? -1 : 1}
        material={material} renderOrder={10-i}>
        <planeGeometry args={[depth*size*width*1.94,depth*size]} />
      </mesh>
    ))}
  </group>;
}
