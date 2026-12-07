/* ---- UZ Car Studio 3D viewport → 3D Studiya (5/5): pastki panel, sarlavha yorlig’i, kontekst qoplamasi ----
   Manba: components/BottomDock.tsx, App.tsx (Title Tag, Quick Screenshot, H yorlig’i), utils/audio.ts, locales/translations.ts.
   (v0.0.85: avtomobilga xos tugmalar — eshik, kapot, bagaj, faralar, g’ildirak — namunaviy avtomobil bilan birga olib tashlandi;
   o’rniga “Old tomon” tugmasi: old tomon noto’g’ri aniqlansa 180° almashtiradi.)
   Matnlar o’zbekcha yoziladi, tarjimasi js/i18n.js mexanizmi orqali (uz | en | ru | ar). */
(function(){
'use strict';
const U=window.UZV,st=U&&U.stage,vp=document.getElementById('vp');
if(!st||!vp)return;
const D=U.data;

/* ---------- tarjimalar (manba: locales/translations.ts; mavjud kalitlar — Old, O’ng, Yuqori, Yashirish — host lug’atida bor) ---------- */
if(window.I18N){
 I18N.add(`Boshlang’ich|Default|Стандарт
Orqa|Rear|Сзади
Chap|Left|Слева
Pastdan|Bottom|Снизу
Old tomon|Front side|Перед
Old tomon noto’g’ri bo’lsa 180° almashtiring|Swap the front side by 180° if it is wrong|Если перед определён неверно, поверните на 180°
Old tomon almashtirildi|Front side swapped|Перед изменён
Yoritish|Lighting|Освещение
360° Aylanish|360° Spin|360° Вращение
Panellar|Show Panels|Панели
Rasmga olish|Snapshot|Снимок
Kunduzgi|Daylight|День
Kechki|Sunset|Закат
Tungi|Night|Ночь
Quyoshli|Sunny|Солнце
Bulutli|Cloudy|Пасмурно
Rasm tayyorlandi va yuklab olindi|Render captured and downloaded|Снимок создан и загружен
WebGL konteksti vaqtincha to’xtadi.|WebGL context temporarily paused.|Контекст WebGL временно приостановлен.
Holat saqlanib qoldi. Sahifani yangilang yoki GPU tiklanishini kuting.|Your state is preserved. Refresh or wait for GPU recovery.|Состояние сохранено. Обновите страницу или дождитесь восстановления GPU.
Studiya sahnasi|Studio scene|Студийная сцена
Studiya poli va halqa|Studio floor and ring|Студийный пол и кольцо
Model tagidagi studiya poli va halqa (uz-car-studio ko’rinishi). Model o’lchamiga moslashadi.|Studio floor and ring under the model (uz-car-studio look). Scales with the model size.|Студийный пол и кольцо под моделью (вид uz-car-studio). Подстраивается под размер модели.
Pol to’ri|Floor grid|Сетка пола
Pol ustidagi nozik to’r va oq-sariq halqa.|Fine grid on the floor and the white-amber ring.|Тонкая сетка на полу и бело-янтарное кольцо.
Akslar kuchi|Reflection strength|Сила отражений
Fon, tuman, pol rangi va yoritish birga o’zgaradi.|Background, fog, floor colour and lighting change together.|Фон, туман, цвет пола и освещение меняются вместе.`);
 if(I18N.addLang)I18N.addLang('ar',{
  "Boshlang’ich":"افتراضي","Orqa":"خلف","Pastdan":"أسفل","Old tomon":"الواجهة","Old tomon almashtirildi":"تم تبديل الواجهة","Yoritish":"الإضاءة","360° Aylanish":"دوران 360°","Panellar":"إظهار","Rasmga olish":"لقطة",
  "Kunduzgi":"نهار","Kechki":"غروب","Tungi":"ليل","Quyoshli":"مشمس","Bulutli":"غائم",
  "Rasm tayyorlandi va yuklab olindi":"تم التقاط الصورة وتنزيلها",
  "WebGL konteksti vaqtincha to’xtadi.":"تم إيقاف سياق WebGL مؤقتاً.",
  "Holat saqlanib qoldi. Sahifani yangilang yoki GPU tiklanishini kuting.":"تم الحفاظ على الحالة. حدّث الصفحة أو انتظر استعادة وحدة GPU.",
  "Studiya sahnasi":"مشهد الاستوديو","Studiya poli va halqa":"أرضية الاستوديو والحلقة","Pol to’ri":"شبكة الأرضية","Akslar kuchi":"قوة الانعكاسات",
  "Fon, tuman, pol rangi va yoritish birga o’zgaradi.":"تتغير الخلفية والضباب ولون الأرضية والإضاءة معاً."});
}

/* ---------- lucide piktogrammalari (manbadagi lucide-react bilan bir xil yo’llar) ---------- */
const ICON={
 chevDown:'<path d="m6 9 6 6 6-6"/>',
 chevUp:'<path d="m18 15-6-6-6 6"/>',
 rot:'<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
 flip:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
 cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'};
const svg=(k,s)=>'<svg xmlns="http://www.w3.org/2000/svg" class="uzv-ic s'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg>';

/* ---------- tovush (utils/audio.ts) ---------- */
const audio={ctx:null,
 get(){
  if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{this.ctx=new A()}catch(e){return null}}
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  return this.ctx},
 click(){
  const c=this.get();if(!c)return;
  try{const n=c.currentTime,o=c.createOscillator(),g=c.createGain();
   o.type='triangle';o.frequency.setValueAtTime(640,n);o.frequency.exponentialRampToValueAtTime(240,n+.045);
   g.gain.setValueAtTime(.04,n);g.gain.exponentialRampToValueAtTime(.0001,n+.045);
   o.connect(g);g.connect(c.destination);o.start(n);o.stop(n+.05)}catch(e){}},
 shutter(){
  const c=this.get();if(!c)return;
  try{const n=c.currentTime,len=Math.floor(c.sampleRate*.08),buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(len*.25));
   const s=c.createBufferSource();s.buffer=buf;
   const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;
   const g=c.createGain();g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+.08);
   s.connect(f);f.connect(g);g.connect(c.destination);s.start(n)}catch(e){}}};

