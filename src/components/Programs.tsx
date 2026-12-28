import { useRef, useState, type PointerEvent } from 'react';
import { PORTFOLIO_OWNER as owner } from '../config/portfolio';
import { projects, profile, resumeUrl } from '../config/resume';
import { announce, apps, readLocal, saveLocal, type AppName } from '../store/useStudio';

export function Profile({summary=false}:{summary?:boolean}){
  return <article className="profile">
    <h2>{owner.greeting}</h2>
    <p>{owner.role}</p>
    <a href={resumeUrl} download="Vansh-resume.txt">Download résumé</a>
    {summary && <><h3>Projects</h3><Projects/></>}
    {profile.map(page=><section key={page.title}>
      <h3>{page.title}</h3>
      {page.paragraphs.map((text,i)=><p key={i}>{text}</p>)}
    </section>)}
    <a href={'mailto:'+owner.email}>{owner.email}</a>
  </article>;
}

function Projects(){
  const [selected,select]=useState(0);
  const item=projects[selected];
  return <div className="explorer">
    <nav>{projects.map((project,i)=><button key={project.title} aria-pressed={i===selected} onClick={()=>select(i)}>{project.title}</button>)}</nav>
    <article>
      <img src={item.sketch?'/desk/ideas.jpg':'/window/hillside.jpg'} alt=""/>
      <h3>{item.title}</h3>
      {item.paragraphs.map((p,i)=><p key={i}>{p}</p>)}
      <small>{item.sketch}</small>
    </article>
  </div>;
}

function Paint(){
  const ref=useRef<HTMLCanvasElement>(null);
  const [color,pick]=useState('#255d58');
  const pen=useRef<[number,number] | null>(null);
  function draw(e:PointerEvent<HTMLCanvasElement>){
    const el=e.currentTarget, ctx=el.getContext('2d')!;
    const rect=el.getBoundingClientRect();
    const x=(e.clientX-rect.left)*el.width/rect.width, y=(e.clientY-rect.top)*el.height/rect.height;
    if(!pen.current) return;
    ctx.beginPath(); ctx.moveTo(...pen.current); ctx.lineTo(x,y);
    ctx.strokeStyle=color; ctx.lineWidth=7; ctx.lineCap='round';ctx.stroke();
    pen.current=[x,y];
  }
  return <>
    <div className="palette">
      {['#255d58','#42322a','#c95137','#eba83f','#80a54b','#4a89ab','#fff'].map(c=><button aria-label={'Paint '+c} key={c} aria-pressed={color===c} style={{background:c}} onClick={()=>pick(c)}/>)}
      <button onClick={()=>ref.current!.getContext('2d')!.clearRect(0,0,800,480)}>Clear</button>
      <button onClick={()=>{
        const canvas=ref.current!;
        const ctx=canvas.getContext('2d')!;
        ctx.save();ctx.globalCompositeOperation='destination-over';
        ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();
        const a=document.createElement('a'); a.download='sketch.png';a.href=canvas.toDataURL();a.click();
      }}>Save</button>
    </div>
    <canvas ref={ref} width="800" height="480" onPointerDown={e=>{
      e.currentTarget.setPointerCapture(e.pointerId);
      const rect=e.currentTarget.getBoundingClientRect();
      pen.current=[(e.clientX-rect.left)*800/rect.width,(e.clientY-rect.top)*480/rect.height];draw(e);
    }} onPointerMove={draw} onLostPointerCapture={()=>{pen.current=null;}}/>
  </>;
}

function shuffle<T>(items:T[]){
  const list=[...items];
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}

function Game(){
  const faces='✿☀☁♣♫★';
  const [deck]=useState(()=>shuffle([...(faces+faces)]));
  const [revealed,set]=useState<number[]>([]);
  const [matches,match]=useState<number[]>([]);
  const [moves,count]=useState(0);
  return <>
    <h2>{matches.length===12?'All pairs found!':'Meadow pairs'}</h2>
    <p>Find six matching pairs. &nbsp; {moves} moves</p>
    <div className="pairs">
      {deck.map((face,i)=><button key={i} disabled={matches.includes(i)} onClick={()=>{
        if(revealed.length===1) {
          const first=revealed[0];
          if(first===i) return;
          count(moves+1);
          if(deck[first]===face){match([...matches,i,first]);set([]);}
          else set([first,i]);
        } else set([i]);
      }}>{matches.includes(i)||revealed.includes(i)?face:'?'}</button>)}
    </div>
  </>;
}

function Guestbook(){
  const [entries,set]=useState(()=>readLocal('visitors').split('\n').filter(Boolean));
  return <>
    <h2>Guestbook</h2><p>Entries stay in this browser.</p>
    <form onSubmit={e=>{
      e.preventDefault();
      const form=e.currentTarget;
      const value=String(new FormData(form).get('note')).trim();
      if(value){const next=[value,...entries].slice(0,50); set(next);saveLocal('visitors',next.join('\n'));form.reset();}
    }}>
      <input name="note" maxLength={160} placeholder="Leave a note" required/><button>Sign</button>
    </form>
    {entries.map((text,i)=><p key={i}>{text}</p>)}
  </>;
}

export function Program({name,open}:{name:AppName;open:(name:AppName)=>void}){
  const [round,reset]=useState(0);
  switch(name){
    case 'Projects':return <Projects/>;
    case 'Résumé':return <Profile/>;
    case 'Contact':return <form onSubmit={e=>{
      e.preventDefault();
      const data=new FormData(e.currentTarget);
      window.location.href='mailto:'+owner.email+'?subject='+encodeURIComponent(String(data.get('subject')))+'&body='+encodeURIComponent(String(data.get('message')));
    }}>
      <h2>Write to Vansh</h2>
      <p>To &nbsp; {owner.email}</p>
      <input name="subject" aria-label="Subject" placeholder="Subject" required/>
      <textarea name="message" aria-label="Message" placeholder="Your message" required/>
      <button>Open email app</button>
    </form>;
    case 'Paint':return <Paint/>;
    case 'Notepad':return <><textarea className="note" aria-label="Notepad" defaultValue={readLocal('note')} onChange={e=>saveLocal('note',e.target.value)}/><small>Saved in this browser</small></>;
    case 'Games':return <><Game key={round}/><button onClick={()=>reset(round+1)}>New game</button></>;
    case 'Guestbook':return <Guestbook/>;
    case 'Recycle Bin':return <><h2>Recycle Bin</h2><p>This folder is empty.</p></>;
    case 'Run':return <form onSubmit={e=>{
      e.preventDefault();const cmd=String(new FormData(e.currentTarget).get('command')).toLowerCase().trim();
      const app=apps.find(a=>a.toLowerCase()===cmd);
      if(app)open(app);else announce('Choose a program from the list.');
    }}>
      <p>Type the name of a program to open it.</p>
      <input name="command" list="commands" aria-label="Program name" required/><datalist id="commands">{apps.map(app=><option key={app}>{app}</option>)}</datalist>
      <button>Run</button>
    </form>;
  }
}
