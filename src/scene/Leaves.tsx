import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as T from 'three';
import { gesture, leaves, reading } from '../config/journal';
import { usePortfolioStore as store } from '../store/usePortfolioStore';
import { paper } from './journalTexture';

function bend(g: T.PlaneGeometry, progress: number, corner: number) {
  const { position, uv } = g.attributes;
  for (let i=0; i<position.count; i++) {
    const u=uv.getX(i), v=uv.getY(i);
    const angle = Math.PI*progress + Math.sin(progress*Math.PI)*(.47*(.55-u)+.09*(.5-v));
    const curl = corner * Math.pow(u*(1-v),4);
    position.setXYZ(i, u*.72*Math.cos(angle)*(1-curl*.065), (v-.5)*.92+curl*.022,
      .002 + u*.72*Math.sin(angle) + curl*.06);
  }
  position.needsUpdate=true;
  g.computeVertexNormals();
  g.computeBoundingSphere();
}

export function Leaves({ back, tint }: { back: T.Texture; tint: T.Color }) {
  const shade = useRef<T.ShaderMaterial>(null);
  const base = useRef<T.MeshBasicMaterial>(null);
  const leaf = useRef<T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>>(null);
  const reverse = useRef<T.Mesh>(null);

  const textures = useRef(new Map<number,T.Texture>());
  const turn = useRef({ direction:0, amount:0, curl:0 });
  useEffect(() => {
    const cache=textures.current;
    return () => {
      cache.forEach(t => t.dispose());
      cache.clear();
    };
  }, []);

  useFrame((_,dt) => {
    const { activePageIndex: target, displayed, phase, animationsPaused, diaryOpen } = store.getState();
    const mesh = leaf.current!, a=turn.current;
    const shadow=shade.current!.uniforms;
    shadow.strength.value=0;
    base.current!.color.copy(tint);
    mesh.material.color.copy(tint);
    const cache=textures.current;
    const get = (i:number) => {
      if (!cache.has(i)) cache.set(i,paper(i));
      return cache.get(i)!;
    };
    for (const [i,texture] of cache) {
      if (Math.abs(i-displayed)>1) { texture.dispose(); cache.delete(i); }
    }
    const ready = phase==='reading' || phase==='turning';
    const drag = ready && gesture.held && !animationsPaused;
    const wanted = drag ? Math.sign(gesture.drag) : Math.sign(target-displayed);
    if (!a.direction && ready && wanted && leaves[displayed+wanted]) a.direction=wanted;
    const dir = a.direction;
    const next = displayed+dir;
    if (dir) {
      const goal = drag ? T.MathUtils.clamp(gesture.drag*dir,0,.98) : Number(wanted===dir);
      const speed = Math.abs(target-displayed)>1 ? 7 : 1/reading.turn;
      const step = animationsPaused ? 1 : Math.min(dt,.08)*speed;
      a.amount = drag ? goal : a.amount + T.MathUtils.clamp(goal-a.amount,-step,step);
      if (!drag && a.amount===goal) {
        const result=goal ? next : displayed;
        a.direction=a.amount=0;
        base.current!.map=get(result);
        mesh.visible=reverse.current!.visible=false;
        store.setState({ displayed: result, phase: result===target ? 'reading' : 'turning' });
        return;
      }
      if (phase==='reading') store.setState({phase:'turning'});
    }
    a.curl=T.MathUtils.damp(a.curl, ready && diaryOpen && !animationsPaused && !dir ? gesture.hover : 0,14,dt);
    const peek = a.curl>.01 && leaves[displayed+1];
    base.current!.map=get(dir>0 ? next : !dir && peek ? displayed+1 : displayed);
    const turning = !!dir || Math.abs(a.curl)>.01;
    mesh.visible=reverse.current!.visible=turning;
    if (!turning) return;
    const backwards = dir ? dir<0 : a.curl<0;
    mesh.material.map=get(backwards ? Math.max(0,displayed-1) : displayed);
    const p = a.amount;
    const angle = (backwards ? 1-p : p)*Math.PI;
    shadow.edge.value = Math.cos(angle)*.72;
    shadow.strength.value = Math.sin(angle)*.32 + Math.abs(a.curl)*.13;
    mesh.material.color.multiplyScalar(1-Math.sin(angle)*.16);
    bend(mesh.geometry,backwards ? 1-p : p,Math.abs(a.curl));
    reverse.current!.geometry=mesh.geometry;
  });
  return <group position={[-.36,.043,0]} rotation-x={-Math.PI/2}>
    <mesh position-x={.36} receiveShadow>
      <planeGeometry args={[.72,.92]} />
      <meshBasicMaterial ref={base} map={back} toneMapped={false} />
    </mesh>
    {/* A soft moving penumbra follows the edge across both sheets. */}
    <mesh position-z={.001}>
      <planeGeometry args={[1.44,.92]} />
      <shaderMaterial ref={shade} transparent depthWrite={false}
        uniforms={{ edge: { value: 0 }, strength: { value: 0 } }}
        vertexShader={`varying float x;
          void main(){
            x=position.x;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`}
        fragmentShader={`varying float x;
          uniform float edge,strength;
          void main(){
            gl_FragColor=vec4(.16,.08,.035,strength*exp(-abs(x-edge)*6.));
          }`} />
    </mesh>
    <mesh ref={leaf} castShadow visible={false}>
      <planeGeometry args={[.72,.92,32,10]} />
      <meshBasicMaterial map={back} toneMapped={false} />
    </mesh>
    <mesh ref={reverse} visible={false} position-z={-.0005}>
      <meshBasicMaterial color={tint} map={back} side={T.BackSide} toneMapped={false} />
    </mesh>
  </group>;
}