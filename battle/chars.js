/* Personajes originales en SVG con un esqueleto común.
   Poses (clases en el <svg>): pL pD pU pR (cantando hacia un lado), miss, cheer, sad. */
window.RB_CHARS=(()=>{
const curlRing=(cx,cy,rx,ry,n,r,col,a0=0,a1=360)=>{let s='';for(let i=0;i<n;i++){const a=(a0+(a1-a0)*i/(n-1||1))*Math.PI/180;s+=`<circle cx="${(cx+rx*Math.cos(a)).toFixed(1)}" cy="${(cy+ry*Math.sin(a)).toFixed(1)}" r="${r}" fill="${col}"/>`}return s};
const arm=(x,sleeve,skin,prop,w=17,len=52)=>`<rect x="${x-w/2}" y="138" width="${w}" height="${len}" rx="${w/2}" fill="${sleeve}"/><rect x="${x-w/2+1.5}" y="${138+len*.55}" width="${w-3}" height="${len*.45}" rx="${(w-3)/2}" fill="${skin}"/><circle cx="${x}" cy="${138+len}" r="${w*.58}" fill="${skin}"/>${prop?`<g transform="translate(${x} ${138+len})">${prop}</g>`:''}`;
const MIC=c=>`<g transform="rotate(155)"><rect x="-3.5" y="-4" width="7" height="24" rx="3" fill="#2b2340"/><circle cx="0" cy="22" r="8" fill="${c}"/><circle cx="-2.5" cy="19.5" r="2.4" fill="#fff" opacity=".6"/></g>`;
const STICK=`<g><rect x="-3" y="-6" width="6" height="30" rx="3" fill="#eee"/><circle cx="0" cy="30" r="11" fill="#ff5fae" class="glow"/><circle cx="-3" cy="27" r="3.5" fill="#fff" opacity=".75"/></g>`;
function eyes(o){
 const y=o.eyeY||96,lash=o.lash?`<path d="M64 ${y-9}l-6-4M68 ${y-11}l-3-5M136 ${y-9}l6-4M132 ${y-11}l3-5" stroke="#1a0f14" stroke-width="2.4" stroke-linecap="round"/>`:'';
 if(o.shades)return `<rect x="56" y="${y-10}" width="38" height="19" rx="7" fill="#111"/><rect x="106" y="${y-10}" width="38" height="19" rx="7" fill="#111"/><rect x="92" y="${y-4}" width="16" height="4" fill="#111"/><path d="M62 ${y-5}h10" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
 if(o.visor)return `<rect x="50" y="${y-12}" width="100" height="22" rx="11" fill="#0b2b3f" stroke="#58e6ff" stroke-width="3"/><g class="vis"><rect x="64" y="${y-4}" width="20" height="6" rx="3" fill="#58e6ff"/><rect x="116" y="${y-4}" width="20" height="6" rx="3" fill="#58e6ff"/></g>`;
 return `<g class="eyes"><ellipse cx="76" cy="${y}" rx="${o.er||8}" ry="${(o.er||8)*1.2}" fill="#1a0f14"/><ellipse cx="124" cy="${y}" rx="${o.er||8}" ry="${(o.er||8)*1.2}" fill="#1a0f14"/><circle cx="79" cy="${y-4}" r="3" fill="#fff"/><circle cx="127" cy="${y-4}" r="3" fill="#fff"/></g><g class="eyesC"><path d="M67 ${y}q9 -8 18 0M115 ${y}q9 -8 18 0" stroke="#1a0f14" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>${lash}
  <path d="M64 ${y-17}q12 -6 22 -1M114 ${y-18}q10 -5 22 1" stroke="${o.brow||'#2a1712'}" stroke-width="${o.browW||3.5}" fill="none" stroke-linecap="round"/>`;
}
function mouths(o){const y=o.mouthY||121;return `<g class="m-idle"><path d="M88 ${y}q12 10 24 0" stroke="#5a1f2b" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
 <g class="m-sing"><ellipse cx="100" cy="${y+3}" rx="9" ry="10" fill="#5a1f2b"/><ellipse cx="100" cy="${y+8}" rx="5.5" ry="3.5" fill="#ff7e9a"/></g>
 <g class="m-miss"><path d="M86 ${y+6}q5 -7 9 0t9 0t9 0" stroke="#5a1f2b" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`}
function face(o){return `<circle cx="100" cy="92" r="52" fill="${o.skin}"/>
 ${o.ears!==false?`<circle cx="49" cy="98" r="9" fill="${o.skin}"/><circle cx="151" cy="98" r="9" fill="${o.skin}"/>`:''}
 <ellipse cx="66" cy="112" rx="9" ry="5.5" fill="${o.blush||'#ff7e9a'}" opacity=".45"/><ellipse cx="134" cy="112" rx="9" ry="5.5" fill="${o.blush||'#ff7e9a'}" opacity=".45"/>
 ${eyes(o)}<path d="M100 101q-4 9 0 10" stroke="${o.nose||'rgba(90,40,30,.45)'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>${mouths(o)}`}
function build(o,head){
 const vb=head?'38 26 124 124':'0 0 200 262';
 return `<svg class="ch ch-${o.id}" viewBox="${vb}" aria-hidden="true" overflow="visible"><g class="whole">
  <g class="legs">${o.legs}</g>
  <g class="hd">${o.hairBack||''}</g>
  <g class="armL">${arm(70,o.sleeve,o.skin,o.propL)}</g>
  <g class="torso">${o.torso}</g>
  <g class="armR">${arm(130,o.sleeve,o.skin,o.propR)}</g>
  <g class="hd"><rect x="90" y="128" width="20" height="14" fill="${o.skin}"/>${face(o)}${o.hairFront||''}${o.acc||''}</g>
 </g></svg>`;
}
const legs=(pant,shoe,skin,skirt)=>skirt?`<rect x="78" y="200" width="16" height="44" rx="7" fill="${skin}"/><rect x="106" y="200" width="16" height="44" rx="7" fill="${skin}"/><ellipse cx="85" cy="247" rx="14" ry="8" fill="${shoe}"/><ellipse cx="115" cy="247" rx="14" ry="8" fill="${shoe}"/>`
 :`<rect x="75" y="192" width="22" height="54" rx="9" fill="${pant}"/><rect x="103" y="192" width="22" height="54" rx="9" fill="${pant}"/><ellipse cx="85" cy="248" rx="15" ry="8" fill="${shoe}"/><ellipse cx="115" cy="248" rx="15" ry="8" fill="${shoe}"/>`;

const C={};
/* RAIN: rizos grandes y oscuros, pañoleta naranja, piercing en el septum, top negro de tiras y falda blanca con florecitas */
{const skin='#b9774f',hair='#24130f';
 C.rain={id:'rain',name:'Rain',skin,blush:'#e0605a',lash:true,brow:'#24130f',sleeve:skin,
  hairBack:`<ellipse cx="100" cy="128" rx="70" ry="86" fill="${hair}"/>${curlRing(100,128,70,86,26,17,hair)}${curlRing(100,150,58,70,14,14,'#3a2018',200,340)}`,
  hairFront:`${curlRing(100,86,50,46,13,14,hair,185,355)}${curlRing(50,128,8,40,5,13,hair,-90,90)}${curlRing(150,128,8,40,5,13,hair,90,270)}<circle cx="70" cy="56" r="4" fill="#4a2a1e"/><circle cx="128" cy="52" r="4" fill="#4a2a1e"/>`,
  acc:`<path d="M48 70q52 -46 104 0l-5 12q-47 -36 -94 0z" fill="#e8562a"/><path d="M62 62q10 -8 20 -4M92 50q12 -3 22 2M124 56q9 4 16 12" stroke="#fff3e6" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="76" cy="66" r="3" fill="#ffb02e"/><circle cx="106" cy="57" r="3" fill="#ffb02e"/><path d="M150 72l16 -6 -4 14z M150 72l12 12 -14 2z" fill="#e8562a"/>
   <path d="M95 111q5 6 10 0" stroke="#e8c25a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  torso:`<path d="M72 140q28 -8 56 0l6 58q-34 8 -68 0z" fill="#17131c"/><path d="M80 142l20 -10 20 10" stroke="#17131c" stroke-width="6" fill="none"/><path d="M84 152q16 10 32 0" stroke="#ff5fae" stroke-width="2.5" fill="none" opacity=".8"/>
   <path d="M64 192q36 -8 72 0l14 40q-50 12 -100 0z" fill="#fbf5e6"/>${[[78,205],[96,214],[116,204],[128,222],[86,226],[108,228]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#f2c94c"/><circle cx="${x}" cy="${y}" r="1.3" fill="#e8562a"/>`).join('')}`,
  legs:legs(0,'#ffffff',skin,true),propR:MIC('#ff5fae')};}
/* DIEGO: rizos cortos, gafas de marco delgado dorado, barba, camisa a cuadros sobre camiseta blanca, con lightstick */
{const skin='#e3b18e',hair='#1d120d';
 C.diego={id:'diego',name:'Diego',skin,blush:'#e88d7a',brow:'#1d120d',browW:4.5,
  sleeve:'url(#plaid)',
  hairBack:'',
  hairFront:`${curlRing(100,62,40,20,11,13,hair,170,370)}<circle cx="80" cy="50" r="12" fill="${hair}"/><circle cx="100" cy="44" r="13" fill="${hair}"/><circle cx="120" cy="50" r="12" fill="${hair}"/><circle cx="90" cy="58" r="9" fill="#2c1c15"/><circle cx="112" cy="57" r="9" fill="#2c1c15"/>
   <path d="M52 100q-2 -26 6 -38M148 100q2 -26 -6 -38" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  acc:`<path d="M54 104q4 34 46 40q42 -6 46 -40q-6 22 -22 26q-24 6 -48 0q-16 -4 -22 -26z" fill="${hair}" opacity=".88"/><path d="M84 114q16 -7 32 0q-4 4 -16 3q-12 1 -16 -3z" fill="${hair}"/><path d="M96 131q4 6 8 0z" fill="${hair}"/>
   <g fill="rgba(200,230,255,.18)" stroke="#c9a25a" stroke-width="2.6"><rect x="58" y="84" width="36" height="26" rx="8"/><rect x="106" y="84" width="36" height="26" rx="8"/></g><path d="M94 92q6 -4 12 0" stroke="#c9a25a" stroke-width="2.6" fill="none"/><path d="M58 90l-8 -3M142 90l8 -3" stroke="#c9a25a" stroke-width="2.6"/>`,
  torso:`<defs><pattern id="plaid" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#d9d2d6"/><rect width="5" height="14" fill="#b98a9a" opacity=".7"/><rect width="14" height="4" fill="#8f7f8e" opacity=".55"/><rect x="9" width="1.5" height="14" fill="#fff" opacity=".7"/></pattern></defs>
   <path d="M70 140q30 -8 60 0l6 58q-36 8 -72 0z" fill="url(#plaid)"/><path d="M88 138h24l-2 62h-20z" fill="#fafafa"/><path d="M88 138l-6 14M112 138l6 14" stroke="#8f7f8e" stroke-width="3"/>`,
  legs:legs('#2c3550','#222',skin),propR:STICK};}
/* COACH KANG: rapado, gafas oscuras, sudadera roja con rayas y silbato */
C.kang={id:'kang',name:'Coach Kang',skin:'#e7bd95',shades:true,brow:'#111',sleeve:'#e53935',
 hairFront:`<path d="M50 80q4 -36 50 -40q46 4 50 40q-8 -18 -50 -20q-42 2 -50 20z" fill="#1b1b1b"/><path d="M46 72q54 -44 108 0l-2 8q-52 -34 -104 0z" fill="#fff"/><path d="M46 72q54 -44 108 0" fill="none" stroke="#e53935" stroke-width="6"/><path d="M146 74l26 4 -26 6z" fill="#e53935"/>`,
 torso:`<path d="M68 140q32 -10 64 0l6 58q-38 8 -76 0z" fill="#e53935"/><path d="M76 146l-4 50M124 146l4 50" stroke="#fff" stroke-width="4"/><path d="M90 136q10 22 20 0" stroke="#bbb" stroke-width="2" fill="none"/><rect x="103" y="156" width="12" height="7" rx="3" fill="#c8c8c8"/>`,
 legs:legs('#e53935','#fff',0),propR:MIC('#e53935')};
/* MIMI STAR: moñitos rosados, estrella en el pelo, vestido lila */
C.mimi={id:'mimi',name:'Mimi Star',skin:'#f3d0b6',lash:true,brow:'#c76a9a',sleeve:'#c9a7ff',
 hairBack:`<path d="M48 96q0 -58 52 -60q52 2 52 60v40q-52 10 -104 0z" fill="#ff9ccf"/>`,
 hairFront:`<circle cx="56" cy="46" r="20" fill="#ff9ccf"/><circle cx="144" cy="46" r="20" fill="#ff9ccf"/><path d="M50 92q8 -44 50 -46q42 2 50 46q-14 -22 -28 -24q-10 10 -22 6q-12 4 -22 -6q-16 4 -28 24z" fill="#ff9ccf"/><circle cx="56" cy="46" r="7" fill="#ffc9e6"/><circle cx="144" cy="46" r="7" fill="#ffc9e6"/>`,
 acc:`<path d="M132 62l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" fill="#ffd166"/>`,
 torso:`<path d="M72 140q28 -8 56 0l4 44q-32 6 -64 0z" fill="#c9a7ff"/><path d="M62 180q38 -8 76 0l12 36q-50 12 -100 0z" fill="#e7d9ff"/><circle cx="100" cy="152" r="5" fill="#ff5fae"/>`,
 legs:legs(0,'#ff5fae','#f3d0b6',true),propR:MIC('#ffd166')};
/* PD MAX: pelo despeinado, audífonos con micrófono, buzo negro */
C.max={id:'max',name:'PD Max',skin:'#d8a079',brow:'#3a2414',browW:5,sleeve:'#232129',
 hairFront:`<path d="M48 88q-4 -50 52 -52q56 2 52 52q-6 -14 -16 -22l-4 12q-8 -14 -16 -18l-4 12q-8 -14 -14 -16q-4 10 -12 14q-4 -10 -10 -12q-6 12 -16 18q-4 -8 -12 12z" fill="#5a3418"/>`,
 acc:`<path d="M46 98q0 -64 54 -64q54 0 54 64" stroke="#111" stroke-width="7" fill="none"/><rect x="38" y="86" width="16" height="28" rx="7" fill="#222"/><rect x="146" y="86" width="16" height="28" rx="7" fill="#222"/><path d="M146 108q-4 22 -36 20" stroke="#222" stroke-width="3.5" fill="none"/><circle cx="110" cy="128" r="4" fill="#ffb03a"/>`,
 torso:`<path d="M66 140q34 -10 68 0l6 58q-40 8 -80 0z" fill="#232129"/><text x="100" y="178" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" fill="#ffb03a">PD</text>`,
 legs:legs('#6b6a4e','#111',0),propR:MIC('#ffb03a')};
/* NOVA: idol virtual holográfica */
C.nova={id:'nova',name:'NOVA',skin:'#c6f3ff',visor:true,blush:'#58e6ff',nose:'rgba(40,120,160,.4)',sleeve:'#e8f6ff',
 hairBack:`<path d="M44 100q-4 -66 56 -66q60 0 56 66l4 34q-20 -6 -28 -30h-64q-8 24 -28 30z" fill="#eafcff"/>`,
 hairFront:`<path d="M46 98q2 -60 54 -62q52 2 54 62q-24 -26 -54 -26q-30 0 -54 26z" fill="#eafcff"/><path d="M70 46q30 -12 60 0" stroke="#58e6ff" stroke-width="4" fill="none" opacity=".8"/>`,
 torso:`<path d="M70 140q30 -8 60 0l6 58q-36 8 -72 0z" fill="#e8f6ff"/><path d="M80 150h40M78 166h44M80 182h40" stroke="#58e6ff" stroke-width="2.5" opacity=".7"/><circle cx="100" cy="160" r="6" fill="#58e6ff"/>`,
 legs:legs('#d6eef8','#58e6ff',0),propR:MIC('#58e6ff')};
// Personajes dibujados como imágenes (una por pose)
const SPR={rain:{w:434,h:560,head:'92 18 250 250',poses:{idle:'idle',L:'L',D:'D',U:'U',R:'R',miss:'miss'}},
 diego:{w:411,h:560,head:'92 6 245 245',poses:{idle:'idle',cheer:'cheer',sad:'sad',L:'cheer',D:'idle',U:'cheer',R:'cheer',miss:'sad'}},
 kang:{w:422,h:560,head:'95 5 225 225',poses:{idle:'idle',L:'L',D:'D',U:'U',R:'R'}},
 mimi:{w:385,h:560,head:'70 15 245 245',poses:{idle:'idle',L:'L',D:'D',U:'U',R:'R'}}};
function sprite(id,head){const o=SPR[id];
 return `<svg class="ch ch-${id}" viewBox="${head?o.head:'0 0 '+o.w+' '+o.h}" aria-hidden="true" overflow="${head?'hidden':'visible'}"><g class="whole spr">${
  Object.keys(o.poses).filter(k=>!head||k==='idle').map(k=>`<image class="i-${k}" href="img/${id}-${o.poses[k]}.webp" width="${o.w}" height="${o.h}"/>`).join('')}</g></svg>`}
const svg=(id,head)=>SPR[id]?sprite(id,head):build(C[id],head);
return {C,svg};
})();
