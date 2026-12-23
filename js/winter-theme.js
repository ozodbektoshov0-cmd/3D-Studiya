/* ---- Qish / Yangi yil mavzusi: ochilish animatsiyasi, qor tozalagich mashinalar, ovoz/musiqa va toza oqshom 3D sahna ----
   Orqa 3D sahnada uy va archalar olib tashlangan. Model geometriyasiga, Outliner daraxtiga va eksportga tegmaydi. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof window==='undefined'||typeof THREE==='undefined')return;
const T=THREE,U=window.UZV,st=U&&U.stage;
if(!st||!st.S||!st.rig||!st.R)return;
const S=st.S,R=st.R,rig=st.rig,vp=document.getElementById('vp');
if(!vp)return;

const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1) Dastur ochilishidagi silliq yig'ilish animatsiyasi ---------- */
if(!reduceMotion){
 document.body.classList.add('wn-boot');
 requestAnimationFrame(()=>{
  requestAnimationFrame(()=>{
   document.body.classList.add('wn-assemble');
   document.body.classList.remove('wn-boot');
   setTimeout(()=>document.body.classList.remove('wn-assemble'),950);
  });
 });
}

/* ---------- 2) Qishgi ovozlar va sokin Yangi yil musiqasi (Web Audio API) ---------- */
const audioState={
 ctx:null,
 master:null,
 musicGain:null,
 sfxGain:null,
 enabled:true,
 musicOn:false,
 started:false,
 timer:0,
 step:0
};

function ensureAudio(){
 if(!audioState.enabled)return null;
 if(!audioState.ctx){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  try{
   const ctx=new AC();
   const master=ctx.createGain();master.gain.value=0.45;master.connect(ctx.destination);
   const musicGain=ctx.createGain();musicGain.gain.value=0.34;musicGain.connect(master);
   const sfxGain=ctx.createGain();sfxGain.gain.value=0.42;sfxGain.connect(master);
   audioState.ctx=ctx;
   audioState.master=master;
   audioState.musicGain=musicGain;
   audioState.sfxGain=sfxGain;
  }catch(e){return null}
 }
 if(audioState.ctx.state==='suspended')audioState.ctx.resume().catch(()=>{});
 return audioState.ctx;
}

/* Tugmalar uchun nozik qishgi qo'ng'iroqcha ovozi */
function playClickSfx(){
 if(!audioState.enabled||!audioState.ctx||audioState.ctx.state!=='running')return;
 const ctx=audioState.ctx;
 try{
  const now=ctx.currentTime;
  const freqs=[1046.5,1318.5,1568.0];
  const f=freqs[(Math.random()*freqs.length)|0];
  const osc=ctx.createOscillator(),over=ctx.createOscillator(),g=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(f,now);
  over.type='triangle';over.frequency.setValueAtTime(f*2.0,now);
  g.gain.setValueAtTime(0.0001,now);
  g.gain.linearRampToValueAtTime(0.11,now+0.008);
  g.gain.exponentialRampToValueAtTime(0.0001,now+0.14);
  const og=ctx.createGain();og.gain.value=0.22;
  osc.connect(g);over.connect(og);og.connect(g);g.connect(audioState.sfxGain);
  osc.start(now);over.start(now);
  osc.stop(now+0.16);over.stop(now+0.16);
 }catch(e){}
}

/* Qor tozalangandagi mayin shitirlash ovozi */
function playSnowSweepSfx(){
 if(!audioState.enabled||!audioState.ctx||audioState.ctx.state!=='running')return;
 try{
  const ctx=audioState.ctx,now=ctx.currentTime;
  const len=Math.floor(ctx.sampleRate*0.28);
  const buf=ctx.createBuffer(1,len,ctx.sampleRate);
  const data=buf.getChannelData(0);
  for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.sin(i/len*Math.PI);
  const src=ctx.createBufferSource();src.buffer=buf;
  const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(900,now);bp.frequency.exponentialRampToValueAtTime(1900,now+0.26);bp.Q.value=1.2;
  const g=ctx.createGain();g.gain.setValueAtTime(0.045,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.28);
  src.connect(bp);bp.connect(g);g.connect(audioState.sfxGain);
  src.start(now);
 }catch(e){}
}

/* Sokin, iliq Yangi yil musiqa qutichasi (celesta / qo'ng'iroqcha + yumshoq pad) */
const NOTE={
 C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392.00,A4:440.00,Bb4:466.16,C5:523.25,
 D5:587.33,E5:659.25,F5:698.46,G5:783.99,A5:880.00,Bb5:932.33,C6:1046.50,R:0
};
/* Sokin bayramona vals ohanglari (F major) */
const MELODY=[
 NOTE.A4,NOTE.R,NOTE.F4,NOTE.A4,NOTE.C5,NOTE.R,NOTE.Bb4,NOTE.A4,
 NOTE.G4,NOTE.R,NOTE.E4,NOTE.G4,NOTE.Bb4,NOTE.R,NOTE.A4,NOTE.R,
 NOTE.A4,NOTE.R,NOTE.C5,NOTE.F5,NOTE.E5,NOTE.R,NOTE.D5,NOTE.C5,
 NOTE.Bb4,NOTE.R,NOTE.G4,NOTE.C5,NOTE.A4,NOTE.R,NOTE.F4,NOTE.R,
 NOTE.C5,NOTE.R,NOTE.D5,NOTE.E5,NOTE.F5,NOTE.R,NOTE.E5,NOTE.D5,
 NOTE.C5,NOTE.R,NOTE.A4,NOTE.F5,NOTE.E5,NOTE.R,NOTE.R,NOTE.R,
 NOTE.D5,NOTE.R,NOTE.Bb4,NOTE.D5,NOTE.F5,NOTE.R,NOTE.E5,NOTE.D5,
 NOTE.C5,NOTE.R,NOTE.Bb4,NOTE.G4,NOTE.F4,NOTE.R,NOTE.R,NOTE.R
];
const BASS=[
 NOTE.F4/2,NOTE.C4/2,NOTE.G4/2,NOTE.C4/2,
 NOTE.F4/2,NOTE.D4/2,NOTE.G4/2,NOTE.F4/2,
 NOTE.C4/2,NOTE.A4/2,NOTE.F4/2,NOTE.C4/2,
 NOTE.Bb4/2,NOTE.G4/2,NOTE.C4/2,NOTE.F4/2
];

