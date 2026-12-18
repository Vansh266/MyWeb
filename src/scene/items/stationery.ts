import { CanvasTexture, SRGBColorSpace } from 'three';
import { useEffect } from 'react';

type Pen = CanvasRenderingContext2D;

function surface(w: number, h: number, draw: (c: Pen) => void) {
  const canvas=document.createElement('canvas');
  canvas.width=w;
  canvas.height=h;
  draw(canvas.getContext('2d')!);
  const map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function usePrint(map: CanvasTexture) {
  useEffect(()=>()=>map.dispose(),[map]);
  return map;
}

export function bookCloth() {
  return surface(760,980,c=>{
    const cloth=c.createLinearGradient(0,0,760,900);
    cloth.addColorStop(0,'#2d655b');
    cloth.addColorStop(1,'#123940');
    c.fillStyle=cloth;
    c.fillRect(0,0,760,980);
    c.fillStyle='#fcf5bd11';
    for(let i=0;i<980;i+=4){
      c.fillRect(i,0,1,980);
      c.fillRect(0,i,760,1);
    }
    c.fillStyle='#0e3035';
    c.fillRect(45,0,12,980);
    c.fillStyle='#87b894';
    c.fillRect(58,0,3,980);
    c.strokeStyle='#f2ce87';
    c.lineWidth=4;
    c.strokeRect(82,36,642,908);
    c.setLineDash([8,7]);
    c.lineWidth=2;
    c.strokeRect(96,50,614,880);
    c.setLineDash([]);
    c.fillStyle='#f9e6ae';
    c.textAlign='center';
    c.font='italic 100px Georgia';
    c.fillText('Vansh’s Diary',402,266,565);
    c.lineWidth=7;
    c.strokeRect(138,351,528,293);
    c.font='bold 25px Georgia';
    c.fillText('F I E L D   N O T E S',402,804);
    c.fillText('—  ✦  —',402,875);
    for(const x of [125,675]){
      for (const y of [83,893]){
        c.beginPath();
        c.ellipse(x,y,9,16,x===125 ? -.65:.65,0,Math.PI*2);
        c.fill();
      }
    }
  });
}

export function almanac(year: number, month: number, day: number) {
  return surface(560,410,c=>{
    c.fillStyle='#fff3d4'; c.fillRect(0,0,560,410);
    c.fillStyle='#a94a30'; c.fillRect(0,0,560,110);
    c.fillStyle='#fff7de'; c.textAlign='center'; c.font='bold 55px Georgia';
    c.fillText(new Date(year,month,1).toLocaleString('en-US',{month:'long',year:'numeric'}),280,85);
    c.font='bold 28px Georgia';
    c.fillStyle='#82432e';
    [...'SMTWTFS'].forEach((s,i)=>c.fillText(s,48+77*i,149));
    const start=new Date(year,month,1).getDay();
    const end=new Date(year,month+1,0).getDate();
    for(let n=1;n<=end;n++){
      const slot=start+n-1;
      const x=48+77*(slot%7),y=189+40*Math.floor(slot/7);
      if(n===day){
        c.beginPath(); c.arc(x,y-10,21,0,Math.PI*2);
        c.fillStyle='#c65434'; c.fill();
      }
      c.fillStyle=n===day?'#ffffff':'#372d2c';
      c.fillText(String(n),x,y);
    }
  });
}

export function keyboard() {
  return surface(1120,420,c=>{
    c.fillStyle='#4a4743'; c.fillRect(0,0,1120,420);
    const rows=['1234567890-=','QWERTYUIOP[]',"ASDFGHJKL;'",'ZXCVBNM,./'];
    const key=(x:number,y:number,w:number,text:string)=>{
      c.fillStyle='#17181a';
      c.beginPath(); c.roundRect(x,y,w,72,8); c.fill();
      c.fillStyle='#34343a';
      c.beginPath(); c.roundRect(x+2,y+1,w-4,63,7); c.fill();
      c.fillStyle='#f5e5cd'; c.font='21px sans-serif'; c.textAlign='center';
      c.fillText(text,x+w/2,y+39);
    };
    rows.forEach((row,i)=>{
      const start=82+i*28,y=8+81*i;
      key(8,y,start-14,['~','tab','caps','shift'][i]);
      [...row].forEach((k,j)=>key(start+j*75,y,69,k));
      const x=start+row.length*75;
      key(x,y,1112-x,['delete','\\','enter','shift'][i]);
    });
    ['fn','ctrl','alt','cmd','','cmd','alt','‹','›'].forEach((s,i)=>{
      key(8+i*84+(i>4?354:0),333,i===4?432:78,s);
    });
  });
}

export function glass() {
  return surface(850,480,c=>{
    const tint=c.createLinearGradient(0,0,850,450);
    tint.addColorStop(0,'#494341'); tint.addColorStop(.65,'#1f242b'); tint.addColorStop(1,'#101a20');
    c.fillStyle=tint; c.fillRect(0,0,850,480);
    c.transform(1,0,-.42,1,0,0);
    c.fillStyle='#ffeaba18';
    c.fillRect(181,0,164,480);
    c.fillRect(366,0,38,480);
  });
}
