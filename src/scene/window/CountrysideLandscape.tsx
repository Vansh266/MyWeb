import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CloudIntro } from '../CloudIntro';
import { SkyAndClouds } from './SkyAndClouds';
import { hillsideLight, useHillside, type VistaProps } from './useHillside';

export function CountrysideLandscape(props: VistaProps) {
  const painting = useRef<THREE.Mesh>(null);
  const uniforms = useHillside(props);
  const aspect = useThree(s => s.size.width / s.size.height);
  const surface = useMemo(() => {
    const ratio = 1858 / 1016;
    const height = 38.4 * Math.max(1, aspect / ratio);
    const width = height * ratio;
    // Pan the crop toward the cottage as the opening gets narrower.
    const center = .316 + .184 * THREE.MathUtils.smoothstep(aspect, .5, ratio);
    const g = new THREE.PlaneGeometry(1, 1, 96, 96);
    const { position, uv } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      // Project through the window onto a slope below the diagonal skyline.
      // Keep the roof and the skyline on the far plane to avoid stretching.
      const belowRidge = .71 - .53 * u - v;
      const d = 40 - 25 * THREE.MathUtils.smoothstep(belowRidge, 0, .48);
      position.setXYZ(i, (u-center)*width*d/40, 1.65+(v-.5)*height*d/40, .95-d);
    }
    return g;
  }, [aspect]);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms,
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
        vec3 rgb = texture2D(painting,st).rgb;
        vec3 c = illuminate(rgb);
        float grass = smoothstep(.04,.28,rgb.g-max(rgb.r,rgb.b));
        c = mix(c, (c+vec3(c.g*(1.-leafTint.g),0.,0.))*leafTint, grass);
        if (night > .001) {
          vec2 cell=st*vec2(340.,186.);
          float seed=fract(sin(dot(floor(cell),vec2(43.12,73.38)))*16542.);
          float star=(1.-smoothstep(.02,.23,length(fract(cell)-.5)))*step(.987,seed);
          c+=vec3(.72,.85,1.)*star*night*(1.-haze)*(1.-smoothstep(.1,.34,rgb.r))*smoothstep(.55,.72,st.y);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }), [uniforms]);
  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => material.dispose(), [material]);
  // Offset the distant slope slightly as the viewer moves left, keeping grass
  // in view below the clouds through the narrower slice of the window.
  useFrame(({camera})=>{
    const offset=THREE.MathUtils.smoothstep(-camera.position.x,.12,1.14+.94*aspect);
    painting.current!.position.y=offset*3.8;
  });
  return (
    <group>
      <mesh ref={painting} geometry={surface} material={material} />
      <CloudIntro uniforms={uniforms} weather={props.weather} />
      <SkyAndClouds timeOfDay={props.timeOfDay} weather={props.weather} />
    </group>
  );
}
