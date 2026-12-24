/** Estado del Modo Live. Funciones puras: sin red, sin DOM y sin conexión con TikTok. */
import {drawCards,spreads,type SpreadKey,type TarotCard} from './tarot.ts';
import {zodiacNames,type Zodiac} from './astrology.ts';
export type LiveQuestion={id:string;name:string;text:string;spread:SpreadKey;gift?:boolean};
export type LiveOption={label:string;votes:number};
export type LiveScene='espera'|'pregunta'|'votacion'|'signos';
export type LiveState={
 version:1; scene:LiveScene; queue:LiveQuestion[];
 current:(LiveQuestion&{cards:TarotCard[];revealed:number})|null;
 poll:{question:string;options:LiveOption[]}|null;
 signs:number[];
 giftSpace:boolean; // Deja libre la derecha para el panel de regalos de TikTok.
 thanks:{id:string;name:string}|null;
};
export const liveLimits={name:30,question:140,option:28,queue:100,options:4,votes:99999} as const;
export const initialLive:LiveState={version:1,scene:'espera',queue:[],current:null,poll:null,signs:Array(12).fill(0),giftSpace:false,thanks:null};
export const anonymous='El chat';
const clean=(value:string,max:number)=>[...value.replace(/\s+/g,' ').trim()].slice(0,max).join('').trim();
const bounded=(n:number)=>Math.min(liveLimits.votes,Math.max(0,n));
/** Los regalos pasan adelante, pero respetan el orden de llegada entre sí. */
function enqueue(queue:LiveQuestion[],question:LiveQuestion):LiveQuestion[]{
 const gifts=queue.filter(q=>q.gift).length;
 const at=question.gift?gifts:queue.length;
 return [...queue.slice(0,at),question,...queue.slice(at)];
}
export function addQuestion(state:LiveState,input:LiveQuestion):LiveState{
 const text=clean(input.text,liveLimits.question);
 if(!text||state.queue.length>=liveLimits.queue)return state;
 return {...state,queue:enqueue(state.queue,{id:input.id,name:clean(input.name,liveLimits.name)||anonymous,text,spread:input.spread,gift:input.gift===true})};
}
/** Marca o desmarca un regalo. Al desmarcar queda primera entre las preguntas sin regalo. */
export function toggleGift(state:LiveState,id:string):LiveState{
 const question=state.queue.find(q=>q.id===id);
 if(!question)return state;
 const rest=state.queue.filter(q=>q.id!==id);
 const at=rest.filter(q=>q.gift).length;
 return {...state,queue:[...rest.slice(0,at),{...question,gift:!question.gift},...rest.slice(at)]};
}
export function thankViewer(state:LiveState,id:string,name:string):LiveState{
 const viewer=clean(name.replace(/^[\s@]+/,''),liveLimits.name);
 return viewer?{...state,thanks:{id,name:viewer}}:state;
}
/** Quita el agradecimiento indicado; si ya hay otro más nuevo, lo conserva. */
export const clearThanks=(state:LiveState,id:string):LiveState=>state.thanks?.id===id?{...state,thanks:null}:state;
export const toggleGiftSpace=(state:LiveState):LiveState=>({...state,giftSpace:!state.giftSpace});
export const removeQuestion=(state:LiveState,id:string):LiveState=>({...state,queue:state.queue.filter(q=>q.id!==id)});
/** Lleva a pantalla una pregunta (la primera, si no se indica) con las cartas boca abajo. */
export function playQuestion(state:LiveState,id?:string,random:()=>number=Math.random):LiveState{
 const question=id?state.queue.find(q=>q.id===id):state.queue[0];
 if(!question)return id?state:{...state,scene:'espera',current:null};
 return {...state,scene:'pregunta',queue:state.queue.filter(q=>q.id!==question.id),
  current:{...question,cards:drawCards(spreads[question.spread].count,random),revealed:0}};
}
export function revealCard(state:LiveState):LiveState{
 if(!state.current||state.current.revealed>=state.current.cards.length)return state;
 return {...state,scene:'pregunta',current:{...state.current,revealed:state.current.revealed+1}};
}
export function startPoll(state:LiveState,question:string,labels:string[]):LiveState{
 const title=clean(question,liveLimits.question);
 const options=labels.map(l=>clean(l,liveLimits.option)).filter(Boolean).slice(0,liveLimits.options);
 if(!title||options.length<2)return state;
 return {...state,scene:'votacion',poll:{question:title,options:options.map(label=>({label,votes:0}))}};
}
export function votePoll(state:LiveState,index:number,delta:number):LiveState{
 if(!state.poll)return state;
 return {...state,poll:{...state.poll,options:state.poll.options.map((o,i)=>i===index?{...o,votes:bounded(o.votes+delta)}:o)}};
}
export const voteSign=(state:LiveState,index:number,delta:number):LiveState=>({...state,signs:state.signs.map((v,i)=>i===index?bounded(v+delta):v)});
export const resetSigns=(state:LiveState):LiveState=>({...state,signs:Array(12).fill(0)});
/** Cambia de escena solo si hay contenido para mostrar. */
export function showScene(state:LiveState,scene:LiveScene):LiveState{
 if((scene==='pregunta'&&!state.current)||(scene==='votacion'&&!state.poll))return state;
 return {...state,scene};
}
/** Signos que van primeros; vacío si nadie votó. Más de uno indica empate. */
export function leadingSigns(signs:number[]):Zodiac[]{
 const max=Math.max(...signs);
 return max>0?zodiacNames.filter((_,i)=>signs[i]===max):[];
}
export const percent=(votes:number,total:number)=>total>0?Math.round(votes*100/total):0;

