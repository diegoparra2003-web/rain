/* Rain: Battle Stage — datos
   b0 = segundo del video donde cae el primer golpe ("el 1") del fragmento. Se ajusta con ?calibrar.
   bpm medido con el audio oficial de estudio. */
window.RB_DATA=(()=>{
const SONGS={
 hypeboy:{t:'Hype Boy',a:'NewJeans',v:'11cta61wi0g',bpm:100,b0:55.82,cal:1},
 danger:{t:'Danger',a:'BTS',v:'bagj78IQ3l0',bpm:112,b0:60.281,cal:1},
 lovescenario:{t:'Love Scenario',a:'iKON',v:'vecSVX1QYbQ',bpm:118,b0:50.167,cal:1},
 megustastu:{t:'Me Gustas Tu',a:'GFRIEND',v:'YYHyAIFG3iI',bpm:106,b0:55.06,cal:1},
 goodday:{t:'Good Day',a:'IU',v:'jeqdYqsrsA0',bpm:128,b0:101.039,cal:1},
 fantasticbaby:{t:'Fantastic Baby',a:'BIGBANG',v:'AAbokV76tkU',bpm:130,b0:58.082,cal:1},
 playingwithfire:{t:'Playing With Fire',a:'BLACKPINK',v:'9pdj4iJD08s',bpm:97,b0:45.121,cal:1},
 queencard:{t:'Queencard',a:'(G)I-DLE',v:'7HDeem-JaSY',bpm:130,b0:50.192,cal:1},
 ditto:{t:'Ditto',a:'NewJeans',v:'pSUydWEqKwE',bpm:134,b0:81,cal:2},
 antifragile:{t:'ANTIFRAGILE',a:'LE SSERAFIM',v:'pyf8cbqyfPs',bpm:105,b0:40.143,cal:1},
 psycho:{t:'Psycho',a:'Red Velvet',v:'uR8Mrt1IpXg',bpm:140,b0:49.901,cal:1},
 supershy:{t:'Super Shy',a:'NewJeans',v:'ArmDp-zijuc',bpm:150,b0:40.023,cal:1},
 /* solo en juego libre */
 navillera:{t:'Navillera',a:'GFRIEND',v:'1ZhDsPdvl6c',bpm:125,b0:55.186,cal:1},
 fingertip:{t:'Fingertip',a:'GFRIEND',v:'hRPrpLSo4To',bpm:122,b0:54.759,cal:1},
 mago:{t:'MAGO',a:'GFRIEND',v:'LmBYPXGqtss',bpm:120,b0:50.115,cal:1},
 bluelemonade:{t:'Blue Lemonade',a:'Red Velvet',v:'bH5rlpk70Ro',bpm:120,b0:40.131,cal:1},
 chillkill:{t:'Chill Kill',a:'Red Velvet',v:'xlyrt5eAtKI',bpm:98.65,b0:55.016,cal:1},
 magnetic:{t:'Magnetic',a:'ILLIT',v:'Vk5-c_v4gMU',bpm:131,b0:45},
 jellyous:{t:'jellyous',a:'ILLIT',v:'GkG60kISnfc',bpm:162,b0:96,cal:2},
 itsme:{t:"It's Me",a:'ILLIT',v:'bMhDJ0S0OBA',bpm:147,b0:45},
 catchcatch:{t:'Catch Catch',a:'YENA',v:'ItSKahBISg0',bpm:138,b0:45},
 whatislove:{t:'What is Love?',a:'TWICE',v:'i0p1bmr0EmE',bpm:113,b0:45},
 nxde:{t:'Nxde',a:'(G)I-DLE',v:'fCO7f0SmrDc',bpm:136,b0:45},
 zimzalabim:{t:'Zimzalabim',a:'Red Velvet',v:'YBnGBb1wg98',bpm:128,b0:45},
 /* nivel especial */
 gnarly:{t:'Gnarly',a:'KATSEYE',v:'R2-yomhYAj4',bpm:135,b0:40.154,cal:1}
};
const RIVALS=[
 {id:'kang',name:'Coach Kang',role:'Entrenador de baile',col:'#ff5a4e',songs:['hypeboy','danger','lovescenario'],extra:['navillera','itsme','zimzalabim'],
  lines:[
   [['kang','¿Tú eres la nueva trainee? A ver si aguantas mi entrenamiento.'],['rain','Aguanto eso y más, coach.']],
   [['kang','Nada mal… pero el ritmo se gana con sudor.'],['diego','¡Vamos, Rain, tú puedes! 💜']],
   [['kang','Última prueba. Si fallas, 20 vueltas a la cancha.'],['rain','Prepárese para ver un CHIMBA tras otro.']]],
  win:'Ok… tienes aura. Mucha aura.'},
 {id:'mimi',name:'Mimi Star',role:'Trainee rival',col:'#ff8fd0',songs:['megustastu','goodday','fantasticbaby'],extra:['fingertip','magnetic','whatislove'],
  lines:[
   [['mimi','Hola, soy Mimi, la center de este programa. ¿Y tú quién eres?'],['rain','La que te va a quitar el puesto.']],
   [['mimi','¡Eso fue suerte de principiante!'],['diego','Eso no fue suerte, eso fue mi novia. 😎']],
   [['mimi','Mi fancam tiene 2 millones de vistas…'],['rain','La mía va a tener más después de hoy.']]],
  win:'¿Me firmas un autógrafo? Pero no le digas a nadie…'},
 {id:'max',name:'PD Max',role:'Productor del show',col:'#ffb03a',songs:['playingwithfire','queencard','ditto'],extra:['mago','bluelemonade','catchcatch'],
  lines:[
   [['max','Soy el PD de este show. Necesito drama, ¿me lo das?'],['rain','Le doy algo mejor: talento.']],
   [['max','Las cámaras te aman… no lo arruines.'],['diego','¡RAIN! ¡RAIN! ¡RAIN! 📣']],
   [['max','Final de temporada. Todo o nada.'],['rain','Entonces, todo.']]],
  win:'Corten… ¡eso fue perfecto! Firmemos contrato ya.'},
 {id:'nova',name:'NOVA',role:'Idol virtual',col:'#58e6ff',songs:['antifragile','psycho','supershy'],extra:['chillkill','jellyous','nxde'],
  lines:[
   [['nova','SALUDOS. SOY NOVA, LA IDOL PERFECTA. PROBABILIDAD DE QUE GANES: 0,01 %.'],['rain','Me gustan esas probabilidades.']],
   [['nova','ERROR… ERROR… TU AURA SUPERA MIS CÁLCULOS.'],['diego','¡Ya casi, mi amor! 💜']],
   [['nova','MODO FINAL ACTIVADO.'],['rain','Bienvenida a mi escenario.']]],
  win:'SISTEMA… APAGÁNDOSE… AHORA… SOY… FAN… DE… RAIN…'}
];
/* nivel especial: se desbloquea al terminar la historia */
const SPECIAL={id:'diego',name:'Diego',role:'Tu fan número uno',col:'#ff5fae',songs:['gnarly'],
 lines:[[['diego','¡Sorpresa! Ganaste el Battle Stage… pero te faltaba un rival.'],['rain','¿Tú? ¿Mi fan número uno?'],
  ['diego','Hoy dejé el lightstick en la casa. Vengo a retarte con Gnarly.'],['rain','Ay, mi amor… no te voy a tener piedad.']]],
 voice:'img/voz-diego.mp3',win:"No estaba jugando en serio... Pero bueno, ya vimos el zoológico, vamos pa' ChipiCHAPEEE"};
const ENDING={title:'¡Rain gana el Battle Stage!',
 msg:'Para ti, con mucho cariño. Te amo con todo mi corazón mi vida :3',
 sign:'Tu amorcito'};
/* ventanas de juicio en segundos */
const JUDGE=[{k:'chimba',txt:'¡CHIMBA!',w:.045,score:350,acc:1,hp:2.6},{k:'aura',txt:'AURA',w:.09,score:200,acc:.8,hp:1.8},{k:'genial',txt:'Genial',w:.14,score:100,acc:.5,hp:.6}];
const MISS={k:'mierdon',txt:'Mierdón 💩',hp:-5.5};
const RANKS=[[97,'Nivel: Diosa'],[90,'Una chimba'],[80,'Bien ahí'],[65,'Normalito'],[0,'Qué oso']];
return {SONGS,RIVALS,SPECIAL,ENDING,JUDGE,MISS,RANKS};
})();