function playBell(freq,dur,vol){
 if(!audioState.ctx||!freq)return;
 const ctx=audioState.ctx,now=ctx.currentTime;
 const o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),g2=ctx.createGain();
 o1.type='sine';o1.frequency.setValueAtTime(freq,now);
 o2.type='triangle';o2.frequency.setValueAtTime(freq*2.0,now);
 g2.gain.value=0.14;
 g.gain.setValueAtTime(0.0001,now);
 g.gain.linearRampToValueAtTime(vol,now+0.025);
 g.gain.exponentialRampToValueAtTime(0.0001,now+dur);
 o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(audioState.musicGain);
 o1.start(now);o2.start(now);
 o1.stop(now+dur+0.04);o2.stop(now+dur+0.04);
}
function playPad(freq,dur){
 if(!audioState.ctx||!freq)return;
 const ctx=audioState.ctx,now=ctx.currentTime;
 const o=ctx.createOscillator(),lp=ctx.createBiquadFilter(),g=ctx.createGain();
 o.type='sine';o.frequency.setValueAtTime(freq,now);
 lp.type='lowpass';lp.frequency.value=480;
 g.gain.setValueAtTime(0.0001,now);
 g.gain.linearRampToValueAtTime(0.11,now+0.35);
 g.gain.linearRampToValueAtTime(0.08,now+dur-0.4);
 g.gain.exponentialRampToValueAtTime(0.0001,now+dur);
 o.connect(lp);lp.connect(g);g.connect(audioState.musicGain);
 o.start(now);o.stop(now+dur+0.06);
}

function tickMusic(){
 if(!audioState.enabled||!audioState.musicOn||!audioState.ctx||audioState.ctx.state!=='running')return;
 const i=audioState.step%MELODY.length;
 const n=MELODY[i];
 if(n)playBell(n,1.35,0.22);
 if(i%4===0){
  const b=BASS[(i/4)%BASS.length];
  playPad(b,1.65);
 }
 audioState.step++;
}
function startMusic(){
 if(!audioState.enabled)return;
 ensureAudio();
 if(audioState.musicOn)return;
 audioState.musicOn=true;
 if(!audioState.timer){
  tickMusic();
  audioState.timer=setInterval(tickMusic,420);
 }
 syncSndBtn();
}
function stopMusic(){
 audioState.musicOn=false;
 if(audioState.timer){clearInterval(audioState.timer);audioState.timer=0}
 syncSndBtn();
}

/* Headerda kichik ovoz/musiqa tugmasi */
const hd=document.querySelector('header');
const sndBtn=document.createElement('button');
sndBtn.id='wn-snd';
sndBtn.type='button';
sndBtn.className='hb on';
sndBtn.title='Qishgi musiqa va ovozlar';
sndBtn.setAttribute('aria-label','Qishgi musiqa va ovozlar');
function syncSndBtn(){
 sndBtn.classList.toggle('on',audioState.enabled&&audioState.musicOn);
 sndBtn.innerHTML=audioState.enabled
  ?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
  :'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13" opacity=".4"/><circle cx="6" cy="18" r="3" opacity=".4"/><circle cx="18" cy="16" r="3" opacity=".4"/><path d="M3 3l18 18"/></svg>';
}
syncSndBtn();
sndBtn.addEventListener('click',e=>{
 e.stopPropagation();
 if(audioState.enabled&&audioState.musicOn){
  audioState.enabled=false;
  stopMusic();
 }else{
  audioState.enabled=true;
  ensureAudio();
  startMusic();
  playClickSfx();
 }
 syncSndBtn();
});
if(hd){
 const bset=document.getElementById('bset');
 bset?hd.insertBefore(sndBtn,bset):hd.appendChild(sndBtn);
}

/* Birinchi bosishda musiqa ohista boshlanadi */
const unlockAudio=e=>{
 if(audioState.started)return;
 if(e&&e.target&&e.target.closest&&e.target.closest('#wn-snd')){audioState.started=true;return}
 audioState.started=true;
 if(audioState.enabled){
  ensureAudio();
  startMusic();
 }
};
document.addEventListener('pointerdown',unlockAudio,{once:true,passive:true});
document.addEventListener('keydown',unlockAudio,{once:true,passive:true});

/* Barcha tugmalar bosilganda nozik qishgi ovoz (bloklamaydigan bubble fazasi) */
document.addEventListener('click',e=>{
 if(!audioState.enabled||!audioState.ctx||audioState.ctx.state!=='running')return;
 const target=e.target&&e.target.closest&&e.target.closest('button,summary,#langsel');
 if(!target||target.id==='wn-snd')return;
 playClickSfx();
},false);

/* ---------- 3) UI bezaklari: Header chiroqlari, sumalaklar, qor qoplamasi ---------- */
function mountChromeFx(){
 document.querySelectorAll('.wn-chrome-fx').forEach(n=>n.remove());

 const lights=document.createElement('div');
 lights.className='wn-lights wn-chrome-fx';
 lights.setAttribute('aria-hidden','true');
 const bulbs=[];
 const spans=5,w=1600,seg=w/spans;
 let pathD='M 0 4 ';
 for(let i=0;i<spans;i++){
  const x0=i*seg,cx=x0+seg/2,x1=x0+seg,dip=i%2===0?38:30;
  pathD+=`Q ${cx.toFixed(0)} ${dip} ${x1.toFixed(0)} 4 `;
  const count=5;
  for(let j=1;j<=count;j++){
   const t=j/(count+1),mt=1-t;
   const bx=mt*mt*x0+2*mt*t*cx+t*t*x1;
   const by=mt*mt*4+2*mt*t*dip+t*t*4;
   const dur=(2.2+((i*7+j*3)%5)*0.45).toFixed(2);
   const del=(((i*5+j*2)%7)*0.32).toFixed(2);
   const warm=j%2===0?'#ffe29a':'#ffbe5c';
   bulbs.push(
    `<g class="wn-bulb" style="--d:${dur}s;--dl:${del}s">`+
    `<circle cx="${bx.toFixed(1)}" cy="${(by+2.5).toFixed(1)}" r="10" fill="url(#wnGlow)" opacity="0.65"/>`+
    `<circle cx="${bx.toFixed(1)}" cy="${(by+2.5).toFixed(1)}" r="3.1" fill="${warm}"/>`+
    `<circle cx="${bx.toFixed(1)}" cy="${(by+2.2).toFixed(1)}" r="1.4" fill="#fffaf0"/>`+
    `</g>`
   );
  }
 }
 lights.innerHTML=
  `<svg viewBox="0 0 ${w} 62" preserveAspectRatio="none">`+
  `<defs><radialGradient id="wnGlow"><stop offset="0%" stop-color="#ffd98a" stop-opacity="0.95"/>`+
  `<stop offset="45%" stop-color="#ffaa3d" stop-opacity="0.32"/><stop offset="100%" stop-color="#ff9922" stop-opacity="0"/></radialGradient></defs>`+
  `<path d="${pathD}" fill="none" stroke="rgba(22,34,52,0.82)" stroke-width="1.5"/>`+
  bulbs.join('')+`</svg>`;
 document.body.appendChild(lights);

 const ic=document.createElement('div');
 ic.className='wn-icicles wn-chrome-fx';
 ic.setAttribute('aria-hidden','true');
 const makeIcicles=(list,ox)=>list.map(([x,wd,h])=>
  `<polygon points="${ox+x},0 ${ox+x+wd},0 ${ox+x+wd*0.54},${h}" fill="url(#wnIceG)" stroke="rgba(235,248,255,0.45)" stroke-width="0.6"/>`
 ).join('');
 const leftIc=[[8,8,18],[18,5,11],[26,11,29],[40,6,15],[50,9,24],[62,5,12],[72,10,20],[146,7,14],[158,10,26],[172,5,12],[182,8,17],[204,6,11]];
 const rightIc=[[0,8,16],[12,6,11],[22,11,28],[37,5,13],[46,9,22],[60,6,14],[74,8,19],[112,7,13],[124,10,24],[138,5,11]];
 ic.innerHTML=
  `<svg viewBox="0 0 1200 34" preserveAspectRatio="none">`+
  `<defs><linearGradient id="wnIceG" x1="0" y1="0" x2="0" y2="1">`+
  `<stop offset="0%" stop-color="rgba(232,246,255,0.86)"/>`+
  `<stop offset="45%" stop-color="rgba(165,214,252,0.58)"/>`+
  `<stop offset="100%" stop-color="rgba(195,230,255,0.12)"/></linearGradient></defs>`+
  makeIcicles(leftIc,0)+makeIcicles(rightIc,1045)+`</svg>`;
 vp.appendChild(ic);

 ['#lt','aside'].forEach(sel=>{
  const el=document.querySelector(sel);
  if(!el)return;
  const cap=document.createElement('div');
  cap.className='wn-snowcap wn-chrome-fx';
  cap.setAttribute('aria-hidden','true');
  el.appendChild(cap);
 });
}
mountChromeFx();

