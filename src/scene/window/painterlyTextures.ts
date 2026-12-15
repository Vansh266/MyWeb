import * as THREE from 'three';

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

let cachedWood: THREE.CanvasTexture | null = null;
let cachedLinen: THREE.CanvasTexture | null = null;


/**
 * Generates a warm, hand-painted oak/cedar wood grain texture.
 */
export function getWoodTexture(): THREE.CanvasTexture {
  if (cachedWood) return cachedWood;
  const { canvas, ctx } = makeCanvas(256, 256);
  if (ctx) {
    ctx.fillStyle = '#d69b63';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 90; i++) {
      const y = (i / 90) * 256;
      const shade = i % 3 === 0 ? 'rgba(62, 39, 22, 0.18)' : 'rgba(176, 126, 82, 0.14)';
      ctx.strokeStyle = shade;
      ctx.lineWidth = 1 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) {
        const wave = Math.sin(x * 0.03 + i * 0.7) * 4;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedWood = tex;
  return tex;
}

/**
 * Generates a soft woven linen texture for curtains.
 */
export function getLinenTexture(): THREE.CanvasTexture {
  if (cachedLinen) return cachedLinen;
  const { canvas, ctx } = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = '#faf4e8';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(210, 195, 170, 0.18)';
    for (let x = 0; x < 128; x += 4) {
      ctx.fillRect(x, 0, 1, 128);
    }
    ctx.fillStyle = 'rgba(225, 212, 190, 0.15)';
    for (let y = 0; y < 128; y += 4) {
      ctx.fillRect(0, y, 128, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedLinen = tex;
  return tex;
}
