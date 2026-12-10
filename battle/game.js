(()=>{
const {SONGS,RIVALS,SPECIAL,ENDING,JUDGE,MISS,RANKS}=RB_DATA;
const $=s=>document.querySelector(s);
const Q=new URLSearchParams(location.search);
const MOCK=Q.has('mock'),BOT=Q.has('bot');
const CALMODE=Q.has('calibrar')||/calibrar/i.test(location.hash);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('es');
const DIFFS=[['easy','Fácil'],['normal','Normal'],['hard','Difícil']];
const LANE_COL=['#ff5fae','#58e6ff','#ffd166','#b49bff'];
const POSES=['pL','pD','pU','pR'];

/* ---------------- guardado ---------------- */
const KEY='rain-battle-v1',CKEY='rain-battle-cal';
const DEF={beaten:[],week:{},best:{},diff:'normal',speed:1,off:0,seen:false,sp:0};
let SV=Object.assign({},DEF);
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)SV=Object.assign({},DEF,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};
let CALS={};try{CALS=JSON.parse(localStorage.getItem(CKEY)||'{}')||{}}catch(e){}
const saveCal=()=>{try{localStorage.setItem(CKEY,JSON.stringify(CALS))}catch(e){}};
const songOf=k=>{const s=SONGS[k],c0=CALS[k],c=c0&&(c0.r||0)>=(s.cal||0)?c0:null;return Object.assign({},s,c?{b0:c.b0,bpm:c.bpm||s.bpm}:{},c&&c.v?{v:c.v}:{})};
const isCal=k=>!!(CALS[k]||SONGS[k].cal);
const ALLR=RIVALS.concat([SPECIAL]);
const rivalOfSong=k=>ALLR.find(r=>r.songs.includes(k)||(r.extra||[]).includes(k))||RIVALS[0];
const rivalById=id=>ALLR.find(r=>r.id===id);
const spOpen=()=>CALMODE||SV.beaten.includes(RIVALS.length-1);
const unlocked=i=>i===0||SV.beaten.includes(i-1);

/* ---------------- sonido (Web Audio) ---------------- */
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,d,type,vol,f2,at){const c=ac();if(!c)return;const t=at!=null?at:c.currentTime+t0,o=c.createOscillator(),g=c.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.15,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}
const SFX={
 tap:()=>tone(700,0,.05,'sine',.06),
 miss:()=>{tone(330,0,.22,'triangle',.16,110);tone(170,.12,.25,'square',.05,80)},
 win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.3,'square',.07));[1319,1568,2093].forEach((f,i)=>tone(f,.5+i*.08,.4,'sine',.07))},
 lose:()=>[392,349,311,262].forEach((f,i)=>tone(f,i*.2,.35,'triangle',.12)),
 aura:()=>[1568,2093].forEach((f,i)=>tone(f,i*.06,.18,'sine',.05))
};
const sfx=k=>{try{SFX[k]()}catch(e){}};
document.addEventListener('pointerdown',()=>ac(),{once:true});

/* ---------------- personajes ---------------- */
const timers={};
function setChar(slot,id){$('#'+slot).innerHTML=RB_CHARS.svg(id)}
function pose(slot,cls,ms){
 const el=$('#'+slot+' svg');if(!el)return;
 el.classList.remove('pL','pD','pU','pR','sing','miss','cheer','sad');
 if(cls)cls.split(' ').forEach(c=>el.classList.add(c));
 clearTimeout(timers[slot]);if(ms)timers[slot]=setTimeout(()=>el.classList.remove('pL','pD','pU','pR','sing','miss','cheer','sad'),ms);
}
const BGS={kang:'icesi',mimi:'yumbo',max:'mall',nova:'taller',diego:'zoo'};
function setStage(rivalId){
 const bg=BGS[rivalId];$('#stage').classList.toggle('has-bg',!!bg);$('#bg').style.backgroundImage=bg?`url(img/bg-${bg}.png)`:'';
 setChar('rn','rain');if(rivalId==='diego')$('#dg').innerHTML='';else setChar('dg','diego');setChar('rv',rivalId);
 const r=rivalById(rivalId);
 $('#icoR').innerHTML=RB_CHARS.svg(rivalId,true);$('#icoP').innerHTML=RB_CHARS.svg('rain',true);
 $('#hp .bar').style.setProperty('--rv',r?r.col:'#ff5a4e');
}

/* ---------------- YouTube y reloj ---------------- */
let ytReady=false,ytFail=false,player=null,ytWait=[];
window.onYouTubeIframeAPIReady=()=>{ytReady=true;ytWait.splice(0).forEach(f=>f())};
if(!MOCK){const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{ytFail=true};document.head.appendChild(s)}
const clk={vt:0,pt:0,on:false,mock:false};
function sample(){
 const now=performance.now();
 if(clk.mock)return;
 if(!player||!player.getCurrentTime)return;
 let st=-1,vt=0;try{st=player.getPlayerState();vt=player.getCurrentTime()}catch(e){return}
 if(st!==1){clk.on=false;clk.vt=vt;clk.pt=now;return}
 if(!clk.on){clk.on=true;clk.vt=vt;clk.pt=now;return}
 const pred=clk.vt+(now-clk.pt)/1000,err=vt-pred;
 clk.vt=Math.abs(err)>.2?vt:pred+err*.05;clk.pt=now;
}
const vtime=()=>clk.on?clk.vt+(performance.now()-clk.pt)/1000:clk.vt;
function killPlayer(){if(player&&player.destroy){try{player.destroy()}catch(e){}}player=null;clk.on=false;clk.mock=false;if(!$('#yt'))$('.led').insertAdjacentHTML('afterbegin','<div id="yt"></div>')}
function loadVideo(v,startAt,onState,onFail){
 killPlayer();
 if(MOCK||ytFail){onFail&&onFail();return}
 const make=()=>{player=new YT.Player('yt',{videoId:v,playerVars:{start:Math.max(0,Math.floor(startAt)),controls:0,playsinline:1,rel:0,modestbranding:1,disablekb:1,fs:0,iv_load_policy:3},
  events:{onStateChange:e=>onState&&onState(e.data),onError:e=>onFail&&onFail(e&&e.data)}})};
 if(ytReady)make();else ytWait.push(make);
 setTimeout(()=>{if(!ytReady&&onFail)onFail()},9000);
}
function mockPlay(t){clk.mock=true;clk.on=true;clk.vt=t;clk.pt=performance.now()}
function mockPause(){if(clk.mock){clk.vt=vtime();clk.pt=performance.now();clk.on=false}}
function mockResume(){if(clk.mock){clk.pt=performance.now();clk.on=true}}
const playV=()=>{if(clk.mock)mockResume();else try{player.playVideo()}catch(e){}};
const pauseV=()=>{if(clk.mock)mockPause();else try{player.pauseVideo()}catch(e){}};