/* ---------- 4) Outliner va pastki tugmalar qatorida qor yig'ilishi + mini qor tozalagich mashinalar ---------- */
function plowSvg(bodyColor){
 return `<svg viewBox="0 0 40 18" aria-hidden="true">`+
  /* Faralar yorug'ligi */
  `<polygon points="34,9 46,5 46,15" fill="rgba(255,232,155,0.34)"/>`+
  /* Qor tozalagich pichog'i */
  `<path d="M32 6 L37 15 L33 16 L29 8 Z" fill="#dce8f5" stroke="#5b728e" stroke-width="0.9"/>`+
  /* Korpus va kabina */
  `<rect x="4" y="8" width="22" height="6.5" rx="2" fill="${bodyColor}" stroke="rgba(255,255,255,0.35)" stroke-width="0.6"/>`+
  `<path d="M18 4.5 H26.5 L30.5 9 V14 H18 Z" fill="${bodyColor}" stroke="rgba(255,255,255,0.35)" stroke-width="0.6"/>`+
  `<path d="M20.5 5.8 H25.8 L28.4 8.8 H20.5 Z" fill="#b7dcff"/>`+
  /* Tepada miltillovchi sariq mayoq */
  `<rect class="wn-plow-beacon" x="21.5" y="2.2" width="3.5" height="2.6" rx="1" fill="#ffbe3b"/>`+
  /* Qor qutisi (orqa yuk) */
  `<rect x="5" y="6.8" width="11.5" height="3.2" rx="1" fill="#f0f6ff"/>`+
  /* G'ildiraklar */
  `<circle cx="10.5" cy="14.8" r="2.7" fill="#18202c" stroke="#7c92ad" stroke-width="0.7"/>`+
  `<circle cx="24.5" cy="14.8" r="2.7" fill="#18202c" stroke="#7c92ad" stroke-width="0.7"/>`+
  /* Old fara */
  `<circle cx="30.2" cy="10.8" r="1.2" fill="#fff6c2"/>`+
  `</svg>`;
}

const CHIP_POOL_SIZE=14;
const fallingChips=[];
for(let i=0;i<CHIP_POOL_SIZE;i++){
 const el=document.createElement('div');
 el.className='wn-fall-chip';
 document.body.appendChild(el);
 fallingChips.push({el,active:false,x:0,y:0,vx:0,vy:0,life:0,maxLife:1});
}
function spawnFallingSnow(x,y,count,vxBase){
 let spawned=0;
 for(let i=0;i<fallingChips.length&&spawned<count;i++){
  const c=fallingChips[i];
  if(c.active)continue;
  c.active=true;
  c.x=x+(Math.random()-0.5)*14;
  c.y=y+(Math.random()-0.5)*4;
  c.vx=(vxBase||0)+(Math.random()-0.5)*52;
  c.vy=-22-Math.random()*36;
  c.life=0;
  c.maxLife=0.85+Math.random()*0.45;
  spawned++;
 }
}

const snowLanes=[];
function createSnowLane(hostSel,opts){
 const host=document.querySelector(hostSel);
 if(!host)return null;
 const lane=document.createElement('div');
 lane.className='wn-lane wn-chrome-fx'+(opts.extraClass?' '+opts.extraClass:'');
 lane.setAttribute('aria-hidden','true');

 const drift=document.createElement('div');
 drift.className='wn-drift';

 const plow=document.createElement('div');
 plow.className='wn-plow'+(opts.dir<0?' dir-l':'');
 plow.innerHTML=plowSvg(opts.color||'#e04338');
 lane.append(drift,plow);
 host.appendChild(lane);

 return {
  host,lane,drift,plow,
  dir:opts.dir||1,
  snow:0.25,
  phase:'idle',
  p:0,
  waitT:0,
  chipAcc:0,
  rate:opts.rate||0.068,
  w:240,left:0,top:0,right:240,
  lastSnowShown:-1
 };
}

const laneDock=createSnowLane('.uzv-bar',{dir:1,color:'#e3473c',rate:0.07});
const laneOl=createSnowLane('#ol',{dir:-1,color:'#f08c28',rate:0.056,extraClass:'wn-lane-ol'});
if(laneDock)snowLanes.push(laneDock);
if(laneOl)snowLanes.push(laneOl);

function refreshLaneRects(){
 for(let i=0;i<snowLanes.length;i++){
  const ln=snowLanes[i];
  const r=ln.lane.getBoundingClientRect();
  ln.w=Math.max(80,r.width||240);
  ln.left=r.left;ln.top=r.top;ln.right=r.right;
 }
}
refreshLaneRects();
window.addEventListener('resize',refreshLaneRects);

