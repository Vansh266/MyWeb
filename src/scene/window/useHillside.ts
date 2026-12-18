import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { stageProgress, timeline } from '../../config/cameraTimeline';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import type { TimeOfDay, SeasonType, WeatherType } from '../../types/portfolio';

export interface VistaProps {
  timeOfDay: TimeOfDay;
  season: SeasonType;
  weather: WeatherType;
}

const daylight = { morning: '#fff3db', afternoon: '#ffffff', evening: '#ffa080', night: '#5272a5' };
const overcast = { sunny: 0, cloudy: .38, rainy: .64, stormy: .85, snowy: .45 };
const foliage = { spring: '#faffdf', summer: '#ffffff', autumn: '#ff9844', winter: '#f8fdff' };

// One decoded frame and one lighting state for the terrain and every cloud bank.
export function useHillside({ timeOfDay, season, weather }: VistaProps) {
  const poster = useTexture('/window/hillside.jpg');
  const paused = usePortfolioStore(s => s.animationsPaused);
  const atDesk = usePortfolioStore(s => stageProgress(s.scrollProgress) >= timeline.desk);
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<THREE.VideoTexture>(null);
  const uniforms = useMemo(() => ({
    painting: { value: poster as THREE.Texture },
    lightTint: { value: new THREE.Color() },
    leafTint: { value: new THREE.Color() },
    haze: { value: 0 }, lightning: { value: 0 }, night: { value: 0 },
  }), [poster]);

  useEffect(() => {
    const clip = document.createElement('video');
    video.current = clip;
    clip.loop = clip.muted = clip.playsInline = true;
    clip.preload = 'auto';
    const map = new THREE.VideoTexture(clip);
    // The shader reads the original encoded RGB for keying the cloud edges.
    map.colorSpace = THREE.NoColorSpace;
    clip.onloadeddata = () => { frame.current = map; };
    clip.onerror = () => { frame.current = null; };
    clip.src = '/window/hillside.mp4';
    return () => {
      clip.onloadeddata = clip.onerror = null;
      clip.pause();
      map.dispose();
      clip.removeAttribute('src');
      clip.load();
      frame.current = null;
      video.current = null;
    };
  }, []);

  useEffect(() => {
    const clip = video.current!;
    clip.playbackRate = weather === 'stormy' ? 1.45 : weather === 'rainy' ? 1.2 : 1;
    const play = () => {
      if (paused || atDesk || document.hidden) clip.pause();
      else void clip.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    };
    play();
    document.addEventListener('visibilitychange', play);
    window.addEventListener('pointerdown', play);
    return () => {
      document.removeEventListener('visibilitychange', play);
      window.removeEventListener('pointerdown', play);
    };
  }, [atDesk, paused, weather]);

  const targets = useMemo(() => ({
    light: new THREE.Color(daylight[timeOfDay]),
    leaves: new THREE.Color(foliage[season]),
  }), [timeOfDay, season]);
  const live = useRef(uniforms);
  const ready = useRef(false);
  const storm = useRef(0);
  useFrame((_, delta) => {
    const u = live.current;
    u.painting.value = frame.current ?? poster;
    const fade = paused || !ready.current ? 1 : 1 - Math.exp(-delta * 4);
    ready.current = true;
    u.lightTint.value.lerp(targets.light, fade);
    u.leafTint.value.lerp(targets.leaves, fade);
    u.haze.value = THREE.MathUtils.lerp(u.haze.value, overcast[weather], fade);
    u.night.value = THREE.MathUtils.lerp(u.night.value, Number(timeOfDay==='night'), fade);
    storm.current = weather==='stormy' && !paused ? (storm.current + Math.min(delta,.1))%8 : 0;
    u.lightning.value = .085 * Math.exp(-12 * (storm.current - 5) ** 2);
  }, -1);
  return uniforms;
}

export const hillsideLight = `
  uniform sampler2D painting;
  uniform vec3 lightTint, leafTint;
  uniform float haze, lightning, night;
  vec3 illuminate(vec3 rgb) {
    vec3 c = sRGBTransferEOTF(vec4(rgb,1.)).rgb;
    float luma = dot(c, vec3(.21,.72,.07));
    c = mix(c, vec3(.38,.49,.62) * (luma*.68+.1), haze);
    return c * lightTint + lightning*luma;
  }
`;
