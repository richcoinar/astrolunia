'use client';
import {useSyncExternalStore} from 'react';
import {initialLive,parseLive,type LiveState} from './live.ts';
/** Sincroniza panel y pantalla mediante localStorage: los datos no salen de este navegador. */
const KEY='astrolunia-live-v1';
const listeners=new Set<()=>void>();
let cachedRaw:string|null=null;
let cached:LiveState=initialLive;
let blocked=false; // Almacenamiento no disponible: el panel sigue funcionando en memoria.
function getSnapshot():LiveState{
 if(blocked)return cached;
 try{
  const raw=localStorage.getItem(KEY);
  if(raw!==cachedRaw){cachedRaw=raw;cached=parseLive(raw);}
 }catch{blocked=true}
 return cached;
}
function subscribe(listener:()=>void){
 const onStorage=(e:StorageEvent)=>{if(e.key===KEY||e.key===null)listener();};
 listeners.add(listener);window.addEventListener('storage',onStorage);
 return ()=>{listeners.delete(listener);window.removeEventListener('storage',onStorage);};
}
export function updateLive(change:(state:LiveState)=>LiveState){
 const next=change(getSnapshot());
 if(next===cached)return;
 try{const raw=JSON.stringify(next);localStorage.setItem(KEY,raw);cachedRaw=raw;}catch{blocked=true}
 cached=next;
 listeners.forEach(l=>l());
}
export const useLive=()=>useSyncExternalStore(subscribe,getSnapshot,()=>initialLive);
