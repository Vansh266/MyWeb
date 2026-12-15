import { useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { SeasonType, TimeOfDay, WeatherType } from '../../types/portfolio';
import { SkyAndClouds } from './SkyAndClouds';

interface VistaProps {
  timeOfDay: TimeOfDay;
  season: SeasonType;
  weather: WeatherType;
}

const daylight = { morning: '#fff0d8', afternoon: '#ffffff', evening: '#ffab8a', night: '#355187' };
const overcast = { sunny: 0, cloudy: 0.38, rainy: 0.64, stormy: 0.85, snowy: 0.45 };
const foliage = { spring: '#efffc4', summer: '#ffffff', autumn: '#ff9b44', winter: '#cce0f6' };

export function CountrysideLandscape({ timeOfDay, season, weather }: VistaProps) {
  const map = useTexture('/window/meadow.jpg', texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  });
  const aspect = useThree(s => s.size.width / s.size.height);
  const paused = usePortfolioStore(s => s.animationsPaused);
  const material = useRef<THREE.ShaderMaterial>(null);
  const stormTime = useRef(0);
  const targets = useMemo(() => ({
    light: new THREE.Color(daylight[timeOfDay]),
    leaves: new THREE.Color(foliage[season]),
    haze: overcast[weather],
  }), [timeOfDay, season, weather]);
  const uniforms = useMemo(() => ({
    painting: { value: map },
    lightTint: { value: new THREE.Color() },
    leafTint: { value: new THREE.Color() },
    haze: { value: 0 },
    lightning: { value: 0 },
  }), [map]);

  useFrame((_, delta) => {
    const u = material.current!.uniforms;
    const fade = paused ? 1 : 1 - Math.exp(-delta * 4);
    u.lightTint.value.lerp(targets.light, fade);
    u.leafTint.value.lerp(targets.leaves, fade);
    u.haze.value = THREE.MathUtils.lerp(u.haze.value, targets.haze, fade);
    // A single soft pulse in the clouds, disabled with reduced motion.
    stormTime.current = weather === 'stormy' && !paused
      ? (stormTime.current + Math.min(delta, .1)) % 8 : 0;
    u.lightning.value = .085 * Math.exp(-12 * (stormTime.current - 5) ** 2);
  });

  // Cover the aperture with overscan for pointer movement and the glide to the desk.
  const image = map.image as HTMLImageElement;
  const ratio = image.width / image.height;
  const height = 14.5 * Math.max(1, aspect / ratio);
  return (
    <group>
      <mesh position={[0, 1.65 + (height - 14.5) * 0.18, -14]}>
        <planeGeometry args={[height * ratio, height]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={`
            varying vec2 st;
            void main() {
              st = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
          `}
          fragmentShader={`
            uniform sampler2D painting;
            uniform vec3 lightTint, leafTint;
            uniform float haze, lightning;
            varying vec2 st;
            void main() {
              vec3 c = texture2D(painting, st).rgb;
              float green = smoothstep(.01, .18, c.g - c.b);
              c = mix(c, (c + vec3(c.g * (1. - leafTint.g), 0., 0.)) * leafTint, green);
              float luma = dot(c, vec3(.21, .72, .07));
              c = mix(c, vec3(.38, .49, .62) * (luma * .68 + .1), haze);
              c *= lightTint;
              c += lightning * smoothstep(.38, .72, st.y) * luma;
              gl_FragColor = vec4(c, 1.);
              #include <colorspace_fragment>
            }
          `}
        />
      </mesh>
      <SkyAndClouds timeOfDay={timeOfDay} weather={weather} />
    </group>
  );
}
