import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ENVIRONMENT_PALETTES } from '../../config/environment';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { TimeOfDay, WeatherType } from '../../types/portfolio';

interface SkyAndCloudsProps {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
}

const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }
`;

export function SkyAndClouds({ timeOfDay, weather }: SkyAndCloudsProps) {
  const palette = ENVIRONMENT_PALETTES[timeOfDay];
  const animationsPaused = usePortfolioStore((s) => s.animationsPaused);
  const driftRef = useRef(0);
  const lightningRef = useRef(0);
  const nextLightningRef = useRef(4.5);

  const isNight = timeOfDay === 'night';
  const isEvening = timeOfDay === 'evening';
  const isStormy = weather === 'stormy';
  const isOvercast =
    weather === 'cloudy' || weather === 'rainy' || weather === 'stormy';

  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(palette.skyTop) },
      uBottomColor: { value: new THREE.Color(palette.skyBottom) },
      uSunColor: { value: new THREE.Color(palette.sunColor) },
      uSunUv: { value: new THREE.Vector2(0.32, 0.72) },
      uTime: { value: 0 },
      uCoverage: { value: 0.48 },
      uCloudHighlight: { value: new THREE.Color('#fffaf0') },
      uCloudShadow: { value: new THREE.Color('#9dbbe0') },
      uLightning: { value: 0 },
      uIsNight: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const starPositions = useMemo(() => {
    const pts = new Float32Array(130 * 3);
    for (let i = 0; i < 130; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 28;
      pts[i * 3 + 1] = 2.0 + Math.random() * 8.0;
      pts[i * 3 + 2] = -21.5;
    }
    return pts;
  }, []);

  useFrame((_, delta) => {
    if (!animationsPaused) {
      driftRef.current += delta * (isStormy ? 0.045 : 0.015);
    }

    // Subtle, safe lightning pulse in stormy mode (throttled every ~5-8s)
    if (isStormy && !animationsPaused) {
      nextLightningRef.current -= delta;
      if (nextLightningRef.current <= 0) {
        lightningRef.current = 0.55;
        nextLightningRef.current = 4.5 + Math.random() * 4.5;
      }
    }
    lightningRef.current = THREE.MathUtils.lerp(
      lightningRef.current,
      0,
      Math.min(1, delta * 5.5)
    );

    const topTarget = isStormy
      ? new THREE.Color('#1e283b')
      : isOvercast && !isNight
      ? new THREE.Color('#5f7d9c')
      : new THREE.Color(palette.skyTop);
    const botTarget = isStormy
      ? new THREE.Color('#425066')
      : isOvercast && !isNight
      ? new THREE.Color('#c8d5e3')
      : new THREE.Color(palette.skyBottom);

    const highlightTarget = isNight
      ? new THREE.Color('#455a80')
      : isStormy
      ? new THREE.Color('#77869c')
      : isEvening
      ? new THREE.Color('#ffd3a8')
      : isOvercast
      ? new THREE.Color('#dce4ed')
      : new THREE.Color('#fffcf2');

    const shadowTarget = isNight
      ? new THREE.Color('#1a263d')
      : isStormy
      ? new THREE.Color('#3b4659')
      : isEvening
      ? new THREE.Color('#9c708e')
      : isOvercast
      ? new THREE.Color('#95a5b8')
      : new THREE.Color('#a4c1e3');

    const targetCoverage = isStormy
      ? 0.72
      : isOvercast
      ? 0.64
      : weather === 'sunny'
      ? 0.46
      : 0.52;

    skyUniforms.uTopColor.value.lerp(topTarget, 0.08);
    skyUniforms.uBottomColor.value.lerp(botTarget, 0.08);
    skyUniforms.uSunColor.value.lerp(new THREE.Color(palette.sunColor), 0.08);
    skyUniforms.uCloudHighlight.value.lerp(highlightTarget, 0.08);
    skyUniforms.uCloudShadow.value.lerp(shadowTarget, 0.08);
    skyUniforms.uCoverage.value = THREE.MathUtils.lerp(
      skyUniforms.uCoverage.value,
      targetCoverage,
      0.06
    );
    skyUniforms.uTime.value = driftRef.current;
    skyUniforms.uLightning.value = lightningRef.current;
    skyUniforms.uIsNight.value = THREE.MathUtils.lerp(
      skyUniforms.uIsNight.value,
      isNight ? 1 : 0,
      0.08
    );
  });

  return (
    <group>
      {/* Painterly Atmospheric Sky + Cumulus Clouds */}
      <mesh position={[0, 3.2, -23]}>
        <planeGeometry args={[48, 26]} />
        <shaderMaterial
          uniforms={skyUniforms}
          vertexShader={/* glsl */ `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={/* glsl */ `
            uniform vec3 uTopColor;
            uniform vec3 uBottomColor;
            uniform vec3 uSunColor;
            uniform vec2 uSunUv;
            uniform float uTime;
            uniform float uCoverage;
            uniform vec3 uCloudHighlight;
            uniform vec3 uCloudShadow;
            uniform float uLightning;
            uniform float uIsNight;
            varying vec2 vUv;

            ${NOISE_GLSL}

            void main() {
              // 1. Rich multi-stop sky gradient
              float h = smoothstep(0.12, 0.95, vUv.y);
              vec3 sky = mix(uBottomColor, uTopColor, h);

              // 2. Soft sun/moon atmospheric glow
              float sunDist = distance(vUv * vec2(1.6, 1.0), uSunUv * vec2(1.6, 1.0));
              float halo = exp(-sunDist * 4.2) * (1.0 - uIsNight * 0.55);
              sky += uSunColor * halo * 0.42;

              // 3. Towering Ghibli-style cumulus clouds via FBM
              vec2 cloudUv = vec2(vUv.x * 3.4 - uTime, vUv.y * 2.2);
              float baseShape = fbm(cloudUv + vec2(1.7, 0.4));
              float detail = fbm(cloudUv * 2.6 + vec2(uTime * 0.4, 3.1));
              float billow = baseShape * 0.72 + detail * 0.28;

              // Keep clouds above the horizon and billowing upward
              float horizonMask = smoothstep(0.24, 0.48, vUv.y) * smoothstep(0.98, 0.68, vUv.y);
              float cloudMask = smoothstep(1.0 - uCoverage, 1.0 - uCoverage + 0.18, billow * (0.65 + 0.5 * horizonMask));
              cloudMask *= smoothstep(0.20, 0.36, vUv.y);

              // Directional painterly shading inside the cloud volume
              float lightSample = fbm(cloudUv + vec2(-0.08, 0.11));
              float litFactor = smoothstep(0.32, 0.72, (billow - lightSample) * 2.4 + vUv.y * 0.65);
              vec3 cloudColor = mix(uCloudShadow, uCloudHighlight, litFactor);

              // Warm horizon rim on clouds
              cloudColor = mix(cloudColor, uBottomColor * 1.05, (1.0 - smoothstep(0.25, 0.55, vUv.y)) * 0.25);

              vec3 finalColor = mix(sky, cloudColor, cloudMask * 0.94);

              // Occasional storm flash
              finalColor += vec3(0.75, 0.85, 1.0) * uLightning * (0.35 + 0.65 * cloudMask);

              gl_FragColor = vec4(finalColor, 1.0);
            }
          `}
        />
      </mesh>

      {/* Sun or Moon Disc */}
      {!isStormy && (
        <mesh position={[-4.2, 4.9, -21.8]}>
          <sphereGeometry args={[0.58, 24, 24]} />
          <meshBasicMaterial color={isNight ? '#eef4ff' : palette.sunColor} />
        </mesh>
      )}

      {/* Night Stars */}
      {isNight && !isOvercast && (
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[starPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial color="#ffffff" size={0.08} sizeAttenuation />
        </points>
      )}
    </group>
  );
}
