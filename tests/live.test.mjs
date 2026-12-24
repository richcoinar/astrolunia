import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyHoroscope,localDateISO} from '../src/lib/horoscope.ts';
import {zodiacNames} from '../src/lib/astrology.ts';
import * as live from '../src/lib/live.ts';
const q=(id,over={})=>({id,name:'Ana',text:'¿Qué necesito ver?',spread:'three',...over});
test('la fecha del horóscopo es la local, no la UTC',()=>{
 const night=new Date('2026-12-24T00:30:00Z'); // 21:30 del 23 en Argentina
 assert.equal(localDateISO(night,'America/Argentina/Buenos_Aires'),'2026-12-23');
 assert.equal(localDateISO(night,'UTC'),'2026-12-24');
});
test('los 12 signos reciben textos distintos y cada uno cambia al día siguiente',()=>{
 let previous=null;
 for(let i=0;i<60;i++){
  const date=new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10);
  const texts=zodiacNames.map(s=>dailyHoroscope(date,s).text);
  assert.ok(texts.every(t=>!t.includes('undefined')));
  assert.equal(new Set(texts).size,12,date);
  if(previous)texts.forEach((t,j)=>assert.notEqual(t,previous[j]));
  previous=texts;
 }
 assert.match(dailyHoroscope('1960-01-01','Leo').text,/^El Sol transita Capricornio/);
 assert.throws(()=>dailyHoroscope('2026-02-30','Leo'),/inválida/);
});
test('cola: normaliza, ignora vacías y limita longitudes',()=>{
 let s=live.addQuestion(live.initialLive,q('a',{name:'  ',text:' hola   mundo '}));
 assert.deepEqual(s.queue[0],{id:'a',name:'El chat',text:'hola mundo',spread:'three',gift:false});
 assert.equal(live.addQuestion(s,q('b',{text:'   '})),s);
 s=live.addQuestion(s,q('c',{text:'x'.repeat(500)}));
 assert.equal(s.queue[1].text.length,live.liveLimits.question);
 assert.equal(live.removeQuestion(s,'a').queue.length,1);
});
test('siguiente pregunta: sale de la cola con cartas tapadas y se revelan de a una',()=>{
 let s=live.addQuestion(live.addQuestion(live.initialLive,q('a')),q('b',{spread:'one'}));
 s=live.playQuestion(s);
 assert.equal(s.current.id,'a');assert.equal(s.current.cards.length,3);assert.equal(s.current.revealed,0);
 for(let i=0;i<5;i++)s=live.revealCard(s);
 assert.equal(s.current.revealed,3);
 s=live.playQuestion(s,'b');
 assert.equal(s.current.cards.length,1);assert.equal(s.queue.length,0);
 s=live.playQuestion(s);
 assert.equal(s.scene,'espera');assert.equal(s.current,null);
});
test('votaciones: mínimo dos opciones, sin negativos y con porcentajes',()=>{
 assert.equal(live.startPoll(live.initialLive,'¿?',['Sí',' ']),live.initialLive);
 let s=live.startPoll(live.initialLive,'¿Te resuena?',['Sí','No']);
 s=live.votePoll(live.votePoll(s,0,5),1,-1);
 assert.deepEqual(s.poll.options.map(o=>o.votes),[5,0]);
 assert.equal(live.percent(1,3),33);assert.equal(live.percent(0,0),0);
});
test('batalla de signos: líder, empate y reinicio',()=>{
 assert.deepEqual(live.leadingSigns(live.initialLive.signs),[]);
 let s=live.voteSign(live.initialLive,0,2);
 assert.deepEqual(live.leadingSigns(s.signs),['Aries']);
 s=live.voteSign(s,4,2);
 assert.deepEqual(live.leadingSigns(s.signs),['Aries','Leo']);
 assert.deepEqual(live.leadingSigns(live.resetSigns(s).signs),[]);
});
test('el estado guardado se recupera y los datos corruptos no rompen el vivo',()=>{
 const s=live.revealCard(live.playQuestion(live.addQuestion(live.initialLive,q('a'))));
 assert.deepEqual(live.parseLive(JSON.stringify(s)),s);
 for(const raw of [null,'{','null','{"version":1}',JSON.stringify({...s,scene:'votacion'}),JSON.stringify({...s,current:{...s.current,spread:'toString'}})])
  assert.equal(live.parseLive(raw),live.initialLive);
 assert.equal(live.showScene(live.initialLive,'votacion'),live.initialLive);
});
test('regalos: pasan adelante respetando el orden de llegada',()=>{
 let s=live.initialLive;
 for(const [id,gift] of [['a'],['b',true],['c'],['d',true]])s=live.addQuestion(s,q(id,{gift}));
 const ids=()=>s.queue.map(x=>x.id).join('');
 assert.equal(ids(),'bdac');
 s=live.toggleGift(s,'c');assert.equal(ids(),'bdca');
 s=live.toggleGift(s,'b');assert.equal(ids(),'dcba');
 assert.equal(live.toggleGift(s,'zz'),s);
});
test('agradecimiento: normaliza @ y no borra uno más nuevo',()=>{
 assert.equal(live.thankViewer(live.initialLive,'1',' @ '),live.initialLive);
 let s=live.thankViewer(live.initialLive,'1',' @rosmira');
 assert.equal(s.thanks.name,'rosmira');
 s=live.thankViewer(s,'2','nico');
 assert.equal(live.clearThanks(s,'1').thanks.name,'nico');
 assert.equal(live.clearThanks(s,'2').thanks,null);
});
test('un vivo guardado con la versión anterior no se pierde',()=>{
 const {giftSpace,thanks,...old}=live.addQuestion(live.initialLive,q('a'));
 assert.equal(giftSpace,false);assert.equal(thanks,null);
 const s=live.parseLive(JSON.stringify(old));
 assert.equal(s.queue.length,1);assert.equal(s.giftSpace,false);
 assert.equal(live.parseLive(JSON.stringify({...s,thanks:'x'})),live.initialLive);
});
