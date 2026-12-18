import { useEffect, useRef, useState } from 'react';
import { framing, gesture, leaves } from '../config/journal';
import { usePortfolioStore as store } from '../store/usePortfolioStore';

function go(index: number) {
  if (!leaves[index]) return;
  if (store.getState().fallback) store.setState({ displayed: index });
  store.getState().setActivePageIndex(index);
}

function step(direction: number) {
  const { activePageIndex } = store.getState();
  const min = framing(innerWidth / innerHeight).single ? 0 : 1;
  go(Math.max(min,activePageIndex+direction));
}

export function DiaryReaderOverlay() {
  const busy = store(s => s.diaryOpen || (!s.fallback && s.phase !== 'desk'));
  return busy ? <Reader /> : null;
}

function Reader() {
  const displayed = store(s => s.displayed);
  const phase = store(s => s.phase);
  const fallback = store(s => s.fallback);
  const close = store(s => s.closeDiary);
  const open = store(s => s.diaryOpen);
  const [aspect,setAspect] = useState(() => innerWidth/innerHeight);
  const { single, width, height } = framing(aspect);
  const start = useRef<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const page = leaves[displayed];
  const ready = open && (phase==='reading' || fallback);
  useEffect(() => {
    if (!open) {
      gesture.held=false;
      gesture.hover=0;
      start.current=null;
    }
  },[open]);

  useEffect(() => {
    const resize = () => setAspect(innerWidth/innerHeight);
    const key = (e: KeyboardEvent) => {
      if (!store.getState().diaryOpen) return;
      if (e.key==='Escape') close();
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
        e.preventDefault();
        if (!gesture.held) step(e.key==='ArrowLeft' ? -1 : 1);
      }
    };
    closeButton.current?.focus({preventScroll:true});
    document.documentElement.style.overflow='hidden';
    window.addEventListener('resize',resize);
    window.addEventListener('keydown',key);
    return () => {
      document.documentElement.style.overflow='';
      Object.assign(gesture,{ held:false, drag:0, hover:0 });
      window.removeEventListener('resize',resize);
      window.removeEventListener('keydown',key);
      requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.hud-bar button:last-child')?.focus({preventScroll:true}));
    };
  }, [close]);
  useEffect(() => {
    if (!single && displayed===0 && ready) go(1);
  }, [single,displayed,ready]);

  const contents = <nav aria-label="Contents" className="leaf-index" style={{gridTemplateRows: `repeat(${leaves.length-1},1fr)`}}>
    {leaves.slice(1).map((entry,k) => <button key={entry.title} onClick={() => go(k+1)}
      aria-current={displayed===k+1 ? 'page' : undefined}>{entry.title}</button>)}
  </nav>;
  const text = <article aria-live="polite" className={fallback ? '' : 'visually-hidden'}>
    <h2>{page.title}</h2>
    {page.paragraphs.map(p => <p key={p}>{p}</p>)}
    {page.sketch && <p>{page.sketch}</p>}
  </article>;
  const links = <div className="leaf-links">
    {page.links?.map(link => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}
  </div>;
  const cancel = () => {
    gesture.held=false;
    gesture.drag=0;
    start.current=null;
  };
  return <section className={fallback ? 'plain-reader' : 'book-input'} aria-label="Vansh’s diary">
    <button ref={closeButton} className="put-down" onClick={close}>Close diary ×</button>
    {fallback ? <>{contents}{text}{links}</> : <>
      {text}
      {single && ready && displayed!==0 && <button className="open-index" onClick={() => go(0)}>Contents</button>}
      <div className="spread" style={{width:width*(single?1:2)*100+'dvh',height:height*100+'dvh'}}
        onPointerDown={e => {
          if (!ready || !e.isPrimary || e.button!==0 || (e.target as HTMLElement).closest('nav,a')) return;
          start.current=e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          gesture.held=true;
          gesture.drag=0;
        }}
        onPointerMove={e => {
          const rect=e.currentTarget.getBoundingClientRect();
          const x=(e.clientX-rect.left)/rect.width;
          gesture.hover=e.clientY>rect.bottom-rect.height*.18 ?
            x>.86 && displayed<leaves.length-1 ? 1 : !single && x<.14 && displayed>1 ? -1 : 0 : 0;
          if (start.current===null || !e.isPrimary) return;
          const offset=(start.current-e.clientX)/(innerHeight*width);
          gesture.drag=offset<0 && !single && displayed<=1 ? 0 : offset;
        }}
        onPointerLeave={() => { gesture.hover=0; }}
        onPointerCancel={cancel} onLostPointerCapture={cancel}
        onPointerUp={e => {
          if (start.current===null || !e.isPrimary) return;
          const rect=e.currentTarget.getBoundingClientRect();
          const x=(e.clientX-rect.left)/rect.width;
          if (Math.abs(gesture.drag)>.32) step(Math.sign(gesture.drag));
          else if (Math.abs(start.current-e.clientX)<7 && (x<.16 || x>.84)) step(x<.16 ? -1 : 1);
          cancel();
        }}>
        {ready && <>
          {(!single || displayed===0) && contents}
          {page.links?.length ? links : null}
          <button className="edge prev" aria-label="Previous page" onClick={e => { if (!e.detail) step(-1); }} />
          <button className="edge next" aria-label="Next page" onClick={e => { if (!e.detail) step(1); }} />
          <button className="bookmark" aria-label="Return diary to desk" onClick={close} onPointerDown={e => e.stopPropagation()} />
        </>}
      </div>
    </>}
  </section>;
}