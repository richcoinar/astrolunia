import {spreads} from '@/lib/tarot';
import {zodiacNames} from '@/lib/astrology';
import {leadingSigns,percent,type LiveState} from '@/lib/live';
const suitArt:Record<string,string>={Bastos:'♧',Copas:'♡',Espadas:'♢',Oros:'✧'};
const glyphs=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const total=(values:number[])=>values.reduce((a,b)=>a+b,0);
const votesText=(n:number)=>`${n} ${n===1?'voto':'votos'}`;
const titleSize=(text:string)=>text.length>75?'long':text.length>38?'medium':'';
/** Lo que ve el público. Todas las medidas usan cqw para escalar igual en vista previa y en vivo. */
export default function LiveStage({state}:{state:LiveState}){
 return <div className={state.giftSpace?'live-stage gift-space':'live-stage'}>
  <div className="live-brand">☾ ASTROLUNIA</div>
  <div className="live-thanks-area" role="status">{state.thanks&&<div className={state.thanks.name.length>20?'live-thanks long':'live-thanks'} key={state.thanks.id}><span>Gracias, <b>@{state.thanks.name}</b></span></div>}</div>
  <div className="live-body">
   {state.scene==='espera'&&<Waiting/>}
   {state.scene==='pregunta'&&state.current&&<Question current={state.current}/>}
   {state.scene==='votacion'&&state.poll&&<Poll poll={state.poll}/>}
   {state.scene==='signos'&&<Signs signs={state.signs}/>}
  </div>
  <div className="live-foot">
   {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático */}
   <img src="/qr-astrolunia.svg" alt="Código QR de astrolunia.publicalogratis.store"/>
   <div><strong>Probalo vos</strong><span>astrolunia.publicalogratis.store</span><small>Entretenimiento simbólico. No es una predicción ni reemplaza consejo profesional.</small></div>
  </div>
 </div>;
}
function Waiting(){
 return <div className="live-waiting"><span className="live-moon" aria-hidden="true">☽</span><h1>Preguntale <em>al Tarot</em></h1><p>Escribí en el chat</p><strong>CARTA + tu pregunta</strong></div>;
}
function Question({current}:{current:NonNullable<LiveState['current']>}){
 const {cards,revealed}=current;
 const last=revealed>0?cards[revealed-1]:null;
 const labels=spreads[current.spread].labels;
 return <>
  <div className="live-question"><span>{current.name} pregunta</span><h1 className={titleSize(current.text)}>{current.text}</h1></div>
  <div className={`live-cards count-${cards.length}`} key={current.id}>{cards.map((card,i)=>{
   const open=i<revealed;
   return <div className="live-slot" key={card.number}><div className={open?'live-card open':'live-card'}>
    <div className="live-face live-back" aria-hidden="true">☽</div>
    {/* La carta tapada no se escribe en la página: nadie puede leerla antes de tiempo. */}
    <div className="live-face live-front">{open&&<><span className={card.reversed?'live-art reversed':'live-art'} aria-hidden="true">{card.suit?suitArt[card.suit]??'✦':['☾','☼','✧','✺','✷'][card.number%5]}</span><b>{card.title}</b>{card.reversed&&<i>Invertida</i>}</>}</div>
   </div><small>{labels[i]}</small></div>;
  })}</div>
  <div className="live-meaning" aria-live="polite">{last?<><b>{last.title}{last.reversed?' · Invertida':''}</b><p>{last.meaning}</p></>:<p>Respirá y pensá en la pregunta…</p>}</div>
 </>;
}
function Poll({poll}:{poll:NonNullable<LiveState['poll']>}){
 const sum=total(poll.options.map(o=>o.votes));
 return <><div className="live-question"><span>Vota el chat</span><h1 className={titleSize(poll.question)}>{poll.question}</h1></div>
  <div className="live-poll">{poll.options.map((o,i)=>{const pct=percent(o.votes,sum);return <div key={i}><span className="live-bar" style={{width:`${pct}%`}}/><b>{i+1}</b><span className="live-option">{o.label}</span><strong>{pct}%</strong></div>})}</div>
  <p className="live-total">Comentá el número de tu opción · {votesText(sum)}</p></>;
}
function Signs({signs}:{signs:number[]}){
 const leaders=leadingSigns(signs);const max=Math.max(1,...signs);
 return <><div className="live-question"><span>Batalla de signos</span><h1 className={leaders.length>1?'medium':''}>{leaders.length===0?'Comentá tu signo':leaders.length===1?`Va ganando ${leaders[0]}`:leaders.length<=3?`Empate: ${leaders.join(', ')}`:`Empate de ${leaders.length} signos`}</h1></div>
  <div className="live-signs">{zodiacNames.map((sign,i)=><div key={sign} className={leaders.includes(sign)?'leader':''}><span className="live-bar" style={{width:`${signs[i]*100/max}%`}}/><i aria-hidden="true">{glyphs[i]+'\uFE0E'}</i><span className="live-option">{sign}</span><strong>{signs[i]}</strong></div>)}</div>
  <p className="live-total">{votesText(total(signs))}</p></>;
}