/* ---------------- canvas ---------------- */
const cv=$('#cv'),cx=cv.getContext('2d');let W=0,H=0,DPR=1,LW=0,X0=0,REC=0,NS=0;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);const r=cv.getBoundingClientRect();W=cv.width=Math.round(r.width*DPR);H=cv.height=Math.round(r.height*DPR);
 LW=Math.min(W/4,118*DPR);X0=(W-LW*4)/2;NS=LW*.78;REC=H-NS*.75-14*DPR}
addEventListener('resize',resize);
const ARROW=new Path2D('M0 -0.46 L0.46 0 L0.2 0 L0.2 0.42 L-0.2 0.42 L-0.2 0 L-0.46 0 Z');
const ROT=[-Math.PI/2,Math.PI,0,Math.PI/2];
function arrow(l,x,y,s,fill,stroke,lw,alpha){cx.save();cx.globalAlpha=alpha==null?1:alpha;cx.translate(x,y);cx.rotate(ROT[l]);cx.scale(s,s);cx.lineJoin='round';
 if(fill){cx.fillStyle=fill;cx.fill(ARROW)}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw/s;cx.stroke(ARROW)}cx.restore()}

/* ---------------- partida ---------------- */
let G=null;const held=[0,0,0,0],flash=[0,0,0,0],ptr=new Map();let sparks=[];
function newGame(key,mode,diff){
 const s=songOf(key),ch=RB_CHART.make(key,s,diff,s.b0);
 return {key,s,mode,diff,ch,notes:ch.notes.map(n=>Object.assign({},n)),hp:50,score:0,combo:0,maxCombo:0,cnt:{chimba:0,aura:0,genial:0,mierdon:0},acc:0,judged:0,deltas:[],
  state:'wait',rival:rivalOfSong(key),startAt:Math.max(0,s.b0-Math.max(3,8*60/s.bpm)),lastBeat:-99,block:-1,seeked:false,playedOnce:false};
}
function playSong(key,mode,diff){
 G=newGame(key,mode,diff||SV.diff);
 document.documentElement.style.setProperty('--beat',(60/G.s.bpm).toFixed(3)+'s');
 setStage(G.rival.id);resize();
 Object.assign($('#banner'),{textContent:''});$('#combo').textContent='';hpDraw();
 $('#pause').hidden=false;$('.led').classList.remove('lock');
 ui('clear',`<div class="card" style="position:absolute;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));margin:0;text-align:center">
  <p class="ko" style="margin:0">${esc(G.s.a)}</p><h2 style="margin:2px 0 6px">${esc(G.s.t)}</h2>
  <p class="mute" id="kickMsg" style="margin:0 0 4px">${MOCK?'Modo de prueba sin video.':'Cuando estés lista, dale a empezar.'}</p>
  <button class="big" id="kick">▶ ¡Empezar!</button>
  <button class="big ghost" id="leave">Salir</button></div>`);
 $('#kick').onclick=()=>{sfx('tap');if(MOCK||clk.mock||ytFail||(G&&G.vfail)){startMock();return}try{player.unMute();player.playVideo()}catch(e){}
  clearTimeout(G.kickT);const g=G;G.kickT=setTimeout(()=>{if(G===g&&G.state==='wait'){$('.led').classList.remove('shield');$('#tapHint').hidden=false;$('#kickMsg').innerHTML='Si no suena, toca el <b>video de arriba</b>.'}},3500)};
 $('#leave').onclick=()=>{sfx('tap');exitSong()};
 $('#tapHint').hidden=true;$('.led').classList.add('shield');
 loadVideo(G.s.v,G.startAt,st=>{
  if(!G)return;
  if(st===1){
   if(!G.seeked){G.seeked=true;let vt=0;try{vt=player.getCurrentTime()}catch(e){}if(vt<G.startAt-1.5||vt>G.startAt+4){try{player.seekTo(G.startAt,true)}catch(e){}}}
   if(G.state==='wait'){G.state='play';clearTimeout(G.kickT);$('#tapHint').hidden=true;$('.led').classList.remove('shield');$('.led').classList.add('lock');hideUI()}
   else if(G.state==='paused'){G.state='play';hideUI()}
  }
  if(st===2&&G.state==='play'){G.state='paused';showPause()}
 },code=>{if(G&&G.state==='wait'){G.vfail=true;$('#tapHint').hidden=true;$('#kick').textContent='Jugar con metrónomo (sin video)';if(!MOCK)$('#kickMsg').textContent=vErr(code)}});
}
const vErr=c=>c===101||c===150||c===152?`YouTube no deja reproducir este video dentro del juego (error ${c}).`:c===100?'Este video ya no existe en YouTube (error 100).':c?`El video no cargó (error ${c}).`:'No se pudo conectar con YouTube.';
function startMock(){killPlayer();mockPlay(G.startAt);G.mockClicks=true;G.state='play';$('#tapHint').hidden=true;hideUI()}
function exitSong(){if(G)clearTimeout(G.kickT);$('.led').classList.remove('shield');killPlayer();G=null;hpDraw();$('#pause').hidden=true;$('#tapHint').hidden=true;['rn','rv','dg'].forEach(s=>pose(s,''));title()}

/* juicio */
function press(l){
 flash[l]=performance.now();
 if(!G||G.state!=='play')return;
 const t=vtime()-SV.off/1000;let best=null;
 for(const n of G.notes){if(n.who!=='p'||n.judged||n.lane!==l)continue;const d=t-n.t;if(d<-JUDGE[2].w)break;if(Math.abs(d)<=JUDGE[2].w){best=n;break}}
 if(!best){pose('rn',POSES[l]+' sing',160);return}
 const d=t-best.t,j=JUDGE.find(x=>Math.abs(d)<=x.w);
 best.judged=true;best.res=j.k;if(best.len>0)best.holding=true;
 G.deltas.push(d);G.cnt[j.k]++;G.judged++;G.acc+=j.acc;G.score+=j.score;G.hp=Math.min(100,G.hp+j.hp);G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo);
 showJudge(j.k,j.txt);pose('rn',POSES[l]+' sing',Math.max(220,best.len*1000));
 if(j.k==='chimba')spark(l,14);
 if(G.combo>0&&G.combo%25===0){pose('dg','cheer',700);sfx('aura')}
 comboDraw();hpDraw();
}
function release(l){}
function miss(n,why){
 n.judged=true;n.res='mierdon';G.cnt.mierdon++;G.judged++;G.hp+=MISS.hp;
 if(G.combo>=10){const c=$('#combo');c.textContent='−1000 aura';c.className='lost';void c.offsetWidth;c.className='lost'}else $('#combo').textContent='';
 G.combo=0;showJudge('mierdon',MISS.txt);sfx('miss');pose('rn','miss',380);pose('dg','sad',600);hpDraw();
 if(navigator.vibrate)try{navigator.vibrate(40)}catch(e){}
}
function showJudge(k,txt){const j=$('#judge');j.className=k;j.textContent=txt;void j.offsetWidth;j.className=k+' go'}
function comboDraw(){const c=$('#combo');if(G.combo>=5){c.className='';c.textContent=`Aura ×${G.combo}`}else if(!c.classList.contains('lost'))c.textContent=''}
function hpDraw(){$('#hp').classList.toggle('on',!!G);if(!G)return;const hp=Math.max(0,Math.min(100,G.hp));$('#hpMe').style.width=hp+'%';
 const x=`calc(12px + (100% - 24px) * ${(100-hp)/100})`;$('#icoR').style.left=x;$('#icoP').style.left=x;
 const acc=G.judged?G.acc/G.judged*100:100;$('#score').textContent=`${fmt(G.score)} puntos · ${acc.toFixed(1).replace('.',',')} %`}