/* ---------- DOM ---------- */
const CAMS=[['default','Boshlang’ich'],['front','Old'],['rear','Orqa'],['left','Chap'],['right','O’ng'],['top','Yuqori'],['bottom','Pastdan']];
const ENVN={studio:'Studiya',daylight:'Kunduzgi',sunset:'Kechki',night:'Tungi',sunny:'Quyoshli',cloudy:'Bulutli',soft:'Yumshoq',hard:'Qattiq'};
const dock=document.createElement('div');dock.className='uzv-dock';dock.id='uzvDock';
dock.innerHTML=
 '<button type="button" class="uzv-zen" data-a="zen"></button>'+
 '<div class="uzv-bar">'+
  '<div class="uzv-grp">'+CAMS.map(c=>'<button type="button" class="uzv-b uzv-cam" data-cam="'+c[0]+'">'+c[1]+'</button>').join('')+'</div>'+
  '<div class="uzv-grp">'+
   '<button type="button" class="uzv-b uzv-ic-b" data-a="flip" title="Old tomon noto’g’ri bo’lsa 180° almashtiring">'+svg('flip',12)+'<span>Old tomon</span></button>'+
   '<button type="button" class="uzv-b uzv-ic-b" data-a="turn">'+svg('rot',12)+'<span>360° Aylanish</span></button>'+
  '</div>'+
  '<button type="button" class="uzv-shot" data-a="shot">'+svg('cam',14)+'<span>Rasmga olish</span></button>'+
 '</div>';
