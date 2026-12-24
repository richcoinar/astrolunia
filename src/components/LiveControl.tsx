'use client';
import {useState} from 'react';
import Link from 'next/link';
import LiveStage from '@/components/LiveStage';
import {useLive,updateLive} from '@/lib/live-store';
import {addQuestion,removeQuestion,playQuestion,revealCard,toggleGift,toggleGiftSpace,thankViewer,clearThanks,anonymous,startPoll,votePoll,voteSign,resetSigns,showScene,initialLive,liveLimits,type LiveScene} from '@/lib/live';
import {spreads,cryptoRandom,type SpreadKey} from '@/lib/tarot';
import {zodiacNames} from '@/lib/astrology';
const scenes:[LiveScene,string][]=[['espera','Espera'],['pregunta','Pregunta'],['votacion','Votación'],['signos','Signos']];
const thanksMs=8000; // Igual a la animación live-thanks de live.css.
const newId=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
export default function LiveControl(){
 const state=useLive();
 const [name,setName]=useState('');const [text,setText]=useState('');const [spread,setSpread]=useState<SpreadKey>('one');
 const [gift,setGift]=useState(false);const [thanksName,setThanksName]=useState('');
 const [pollText,setPollText]=useState('¿Te resuena esta carta?');const [options,setOptions]=useState(['Sí, me resuena','No esta vez','','']);
 const [notice,setNotice]=useState('');
 const {queue,current,poll,signs}=state;
 const full=queue.length>=liveLimits.queue;
 const add=(e:React.FormEvent)=>{e.preventDefault();if(!text.trim()||full)return;
  updateLive(s=>addQuestion(s,{id:newId(),name,text,spread,gift}));setName('');setText('');setGift(false);document.getElementById('live-name')?.focus();};
 const play=(id?:string)=>updateLive(s=>playQuestion(s,id,cryptoRandom));
 const thank=(viewer:string)=>{const id=newId();updateLive(s=>thankViewer(s,id,viewer));setTimeout(()=>updateLive(s=>clearThanks(s,id)),thanksMs);};
 const pending=current?current.cards.length-current.revealed:0;
 const openStage=()=>{const popup=window.open('/live/pantalla','astrolunia-live','popup,width=450,height=800');
  setNotice(popup?'':'El navegador bloqueó la ventana. Permití las ventanas emergentes o abrí /live/pantalla en otra ventana.');popup?.focus();};
 const reset=()=>{if(window.confirm('¿Vaciar la cola, las votaciones y la pregunta en pantalla?'))updateLive(()=>initialLive);};
 return <main className="live-control">
  <header><div><Link href="/" className="live-home">☾ ASTROLUNIA</Link><h1>Panel del vivo</h1></div><button type="button" className="btn btn-primary" onClick={openStage}>Abrir pantalla para transmitir</button></header>
  <p className="live-help">Transmití solo la ventana “pantalla”; este panel es para vos. No la minimices ni la tapes por completo: puede dejar de actualizarse. Copiá del chat solo nombres de usuario y preguntas, sin apellidos ni fechas de nacimiento.</p>
  {notice&&<p role="alert" className="birth-error">{notice}</p>}
  <div className="live-layout">
   <aside><h2>Lo que ve el público</h2><div className="live-preview"><LiveStage state={state}/></div>
    <div className="live-row" role="group" aria-label="Escena en pantalla">{scenes.map(([key,label])=><button type="button" key={key} className={state.scene===key?'spread-option active':'spread-option'} aria-pressed={state.scene===key} disabled={(key==='pregunta'&&!current)||(key==='votacion'&&!poll)} onClick={()=>updateLive(s=>showScene(s,key))}>{label}</button>)}</div>
    <label className="live-check"><input type="checkbox" checked={state.giftSpace} onChange={()=>updateLive(toggleGiftSpace)}/> Dejar espacio a la derecha para el panel de regalos de TikTok</label></aside>
   <div className="live-panels">
    <section><h2>Preguntas <small>{queue.length} en cola</small></h2>
     <div className="live-row"><button type="button" className="btn btn-primary" disabled={!pending} onClick={()=>updateLive(revealCard)}>Revelar carta{pending>1?` (faltan ${pending})`:''}</button><button type="button" className="btn btn-ghost" disabled={!queue.length&&!current} onClick={()=>play()}>{queue.length?'Siguiente pregunta':'Terminar pregunta'}</button></div>
     <form onSubmit={add}><div className="live-fields"><label>Usuario<input id="live-name" value={name} maxLength={liveLimits.name} onChange={e=>setName(e.target.value)} placeholder="El chat"/></label>
      <label>Tirada<select value={spread} onChange={e=>setSpread(e.target.value as SpreadKey)}>{(Object.keys(spreads) as SpreadKey[]).map(k=><option key={k} value={k}>{spreads[k].name}</option>)}</select></label></div>
      <label>Pregunta<input value={text} maxLength={liveLimits.question} onChange={e=>setText(e.target.value)} required placeholder="¿Qué necesito ver de este momento?"/></label>
      <label className="live-check"><input type="checkbox" checked={gift} onChange={e=>setGift(e.target.checked)}/> Envió regalo: pasa adelante en la cola</label>
      <button type="submit" className="btn btn-ghost" disabled={full}>{full?'Cola completa':'Agregar a la cola'}</button></form>
     {queue.length>0&&<ol>{queue.map(q=><li key={q.id}><div><strong>{q.name}</strong> · {spreads[q.spread].name}{q.gift&&<span className="live-gift">Regalo</span>}<br/>{q.text}</div><div className="live-row"><button type="button" onClick={()=>play(q.id)} aria-label={`Mostrar ahora la pregunta de ${q.name}`}>Mostrar</button><button type="button" aria-pressed={!!q.gift} onClick={()=>updateLive(s=>toggleGift(s,q.id))} aria-label={`${q.gift?'Quitar prioridad por regalo a':'Dar prioridad por regalo a'} ${q.name}`}>{q.gift?'Sin regalo':'Regalo'}</button>{q.gift&&q.name!==anonymous&&<button type="button" onClick={()=>thank(q.name)} aria-label={`Agradecer en pantalla a ${q.name}`}>Agradecer</button>}<button type="button" onClick={()=>updateLive(s=>removeQuestion(s,q.id))} aria-label={`Quitar la pregunta de ${q.name}`}>Quitar</button></div></li>)}</ol>}
    </section>
    <section><h2>Agradecer un regalo</h2>
     <form className="live-thank-form" onSubmit={e=>{e.preventDefault();thank(thanksName);setThanksName('');}}><label>Usuario<input value={thanksName} maxLength={liveLimits.name} pattern=".*[^\s@].*" title="Escribí el nombre de usuario" onChange={e=>setThanksName(e.target.value)} required placeholder="@usuario"/></label>
      <button type="submit" className="btn btn-ghost">Mostrar “Gracias”</button></form>
     <p className="live-help">Aparece 8 segundos arriba de la pantalla, sin tapar las cartas. Los regalos se marcan a mano: esta página no los detecta.</p></section>
    <section><h2>Votación</h2>
     {poll&&<div className="live-votes"><p>{poll.question}</p>{poll.options.map((o,i)=><Counter key={i} label={o.label} votes={o.votes} onVote={d=>updateLive(s=>votePoll(s,i,d))}/>)}</div>}
     <form onSubmit={e=>{e.preventDefault();updateLive(s=>startPoll(s,pollText,options));}}><label>Pregunta<input value={pollText} maxLength={liveLimits.question} onChange={e=>setPollText(e.target.value)} required/></label>
      <div className="live-fields">{options.map((o,i)=><label key={i}>Opción {i+1}{i>1?' (opcional)':''}<input value={o} maxLength={liveLimits.option} required={i<2} onChange={e=>setOptions(options.map((x,j)=>j===i?e.target.value:x))}/></label>)}</div>
      <button type="submit" className="btn btn-ghost">{poll?'Empezar otra votación':'Empezar votación'}</button></form>
    </section>
    <section><h2>Batalla de signos</h2><div className="live-votes two">{zodiacNames.map((sign,i)=><Counter key={sign} label={sign} votes={signs[i]} onVote={d=>updateLive(s=>voteSign(s,i,d))}/>)}</div>
     <button type="button" className="btn btn-ghost" onClick={()=>updateLive(resetSigns)}>Poner en cero</button></section>
    <button type="button" className="link-button" onClick={reset}>Vaciar todo el vivo</button>
    <p className="live-help">Los datos quedan en este navegador hasta que los vacíes. No se envían a Astrolunia ni a TikTok.</p>
   </div>
  </div>
 </main>;
}
function Counter({label,votes,onVote}:{label:string;votes:number;onVote:(delta:number)=>void}){
 return <div className="live-counter"><span>{label}</span><strong>{votes}</strong>{[-1,1,5].map(d=><button type="button" key={d} disabled={d<0&&votes===0} onClick={()=>onVote(d)} aria-label={`${d>0?'Sumar':'Restar'} ${Math.abs(d)} a ${label}`}>{d>0?`+${d}`:'−1'}</button>)}</div>;
}