function spark(l,n){for(let i=0;i<n;i++)sparks.push({x:X0+LW*(l+.5),y:REC,vx:(Math.random()-.5)*7*DPR,vy:(-Math.random()*6-1)*DPR,life:1,c:LANE_COL[l]})}

/* bucle */
function update(){
 const t=vtime()-SV.off/1000,P=60/G.s.bpm;
 if(BOT){for(const n of G.notes){if(n.who==='p'&&!n.judged&&t>=n.t-.004){held[n.lane]++;press(n.lane);const l=n.lane;setTimeout(()=>{held[l]=Math.max(0,held[l]-1)},Math.max(60,n.len*1000+30))}}}
 for(const n of G.notes){
  if(n.t>t+.2)break;
  if(n.who==='r'){if(!n.done&&t>=n.t){n.done=true;pose('rv',POSES[n.lane]+' sing',Math.max(220,n.len*1000))}continue}
  if(!n.judged&&t>n.t+JUDGE[2].w)miss(n);
 }
 for(const n of G.notes){if(!n.holding)continue;
  if(t>=n.t+n.len){n.holding=false;n.done=true;G.hp=Math.min(100,G.hp+1.2);G.score+=Math.round(n.len*120);hpDraw()}
  else if(held[n.lane]===0&&t<n.t+n.len-.12){n.holding=false;n.broken=true;G.combo=0;G.hp-=3;showJudge('mierdon','Soltaste 💩');sfx('miss');pose('rn','miss',300);hpDraw();$('#combo').textContent=''}}
 // turnos
 let bi=-1;for(let i=0;i<G.ch.blocks.length;i++)if(G.ch.blocks[i].t<=t+P)bi=i;
 if(bi!==G.block){G.block=bi;const b=G.ch.blocks[bi],el=$('#banner');if(b){el.className=b.who==='r'?'':b.chorus?'ch':'me';el.textContent=b.who==='r'?`Turno de ${G.rival.name}`:b.chorus?'¡Coro! Todo tuyo, Rain':'¡Tu turno, Rain!'}}
 // pulso del escenario
 const beat=Math.floor((t-G.ch.start)/P);
 if(beat!==G.lastBeat&&t>G.ch.start-8*P){G.lastBeat=beat;const s=$('#stage');s.classList.remove('bop');void s.offsetWidth;s.classList.add('bop');
  if(G.mockClicks){const c=ac();if(c)tone(beat%4===0?1500:1000,0,.04,'square',.05)}}
 if(G.hp<=0){finish(false);return}
 if(t>G.ch.end+P*1.5)finish(true);
}
function draw(){
 cx.clearRect(0,0,W,H);if(!W)return;
 const t=(G?vtime():0)-SV.off/1000,spd=H*.78*(SV.speed||1);
 for(let l=0;l<4;l++){const x=X0+LW*l;cx.fillStyle=held[l]?'rgba(255,255,255,.07)':'rgba(255,255,255,.025)';cx.fillRect(x+2*DPR,0,LW-4*DPR,H)}
 const now=performance.now();
 for(let l=0;l<4;l++){const x=X0+LW*(l+.5),f=Math.max(0,1-(now-flash[l])/180);
  arrow(l,x,REC,NS*(held[l]?.9:1),held[l]?LANE_COL[l]:'rgba(20,12,40,.85)','rgba(255,255,255,'+(.45+f*.5)+')',3*DPR,1);
  if(f>0){cx.save();cx.globalAlpha=f*.6;cx.fillStyle=LANE_COL[l];cx.beginPath();cx.arc(x,REC,NS*.62,0,7);cx.fill();cx.restore()}}
 if(G){
  for(const n of G.notes){
   const dy=(n.t-t)*spd;if(dy>REC+NS)break;
   if(n.who==='p'&&n.judged&&!n.holding)continue;
   if(n.who==='r'&&n.done&&t>n.t+n.len)continue;
   const x=X0+LW*(n.lane+.5);let y=REC-dy;
   const isR=n.who==='r',s=isR?NS*.6:NS;
   if(n.len>0){const yt=REC-(n.t+n.len-t)*spd;let yh=n.holding||(isR&&t>=n.t)?REC:y;if(yh>yt){cx.save();cx.globalAlpha=isR?.3:.75;cx.fillStyle=isR?'#9b8ac9':LANE_COL[n.lane];const w=s*.3;cx.beginPath();cx.roundRect?cx.roundRect(x-w/2,yt,w,yh-yt,w/2):cx.rect(x-w/2,yt,w,yh-yt);cx.fill();cx.restore()}}
   if(n.holding||(isR&&t>=n.t))continue;
   if(y<-NS)continue;
   if(isR)arrow(n.lane,x,y,s,null,'rgba(200,185,255,.55)',2.5*DPR,.8);
   else arrow(n.lane,x,y,s,LANE_COL[n.lane],'#fff',3*DPR,1);
  }
 }
 sparks=sparks.filter(p=>(p.life-=.035)>0);for(const p of sparks){p.x+=p.vx;p.y+=p.vy;p.vy+=.25*DPR;cx.globalAlpha=p.life;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,4*DPR,4*DPR)}cx.globalAlpha=1;
}
function loop(){
 sample();
 if(G&&G.state==='play')update();
 if(CAL)calTick();
 draw();requestAnimationFrame(loop);
}

