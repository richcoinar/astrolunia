'use client';
import {useMemo,useState,useSyncExternalStore} from 'react';
import {dailyHoroscope,localDateISO} from '@/lib/horoscope';
import {zodiacNames,type Zodiac} from '@/lib/astrology';
// Revisa la fecha cada minuto para cambiar de día a la medianoche local.
const subscribe=(onChange:()=>void)=>{const id=setInterval(onChange,60000);return ()=>clearInterval(id);};
const getToday=()=>localDateISO();
// La página se genera en el servidor: la fecha solo se conoce en el dispositivo.
const getServerToday=()=>'';
export default function HoroscopePanel(){
 const [sign,setSign]=useState<Zodiac>('Aries');
 const today=useSyncExternalStore(subscribe,getToday,getServerToday);
 const prediction=useMemo(()=>today?dailyHoroscope(today,sign):null,[today,sign]);
 return <section className="section container" id="horoscopo"><div className="section-heading"><span className="kicker">HORÓSCOPO DIARIO</span><h2>Reflexiones <em>del día.</em></h2><p>El Sol y la Luna se calculan con efemérides reales. El texto es una interpretación simbólica, no un pronóstico comprobable.</p></div><div className="num-form"><label htmlFor="h-sign">Elegí tu signo</label><select id="h-sign" value={sign} onChange={e=>setSign(e.target.value as Zodiac)}>{zodiacNames.map(s=><option key={s}>{s}</option>)}</select>{prediction?<><h3>{prediction.sign} · {prediction.date.split('-').reverse().join('/')}</h3><p>{prediction.text}</p><small>{prediction.source}. El día corresponde a la fecha de tu dispositivo.</small></>:<p>Calculando el cielo de hoy…</p>}</div></section>;
}