const isObject=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null;
const isCount=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0;
const isQuestion=(v:unknown)=>isObject(v)&&['id','name','text'].every(k=>typeof v[k]==='string')&&typeof v.spread==='string'&&Object.hasOwn(spreads,v.spread)&&(v.gift===undefined||typeof v.gift==='boolean');
const isCard=(v:unknown)=>isObject(v)&&typeof v.title==='string'&&typeof v.meaning==='string'&&typeof v.number==='number'&&typeof v.reversed==='boolean';
/** Lee el estado guardado; ante datos corruptos vuelve al inicio en lugar de romper el vivo. */
export function parseLive(raw:string|null):LiveState{
 if(!raw)return initialLive;
 try{
  const saved:unknown=JSON.parse(raw);
  if(!isObject(saved)||saved.version!==1)return initialLive;
  // Completa los campos que no existían en versiones guardadas anteriores.
  const s:Record<string,unknown>={giftSpace:false,thanks:null,...saved};
  const {current,poll}=s;
  const ok=['espera','pregunta','votacion','signos'].includes(s.scene as string)
   &&Array.isArray(s.queue)&&s.queue.every(isQuestion)
   &&Array.isArray(s.signs)&&s.signs.length===12&&s.signs.every(isCount)
   &&(current===null||(isObject(current)&&isQuestion(current)&&Array.isArray(current.cards)&&current.cards.every(isCard)
    &&current.cards.length===spreads[current.spread as SpreadKey].count&&isCount(current.revealed)&&current.revealed<=current.cards.length))
   &&(poll===null||(isObject(poll)&&typeof poll.question==='string'&&Array.isArray(poll.options)&&poll.options.length>=2
    &&poll.options.every(o=>isObject(o)&&typeof o.label==='string'&&isCount(o.votes))))
   &&typeof s.giftSpace==='boolean'
   &&(s.thanks===null||(isObject(s.thanks)&&typeof s.thanks.id==='string'&&typeof s.thanks.name==='string'))
   &&!(s.scene==='pregunta'&&!current)&&!(s.scene==='votacion'&&!poll);
  return ok?s as LiveState:initialLive;
 }catch{return initialLive}
}