/* entrada */
function laneAt(e){const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)*DPR;return Math.max(0,Math.min(3,Math.floor((x-X0)/LW)))}
cv.addEventListener('pointerdown',e=>{e.preventDefault();ac();const l=laneAt(e);ptr.set(e.pointerId,l);held[l]++;press(l);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId),l=laneAt(e);if(l!==o){held[o]=Math.max(0,held[o]-1);held[l]++;ptr.set(e.pointerId,l)}});
const up=e=>{if(!ptr.has(e.pointerId))return;const l=ptr.get(e.pointerId);held[l]=Math.max(0,held[l]-1);ptr.delete(e.pointerId)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
const KEYS={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,KeyD:0,KeyF:1,KeyJ:2,KeyK:3,KeyA:0,KeyS:1,KeyW:2};
addEventListener('keydown',e=>{const l=KEYS[e.code];if(l==null||e.repeat)return;if(G&&G.state==='play')e.preventDefault();held[l]++;press(l)});
addEventListener('keyup',e=>{const l=KEYS[e.code];if(l==null)return;held[l]=Math.max(0,held[l]-1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.state==='play'){pauseV();G.state='paused';showPause()}});
$('#pause').onclick=()=>{if(G&&G.state==='play'){sfx('tap');pauseV();G.state='paused';showPause()}};

/* ---------------- pantallas ---------------- */
const U=$('#ui');
function ui(cls,html){U.className=cls||'';U.innerHTML=html;U.hidden=false;U.scrollTop=0}
function hideUI(){U.hidden=true;U.innerHTML=''}
function showPause(){
 ui('',`<div class="card" style="text-align:center;margin-top:30%"><h2>Pausa</h2><p class="mute">${esc(G.s.t)} · ${esc(G.s.a)}</p>
  <button class="big" id="go">Continuar</button><button class="big ghost" id="re">Reiniciar canción</button><button class="big ghost" id="out">Salir</button></div>`);
 $('#go').onclick=()=>{sfx('tap');hideUI();G.state='play';playV()};
 $('#re').onclick=()=>{sfx('tap');const {key,mode,diff}=G;playSong(key,mode,diff)};
 $('#out').onclick=()=>{sfx('tap');exitSong()};
}
function title(){
 setStage('kang');$('#rv').innerHTML='';$('#banner').textContent='';$('#combo').textContent='';$('#score').textContent='';
 const nCal=Object.keys(SONGS).filter(isCal).length,total=Object.keys(SONGS).length;
 ui('',`<div class="card" style="text-align:center">
  <p class="ko" style="margin:0;font-size:20px">배틀 스테이지</p>
  <h1>Rain: Battle Stage</h1>
  <div class="duo">${RB_CHARS.svg('rain')}${RB_CHARS.svg('diego')}</div>
  <p>Cuatro rivales quieren tu escenario. Gánales cantando y bailando al ritmo de tus canciones favoritas.</p>
  <p class="mute" style="font-size:14px">Toca las 4 columnas cuando las flechas lleguen a la línea de abajo. Si la flecha tiene cola, mantén el dedo. Sube el volumen 🔊</p>
  <p class="rot">📱↔️ Tip: gira el celular, se juega mejor en horizontal.</p>
  <button class="big" id="story">Modo historia</button>
  <button class="big ghost" id="free" ${SV.beaten.length||CALMODE?'':'disabled'}>Juego libre${SV.beaten.length||CALMODE?'':' · gana al primer rival'}</button>
  <button class="big ghost" id="gal">Galería</button>
  <button class="big ghost" id="sets">Ajustes</button>
  ${nCal<total?`<p class="note" style="margin-top:12px">${nCal} de ${total} canciones sincronizadas. Las demás pueden sonar un poco desfasadas.</p>`:''}
  ${CALMODE?'<button class="big ghost" id="cal">Calibrar canciones</button>':''}
 </div>`);
 $('#story').onclick=()=>{sfx('tap');story()};
 $('#free').onclick=()=>{sfx('tap');free()};
 $('#sets').onclick=()=>{sfx('tap');settings()};
 $('#gal').onclick=()=>{sfx('tap');gallery()};
 if(CALMODE)$('#cal').onclick=()=>{sfx('tap');calList()};
}
function diffSeg(){return `<div class="seg" id="diff">${DIFFS.map(([k,n])=>`<button data-d="${k}" class="${SV.diff===k?'on':''}">${n}</button>`).join('')}</div>`}
function bindDiff(){U.querySelectorAll('#diff button').forEach(b=>b.onclick=()=>{sfx('tap');SV.diff=b.dataset.d;save();U.querySelectorAll('#diff button').forEach(x=>x.classList.toggle('on',x===b))})}
function story(){
 ui('',`<div class="card"><h2>Modo historia</h2><p class="mute" style="margin:0">Dificultad</p>${diffSeg()}
  <div class="rivals">${RIVALS.map((r,i)=>{const ok=unlocked(i),done=SV.beaten.includes(i),prog=SV.week[i]||0;
   return `<button class="rvc" data-i="${i}" ${ok?'':'disabled'} style="border-color:${ok?r.col+'88':''}">${RB_CHARS.svg(r.id,true)}<span class="t"><b>${ok?esc(r.name):'???'}</b><small>${ok?esc(r.role)+' · '+r.songs.map(k=>esc(SONGS[k].t)).join(', '):'Gana al rival anterior para desbloquear'}</small></span><span class="st">${done?'✓ Vencido':ok&&prog?prog+'/3':''}</span></button>`}).join('')}</div>
  <p class="sp-h">✨ Nivel especial</p>
  ${spOpen()?`<button class="rvc sp" id="spc" style="border-color:${SPECIAL.col}aa">${RB_CHARS.svg('diego',true)}<span class="t"><b>${esc(SPECIAL.name)}</b><small>${esc(SPECIAL.role)} · ${SONGS.gnarly.t}</small></span><span class="st">${SV.sp?'✓ Vencido':'¡Nuevo!'}</span></button>`
   :`<button class="rvc sp" disabled><span class="t"><b>???</b><small>Termina la historia para desbloquearlo</small></span></button>`}</div>
  <button class="big ghost" id="back">Volver</button></div>`);
 bindDiff();
 U.querySelectorAll('.rvc[data-i]').forEach(b=>b.onclick=()=>{sfx('tap');week(+b.dataset.i)});
 if($('#spc'))$('#spc').onclick=()=>{sfx('tap');special()};
 $('#back').onclick=()=>{sfx('tap');title()};
}
// voz grabada (se decodifica con Web Audio, que ya está desbloqueado por los toques)
const VOX={};
function voxLoad(u){if(VOX[u])return;VOX[u]={};const c=ac();if(!c)return;
 fetch(u).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(buf=>{VOX[u].buf=buf}).catch(()=>{})}
function voxPlay(u){const c=ac(),v=VOX[u]||{};try{if(v.src)v.src.stop()}catch(e){}
 if(c&&v.buf){const s=c.createBufferSource(),g=c.createGain();g.gain.value=1;s.buffer=v.buf;s.connect(g).connect(c.destination);s.start();v.src=s;return}
 try{const a=new Audio(u);a.play().catch(()=>{});v.src={stop:()=>a.pause()};VOX[u]=v}catch(e){}}
function special(){if(SPECIAL.voice)voxLoad(SPECIAL.voice);dialog(SPECIAL,SPECIAL.lines[0],()=>playSong('gnarly',{special:1},SV.diff))}
function week(i){const r=RIVALS[i];let idx=SV.week[i]||0;if(idx>2)idx=0;dialog(r,r.lines[idx],()=>playSong(r.songs[idx],{story:i,idx},SV.diff))}
/* voces de 8 bits para los diálogos: [frecuencia, forma de onda] */
const VOICE={rain:[660,'square'],diego:[330,'square'],kang:[170,'square'],mimi:[980,'square'],max:[240,'sawtooth'],nova:[1250,'triangle']};
function blip(id){const v=VOICE[id]||[500,'square'];tone(v[0]*(0.94+Math.random()*.12),0,.045,v[1],v[1]==='triangle'?.07:.035)}
function dialog(r,lines,done){
 setStage(r.id);let k=0,typing=null;
 const show=()=>{const [who,txt]=lines[k],id=who==='rain'?'rain':who==='diego'?'diego':r.id,name=who==='rain'?'Rain':who==='diego'?'Diego':r.name;
  ui('clear',`<div class="dlg"><div class="bub ${id===r.id?'rv':''}">${RB_CHARS.svg(id,true)}<div><b>${esc(name)}</b><p class="typ"></p><span class="note nxt" style="color:#9a6b8b">Toca para seguir ▸</span></div></div></div>`);
  U.style.pointerEvents='auto';pose(id==='rain'?'rn':id===r.id?'rv':'dg',id==='diego'?'cheer':'pU sing',600);
  const el=U.querySelector('.typ'),nx=U.querySelector('.nxt');let i=0;nx.style.visibility='hidden';
  const end=()=>{clearTimeout(typing&&typing.t);typing=null;el.textContent=txt;nx.style.visibility=''};
  const step=()=>{if(!typing)return;i++;el.textContent=txt.slice(0,i);const ch=txt[i-1];
   if(ch&&/[^\s.,!?¡¿…:;'"()-]/.test(ch)&&i%2===1)blip(id);
   if(i>=txt.length){end();return}
   typing.t=setTimeout(step,/[.!?…]/.test(ch)?230:/[,;:]/.test(ch)?120:32)};
  typing={t:0,end};step()};
 U.onclick=null;show();
 setTimeout(()=>{U.onclick=()=>{if(typing){typing.end();return}sfx('tap');k++;if(k>=lines.length){U.onclick=null;U.style.pointerEvents='';done()}else show()}},0);
}
function finish(win){
 if(!G||G.state==='end')return;G.state='end';pauseV();$('#pause').hidden=true;
 const acc=G.judged?G.acc/G.judged*100:0,rank=win?RANKS.find(([m])=>acc>=m)[1]:'';
 const st=G.mode&&G.mode.story!=null?G.mode:null,r=G.rival;
 let next=null,beatWeek=false,final=false;
 if(win){const bk=G.key+':'+G.diff;SV.best[bk]=Math.max(SV.best[bk]||0,G.score);
  if(G.mode&&G.mode.special){SV.sp=1;beatWeek=true}
  if(st){SV.week[st.story]=st.idx+1;if(st.idx+1>=3){SV.week[st.story]=0;if(!SV.beaten.includes(st.story))SV.beaten.push(st.story);beatWeek=true;final=st.story===RIVALS.length-1}else next=st.idx+1}save()}
 // ajuste sugerido de ritmo
 const ds=G.deltas.slice().sort((a,b)=>a-b),med=ds.length?ds[Math.floor(ds.length/2)]:0,sug=ds.length>=12&&Math.abs(med)>.012?Math.round(SV.off+med*1000):null;
 win?sfx('win'):sfx('lose');if(win)confetti(win&&acc>=90?160:80);
 pose('rn',win?'pU sing':'miss',1200);pose('rv',win?'miss':'pU sing',1200);pose('dg',win?'cheer':'sad',1200);
 ui('',`<div class="card" style="text-align:center">
  <p class="ko" style="margin:0;font-size:22px">${win?'승리!':'괜찮아…'}</p>
  <h2>${win?(beatWeek?`¡Le ganaste a ${esc(r.name)}!`:'¡Canción superada!'):'Te quedaste sin aura 😵'}</h2>
  <p class="mute" style="margin:0">${esc(G.s.t)} · ${esc(G.s.a)} · ${DIFFS.find(d=>d[0]===G.diff)[1]}</p>
  ${win?`<div class="rank">${rank}</div>`:''}
  ${beatWeek?`<div class="bub rv" style="text-align:left;margin:8px 0">${RB_CHARS.svg(r.id,true)}<div><b>${esc(r.name)}</b><p>${esc(r.win)}</p>${win&&r.voice?'<button class="vox" id="vox">🔊 Escuchar otra vez</button>':''}</div></div>`:''}
  <div class="stats"><div><span style="color:var(--gold)">${G.cnt.chimba}</span>¡CHIMBA!</div><div><span style="color:var(--cyan)">${G.cnt.aura}</span>AURA</div><div><span style="color:var(--good)">${G.cnt.genial}</span>Genial</div><div><span style="color:#c58b5a">${G.cnt.mierdon}</span>Mierdón</div>
   <div><span>${fmt(G.score)}</span>Puntos</div><div><span>${acc.toFixed(1).replace('.',',')} %</span>Precisión · combo ${G.maxCombo}</div></div>
  ${sug!=null?`<p class="note">Tus toques van ${med>0?'un poco tarde':'un poco antes'} (${Math.abs(Math.round(med*1000))} ms). Puede ser el retraso del sonido del celular.</p><button class="big ghost" id="adj">Ajustar ritmo automáticamente</button>`:''}
  ${final?'<button class="big" id="end">Ver el final 💜</button>':win?(next!=null?'<button class="big" id="nx">Siguiente canción</button>':'<button class="big" id="menu">Volver al menú</button>'):'<button class="big" id="re">Intentar de nuevo</button>'}
  ${!final&&(win?next!=null:true)?'<button class="big ghost" id="menu2">Salir al menú</button>':''}
 </div>`);
 const key=G.key,mode=G.mode,diff=G.diff;
 if(win&&beatWeek&&r.voice){setTimeout(()=>voxPlay(r.voice),700);$('#vox').onclick=()=>voxPlay(r.voice)}
 if(sug!=null)$('#adj').onclick=()=>{SV.off=Math.max(-300,Math.min(300,sug));save();$('#adj').textContent=`Listo: ajuste en ${SV.off} ms`;$('#adj').disabled=true};
 const go=f=>{sfx('tap');if(r.voice&&VOX[r.voice]&&VOX[r.voice].src)try{VOX[r.voice].src.stop()}catch(e){}killPlayer();G=null;hpDraw();f()};
 if($('#end'))$('#end').onclick=()=>go(ending);
 if($('#nx'))$('#nx').onclick=()=>go(()=>{const i=st.story;dialog(RIVALS[i],RIVALS[i].lines[next],()=>playSong(RIVALS[i].songs[next],{story:i,idx:next},diff))});
 if($('#re'))$('#re').onclick=()=>{sfx('tap');playSong(key,mode,diff)};
 if($('#menu'))$('#menu').onclick=()=>go(()=>mode&&(mode.story!=null||mode.special)?story():free());
 if($('#menu2'))$('#menu2').onclick=()=>go(title);
}
function ending(){
 setStage('nova');$('#rv').innerHTML='';
 ui('',`<div class="card" style="text-align:center"><p class="ko" style="margin:0;font-size:22px">사랑해, Rain</p><h1 style="font-size:clamp(30px,9vw,44px)">${esc(ENDING.title)}</h1>
  <div class="duo">${RB_CHARS.svg('rain').replace('class="ch ch-rain"','class="ch ch-rain sing pU"')}${RB_CHARS.svg('diego').replace('class="ch ch-diego"','class="ch ch-diego cheer"')}</div>
  <p>Venciste a Coach Kang, Mimi Star, PD Max y NOVA. El escenario es tuyo.</p></div>
  <div class="letter"><p>${esc(ENDING.msg)}</p><p class="sign">${esc(ENDING.sign)}</p></div>
  <div class="card" style="text-align:center;margin-top:14px"><p class="ko" style="margin:0">✨ 특별 무대</p><h2 style="margin:4px 0">¡Desbloqueaste un nivel especial!</h2><p class="mute" style="margin:0">Alguien más quiere subir al escenario…</p>
  <button class="big" id="spgo">Jugar el nivel especial ✨</button></div>
  <button class="big ghost" id="free">Seguir jugando (juego libre)</button><button class="big ghost" id="menu">Volver al menú</button>`);
 sfx('win');confetti(220);
 $('#free').onclick=()=>{sfx('tap');free()};$('#menu').onclick=()=>{sfx('tap');title()};$('#spgo').onclick=()=>{sfx('tap');special()};
}
function free(){
 const keys=RIVALS.flatMap((r,i)=>unlocked(i)||CALMODE?r.songs.concat(r.extra||[]):[]).concat(spOpen()?['gnarly']:[]);
 const tag=k=>k==='gnarly'?' ✨':RIVALS.some(r=>(r.extra||[]).includes(k))?' · extra':'';
 ui('',`<div class="card"><h2>Juego libre</h2><p class="mute" style="margin:0">Dificultad</p>${diffSeg()}
  <div class="songs">${keys.map(k=>{const b=SV.best[k+':'+SV.diff];return `<button data-k="${k}"><span>${esc(SONGS[k].t)}${tag(k)}<br><small>${esc(SONGS[k].a)} · ${songOf(k).bpm} BPM</small></span><small>${b?fmt(b)+' pts':''}${CALMODE?(isCal(k)?' <span class="ok">●</span>':' <span class="no">○</span>'):''}</small></button>`}).join('')}</div>
  <button class="big ghost" id="back">Volver</button></div>`);
 bindDiff();
 U.querySelectorAll('.songs button').forEach(b=>b.onclick=()=>{sfx('tap');playSong(b.dataset.k,{free:1},SV.diff)});
 $('#back').onclick=()=>{sfx('tap');title()};
}
function settings(){
 ui('',`<div class="card"><h2>Ajustes</h2>
  <p class="mute" style="margin:0">Dificultad</p>${diffSeg()}
  <p style="margin:12px 0 0"><b>Velocidad de las flechas:</b> <span id="spv">${SV.speed.toFixed(1)}×</span></p><input type="range" id="sp" min="0.7" max="2" step="0.1" value="${SV.speed}">
  <p style="margin:12px 0 0"><b>Ajuste de ritmo:</b> <span id="ofv">${SV.off} ms</span></p><input type="range" id="of" min="-300" max="300" step="5" value="${SV.off}">
  <p class="note">Si sientes que las flechas llegan antes que la música, súbelo; si llegan después, bájalo. Con audífonos Bluetooth suele necesitar entre 150 y 250 ms. Al terminar cada canción el juego te sugiere el ajuste.</p>
  <p style="margin:16px 0 0"><b>Empezar de cero</b></p>
  <p class="note" style="margin:0">Borra los rivales vencidos, las mejores puntuaciones y la historia vista. Se mantienen la velocidad y el ajuste de ritmo.</p>
  <button class="big ghost" id="wipe">Reiniciar el juego</button>
  <button class="big" id="back">Listo</button></div>`);
 bindDiff();
 $('#sp').oninput=e=>{SV.speed=+e.target.value;$('#spv').textContent=SV.speed.toFixed(1)+'×';save()};
 $('#of').oninput=e=>{SV.off=+e.target.value;$('#ofv').textContent=SV.off+' ms';save()};
 $('#wipe').onclick=()=>{const w=$('#wipe');if(w.dataset.sure){const o=SV.off,s=SV.speed;SV=Object.assign({},DEF,{off:o,speed:s});save();title()}else{w.dataset.sure=1;w.textContent='¿Seguro? Toca otra vez para reiniciar'}};
 $('#back').onclick=()=>{sfx('tap');title()};
}

/* ---------------- galería ---------------- */
const BIO={rain:'La protagonista. Canta, baila y va por el Daesang, rival por rival.',
 diego:'Su fan número uno. Siempre en primera fila con el lightstick, gritando su nombre.',
 kang:'Estricto, con gafas oscuras y silbato. Si no le aguantas el ritmo, a repetir.',
 mimi:'Tierna por fuera, competitiva por dentro. Te guiña el ojo antes de intentar ganarte.',
 max:'Exigente y dramático: todo tiene que salir perfecto para la transmisión.',
 nova:'Holográfica, brillante y sin margen de error. La rival final.'};
const SCN=[{bg:'icesi',name:'Campus Icesi',txt:'Donde empieza el entrenamiento, bajo el samán.'},
 {bg:'yumbo',name:'Plaza de Yumbo',txt:'Frente a la iglesia, junto al letrero de YO ♥ YUMBO.'},
 {bg:'mall',name:'Mallplaza',txt:'Un show en vivo en la plazoleta del centro comercial.'},
 {bg:'taller',name:'Taller Automotriz Chori',txt:'La batalla final, junto al carro amarillo en el poste.'},
 {bg:'zoo',name:'Zoológico de Cali',txt:'El escenario especial: banderas azules, selva y animalitos mirando el reto sorpresa.'}];
const PL=['','pL sing','pD sing','pU sing','pR sing'];
function gallery(tab){
 tab=tab||'ch';const open=i=>i>=RIVALS.length?spOpen():CALMODE||unlocked(i);
 const chars=[{id:'rain',name:'Rain',role:'Protagonista',ok:true,poses:PL.concat('miss')},{id:'diego',name:'Diego',role:'Fan número uno',ok:true,poses:['','cheer','sad']}]
  .concat(RIVALS.map((r,i)=>({id:r.id,name:r.name,role:r.role,ok:open(i),poses:PL})));
 const body=tab==='ch'?`<div class="gal">${chars.map((c,k)=>c.ok?`<button class="gch" data-k="${k}"><div class="gfig">${RB_CHARS.svg(c.id)}</div><b>${esc(c.name)}</b><small>${esc(c.role)}</small><p>${esc(BIO[c.id])}</p><span class="note">Toca para ver sus poses</span></button>`
   :`<div class="gch lock"><div class="gfig q">?</div><b>???</b><small>Sigue avanzando en el modo historia para conocerlo.</small></div>`).join('')}</div>`
  :`<div class="gal sc">${SCN.map((c,i)=>open(i)?`<div class="gsc"><div class="gimg" style="background-image:url(img/bg-${c.bg}.png)"></div><b>${esc(c.name)}</b><small>${esc((RIVALS[i]||SPECIAL).name)} · ${esc(c.txt)}</small></div>`
   :`<div class="gsc lock"><div class="gimg q">?</div><b>???</b><small>${i>=RIVALS.length?'Termina la historia para desbloquear este escenario.':'Gana al rival anterior para desbloquear este escenario.'}</small></div>`).join('')}</div>`;
 ui('',`<div class="card"><h2>Galería</h2>
  <div class="seg" style="grid-template-columns:1fr 1fr"><button id="tch" class="${tab==='ch'?'on':''}">Personajes</button><button id="tsc" class="${tab==='sc'?'on':''}">Escenarios</button></div>
  ${body}<button class="big" id="back">Volver</button></div>`);
 $('#tch').onclick=()=>{sfx('tap');gallery('ch')};$('#tsc').onclick=()=>{sfx('tap');gallery('sc')};
 $('#back').onclick=()=>{sfx('tap');title()};
 U.querySelectorAll('.gch[data-k]').forEach(b=>{let n=0;b.onclick=()=>{const c=chars[+b.dataset.k];n=(n+1)%c.poses.length;const svg=b.querySelector('svg');
  svg.setAttribute('class',('ch ch-'+c.id+' '+c.poses[n]).trim());sfx('tap')}});
}

/* ---------------- calibración (?calibrar) ---------------- */
let CAL=null;
const mmss=t=>`${Math.floor(t/60)}:${(t%60).toFixed(3).padStart(6,'0')}`;
function calCode(){return 'RB1|'+Object.keys(CALS).filter(k=>SONGS[k]).map(k=>`${k}=${CALS[k].b0.toFixed(3)}${CALS[k].bpm&&CALS[k].bpm!==SONGS[k].bpm?'@'+CALS[k].bpm:''}${CALS[k].v?'#'+CALS[k].v:''}`).join('|')}
function calList(){
 if(CAL)clearTimeout(CAL.kickT);killPlayer();CAL=null;$('#stage').classList.remove('caling');$('.led').classList.remove('shield');
 ui('',`<div class="card"><h2>Calibrar canciones</h2>
  <p class="mute">Para cada canción: toca al ritmo, ajusta hasta que el clic suene encima del golpe y guarda. Al final copia el código y envíamelo.</p>
  <div class="songs">${Object.keys(SONGS).map(k=>`<button data-k="${k}"><span>${esc(SONGS[k].t)}<br><small>${esc(SONGS[k].a)} · ${songOf(k).bpm} BPM</small></span><small>${CALS[k]?'<span class="ok">● Guardada</span>':SONGS[k].cal?'<span class="ok">● Lista</span>':'<span class="no">○ Pendiente</span>'}</small></button>`).join('')}</div>
  <p style="margin:14px 0 4px"><b>Código para enviar</b></p><textarea id="code" readonly>${calCode()}</textarea>
  <div class="row" style="margin-top:8px"><button id="copy">Copiar código</button><button id="imp">Pegar un código</button></div>
  <button class="big ghost" id="back">Volver</button></div>`);
 U.querySelectorAll('.songs button').forEach(b=>b.onclick=()=>{sfx('tap');calSong(b.dataset.k)});
 $('#copy').onclick=async()=>{const t=$('#code');try{await navigator.clipboard.writeText(t.value);$('#copy').textContent='¡Copiado!'}catch(e){t.removeAttribute('readonly');t.select();document.execCommand&&document.execCommand('copy');$('#copy').textContent='Seleccionado: cópialo'}};
 $('#imp').onclick=()=>{const v=prompt('Pega el código RB1|…');if(!v)return;v.trim().split('|').slice(1).forEach(p=>{const m=p.match(/^(\w+)=([\d.]+)(?:@([\d.]+))?(?:#([\w-]{11}))?$/);if(m&&SONGS[m[1]])CALS[m[1]]=Object.assign({b0:+m[2],bpm:m[3]?+m[3]:SONGS[m[1]].bpm,r:SONGS[m[1]].cal||0},m[4]?{v:m[4]}:{})});saveCal();calList()};
 $('#back').onclick=()=>{sfx('tap');title()};
}
function calSong(k){
 const s=songOf(k);CAL={k,b0:s.b0,bpm:s.bpm,v:s.v,taps:[],clicks:true,lastK:null,started:false};
 setStage(rivalOfSong(k).id);$('#stage').classList.add('caling');$('#tapHint').hidden=true;$('.led').classList.remove('lock');$('.led').classList.add('shield');
 const from=()=>Math.max(0,CAL.b0-8);
 loadVideo(s.v,from(),st=>{if(st===1){$('#tapHint').hidden=true;$('.led').classList.remove('shield');clearTimeout(CAL&&CAL.kickT);if(!CAL.started){CAL.started=true;try{const vt=player.getCurrentTime();if(Math.abs(vt-from())>3)player.seekTo(from(),true)}catch(e){}}}},code=>{$('#tapHint').hidden=true;mockPlay(from());const m=$('#calmsg');if(m&&!MOCK)m.innerHTML=vErr(code)+' Prueba <b>Cambiar video</b> con otro link.'});
 calUI();
}
function calUI(){
 const P=60/CAL.bpm;
 U.className='calp';U.hidden=false;
 U.innerHTML=`<div class="card"><h2 style="margin-bottom:4px">${esc(SONGS[CAL.k].t)}</h2>
  <button class="big" id="calplay" style="margin:4px 0 10px">▶ Reproducir</button>
  <p class="mute" style="margin:0" id="calmsg">El clic rosado es "el 1" del compás.</p>
  <div class="beats" id="bts"><i class="one"></i><i></i><i></i><i></i></div>
  <p style="text-align:center;margin:0"><b id="b0v">${mmss(CAL.b0)}</b> · ${CAL.bpm} BPM</p>
  <div class="pad" id="pad">Toca aquí al ritmo del golpe</div><p class="note" id="tapv" style="text-align:center;margin-top:6px">Toca al menos 8 veces seguidas</p>
  <p style="margin:10px 0 4px"><b>¿El clic va antes o después del golpe?</b></p>
  <div class="row"><button data-ms="-20">−20 ms</button><button data-ms="-5">−5 ms</button><button data-ms="5">+5 ms</button><button data-ms="20">+20 ms</button></div>
  <p style="margin:10px 0 4px"><b>¿El clic rosado no cae en el "1"?</b></p>
  <div class="row"><button data-b="-1">1 tiempo antes</button><button data-b="1">1 tiempo después</button></div>
  <p style="margin:10px 0 4px"><b>¿Dónde empieza la batalla?</b></p>
  <div class="row"><button data-b="-4">1 compás antes</button><button data-b="4">1 compás después</button></div>
  <p style="margin:10px 0 4px"><b>Si el clic se va desfasando con el tiempo:</b></p>
  <div class="row"><button data-bpm="-0.1">BPM −0,1</button><button data-bpm="0.1">BPM +0,1</button></div>
  <div class="row" style="margin-top:10px"><button id="again">↺ Escuchar desde 8 s antes</button><button id="clk">${CAL.clicks?'Clic: encendido':'Clic: apagado'}</button></div>
  <div class="row" style="margin-top:10px"><button id="vid">🎬 Cambiar video</button>${SV&&CALS[CAL.k]&&CALS[CAL.k].v?'<button id="vid0">Video original</button>':''}</div>
  <button class="big" id="save">Guardar esta canción</button>
  <button class="big ghost" id="test">Guardar y probar jugando</button>
  <button class="big ghost" id="back">Volver a la lista</button></div>`;
 const refresh=()=>{$('#b0v').textContent=mmss(CAL.b0);CAL.lastK=null};
 U.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{CAL.b0+=(+b.dataset.ms)/1000;refresh()});
 U.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{CAL.b0+=(+b.dataset.b)*60/CAL.bpm;refresh()});
 U.querySelectorAll('[data-bpm]').forEach(b=>b.onclick=()=>{CAL.bpm=Math.round((CAL.bpm+(+b.dataset.bpm))*100)/100;calUI()});
 $('#pad').onpointerdown=e=>{e.preventDefault();ac();const t=vtime();if(CAL.taps.length&&t-CAL.taps[CAL.taps.length-1]>2.5*P)CAL.taps=[];CAL.taps.push(t);
  const n=CAL.taps.length;$('#tapv').textContent=n<8?`${n} toques… sigue`:'Listo, ajusté el ritmo. Ahora escucha el clic.';
  if(n>=8){const ang=CAL.taps.map(x=>2*Math.PI*(((x-CAL.b0)/P)%1));const sx=ang.reduce((a,b)=>a+Math.sin(b),0),cx2=ang.reduce((a,b)=>a+Math.cos(b),0);let f=Math.atan2(sx,cx2)/(2*Math.PI);if(f>.5)f-=1;if(f<-.5)f+=1;CAL.b0+=f*P;CAL.taps=[];refresh()}};
 $('#again').onclick=()=>{sfx('tap');const t=Math.max(0,CAL.b0-8);if(clk.mock)mockPlay(t);else try{player.seekTo(t,true);player.playVideo()}catch(e){}CAL.lastK=null};
 $('#clk').onclick=()=>{CAL.clicks=!CAL.clicks;$('#clk').textContent=CAL.clicks?'Clic: encendido':'Clic: apagado'};
 const store=()=>{CALS[CAL.k]=Object.assign({b0:Math.round(CAL.b0*1000)/1000,bpm:CAL.bpm,r:SONGS[CAL.k].cal||0},CAL.v!==SONGS[CAL.k].v?{v:CAL.v}:{});saveCal()};
 $('#vid').onclick=()=>{const t=prompt('Pega el link de YouTube del video para esta canción (busca uno que se pueda ver fuera de YouTube, por ejemplo una versión "lyric" o "audio").');if(!t)return;
  const m=t.trim().match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/)||t.trim().match(/^([\w-]{11})$/);if(!m){alert('No reconocí ese link de YouTube.');return}
  CAL.v=m[1];store();const k=CAL.k;calSong(k);const n=$('#calmsg');if(n)n.innerHTML='Video cambiado ✓ Ahora ajusta el ritmo y guarda: este video empieza en otro segundo.'};
 if($('#vid0'))$('#vid0').onclick=()=>{CAL.v=SONGS[CAL.k].v;store();calSong(CAL.k)};
 $('#save').onclick=()=>{store();sfx('win');$('#save').textContent='Guardada ✓'};
 $('#calplay').onclick=()=>{sfx('tap');if(clk.mock){mockResume();return}try{player.unMute();player.playVideo()}catch(e){}
  const c=CAL;clearTimeout(c.kickT);c.kickT=setTimeout(()=>{if(CAL===c&&!c.started){$('.led').classList.remove('shield');$('#tapHint').hidden=false;$('#calmsg').innerHTML='Si no suena, toca el <b>video de arriba</b>.'}},3500)};
 $('#test').onclick=()=>{store();clearTimeout(CAL.kickT);$('.led').classList.remove('shield');const k=CAL.k;CAL=null;$('#stage').classList.remove('caling');playSong(k,{free:1},'easy')};
 $('#back').onclick=()=>{sfx('tap');calList()};
}
function calTick(){
 if(!clk.on)return;const P=60/CAL.bpm,c=ac();if(!c)return;const vt=vtime();
 const k=Math.ceil((vt-CAL.b0)/P),tb=CAL.b0+k*P;
 if(tb-vt<.12&&CAL.lastK!==k){CAL.lastK=k;const one=((k%4)+4)%4===0,dt=Math.max(0,tb-vt);
  if(CAL.clicks)tone(one?1760:1100,0,.05,'square',one?.12:.07,null,c.currentTime+dt);
  setTimeout(()=>{const d=document.querySelectorAll('#bts i');d.forEach((x,i)=>x.classList.toggle('on',i===((k%4)+4)%4))},dt*1000)}
}

/* ---------------- confeti ---------------- */
const cf=$('#conf'),cfx=cf.getContext('2d');let parts=[],raf=0;
function confetti(n){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;cf.width=innerWidth*devicePixelRatio;cf.height=innerHeight*devicePixelRatio;
 const cols=['#ff5fae','#b49bff','#58e6ff','#ffd166','#5ef2b5','#fff'];
 for(let i=0;i<n;i++)parts.push({x:Math.random()*cf.width,y:-20-Math.random()*cf.height*.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,r:(4+Math.random()*6)*devicePixelRatio,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[i%cols.length]});
 if(!raf)ctick()}
function ctick(){cfx.clearRect(0,0,cf.width,cf.height);parts.forEach(p=>{p.x+=p.vx*devicePixelRatio;p.y+=p.vy*devicePixelRatio;p.a+=p.va;cfx.save();cfx.translate(p.x,p.y);cfx.rotate(p.a);cfx.fillStyle=p.c;cfx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);cfx.restore()});
 parts=parts.filter(p=>p.y<cf.height+30);raf=parts.length?requestAnimationFrame(ctick):0}

/* ---------------- arranque ---------------- */
resize();title();if(CALMODE)calList();
requestAnimationFrame(loop);
window.__rb={get G(){return G},get SV(){return SV},vtime,songOf,seek:t=>{clk.vt=t;clk.pt=performance.now()}};
})();