/* Generador de flechas. Determinista: la misma canción y dificultad dan siempre el mismo chart. */
window.RB_CHART=(()=>{
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* ritmos de un compás en semicorcheas (16 pasos) */
const RHY={
 easy:[[0,8],[0,4,8,12],[0,4,8],[0,8,12],[0,4,12],[0,12]],
 normal:[[0,4,8,12],[0,4,6,8,12],[0,2,4,8,12],[0,4,8,10,12],[0,3,6,8,12],[0,4,8,12,14],[0,6,8,12],[0,4,8]],
 hard:[[0,2,4,6,8,10,12,14],[0,2,4,8,10,12,14],[0,3,6,8,10,12,14],[0,4,6,8,12,14],[0,2,4,6,8,12],[0,3,6,10,12,14],[0,2,4,8,12,14]]
};
function bars(bpm){const bar=240/bpm;return Math.max(24,Math.round(66/bar/8)*8)}
function lanesFor(n,r,prev){
 const kind=Math.floor(r()*4),dir=r()<.5?1:-1,out=[];let l=prev;
 for(let i=0;i<n;i++){
  if(kind===0)l=(l+dir+4)%4;                       // escalera
  else if(kind===1)l=[0,2,1,3][(i+(prev|0))%4];      // zigzag
  else if(kind===2)l=i%2?(prev+2)%4:prev;            // rebote entre dos
  else{let x;do x=Math.floor(r()*4);while(x===l);l=x} // libre sin repetir
  if(i>0&&l===out[i-1])l=(l+1)%4;
  out.push(l)}
 return out;
}
/* bloques: grupos de 8 compases. Par: rival 2, Rain 2, rival 2, Rain 2 (Rain responde con el mismo ritmo). Impar: coro de Rain 8 compases. */
function make(key,song,diff,b0){
 const r=rng(hash(key+diff)),P=60/song.bpm,step=P/4,N=bars(song.bpm),notes=[],blocks=[];
 let lane=Math.floor(r()*4);
 const pool=RHY[diff].filter(x=>!(song.bpm>=140&&diff==='hard'&&x.length>7));
 const holdP={easy:.18,normal:.28,hard:.3}[diff],chordP={easy:0,normal:.06,hard:.18}[diff];
 const barRhythm=()=>pool[Math.floor(r()*pool.length)];
 function emit(who,barIdx,rhythms,mirror,lanesSrc){
  // rhythms: array de ritmos (uno por compás)
  let flat=[];rhythms.forEach((rh,bi)=>rh.forEach(s=>flat.push((barIdx+bi)*16+s)));
  let ls=lanesSrc?lanesSrc.map(l=>mirror?3-l:l):lanesFor(flat.length,r,lane);
  flat.forEach((st,i)=>{
   const next=i<flat.length-1?flat[i+1]:(barIdx+rhythms.length)*16;const gap=next-st;
   const n={t:b0+st*step,lane:ls[i],len:0,who};
   if(gap>=6&&r()<holdP)n.len=(gap-3)*step;
   notes.push(n);
   if(who==='p'&&st%16===0&&r()<chordP)notes.push({t:n.t,lane:(ls[i]+2)%4,len:0,who});
  });
  lane=ls[ls.length-1];return ls;
 }
 for(let g=0;g<N/8;g++){
  const base=g*8,last=g===N/8-1;
  if(g%2===0&&!last){
   for(let k=0;k<2;k++){
    const rh=[barRhythm(),barRhythm()];
    const ls=emit('r',base+k*4,rh,false);blocks.push({t:b0+(base+k*4)*4*P,who:'r'});
    emit('p',base+k*4+2,rh,r()<.5,ls);blocks.push({t:b0+(base+k*4+2)*4*P,who:'p'});
   }
  }else{
   blocks.push({t:b0+base*4*P,who:'p',chorus:true});
   for(let k=0;k<4;k++){const rh=[barRhythm(),barRhythm()];emit('p',base+k*2,rh,false)}
  }
 }
 notes.sort((a,b)=>a.t-b.t||a.lane-b.lane);
 // quitar dobles en el mismo carril y tiempo
 const seen=new Set();const out=notes.filter(n=>{const k=n.who+n.lane+'@'+n.t.toFixed(3);if(seen.has(k))return false;seen.add(k);return true});
 return {notes:out,blocks,start:b0,end:b0+N*4*P,P,bars:N};
}
return {make,bars};
})();
