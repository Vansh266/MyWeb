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
  const { canvas, ctx } = makeCanvas(1024,512);
  if (ctx) {
    const wash=ctx.createLinearGradient(0,0,120,512);
    wash.addColorStop(0,'#dbad81');
    wash.addColorStop(.38,'#facc98');
    wash.addColorStop(1,'#e4a877');
    ctx.fillStyle=wash;
    ctx.fillRect(0,0,1024,512);
    for (let i=0;i<600;i++) {
      const y=(i*71.371)%512;
      const x0=(i*138.11)%1310-300;
      ctx.strokeStyle=i%4 ? '#77341414' : '#fff1b62b';
      ctx.lineWidth=.5+i%5*.41;
      ctx.beginPath();
      for(let x=x0;x<x0+72+i%29*12;x+=9) {
        ctx.lineTo(x,y+Math.sin(x*.009+y*.11)*3+Math.sin(x*.042+y*.09));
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

    ctx.fillStyle='#9b5039';
    ctx.fillRect(6,0,2,128);
    ctx.fillRect(120,0,2,128);
    ctx.fillStyle='#c59560';
    ctx.fillRect(10,0,1,128);
    ctx.fillRect(117,0,1,128);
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

let plaster: THREE.CanvasTexture | undefined;

export function getPlasterTexture() {
  if (plaster) return plaster;
  const {canvas,ctx}=makeCanvas(512,512);
  if(ctx){
    ctx.fillStyle='#fff9ec';
    ctx.fillRect(0,0,512,512);
    // Short irregular strokes, with a fixed seed so the wall stays still on resize.
    const random=THREE.MathUtils.seededRandom;
    random(110);
    for(let i=0;i<26000;i++) {
      const x=random()*512, y=random()*512;
      ctx.fillStyle=i%2?'#bd8b6219':'#8752360e';
      ctx.fillRect(x,y,1+random()*6,1+random()*1.2);
    }
  }
  plaster=new THREE.CanvasTexture(canvas);
  plaster.wrapS=plaster.wrapT=THREE.RepeatWrapping;
  plaster.repeat.set(4,4);
  plaster.colorSpace=THREE.SRGBColorSpace;
  return plaster;
}
