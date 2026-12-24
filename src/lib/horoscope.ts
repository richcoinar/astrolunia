import {planetPositions,zodiacNames,type Zodiac} from './astrology.ts';
/** Tema según la distancia entre el signo y el que transita la Luna (casas solares).
 *  La Luna está en un solo signo por día: cada signo recibe un tema distinto. */
const lunarThemes = [
 'La Luna está en tu signo: el foco simbólico está en vos y en cómo te mostrás.',
 'La Luna ilumina tus recursos: el foco simbólico está en lo que valorás.',
 'La Luna activa tu comunicación: el foco simbólico está en las palabras y las ideas.',
 'La Luna recorre tu espacio íntimo: el foco simbólico está en el hogar y las raíces.',
 'La Luna enciende tu creatividad: el foco simbólico está en el juego y el disfrute.',
 'La Luna acompaña tu rutina: el foco simbólico está en los hábitos y el orden.',
 'La Luna está en tu signo opuesto: el foco simbólico está en tus vínculos.',
 'La Luna invita a profundizar: el foco simbólico está en lo que querés transformar.',
 'La Luna amplía tu horizonte: el foco simbólico está en aprender y explorar.',
 'La Luna destaca tu camino: el foco simbólico está en tus metas y tu vocación.',
 'La Luna te acerca a tu comunidad: el foco simbólico está en amistades y proyectos.',
 'La Luna baja el ritmo: el foco simbólico está en el descanso y la intuición.',
] as const;
const advice = [
 'Escuchá las distintas perspectivas antes de elegir tu próximo paso.',
 'Reservá un momento para ordenar tus prioridades y tu energía.',
 'La creatividad puede ayudarte a reformular un desafío cotidiano.',
 'Una conversación tranquila puede aportar claridad.',
 'Revisá tus compromisos y concentrá tu atención en lo importante.',
 'Dale espacio al descanso y a las pequeñas cosas que disfrutás.',
 'Animate a decir con sencillez lo que venís postergando.',
 'Un cambio pequeño puede ser suficiente para empezar.',
 'Reconocé lo que ya avanzaste antes de sumar algo nuevo.',
 'Poner un límite amable también es una forma de cuidado.',
 'Probá mirar la situación desde el lugar de la otra persona.',
 'Dejá una pregunta abierta: no todo necesita respuesta hoy.',
 'Retomá una idea que habías dejado de lado.',
] as const;
/** Fecha civil AAAA-MM-DD en la zona del dispositivo, o en la zona IANA indicada. */
export function localDateISO(now:Date=new Date(),timeZone?:string):string {
 const parts=new Intl.DateTimeFormat('en-US',{timeZone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=(type:string)=>parts.find(p=>p.type===type)!.value;
 return `${get('year')}-${get('month')}-${get('day')}`;
}
export function dailyHoroscope(dateISO:string,sign:Zodiac) {
 if(!zodiacNames.includes(sign)) throw new Error('Signo no admitido.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) throw new Error('Formato de fecha inválido.');
 const date=new Date(`${dateISO}T12:00:00.000Z`);
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==dateISO) throw new Error('Fecha inválida.');
 const positions=planetPositions(date);
 const sun=positions.find(p=>p.name==='Sol')!;
 const moon=positions.find(p=>p.name==='Luna')!;
 const signIndex=zodiacNames.indexOf(sign);
 const theme=lunarThemes[(zodiacNames.indexOf(moon.sign)-signIndex+12)%12];
 // 13 consejos para 12 signos: ninguno se repite el mismo día y cada signo cambia a diario.
 const day=Math.floor(date.getTime()/86400000);
 const n=advice.length;
 const tip=advice[(((day*5+signIndex)%n)+n)%n];
 return {date:dateISO,sign,sunSign:sun.sign,moonSign:moon.sign,
  text:`El Sol transita ${sun.sign} y la Luna ${moon.sign}. ${theme} ${tip} Esta es una reflexión simbólica, no una predicción comprobable.`,
  source:'Posiciones astronómicas geocéntricas calculadas a las 12:00 UTC de esa fecha'};
}
