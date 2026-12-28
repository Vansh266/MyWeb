import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand, Gamepad2, Mail, Minus, Monitor, Music, NotebookPen, Palette, Power, Shrink, Square, Terminal, Trash2, X, FolderOpen, FileUser, BookHeart } from 'lucide-react';
import { stageProgress, timeline } from '../config/cameraTimeline';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { useDeskTime } from '../store/useDeskTime';
import { activate, apps, enter, leave, objects, prints, update, useStudio, type AppName, type ObjectName } from '../store/useStudio';
import { useRadio } from './useRadio';
import { Profile, Program } from './Programs';
import './studio.css';

const icons={Projects:FolderOpen,'Résumé':FileUser,Contact:Mail,Music,Games:Gamepad2,Paint:Palette,Notepad:NotebookPen,Guestbook:BookHeart,'Recycle Bin':Trash2,Run:Terminal};
const shortcuts:AppName[]=['Music','Projects','Recycle Bin','Résumé','Games','Contact'];
function Icon({name}:{name:AppName}){
  const Glyph=icons[name];
  return <Glyph className="program-icon" aria-hidden="true"/>;
}

type Frame={name:AppName;x:number;y:number;hidden:boolean;max:boolean};
function Desktop(){
  const view=useStudio(s=>s.view);
  const target=useStudio(s=>s.target);
  const fast=useStudio(s=>s.fast);
  const [windows,set]=useState<Frame[]>([]);
  const [menu,toggle]=useState(false);
  const [booted,boot]=useState(false);
  const [full,expand]=useState(false);
  const drag=useRef<{x:number;y:number}|null>(null);
  const desk=useRef<HTMLDivElement>(null);
  const clock=useDeskTime();
  const music=useRadio();
  const active=windows.findLast(w=>!w.hidden)?.name;
  function change(name:AppName,fields:Partial<Frame>){
    set(list=>list.map(w=>w.name===name?{...w,...fields}:w));
  }
  function open(name:AppName){
    toggle(false);
    set(list=>{
      const prev=list.find(w=>w.name===name);
      if(prev===list.at(-1) && prev && !prev.hidden) return list;
      const offset=(list.length%4)*3;
      return [...list.filter(w=>w.name!==name),{name,x:9+offset,y:4+offset,max:false,...prev,hidden:false}];
    });
  }
  useEffect(()=>{
    if(view!=='desktop')return;
    const frame=requestAnimationFrame(()=>{if(target||fast)boot(true);if(target)open(target);});
    desk.current?.focus();
    return ()=>cancelAnimationFrame(frame);
  },[view,target,fast]);
  useEffect(()=>{
    if(view!=='desktop'||booted) return;
    const timer=window.setTimeout(()=>boot(true),1100);
    return ()=>window.clearTimeout(timer);
  },[view,booted]);
  const home=()=>{toggle(false);expand(false);leave();};
  return <div className={'computer-view'+(full?' expanded':'')} hidden={view==='room'} onKeyDown={e=>{
    if(e.key==='Escape' && (menu||full)){
      e.stopPropagation(); if(menu)toggle(false);else expand(false);
    }
  }}>
    <button className="studio-pill back" onClick={home}><ArrowLeft/>Back to room</button>
    <button hidden={view!=='desktop'} aria-label={full?'Restore screen':'Expand screen'} className="studio-pill expand" onClick={()=>expand(!full)}>{full?<Shrink/>:<Expand/>}</button>
    <div className="desktop" hidden={view!=='desktop'} ref={desk} tabIndex={-1} onPointerDown={()=>toggle(false)}>
      {!booted?<button className="boot" onClick={()=>boot(true)}><Monitor/>Meadow OS<small>Starting Vansh’s desktop…</small></button>:<>
        <div className="shortcuts">
          {shortcuts.map(name=><button key={name} onClick={()=>open(name)}><Icon name={name}/>{name}</button>)}
        </div>
        {windows.map((w,i)=><section key={w.name} aria-label={w.name} className={'os-window'+(w.max?' maximized':'')} hidden={w.hidden}
          style={{left:w.x+'%',top:w.y+'%',zIndex:i+1}} onPointerDown={()=>open(w.name)}>
          <header className="titlebar" onDoubleClick={()=>change(w.name,{max:!w.max})}
            onPointerDown={e=>{
              if(w.max || (e.target as HTMLElement).closest('button'))return;
              const rect=e.currentTarget.parentElement!.getBoundingClientRect();
              drag.current={x:e.clientX-rect.left,y:e.clientY-rect.top};e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={e=>{
              if(!drag.current||!e.currentTarget.hasPointerCapture(e.pointerId))return;
              const r=desk.current!.getBoundingClientRect();
              const x=Math.max(0,Math.min(26,100*(e.clientX-r.left-drag.current.x)/r.width));
              const y=Math.max(0,Math.min(19,100*(e.clientY-r.top-drag.current.y)/r.height));
              change(w.name,{x,y});
            }} onLostPointerCapture={()=>{drag.current=null;}}>
            <Icon name={w.name}/><strong>{w.name}</strong>
            <button aria-label={'Minimize '+w.name} onClick={()=>change(w.name,{hidden:true})}><Minus/></button>
            <button aria-label={(w.max?'Restore ':'Maximize ')+w.name} onClick={()=>change(w.name,{max:!w.max})}><Square/></button>
            <button aria-label={'Close '+w.name} onClick={()=>set(list=>list.filter(item=>item.name!==w.name))}><X/></button>
          </header>
          <div className="program">{w.name==='Music'?music:<Program name={w.name} open={open}/>}</div>
        </section>)}
        <footer onPointerDown={e=>e.stopPropagation()}>
          {menu&&<nav className="start-menu"><strong>Vansh</strong>{apps.map(name=><button key={name} onClick={()=>open(name)}><Icon name={name}/>{name}</button>)}
            <button onClick={home}><Power/>Back to room</button></nav>}
          <button className="start" aria-expanded={menu} onClick={()=>toggle(!menu)}>✦ start</button>
          <div className="tasks">{windows.map(w=><button key={w.name} aria-label={w.name+' task'} aria-pressed={active===w.name}
            onClick={()=>{toggle(false);if(active===w.name)change(w.name,{hidden:true});else open(w.name);}}>
            <Icon name={w.name}/><span>{w.name}</span></button>)}</div>
          <time>{clock.digits} {clock.period}</time>
        </footer>
      </>}
    </div>
  </div>;
}

function RoomPanel(){
  const panel=useStudio(s=>s.panel);
  const found=useStudio(s=>s.found);
  const modal=useRef<HTMLDialogElement>(null);
  useEffect(()=>{modal.current?.showModal();},[]);
  const close=()=>update({panel:undefined});
  return <dialog ref={modal} className="room-panel" onCancel={close} onClick={e=>{if(e.target===modal.current)close();}}>
    <div>
      <button aria-label="Close" className="studio-pill close" onClick={close}><X/></button>
      {panel==='summary'?<Profile summary/>:panel==='explore'?<>
        <h2>Explore the room</h2><p>{found.length} of {Object.keys(objects).length} discovered</p>
        <div className="object-list">{(Object.keys(objects) as ObjectName[]).map(name=><button key={name} onClick={()=>activate(name)}>{name}{found.includes(name)?' ✓':''}</button>)}</div>
      </>:typeof panel==='number'&&<>
        <h2>{prints[panel].title}</h2>
        <img src={prints[panel].src} alt={prints[panel].title}/>
        <div className="gallery-controls">
          <button aria-label="Previous print" onClick={()=>update({panel:(panel+prints.length-1)%prints.length})}><ChevronLeft/></button>
          <button onClick={()=>enter('Projects')}>View projects</button>
          <button aria-label="Next print" onClick={()=>update({panel:(panel+1)%prints.length})}><ChevronRight/></button>
        </div>
      </>}
    </div>
  </dialog>;
}

function Tooltip(){
  const tip=useStudio(s=>s.tip);
  return tip && <div className="studio-tip" style={{left:Math.min(innerWidth-160,tip.x+14),top:Math.max(6,tip.y-42)}}>{tip.text}</div>;
}

export function Studio(){
  const atDesk=usePortfolioStore(s=>s.fallback||stageProgress(s.scrollProgress)>=timeline.desk);
  const busy=usePortfolioStore(s=>s.diaryOpen || s.phase!=='desk'||!!s.inspectedItemId);
  const view=useStudio(s=>s.view),panel=useStudio(s=>s.panel),toast=useStudio(s=>s.toast);
  const pan=useStudio(s=>s.pan);
  useEffect(()=>{
    if(!atDesk||busy)update({tip:undefined});
  },[atDesk,busy]);
  useEffect(()=>{
    if(view==='room' && panel===undefined)return;
    const style=document.documentElement.style;
    const old=style.overflow;
    style.overflow='hidden';
    const escape=(e:KeyboardEvent)=>{
      if(e.key!=='Escape')return;
      if(panel!==undefined)update({panel:undefined});
      else leave();
    };
    window.addEventListener('keydown',escape);
    return ()=>{style.overflow=old;window.removeEventListener('keydown',escape);};
  },[view,panel]);
  return <>
    <Desktop/>
    {atDesk&&!busy&&view==='room'&&<>
      <nav className="studio-controls" aria-label="Desk shortcuts">
        <button className="studio-pill" onClick={()=>update({panel:'summary'})}>Quick portfolio</button>
        <button className="studio-pill power" onClick={()=>enter(undefined,true)}><Power/>Start computer</button>
        <button className="studio-pill" onClick={()=>update({panel:'explore'})}>Explore <ArrowRight/></button>
      </nav>
      <div className="pan">
        <button className="studio-pill" aria-label="Look left" disabled={pan<=-1.6} onClick={()=>update({pan:pan-.8})}><ChevronLeft/></button>
        <button className="studio-pill" aria-label="Look right" disabled={pan>=.8} onClick={()=>update({pan:pan+.8})}><ChevronRight/></button>
      </div>
      {panel!==undefined?<RoomPanel/>:<Tooltip/>}
    </>}
    {toast && <div role="status" className="studio-toast">{toast}</div>}
  </>;
}
