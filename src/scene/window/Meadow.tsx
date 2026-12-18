import { terrain } from './terrain';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as T from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';

export function Meadow({ width, height, wind, tint, winter }: {
  width: number; height: number; wind: number; tint: T.Color; winter: boolean;
}) {
  const ref = useRef<T.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ t: { value: 0 }, wind: { value: 1 }, tint: { value: new T.Color() } }), []);
  const geometry = useMemo(() => {
    const geom = new T.InstancedBufferGeometry();
    const blade = new T.PlaneGeometry(1, 1, 1, 4);
    geom.setIndex(blade.index);
    geom.setAttribute('position', blade.attributes.position);
    geom.setAttribute('uv', blade.attributes.uv);
    const roots = [], traits = [];
    let seed = 903;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const narrow = window.innerWidth < 700;
    for (let i = 0; i < (narrow ? 480 : 1250); i++) {
      const u = .5 + (rand() - .5) * (narrow ? .5 : .96);
      const v = .025 + rand() * .22;
      const flower = !winter && rand() < .23;
      for (let j = 0; j < 6; j++) {
        const root = terrain(u + .013 * rand(), v + rand() * .014, width, height);
        roots.push(root.x, root.y - .012, root.z);
        traits.push((.09 + rand() * .24) * (winter ? .52 : 1), rand() - .5, flower && j < 2 ? 1 : 0, rand());
      }
    }
    geom.setAttribute('root', new T.InstancedBufferAttribute(new Float32Array(roots), 3));
    geom.setAttribute('traits', new T.InstancedBufferAttribute(new Float32Array(traits), 4));
    return geom;
  }, [width, height, winter]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, dt) => {
    const u = ref.current!.uniforms;
    const paused = usePortfolioStore.getState().animationsPaused;
    if (!paused) u.t.value += Math.min(dt,.08);
    u.wind.value = wind;
    u.tint.value.lerp(tint, paused || !ref.current!.userData.ready ? 1 : 1 - Math.exp(-4 * dt));
    ref.current!.userData.ready = true;
  });
  return <mesh geometry={geometry} frustumCulled={false}>
    <shaderMaterial ref={ref} uniforms={uniforms} side={T.DoubleSide}
      vertexShader={`
        attribute vec3 root;
        attribute vec4 traits;
        uniform float t, wind;
        varying vec2 st, kind;
        void main(){
          st = uv;
          kind = traits.zw;
          float breeze = sin(1.7*t-root.x*1.6+root.z) + .38*sin(t*(2.+traits.w)+root.x*3.);
          vec3 p = root;
          p.y += uv.y * traits.x;
          p.x += traits.x * (position.x * mix(.12,.39,traits.z) +
            uv.y*uv.y*(traits.y + .14 * wind * breeze));
          gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
        }`}
      fragmentShader={`
        varying vec2 st, kind;
        uniform vec3 tint;
        void main(){
          vec3 c = mix(vec3(.11,.21,.045),vec3(.68,.74,.13),kind.y*.66+.34*st.y);
          if(kind.x>.5 && st.y>.65){
            vec2 d = (st-vec2(.5,.82))*vec2(1.,2.7);
            if(length(d)>.35+.1*cos(5.*atan(d.y,d.x))) discard;
            c = length(d)<.16 || kind.y<.28 ? vec3(1.,.62,.055) : vec3(1.,.97,.79);
          } else if(abs(st.x-.5)>mix(.49*(1.-st.y),.05,kind.x)) discard;
          gl_FragColor=vec4(c*tint,1.);
          #include <colorspace_fragment>
        }`} />
  </mesh>;
}