const tag=document.createElement('div');tag.className='uzv-tag';tag.id='uzvTag';
tag.innerHTML='<p class="uzv-t1"></p><p class="uzv-t2"><span class="uzv-pn"></span> · <span class="uzv-en"></span></p>';
const ctx=document.createElement('div');ctx.className='uzv-ctx';ctx.hidden=true;ctx.setAttribute('role','alert');
ctx.innerHTML='<div class="uzv-ctx-b"><p class="uzv-c1">WebGL konteksti vaqtincha to’xtadi.</p><p class="uzv-c2">Holat saqlanib qoldi. Sahifani yangilang yoki GPU tiklanishini kuting.</p></div>';
vp.append(tag,dock,ctx);

const $d=s=>dock.querySelector(s),zenB=$d('.uzv-zen'),t1=tag.querySelector('.uzv-t1'),pn=tag.querySelector('.uzv-pn'),en=tag.querySelector('.uzv-en');
const setTxt=(el,v)=>{if(el.textContent!==v)el.textContent=v};
let zen=false;

function zenLabel(){
 const h=svg(zen?'chevUp':'chevDown',14)+'<span>'+(zen?'Panellar':'Yashirish')+'</span>';
 if(zenB.dataset.z!==(zen?'1':'0')){zenB.dataset.z=zen?'1':'0';zenB.innerHTML=h}}
function render(){
 const on=(k,v)=>{const b=$d('[data-a="'+k+'"]');if(b)b.classList.toggle('on',!!v)};
 on('turn',st.spin);on('flip',st.flip);
 /* v0.0.86: yorliq faqat model ochiq bo’lganda: 1-qator — model nomi, 2-qator — yoritish rejimi. Avval bo’sh sahnada “3D Studiya · Studiya” va
    “Model ochilmagan · Studiya” chiqardi: logotip, pastki qator va ko’rish oynasidagi yo’riqnoma bilan bir xil gap takrorlanardi */
 tag.hidden=!st.content;
 setTxt(t1,typeof name!=='undefined'&&name&&name!=='model'?name:'');
 setTxt(pn,'Yoritish');
 setTxt(en,ENVN[st.scene.environment]||ENVN.studio);
 dock.dataset.zen=zen?'1':'0';zenLabel()}
st.on(render);
window.addEventListener('i18n-change',render);

/* ---------- harakatlar ---------- */
function setZen(v){zen=!!v;document.body.classList.toggle('uzv-zen',zen);render();
 try{window.dispatchEvent(new Event('resize'))}catch(e){}}
function shot(){
 audio.shutter();
 let url='';try{url=st.capture({quality:'high',format:'png',width:1920,height:1080,transparentBg:false,cameraPreset:'free'})}catch(e){console.warn(e)}
 if(url){const a=document.createElement('a');a.href=url;a.download='3d_studiya_'+Date.now()+'.png';document.body.appendChild(a);a.click();document.body.removeChild(a);
  if(typeof toast==='function')toast('Rasm tayyorlandi va yuklab olindi')}}
dock.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!dock.contains(b))return;
 const c=b.dataset.cam,k=b.dataset.a;
 if(c){st.camPreset(c);audio.click();return}
 if(k==='zen'){setZen(!zen);return}
 if(k==='shot'){shot();return}
 if(k==='turn')st.setSpin(!st.spin);
 else if(k==='flip'){st.flipFront();if(typeof toast==='function')toast('Old tomon almashtirildi')}
 audio.click()});

/* yorliq: H — panellarni yashirish/ko’rsatish (App.tsx) */
addEventListener('keydown',e=>{
 if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||'')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(document.body.classList.contains('game'))return;
 const k=e.key;
 if(k==='h'||k==='H'){setZen(!zen)}});

/* WebGL konteksti (Viewport3D: contextLost) */
const cv=document.getElementById('c');
if(cv){cv.addEventListener('webglcontextlost',()=>{ctx.hidden=false});cv.addEventListener('webglcontextrestored',()=>{ctx.hidden=true})}

zenLabel();render();
U.ui={render,setZen,audio,shot};
})();