function updateLanes(dt){
 const inGame=document.body.classList.contains('game');
 for(let i=0;i<snowLanes.length;i++){
  const ln=snowLanes[i];
  if(inGame){ln.lane.style.display='none';continue}
  if(ln.lane.style.display==='none')ln.lane.style.display='';
  const w=ln.w||240;
  const parkLeft=ln.dir>0?-4:w-30;
  const endLeft=ln.dir>0?w-30:-4;

  if(ln.phase==='idle'){
   ln.snow=Math.min(1,ln.snow+dt*ln.rate);
   if(Math.abs(ln.snow-ln.lastSnowShown)>0.025){
    ln.lastSnowShown=ln.snow;
    ln.drift.style.transformOrigin='bottom center';
    ln.drift.style.transform=`scaleY(${ln.snow.toFixed(2)})`;
    ln.drift.style.opacity=ln.snow>0.04?'1':'0';
   }
   if(ln.p===0){
    ln.p=-1;
    ln.plow.style.transform=`translate3d(${parkLeft}px,0,0)`;
    ln.plow.classList.toggle('dir-l',ln.dir<0);
   }
   if(ln.snow>=0.98){
    ln.waitT+=dt;
    if(ln.waitT>1.1){
     ln.waitT=0;ln.phase='plow';ln.p=0;
     refreshLaneRects();
     playSnowSweepSfx();
    }
   }
  }else if(ln.phase==='plow'){
   ln.p=Math.min(1,ln.p+dt*0.38);
   const ease=ln.p<0.5?2*ln.p*ln.p:1-Math.pow(-2*ln.p+2,2)/2;
   const x=parkLeft+(endLeft-parkLeft)*ease;
   ln.plow.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`;
   const rem=Math.max(0,1-ease);
   ln.drift.style.transformOrigin=ln.dir>0?'bottom right':'bottom left';
   ln.drift.style.transform=`scaleX(${rem.toFixed(3)}) scaleY(1)`;
   ln.chipAcc+=dt;
   if(ln.chipAcc>0.14){
    ln.chipAcc=0;
    spawnFallingSnow(ln.left+x+(ln.dir>0?32:2),ln.top+8,1,ln.dir*34);
   }
   if(ln.p>=1){
    ln.phase='cascade';ln.p=0;ln.snow=0;ln.lastSnowShown=-1;
    ln.drift.style.opacity='0';
    spawnFallingSnow(ln.dir>0?ln.right-12:ln.left+12,ln.top+8,8,ln.dir*24);
   }
  }else if(ln.phase==='cascade'){
   ln.p+=dt;
   if(ln.p>0.55){ln.phase='back';ln.p=0;ln.plow.classList.toggle('dir-l',ln.dir>0)}
  }else if(ln.phase==='back'){
   ln.p=Math.min(1,ln.p+dt*0.56);
   const ease=1-Math.pow(1-ln.p,3);
   const x=endLeft+(parkLeft-endLeft)*ease;
   ln.plow.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`;
   if(ln.p>=1){
    ln.phase='idle';ln.p=0;ln.snow=0.06;ln.lastSnowShown=-1;
    ln.plow.classList.toggle('dir-l',ln.dir<0);
   }
  }
 }

 for(let i=0;i<fallingChips.length;i++){
  const c=fallingChips[i];
  if(!c.active)continue;
  c.life+=dt;
  c.vy+=165*dt;
  c.x+=c.vx*dt;
  c.y+=c.vy*dt;
  const k=Math.max(0,1-c.life/c.maxLife);
  if(c.life>=c.maxLife){
   c.active=false;
   c.el.style.opacity='0';
  }else{
   c.el.style.transform=`translate3d(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px,0)`;
   c.el.style.opacity=(k*0.9).toFixed(2);
  }
 }
}

/* ---------- 5) Yengil UI qor yog'ishi kanvasi (~30 FPS) ---------- */
const sCv=document.createElement('canvas');
sCv.id='wn-snow-canvas';
sCv.className='wn-chrome-fx';
sCv.setAttribute('aria-hidden','true');
document.body.appendChild(sCv);
const sCtx=sCv.getContext('2d');
let sw=window.innerWidth||1280,sh=window.innerHeight||720;
const uiFlakes=[];
function resizeSnowCv(){
 sw=window.innerWidth||1280;sh=window.innerHeight||720;
 sCv.width=sw;sCv.height=sh;
}
resizeSnowCv();
window.addEventListener('resize',resizeSnowCv);
for(let i=0;i<36;i++){
 uiFlakes.push({
  x:Math.random()*sw,y:Math.random()*sh,
  r:1.4+Math.random()*2.3,
  vy:24+Math.random()*38,
  sway:0.5+Math.random()*0.9,
  ph:Math.random()*Math.PI*2,
  a:0.32+Math.random()*0.48
 });
}
let uiTime=0,uiAcc=0,lastUiT=performance.now();
function uiLoop(now){
 requestAnimationFrame(uiLoop);
 const dt=Math.min(0.05,(now-lastUiT)/1000);lastUiT=now;
 uiAcc+=dt;
 if(uiAcc<0.033)return;
 const step=uiAcc;uiAcc=0;
 uiTime+=step;
 if(!document.body.classList.contains('game')){
  sCtx.clearRect(0,0,sw,sh);
  sCtx.fillStyle='rgba(242,249,255,0.72)';
  for(let i=0;i<uiFlakes.length;i++){
   const f=uiFlakes[i];
   f.y+=f.vy*step;
   f.x+=Math.sin(uiTime*f.sway+f.ph)*16*step;
   if(f.y>sh+6){f.y=-6;f.x=Math.random()*sw}
   if(f.x<-6)f.x=sw+6;if(f.x>sw+6)f.x=-6;
   sCtx.beginPath();sCtx.arc(f.x,f.y,f.r,0,Math.PI*2);sCtx.fill();
  }
 }
 updateLanes(step);
}
requestAnimationFrame(uiLoop);

/* ---------- 6) Protsedural 3D teksturalar ---------- */
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function makeGlowTex(inner,mid,outer){
 const c=cnv(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,62);
 g.addColorStop(0,inner||'rgba(255,250,224,1)');
 g.addColorStop(0.28,mid||'rgba(255,204,102,0.72)');
 g.addColorStop(0.65,outer||'rgba(255,158,48,0.18)');
 g.addColorStop(1,'rgba(255,150,40,0)');
 x.fillStyle=g;x.fillRect(0,0,128,128);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;
}
function makeSnowFlakeTex(){
 const c=cnv(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,30);
 g.addColorStop(0,'rgba(255,255,255,1)');
 g.addColorStop(0.35,'rgba(235,246,255,0.85)');
 g.addColorStop(0.7,'rgba(195,222,250,0.28)');
 g.addColorStop(1,'rgba(180,212,245,0)');
 x.fillStyle=g;x.fillRect(0,0,64,64);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;
}
function makeSnowGridTex(){
 const sz=512,c=cnv(sz,sz),x=c.getContext('2d');
 x.fillStyle='#9eb2c9';x.fillRect(0,0,sz,sz);
 let seed=4207;const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
 for(let i=0;i<180;i++){
  const px=rnd()*sz,py=rnd()*sz,rr=16+rnd()*58,a=0.06+rnd()*0.12;
  const gr=x.createRadialGradient(px,py,2,px,py,rr);
  const bright=rnd()>0.36;
  gr.addColorStop(0,bright?`rgba(242,248,255,${a})`:`rgba(96,118,148,${a*0.9})`);
  gr.addColorStop(1,'rgba(158,178,201,0)');
  x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2);
 }
 for(let i=0;i<900;i++){
  const px=rnd()*sz,py=rnd()*sz,a=0.08+rnd()*0.32;
  x.fillStyle=rnd()>0.2?`rgba(255,255,255,${a})`:`rgba(125,150,180,${a*0.6})`;
  x.fillRect(px,py,1.5,1.5);
 }
 x.strokeStyle='rgba(70,94,126,0.28)';x.lineWidth=1;
 for(let i=0;i<=sz;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,sz);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(sz,i);x.stroke()}
 x.strokeStyle='rgba(255,214,132,0.24)';x.lineWidth=2;
 x.strokeRect(0,0,sz,sz);
 const t=new T.CanvasTexture(c);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,16);
 t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 t.encoding=T.sRGBEncoding;return t;
}
function makeRingHaloTex(){
 const sz=512,c=cnv(sz,sz),x=c.getContext('2d'),cx=256,cy=256;
 const g=x.createRadialGradient(cx,cy,145,cx,cy,252);
 g.addColorStop(0,'rgba(255,190,82,0)');
 g.addColorStop(0.32,'rgba(255,195,92,0.22)');
 g.addColorStop(0.50,'rgba(255,232,165,0.92)');
 g.addColorStop(0.56,'rgba(255,248,220,1)');
 g.addColorStop(0.62,'rgba(255,212,118,0.85)');
 g.addColorStop(0.80,'rgba(255,176,66,0.22)');
 g.addColorStop(1,'rgba(255,160,40,0)');
 x.fillStyle=g;x.fillRect(0,0,sz,sz);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;
}

