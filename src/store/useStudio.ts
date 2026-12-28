import { resumeUrl } from '../config/resume';
import { create } from 'zustand';
import { skipToDesk } from '../config/cameraTimeline';
import { usePortfolioStore } from './usePortfolioStore';

export const apps = ['Projects','Résumé','Contact','Music','Games','Paint','Notepad','Guestbook','Recycle Bin','Run'] as const;
export type AppName = typeof apps[number];
export const prints = [
  { title:'Summer fields', src:'/window/hillside.jpg' },
  { title:'After dusk', src:'/window/night.jpg' },
  { title:'The meadow', src:'/window/meadow.jpg' },
  { title:'Field notes', src:'/desk/ideas.jpg' },
];
type View = 'room' | 'enter' | 'desktop' | 'leave';
type StudioState = {
  view: View;
  target?: AppName;
  fast?: boolean;
  panel?: 'summary' | 'explore' | number;
  tip?: {text:string; x:number; y:number};
  toast?: string;
  found: string[];
  party: boolean;
  pan: number;
  playing: boolean;
  radio?: (shuffle?:boolean) => void;
};

export function readLocal(key:string) {
  try { return localStorage.getItem('studio.'+key) || ''; } catch { return ''; }
}
export function saveLocal(key:string,value:string) {
  try { localStorage.setItem('studio.'+key,value); } catch { /* Private browsing */ }
}
export const useStudio = create<StudioState>(()=>({
  view:'room', party:false, pan:0, playing:false,
  found:readLocal('found').split('|').filter(Boolean),
}));
export const update = useStudio.setState;
let toastTimer = 0;
export function announce(toast:string) {
  update({toast});
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(()=>update({toast:undefined}),3100);
}
export function enter(target?:AppName,fast=false) {
  skipToDesk();
  update({view:usePortfolioStore.getState().fallback?'desktop':'enter',target,fast,panel:undefined,tip:undefined,toast:undefined});
}
export function leave() {
  update({view:usePortfolioStore.getState().fallback?'room':'leave',target:undefined});
}

let partyTimer = 0;
let bearClicks = 0;
export const objects = {
  Computer:()=>enter(),
  Keyboard:()=>enter(),
  Mouse:()=>enter(),
  'ID card':()=>enter('Résumé'),
  'Hire me':()=>enter('Contact'),
  Reminder:()=>announce('Called home. They say hello!'),
  Camera:()=>enter('Projects'),
  Earphones:()=>{enter('Music');useStudio.getState().radio?.(true);},
  Radio:()=>useStudio.getState().radio?.(),
  'Puzzle cube':()=>enter('Games'),
  'Pencil cup':()=>enter('Paint'),
  'Games disk':()=>enter('Games'),
  'Résumé disk':()=>{
    const link=document.createElement('a');
    link.href=resumeUrl; link.download='Vansh-resume.txt'; link.click();
  },
  Robot:()=>announce('Beep! All systems ready.'),
  'Toy car':()=>announce('Ready for a drive through the hills?'),
  Calendar:()=>announce(new Date().toLocaleDateString(undefined,{dateStyle:'full'})),
  Teddy:()=>announce(['A hug for the road.','You found my desk companion.','Still here? Pull up a chair.','One more hug…','You unlocked the bear hug club!'][Math.min(4,bearClicks++)]),
  'Coffee mug':()=>announce('A little coffee break. Remember to stretch.'),
  Plant:()=>announce('A sunny spot and a sip of water every Sunday.'),
  Shaker:()=>announce('One more set before the next commit.'),
  Books:()=>usePortfolioStore.getState().openDiary(),
  Backpack:()=>announce('Packed for a day out with a sketchbook and a camera.'),
  'Toy box':()=>announce('Tiny wheels, a spare cable and a few lost puzzle pieces.'),
  Globe:()=>announce('Where in the world are you visiting from?'),
  'Toy van':()=>announce('Next stop, the hills outside the window.'),
  Trophy:()=>announce('First place for the most tabs open at once.'),
  'Fairy lights':()=>{
    window.clearTimeout(partyTimer);
    const party=!useStudio.getState().party;
    update({party});
    if(party) partyTimer=window.setTimeout(()=>update({party:false}),8000);
  },
  'Wall art':()=>update({panel:0}),
};
export type ObjectName = keyof typeof objects;
export function activate(name:ObjectName,print=0) {
  const {found,view}=useStudio.getState();
  if(view!=='room') return;
  update({panel:undefined,tip:undefined});
  if(!found.includes(name)) {
    const next=[...found,name];
    update({found:next});
    saveLocal('found',next.join('|'));
  }
  if(name==='Wall art') update({panel:print});
  else objects[name]();
}
