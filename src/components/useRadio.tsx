import { useCallback, useEffect, useState } from 'react';
import { announce, update, useStudio } from '../store/useStudio';

const audio = new Audio();

export function useRadio(){
  const [files,setFiles]=useState<File[]>([]);
  const [index,select]=useState(0);
  const playing=useStudio(s=>s.playing);
  const desktop=useStudio(s=>s.view==='desktop');
  useEffect(()=>{audio.volume=desktop ? .55 : 1;},[desktop]);
  const play=useCallback(()=>{
    void audio.play().catch(()=>announce('Unable to play this file. Try another track.'));
  },[]);
  const tune=useCallback((list:File[],i:number)=>{
    if(audio.src) URL.revokeObjectURL(audio.src);
    select(i);
    audio.src=URL.createObjectURL(list[i]);play();
    if(useStudio.getState().view==='room') announce('On air · '+list[i].name);
  },[play]);
  useEffect(()=>{
    audio.onplaying=()=>update({playing:true});
    audio.onpause=()=>update({playing:false});
    audio.onended=()=>tune(files,(index+1)%files.length);
    update({radio:(shuffle)=>{
      if(shuffle){
        if(files.length) tune(files,Math.floor(Math.random()*files.length));
        return;
      }
      if(!files.length){
        const input=document.createElement('input');
        input.type='file';input.accept='audio/*';input.multiple=true;
        input.onchange=()=>{
          const list=Array.from(input.files??[]);
          if(list.length){setFiles(list);tune(list,Math.floor(Math.random()*list.length));}
        };
        input.click();
      }
      else if(!audio.paused){audio.pause();announce('Radio off');}
      else tune(files,Math.floor(Math.random()*files.length));
    }});
    return ()=>{audio.onplaying=audio.onpause=audio.onended=null;update({radio:undefined});};
  },[files,index,tune]);
  useEffect(()=>()=>{audio.pause();if(audio.src) URL.revokeObjectURL(audio.src);},[]);
  return <div className="music">
    <h2>Meadow FM</h2>
    <p>Choose songs from this device. The desk radio pauses or shuffles them.</p>
    <input aria-label="Choose songs" type="file" accept="audio/*" multiple onChange={e=>{
      const list=Array.from(e.target.files??[]);
      if(list.length){setFiles(list);tune(list,0);}
    }}/>
    {files.length>0 && <>
      <p><button onClick={()=>playing?audio.pause():play()}>{playing?'Pause':'Play'}</button> <button onClick={()=>tune(files,(index+1)%files.length)}>Next</button></p>
      {files.map((f,i)=><button key={i} aria-pressed={i===index} onClick={()=>tune(files,i)}>{f.name}</button>)}
    </>}
  </div>;
}