const glowWarmTex=makeGlowTex('rgba(255,252,232,1)','rgba(255,204,104,0.72)','rgba(255,152,42,0.16)');
const glowIceTex=makeGlowTex('rgba(255,255,255,1)','rgba(220,242,255,0.75)','rgba(140,198,255,0.18)');
const snowFlakeTex=makeSnowFlakeTex();
const snowGridTex=makeSnowGridTex();
const ringHaloTex=makeRingHaloTex();

/* ---------- 7) Qorli pol va yorqin oltin aylanma halqa ---------- */
rig.floorMat.map=snowGridTex;
rig.floorMat.color.set('#dce8f5');
rig.floorMat.roughness=0.82;
rig.floorMat.metalness=0.05;
rig.floorMat.needsUpdate=true;

rig.ringMat.color.set('#ffe7a8');
rig.ringMat.opacity=0.92;
rig.ringMat.blending=T.AdditiveBlending;
rig.ringMat.depthWrite=false;
rig.ringMat.needsUpdate=true;

const ringHaloMat=new T.MeshBasicMaterial({
 map:ringHaloTex,transparent:true,opacity:0.86,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide
});
const ringHaloGeo=new T.PlaneGeometry(7.6,7.6);ringHaloGeo.rotateX(-Math.PI/2);
const ringHalo=new T.Mesh(ringHaloGeo,ringHaloMat);
ringHalo.position.y=0.011;
ringHalo.name='winter_ring_halo';
S.add(ringHalo);

