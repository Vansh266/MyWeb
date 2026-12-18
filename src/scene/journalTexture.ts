import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { leaves } from '../config/journal';

const ink = '#422d23', rust = '#95442b', green = '#44634e';
type Pen = CanvasRenderingContext2D;

function sprig(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x,y);
  c.strokeStyle = '#68503a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0,0);
  c.quadraticCurveTo(85,-65,108,-166);
  c.stroke();
  for (let i=0; i<7; i++) {
    c.save();
    c.translate(i*15, -i*14-i*i*1.4);
    c.rotate(i%2 ? -.2 : -1.64);
    c.fillStyle = ['#929c46','#69845e','#b5b35a'][i%3];
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(25,-26,64,-4);
    c.quadraticCurveTo(25,16,0,0);
    c.fill();
    c.lineWidth = 1;
    c.stroke();
    c.restore();
  }
  c.restore();
}

function illustration(c: Pen, i: number) {
  c.save();
  c.translate(450,425);
  // Uneven washes of sky and overlapping ridges.
  for (let layer=0; layer<4; layer++) {
    c.fillStyle = ['#95c8dc','#f8db94','#668e88','#97a653'][layer];
    for (let k=0;k<72;k++) {
      const x = (k-36)*9;
      c.globalAlpha = .16;
      c.beginPath();
      c.ellipse(x, -92+layer*57+25*Math.cos(x*.012+i+layer)+9*Math.sin(k*9), 58, 62+13*Math.sin(k*4), -.25, 0, Math.PI*2);
      c.fill();
    }
  }
  c.globalAlpha = 1;
  c.strokeStyle = ink;
  c.lineWidth = 5;
  c.lineJoin = 'round';
  const path = [
    'M-136 80V-23L-12 -104L128 -23V80Z M-136 -23H128 M-12 -104L-74 -23V80 M-42 80V18H0V80 M34 6H88V47H34Z',
    'M-124 88H124V22H-124Z M-90 22V-32H90V22 M-118 -32L-22 -68H22L118 -32Z M-147 22L-76 -8H76L147 22Z M0 -68V-112',
    'M0 -106L110 -65Q103 55 0 111Q-103 55 -110 -65Z M-48 -4L-12 35L56 -40',
    'M-135 -52H135V95H-135Z M-135 -52L125 -113L132 -81L-135 -19Z M-24 7L36 38L-24 68Z',
    'M-122 -86H100V69H-122Z M-122 -46H100 M100 53L155 107',
  ][i-1];
  c.fillStyle = '#fff1c9';
  c.fill(new Path2D(path), 'evenodd');
  c.stroke(new Path2D(path));
  if (i === 5) {
    c.beginPath();
    c.arc(58,13,58,0,Math.PI*2);
    c.fillStyle = '#c5dfdd';
    c.fill();
    c.stroke();
  }
  c.restore();
  sprig(c,656,605);
}

export function paper(index: number, mirror = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1150;
  const c = canvas.getContext('2d')!;
  if (mirror) { c.translate(900,0); c.scale(-1,1); }
  const wash = c.createLinearGradient(index ? 0 : 900,0,index ? 900 : 0,0);
  wash.addColorStop(0,'#bc9b76');
  wash.addColorStop(.07,'#f8e8c9');
  wash.addColorStop(.32,'#fff4dc');
  wash.addColorStop(1,'#fbeacb');
  c.fillStyle = wash;
  c.fillRect(0,0,900,1150);
  c.fillStyle = '#90522112';
  for (let n=0;n<23000;n++) c.fillRect(n*79.77%900,(n*n*.844)%1150,2,2);
  const print = (text: string, x: number, y: number, font: string, color=ink, max=750) => {
    c.fillStyle=color;
    c.font=font;
    c.fillText(text,x,y,max);
  };
  const page = leaves[index];
  print(index ? (index <= 7 ? 'M Y   W O R K' : 'F I E L D   N O T E S') : 'V A N S H   /   J O U R N A L', 83,94,'bold 26px Georgia',rust);
  print(page.title,80,198,'italic 84px Georgia',ink,738);
  c.fillStyle='#b69268';
  c.fillRect(80,235,740,2);
  if (!index) {
    sprig(c,668,211);
    leaves.slice(1).forEach((leaf,k) => {
      const y=313+k*68;
      print(String(k+1).padStart(2,'0'),82,y,'italic 32px Georgia',rust);
      print(leaf.title,154,y,'41px Georgia',ink,570);
      print(String(2*k+3),763,y,'italic 34px Georgia',green);
    });
    print('‹   Back',80,1092,'italic 36px Georgia',rust);
  } else {
    if (page.sketch) illustration(c,index);
    else sprig(c,658,230);
    let y=page.sketch ? 695 : 310;
    const size = page.sketch ? 46 : 36;
    page.paragraphs.forEach((paragraph,k) => {
      const font = (k%2 && index !== leaves.length-1 ? 'italic ' : '') + size + 'px Georgia';
      c.font=font;
      let line='';
      for (const word of paragraph.split(' ')) {
        if (c.measureText(line+word).width>730) {
          print(line,86,y,font);
          y+=size*1.25;
          line='';
        }
        line+=word+' ';
      }
      print(line,86,y,font);
      y+=size*1.25+24;
    });
    if (page.sketch) print(page.sketch,84,957,'italic 36px Georgia',green,740);
    page.links?.forEach((l,k) => print(l.label+' ↗',85+250*k,987,'bold 36px Georgia',rust,224));
    print('—  '+(index*2+1)+'  —',382,1092,'32px Georgia',green);
    if (index<leaves.length-1) print('Next   ›',692,1092,'italic 36px Georgia',rust);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export function usePaper(index: number, mirror=false) {
  const texture = useMemo(() => paper(index, mirror), [index, mirror]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