/* ---------- 8) Toza qishgi oqshom osmoni, yulduzlar va 3D qor yog'ishi (uy va archalarsiz) ---------- */
const skyGeo=new T.SphereGeometry(52,32,20);
const skyMat=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{
  cTop:{value:new T.Color('#0c192e')},
  cMid:{value:new T.Color('#233a59')},
  cHor:{value:new T.Color('#6a85a3')},
  cBot:{value:new T.Color('#1a2b42')}
 },
 vertexShader:'varying vec3 vPos;void main(){vPos=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:`
  uniform vec3 cTop,cMid,cHor,cBot;
  varying vec3 vPos;
  void main(){
   float h=vPos.y;
   vec3 col=h<0.0?mix(cHor,cBot,smoothstep(0.0,-0.25,h)):mix(cHor,cMid,smoothstep(0.0,0.32,h));
   col=mix(col,cTop,smoothstep(0.28,0.88,h));
   float glow=exp(-abs(h-0.02)*11.0)*0.22;
   col+=vec3(0.35,0.48,0.68)*glow;
   gl_FragColor=vec4(col,1.0);
  }
 `
});
const skyDome=new T.Mesh(skyGeo,skyMat);
skyDome.name='winter_sky_dome';
skyDome.frustumCulled=false;

const starCount=220,starPos=new Float32Array(starCount*3);
{
 let sd=901;const r=()=>((sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff);
 for(let i=0;i<starCount;i++){
  const th=r()*Math.PI*2,ph=0.14+r()*1.2,rad=46;
  starPos[i*3]=Math.cos(th)*Math.cos(ph)*rad;
  starPos[i*3+1]=Math.sin(ph)*rad;
  starPos[i*3+2]=Math.sin(th)*Math.cos(ph)*rad;
 }
}
const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.BufferAttribute(starPos,3));
const starMat=new T.PointsMaterial({color:'#e8f4ff',size:0.42,transparent:true,opacity:0.78,depthWrite:false,fog:false});
const stars=new T.Points(starGeo,starMat);
stars.frustumCulled=false;

const winterWorld=new T.Group();
winterWorld.name='winter_sky_world';
winterWorld.add(skyDome,stars);
S.add(winterWorld);

/* 3D yog'ayotgan qor parchalari (yengil) */
const flakeCount=240;
const flakePos=new Float32Array(flakeCount*3);
const flakeSpeed=new Float32Array(flakeCount);
const flakePhase=new Float32Array(flakeCount);
{
 let sd=3141;const r=()=>((sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff);
 for(let i=0;i<flakeCount;i++){
  flakePos[i*3]=(r()-0.5)*26;
  flakePos[i*3+1]=r()*13;
  flakePos[i*3+2]=(r()-0.5)*26;
  flakeSpeed[i]=0.55+r()*1.05;
  flakePhase[i]=r()*Math.PI*2;
 }
}
const flakeGeo=new T.BufferGeometry();
flakeGeo.setAttribute('position',new T.BufferAttribute(flakePos,3));
const flakeMat=new T.PointsMaterial({
 map:snowFlakeTex,size:0.18,transparent:true,opacity:0.86,depthWrite:false,blending:T.NormalBlending
});
const snowPoints=new T.Points(flakeGeo,flakeMat);
snowPoints.name='winter_snowfall';
snowPoints.frustumCulled=false;
winterWorld.add(snowPoints);

/* ---------- 9) Avtomobil uchun geometriyaga tegmaydigan bayram bezaklari ---------- */
const mRed=new T.MeshStandardMaterial({color:'#c92c30',roughness:0.45,metalness:0.1});
const mGreen=new T.MeshStandardMaterial({color:'#1f7a44',roughness:0.48,metalness:0.08});
const mGoldRibbon=new T.MeshStandardMaterial({color:'#f2bf52',roughness:0.32,metalness:0.55});

function addGlow(parent,x,y,z,scale,tex,opacity){
 const sp=new T.Sprite(new T.SpriteMaterial({
  map:tex||glowWarmTex,transparent:true,opacity:opacity==null?0.8:opacity,
  blending:T.AdditiveBlending,depthWrite:false
 }));
 sp.position.set(x,y,z);sp.scale.set(scale,scale,1);
 parent.add(sp);return sp;
}

const carAccents=new T.Group();
carAccents.name='winter_car_accents';
carAccents.visible=false;
S.add(carAccents);

const wreathGrp=new T.Group();
const wrTorus=new T.Mesh(new T.TorusGeometry(0.22,0.068,10,20),mGreen);
const wrBowL=new T.Mesh(new T.ConeGeometry(0.08,0.16,6),mRed);wrBowL.rotation.z=Math.PI/2;wrBowL.position.set(-0.08,0.22,0.05);
const wrBowR=new T.Mesh(new T.ConeGeometry(0.08,0.16,6),mRed);wrBowR.rotation.z=-Math.PI/2;wrBowR.position.set(0.08,0.22,0.05);
const wrBowC=new T.Mesh(new T.SphereGeometry(0.052,8,8),mRed);wrBowC.position.set(0,0.22,0.06);
const wrRibL=new T.Mesh(new T.BoxGeometry(0.04,0.18,0.02),mRed);wrRibL.position.set(-0.05,0.12,0.055);wrRibL.rotation.z=0.28;
const wrRibR=new T.Mesh(new T.BoxGeometry(0.04,0.18,0.02),mRed);wrRibR.position.set(0.05,0.12,0.055);wrRibR.rotation.z=-0.28;
wreathGrp.add(wrTorus,wrBowL,wrBowR,wrBowC,wrRibL,wrRibR);
for(let i=0;i<8;i++){
 const a=i/8*Math.PI*2;
 const dot=new T.Mesh(new T.SphereGeometry(0.026,6,6),i%2?mRed:mGoldRibbon);
 dot.position.set(Math.cos(a)*0.22,Math.sin(a)*0.22,0.062);
 wreathGrp.add(dot);
}
carAccents.add(wreathGrp);

const hlL=addGlow(carAccents,0,0,0,1.25,glowIceTex,0.88);
const hlR=addGlow(carAccents,0,0,0,1.25,glowIceTex,0.88);
const hlSpot=new T.PointLight('#fff1cf',0.85,7.5,2);
carAccents.add(hlSpot);

const roofBulbs=[];
for(let i=0;i<9;i++){
 roofBulbs.push(addGlow(carAccents,0,0,0,0.22,glowWarmTex,0.86));
}

const cBox=new T.Box3(),cSz=new T.Vector3(),cCtr=new T.Vector3();
function updateCarAccents(){
 if(!st.content||st.gameOn){carAccents.visible=false;return}
 cBox.setFromObject(st.root);
 if(cBox.isEmpty()){carAccents.visible=false;return}
 cBox.getSize(cSz);cBox.getCenter(cCtr);
 const len=Math.max(cSz.x,cSz.z),wid=Math.min(cSz.x,cSz.z),h=cSz.y;
 if(len<wid*1.35||h<0.4*wid*0.4){carAccents.visible=false;return}
 carAccents.visible=true;
 const fd=st.front();
 const right=new T.Vector3(-fd.z,0,fd.x);
 const halfL=(Math.abs(fd.x)>0.5?cSz.x:cSz.z)*0.5;
 const halfW=(Math.abs(fd.x)>0.5?cSz.z:cSz.x)*0.5;
 const baseY=cBox.min.y;
 const k=Math.max(0.05,len/4.8);

 wreathGrp.position.copy(cCtr).addScaledVector(fd,halfL+0.04*k).setY(baseY+h*0.36);
 wreathGrp.rotation.set(0,Math.atan2(fd.x,fd.z),0);
 wreathGrp.scale.setScalar(k*0.92);

 const hlY=baseY+h*0.42;
 hlL.position.copy(cCtr).addScaledVector(fd,halfL-0.12*k).addScaledVector(right,-halfW*0.66).setY(hlY);
 hlR.position.copy(cCtr).addScaledVector(fd,halfL-0.12*k).addScaledVector(right,halfW*0.66).setY(hlY);
 hlL.scale.setScalar(1.3*k);hlR.scale.setScalar(1.3*k);
 hlSpot.position.copy(cCtr).addScaledVector(fd,halfL+0.8*k).setY(hlY);

 const rfY=baseY+h*0.96;
 for(let i=0;i<roofBulbs.length;i++){
  const t=(i/(roofBulbs.length-1))-0.5;
  const sp=roofBulbs[i];
  sp.position.copy(cCtr).addScaledVector(fd,-halfL*0.08).addScaledVector(right,t*halfW*1.05).setY(rfY);
  sp.scale.setScalar(0.24*k);
 }
}

/* ---------- 10) Import qilingan 3D model ustiga qor yog'ishi va QORI BILAN EKSPORT ---------- */
function makeSnowSurfaceTex(){
 const sz=256,c=cnv(sz,sz),x=c.getContext('2d');
 x.fillStyle='#edf4fc';x.fillRect(0,0,sz,sz);
 let sd=5521;const rnd=()=>((sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff);
 for(let i=0;i<1400;i++){
  const px=rnd()*sz,py=rnd()*sz,a=0.12+rnd()*0.28,br=rnd()>0.25;
  x.fillStyle=br?`rgba(255,255,255,${a})`:`rgba(182,206,232,${a*0.7})`;
  x.fillRect(px,py,2,2);
 }
 const t=new T.CanvasTexture(c);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);
 t.name='snow_layer';
 t.encoding=T.sRGBEncoding;
 return t;
}
const snowSurfaceTex=makeSnowSurfaceTex();
const modelSnowMat=new T.MeshStandardMaterial({
 name:'snow_layer',
 color:'#f0f6ff',
 map:snowSurfaceTex,
 roughness:0.86,
 metalness:0.03,
 side:T.DoubleSide,
 polygonOffset:true,
 polygonOffsetFactor:-2,
 polygonOffsetUnits:-2
});
modelSnowMat.userData.tex='snow_layer';

const modelSnowGrp=new T.Group();
modelSnowGrp.name='winter_model_snow';
modelSnowGrp.visible=false;
S.add(modelSnowGrp);

const snowState={
 enabled:true,
 sig:'',
 mesh:null,
 basePos:null,
 liftVec:null,
 level:0,
 builtLevel:-1,
 triCount:0
};

function getRootSig(){
 const r=st.root;
 if(!r||!r.children.length)return '';
 let s=r.children.length+':';
 r.traverse(o=>{
  if(o.isMesh&&!(o.userData&&o.userData.dummy)&&o.visible)s+=o.uuid.slice(0,4)+',';
 });
 return s;
}

function clearModelSnow(){
 if(snowState.mesh){
  modelSnowGrp.remove(snowState.mesh);
  if(snowState.mesh.geometry)snowState.mesh.geometry.dispose();
  snowState.mesh=null;
 }
 snowState.basePos=null;
 snowState.liftVec=null;
 snowState.triCount=0;
 snowState.builtLevel=-1;
 modelSnowGrp.visible=false;
}

function hash3(x,y,z){
 const v=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;
 return v-Math.floor(v);
}

function buildModelSnow(initialLevel){
 clearModelSnow();
 if(!st.content||!st.root||!st.root.children.length)return 0;
 st.root.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(st.root);
 if(box.isEmpty())return 0;
 const sz=box.getSize(new T.Vector3());
 const maxDim=Math.max(sz.x,sz.y,sz.z,0.2);
 const k=maxDim/4.8;
 const baseOff=0.0045*k;
 const maxThick=0.032*k;

 const meshesList=[];
 let totalTris=0;
 st.root.traverse(o=>{
  if(!o.isMesh||!o.visible||(o.userData&&o.userData.dummy)||!o.geometry)return;
  const p=o.geometry.getAttribute('position');
  if(!p||p.count<3)return;
  const idx=o.geometry.index;
  const nt=Math.floor((idx?idx.count:p.count)/3);
  if(nt>0){meshesList.push({m:o,nt});totalTris+=nt}
 });
 if(!totalTris)return 0;

 const MAX_TRIS=10000;
 const stride=totalTris>MAX_TRIS?Math.ceil(totalTris/MAX_TRIS):1;

 const baseArr=[],liftArr=[],normArr=[],uvArr=[];
 const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3();
 const e1=new T.Vector3(),e2=new T.Vector3(),nrm=new T.Vector3();
 const uvScale=1/Math.max(0.5,maxDim*0.45);
 const pushVert=(v,ny,slope,nx,nz)=>{
  const nVal=0.68+0.32*hash3(v.x*2.4,v.y*2.4,v.z*2.4);
  const bx=v.x+nx*baseOff*0.6;
  const by=v.y+baseOff*(0.65+0.35*ny);
  const bz=v.z+nz*baseOff*0.6;
  const lift=maxThick*(0.28+0.72*slope)*nVal;
  baseArr.push(bx,by,bz);
  liftArr.push(nx*lift*0.25,lift,nz*lift*0.25);
  normArr.push(nx,ny,nz);
  uvArr.push(v.x*uvScale,v.z*uvScale);
 };

 let kept=0;
 for(let mi=0;mi<meshesList.length;mi++){
  const {m,nt}=meshesList[mi];
  const g=m.geometry,P=g.getAttribute('position'),idx=g.index?g.index.array:null;
  const mat=Array.isArray(m.material)?m.material[0]:m.material;
  const dbl=!!(mat&&mat.side===T.DoubleSide);
  const mw=m.matrixWorld;
  for(let t=0;t<nt;t+=stride){
   const i0=idx?idx[t*3]:t*3;
   const i1=idx?idx[t*3+1]:t*3+1;
   const i2=idx?idx[t*3+2]:t*3+2;
   va.fromBufferAttribute(P,i0).applyMatrix4(mw);
   vb.fromBufferAttribute(P,i1).applyMatrix4(mw);
   vc.fromBufferAttribute(P,i2).applyMatrix4(mw);
   e1.subVectors(vb,va);e2.subVectors(vc,va);
   nrm.crossVectors(e1,e2);
   const len=nrm.length();
   if(len<1e-7)continue;
   nrm.multiplyScalar(1/len);
   if(dbl&&nrm.y<0)nrm.negate();
   if(nrm.y<0.34)continue;
   /* Juda past (shinalarning pastki qismi / taglik) ustiga qor tushmaydi */
   const cy=(va.y+vb.y+vc.y)/3;
   if(cy<box.min.y+sz.y*0.14)continue;
   const slope=Math.max(0,Math.min(1,(nrm.y-0.34)/0.66));
   pushVert(va,nrm.y,slope,nrm.x,nrm.z);
   pushVert(vb,nrm.y,slope,nrm.x,nrm.z);
   pushVert(vc,nrm.y,slope,nrm.x,nrm.z);
   kept++;
   if(kept>=MAX_TRIS)break;
  }
  if(kept>=MAX_TRIS)break;
 }
 if(!kept)return 0;

 const geo=new T.BufferGeometry();
 const basePos=new Float32Array(baseArr);
 const liftVec=new Float32Array(liftArr);
 const posArr=new Float32Array(basePos.length);
 geo.setAttribute('position',new T.BufferAttribute(posArr,3));
 geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(normArr),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uvArr),2));

 const snowMesh=new T.Mesh(geo,modelSnowMat);
 snowMesh.name='model_snow';
 snowMesh.receiveShadow=true;
 snowMesh.castShadow=false;
 modelSnowGrp.add(snowMesh);

 snowState.mesh=snowMesh;
 snowState.basePos=basePos;
 snowState.liftVec=liftVec;
 snowState.triCount=kept;
 snowState.level=initialLevel==null?0.12:Math.max(0,Math.min(1,initialLevel));
 snowState.builtLevel=-1;
 applySnowLevel(snowState.level);
 modelSnowGrp.visible=snowState.enabled&&!st.gameOn;
 return kept;
}

function applySnowLevel(lv){
 if(!snowState.mesh||!snowState.basePos||!snowState.liftVec)return;
 lv=Math.max(0,Math.min(1,lv));
 if(snowState.builtLevel>=0&&lv<1&&Math.abs(lv-snowState.builtLevel)<0.14)return;
 snowState.builtLevel=lv;
 const pos=snowState.mesh.geometry.getAttribute('position').array;
 const b=snowState.basePos,d=snowState.liftVec;
 const factor=0.14+lv*0.86;
 for(let i=0;i<pos.length;i++)pos[i]=b[i]+d[i]*factor;
 snowState.mesh.geometry.getAttribute('position').needsUpdate=true;
}

/* Fayl menyusiga "Model ustidagi qor" va "Qori bilan eksport" katakchalari */
function mountSnowExportControls(){
 if(document.getElementById('exsnow'))return;
 const hqexp=document.getElementById('hqexp');
 const row=hqexp&&hqexp.closest?hqexp.closest('.row'):null;
 const exBtn=document.getElementById('ex');
 if(!exBtn||!exBtn.parentNode)return;

 const wrap=document.createElement('div');
 wrap.className='row';
 wrap.innerHTML=
  '<label class="chk" title="Import qilingan 3D model ustiga qor yog’ib to’planadi"><input type="checkbox" id="wsnowon" checked>Model ustidagi qor</label>'+
  '<label class="chk" title="Model eksport qilinganda ustidagi 3D qor qatlami ham faylga qo’shiladi"><input type="checkbox" id="exsnow" checked>Qori bilan eksport</label>';
 if(row&&row.parentNode)row.parentNode.insertBefore(wrap,row.nextSibling);
 else exBtn.parentNode.insertBefore(wrap,exBtn);

 const cbOn=document.getElementById('wsnowon');
 if(cbOn){
  cbOn.addEventListener('change',()=>{
   snowState.enabled=!!cbOn.checked;
   if(snowState.enabled&&!snowState.mesh&&st.content)buildModelSnow(0.15);
   modelSnowGrp.visible=snowState.enabled&&!!snowState.mesh&&!st.gameOn;
  });
 }
}
mountSnowExportControls();

/* Eksport paytida vaqtincha 3D qor qatlamini root ichiga qo'shib beruvchi xavfsiz API */
window.WINTER_SNOW={
 rebuild:()=>buildModelSnow(1),
 setEnabled:v=>{
  snowState.enabled=!!v;
  const cb=document.getElementById('wsnowon');if(cb)cb.checked=snowState.enabled;
  if(snowState.enabled&&!snowState.mesh&&st.content)buildModelSnow(0.15);
  modelSnowGrp.visible=snowState.enabled&&!!snowState.mesh&&!st.gameOn;
 },
 getLevel:()=>snowState.level,
 prepareExport(targetRoot){
  if(!targetRoot||!st.content)return null;
  if(!snowState.mesh)buildModelSnow(1);
  if(!snowState.mesh)return null;
  const prevLv=snowState.level;
  const expLv=Math.max(0.85,prevLv);
  const srcGeo=snowState.mesh.geometry;
  const b=snowState.basePos,d=snowState.liftVec;
  const factor=0.12+expLv*0.88;

  targetRoot.updateMatrixWorld(true);
  const invRoot=new T.Matrix4().copy(targetRoot.matrixWorld).invert();
  const v=new T.Vector3();
  const expPos=new Float32Array(b.length);
  for(let i=0;i<b.length;i+=3){
   v.set(b[i]+d[i]*factor,b[i+1]+d[i+1]*factor,b[i+2]+d[i+2]*factor).applyMatrix4(invRoot);
   expPos[i]=v.x;expPos[i+1]=v.y;expPos[i+2]=v.z;
  }
  const nSrc=srcGeo.getAttribute('normal').array;
  const expNrm=new Float32Array(nSrc.length);
  const nMat=new T.Matrix3().getNormalMatrix(invRoot);
  for(let i=0;i<nSrc.length;i+=3){
   v.set(nSrc[i],nSrc[i+1],nSrc[i+2]).applyMatrix3(nMat).normalize();
   expNrm[i]=v.x;expNrm[i+1]=v.y;expNrm[i+2]=v.z;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(expPos,3));
  geo.setAttribute('normal',new T.BufferAttribute(expNrm,3));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(srcGeo.getAttribute('uv').array),2));

  const expMat=modelSnowMat.clone();
  expMat.name='snow_layer';
  expMat.userData={tex:'snow_layer'};
  const expMesh=new T.Mesh(geo,expMat);
  expMesh.name='model_snow';
  expMesh.userData={winterSnowExport:true};
  targetRoot.add(expMesh);
  targetRoot.updateMatrixWorld(true);
  if(typeof toast==='function')toast('Qor qatlami eksportga qo’shildi');

  return {
   has:m=>m===expMesh,
   cleanup(){
    targetRoot.remove(expMesh);
    geo.dispose();
    expMat.dispose();
    targetRoot.updateMatrixWorld(true);
   }
  };
 }
};

/* ---------- 11) Oqshom yoritishi ---------- */
function applyWinterLighting(){
 const k=rig.lk();
 rig.hemi.color.set('#b2cff2');
 rig.hemi.groundColor.set('#22354f');
 rig.hemi.intensity=1.05/k;
 rig.key.color.set('#eaf4ff');
 rig.key.intensity=2.1/k;
 rig.fill.color.set('#7faee6');
 rig.fill.intensity=0.95/k;
 rig.rim.color.set('#ffb857');
 rig.rim.intensity=1.65/k;
 S.fog=new T.FogExp2('#243852',0.013);
 rig.fog=S.fog;
 S.background=new T.Color('#1a2b42');
 if(R.toneMappingExposure<1.08)R.toneMappingExposure=1.12;
}
applyWinterLighting();

/* ---------- 12) Mavjud funksiyalarga xavfsiz ulanish ---------- */
const origNearFar=st.nearFar;
st.nearFar=(d,near,far)=>{
 const res=origNearFar?origNearFar(d,near,far):[near,far];
 if(!st.gameOn)return[res[0],Math.max(res[1],d+95*(st.k||1))];
 return res;
};

const origTransparent=st.transparent;
st.transparent=on=>{
 if(origTransparent)origTransparent(on);
 winterWorld.visible=!on&&!st.gameOn;
 ringHalo.visible=!on&&!st.gameOn&&rig.ring.visible;
 modelSnowGrp.visible=!on&&!st.gameOn&&snowState.enabled&&!!snowState.mesh;
 if(on)carAccents.visible=false;
};

const origCapture=st.capture;
st.capture=opt=>{
 const tr=!!(opt&&opt.transparentBg&&opt.format!=='jpeg');
 if(tr){winterWorld.visible=false;ringHalo.visible=false;carAccents.visible=false;modelSnowGrp.visible=false}
 try{return origCapture(opt)}
 finally{
  const show=!st.gameOn&&!document.body.classList.contains('game');
  winterWorld.visible=show;
  ringHalo.visible=show&&rig.ring.visible;
  modelSnowGrp.visible=show&&snowState.enabled&&!!snowState.mesh;
  updateCarAccents();
 }
};

let tAcc=0,accentT=0,sigT=0;
const origTick=st.tick;
st.tick=dt=>{
 origTick(dt);
 dt=Math.min(0.1,Math.max(0,dt||0));
 tAcc+=dt;
 const inGame=!!st.gameOn||document.body.classList.contains('game');
 winterWorld.visible=!inGame;
 if(inGame){
  ringHalo.visible=false;
  carAccents.visible=false;
  modelSnowGrp.visible=false;
  return;
 }
 const k=st.k||1;
 winterWorld.position.set(rig.floor.position.x,rig.state.y||0,rig.floor.position.z);
 winterWorld.scale.setScalar(k);
 ringHalo.position.set(rig.ring.position.x,(rig.state.y||0)+0.011*k,rig.ring.position.z);
 ringHalo.scale.setScalar(k);
 ringHalo.visible=rig.ring.visible&&rig.floor.visible;
 ringHaloMat.opacity=0.80+Math.sin(tAcc*1.8)*0.08;
 if(rig.fog){
  const maxD=0.014/Math.max(0.05,k);
  if(rig.fog.density>maxD)rig.fog.density=maxD;
 }
 const pa=flakeGeo.getAttribute('position');
 for(let i=0;i<flakeCount;i++){
  let y=pa.getY(i)-flakeSpeed[i]*dt;
  let x=pa.getX(i)+Math.sin(tAcc*0.8+flakePhase[i])*0.28*dt;
  let z=pa.getZ(i)+Math.cos(tAcc*0.65+flakePhase[i])*0.22*dt;
  if(y<0){y=12.8;x=((x+13)%26)-13;z=((z+13)%26)-13}
  pa.setXYZ(i,x,y,z);
 }
 pa.needsUpdate=true;

 /* Import qilingan model ustiga sekin-asta qor to'planishi */
 sigT+=dt;
 if(sigT>0.45){
  sigT=0;
  const sig=st.content?getRootSig():'';
  if(sig!==snowState.sig){
   snowState.sig=sig;
   if(sig&&snowState.enabled)buildModelSnow(0.10);
   else if(!sig)clearModelSnow();
  }
 }
 if(snowState.enabled&&snowState.mesh){
  modelSnowGrp.visible=true;
  if(snowState.level<1){
   snowState.level=Math.min(1,snowState.level+dt*0.11);
   applySnowLevel(snowState.level);
  }
 }else{
  modelSnowGrp.visible=false;
 }

 accentT+=dt;
 if(accentT>0.18){accentT=0;updateCarAccents()}
};

st.on(w=>{
 if(w==='mode'||w==='front'||w==='sync'){
  updateCarAccents();
  const sig=st.content?getRootSig():'';
  if(sig!==snowState.sig){
   snowState.sig=sig;
   if(sig&&snowState.enabled)buildModelSnow(0.10);
   else if(!sig)clearModelSnow();
  }
 }
 if(w==='env')applyWinterLighting();
});
updateCarAccents();
if(st.content&&snowState.enabled)buildModelSnow(0.18);
})();

