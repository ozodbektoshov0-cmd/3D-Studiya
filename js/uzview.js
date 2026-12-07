/* ---- UZ Car Studio 3D viewport → 3D Studiya (4/5): sahna ----
   Manba: components/Viewport3D.tsx (renderer, kamera, boshqaruv, animatsiya, suratga olish).
   Bu modul core.js dan oldin yuklanadi; core.js `UZV.createStage({cv,vp,toast})` ni chaqirib, R/S/cam/ctl/tc/root
   global nomlarini shu yerdan oladi. Mavjud 3D Studiya imkoniyatlari (model ochish/tahrirlash/eksport) o’zgarmaydi:
   · sahna bo’sh bo’lsa — faqat studiya (pol, halqa, tuman) va manbadagi boshlang’ich kamera. Namunaviy avtomobil YO’Q (v0.0.85:
     u outlinerda ko’rinmas va o’chirib bo’lmas edi, shuning uchun butunlay olib tashlandi);
   · model ochilganda pol/halqa/tuman/soya uning o’lchamiga va joyiga moslanadi; kamera pozalari (Old, Orqa, Chap…) va boshlang’ich
     ko’rinish modelning OLD tomoniga qarab qo’yiladi (uzview-front.js) — model aylantirilmaydi, faqat kamera. */
(function(){
'use strict';
const T=THREE,U=window.UZV,D=U.data,G=U.gfx,FR=U.front;
const FOV0=42,SK='3dstudiya.uzview.v1',Y=new T.Vector3(0,1,0),FW0=new T.Vector3(0,0,-1);
U.FOV0=FOV0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
try{localStorage.removeItem(SK)}catch(e){}      /* v0.0.84 saqlagan namunaviy avtomobil sozlamalari endi kerak emas */

U.createStage=function(o){
 const cv=o.cv,vp=o.vp;
 const sw=G.detectSoftwareGl();

 /* ---------- renderer (Viewport3D.tsx: initialize WebGL Scene) ---------- */
 const R=new T.WebGLRenderer({canvas:cv,antialias:!sw,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:sw});
 R.setPixelRatio(sw?1:Math.min(window.devicePixelRatio||1,2));
 R.outputEncoding=T.sRGBEncoding;
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
 R.physicallyCorrectLights=false;           /* yorug’lik birliklari: gfx.js dagi π ga bo’lish bilan birga */
 R.shadowMap.enabled=!sw;R.shadowMap.type=T.PCFSoftShadowMap;
 const rawRender=R.render.bind(R);          /* host o’rovlaridan (FPS, FXAA…) oldingi toza render */

 const S=new T.Scene();
 const cam=new T.PerspectiveCamera(FOV0,1,.1,180);cam.position.set(4.6,2,-5);
 const rig=G.createRig(S,R,sw);
 S.add(rig.key.target);

 const ctl=new T.OrbitControls(cam,cv);
 ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.target.set(0,.65,0);
 const root=new T.Group();root.name='root';S.add(root);

 /* ---------- holat ---------- */
 const st={R,S,cam,ctl,root,rig,sw,rawRender,FOV0,
  scene:D.createDefaultSceneSettings(),
  content:false,gameOn:false,listeners:[],k:1,tc:null,gp:null,helpers:[],pendingReset:false,
  spin:false,        /* “360° Aylanish”: kamera model atrofida aylanadi */
  spinSpeed:2,       /* tezlik: Sozlamalardagi “Avto aylanish tezligi” (settings.js shuni yozadi); 2 → 0.45 rad/s */
  flip:false};       /* old tomon qo’lda 180° almashtirilgan (faqat ko’rinish, model o’zgarmaydi) */
 const emit=w=>st.listeners.slice().forEach(f=>{try{f(w)}catch(e){console.warn(e)}});
 st.on=f=>{st.listeners.push(f);return()=>{const i=st.listeners.indexOf(f);i>=0&&st.listeners.splice(i,1)}};
 st.emit=emit;
 st.setSpin=v=>{st.spin=!!v;emit('spin')};

 /* ---------- muhit va sahna sozlamalari ---------- */
 const sc=st.scene;
 st.setEnvironment=(id,lights)=>{sc.environment=D.ENVIRONMENT_PRESETS[id]?id:'studio';const p=rig.setEnvironment(sc.environment,lights);emit('env');return p};
 st.setBackground=hex=>{sc.useCustomBg=!!hex;if(hex)sc.backgroundColor=hex;rig.setBackground(hex||null);emit('env')};
 st.setGrid=on=>{sc.showGridFloor=!!on;rig.setGrid(on);emit('env')};
 st.setReflection=v=>{sc.reflectionIntensity=Math.max(0,+v||0);rig.setReflection(sc.reflectionIntensity);emit('env')};
 st.floorOn=true;
 st.setFloor=on=>{st.floorOn=!!on;applyMode(true)};

 /* ---------- modelning old tomoni (uzview-front.js) ----------
    Natija ±X / ±Z birlik vektor. Tartib: “Mashina” panelidagi qo’lda tanlov (CarFX.CAR.fw) → nomlar → geometriya → −Z.
    Yangi model ochilganda qayta hisoblanadi (root bolalari o’zgarsa). */
 const FM={'+x':[1,0],'-x':[-1,0],'+z':[0,1],'-z':[0,-1]};
 let fdKey='',fdVal=FW0.clone();st.frontSrc='standart';
 const sigOf=()=>{const c=root.children,n=c.length;return n?n+':'+c[0].uuid+':'+c[n-1].uuid:'0'};
 function front(){
  const k=sigOf();
  if(k!==fdKey){
   fdKey=k;let r=null;
   if(root.children.length){try{r=FR.detect(root)}catch(e){console.warn(e)}}
   fdVal=r?r.v:FW0.clone();st.frontSrc=r?r.src:'standart'}
  let v=fdVal.clone();
  const cf=window.CarFX&&window.CarFX.CAR,m=cf&&FM[cf.fw];
  if(m)v.set(m[0],0,m[1]);
  if(st.flip)v.negate();
  return v}
 st.front=front;
 st.frontRight=()=>{const f=front();return{f,r:new T.Vector3(-f.z,0,f.x)}};    /* o’ng = old × yuqori */
 st.flipFront=()=>{st.flip=!st.flip;st.camPreset('default');emit('front')};

 /* ---------- kamera ---------- */
 const tp=new T.Vector3(),tl=new T.Vector3();let trans=false;
 ctl.addEventListener('start',()=>{trans=false});
 const box=new T.Box3(),bs=new T.Vector3();
 function focus(){
  /* [o’lchamlar (length — old o’qi bo’ylab), markaz(x,z), taglik y, old tomon] — ochilgan model uchun; model yo’q bo’lsa — manbadagi bo’sh studiya kadri */
  box.setFromObject(root);
  if(!st.content||box.isEmpty())return{dim:{length:4.8,width:1.9,height:1.4},x:0,y:0,z:0,fd:FW0,empty:true};
  const fd=front(),ax=Math.abs(fd.x)>.5;
  box.getSize(bs);
  return{dim:{length:ax?bs.x:bs.z,width:ax?bs.z:bs.x,height:bs.y},x:(box.min.x+box.max.x)/2,y:box.min.y,z:(box.min.z+box.max.z)/2,fd,empty:false}}
 st.focus=focus;
 /* tik (telefon) ekranda model eniga sig’ishi uchun kamera uzoqlashadi; kenglik/balandlik ≥ 1.2 bo’lsa manbadagidek (o’zgarishsiz) */
 st.aspectK=ar=>{if(ar==null)ar=vp.clientWidth/Math.max(1,vp.clientHeight);return ar>.05&&ar<1.2?Math.min(3,1.2/ar):1};
 /* boshlang’ich kamera (4.6, 2, −5) ham tik ekranga moslanadi. Birinchi soniyalarda maket (panellar) o’zgarib turadi, shuning uchun
    foydalanuvchi kamerani tegmaguncha va ~5 soniya davomida vp o’lchami o’zgarganda qayta moslanadi (keng ekranda koeffitsiyent 1 — o’zgarmaydi) */
 const off0=cam.position.clone().sub(ctl.target),tInit=performance.now();let init0=true;
 const fitInit=()=>{if(init0&&!st.content&&!trans)cam.position.copy(ctl.target).addScaledVector(off0,st.aspectK())};
 ctl.addEventListener('start',()=>{init0=false});
 if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>{if(!init0||performance.now()-tInit>5000){ro.disconnect();return}fitInit()});ro.observe(vp)}
 function pose(p,f,ar){
  const q=D.getCameraPresetPose(p,f.dim),pos=new T.Vector3(...q.position),tg=new T.Vector3(...q.target);
  if(!f.empty){
   /* kichik modellar uchun masofa kichrayadi; manba kadri (old −Z) modelning old tomoniga Y o’qi atrofida buriladi, so’ng model markaziga ko’chadi */
   const m=Math.max(f.dim.length,f.dim.width,f.dim.height,1e-6),dist=m*1.38;
   if(dist<4.8)pos.sub(tg).multiplyScalar(dist/4.8).add(tg);
   const th=Math.atan2(-f.fd.x,-f.fd.z);
   if(Math.abs(th)>1e-6){pos.applyAxisAngle(Y,th);tg.applyAxisAngle(Y,th)}
   pos.x+=f.x;pos.z+=f.z;pos.y+=f.y;tg.x+=f.x;tg.z+=f.z;tg.y+=f.y}
  const ak=cam.fov>10?st.aspectK(ar):1;
  if(ak>1)pos.sub(tg).multiplyScalar(ak).add(tg);
  const df=Math.tan(FOV0*Math.PI/360)/Math.tan(Math.max(.5,cam.fov)*Math.PI/360);
  if(Math.abs(df-1)>1e-3)pos.sub(tg).multiplyScalar(df).add(tg);
  return{pos,tg}}
 st.pose=pose;
 st.camPreset=(p,instant)=>{
  init0=false;
  const q=pose(p||'default',focus());
  if(instant){trans=false;cam.position.copy(q.pos);ctl.target.copy(q.tg);ctl.update();return}
  tp.copy(q.pos);tl.copy(q.tg);trans=true;emit('cam')};
 st.setCamera=(pos,tg)=>{init0=false;trans=false;cam.position.set(...pos);ctl.target.set(...tg);ctl.update()};
 st.getCamera=()=>({position:cam.position.toArray(),target:ctl.target.toArray()});
 st.cancelTransition=()=>{trans=false};

 /* ---------- rejim: bo’sh studiya yoki model ---------- */
 let lastN=-1,dirtyBox=true;
 function applyMode(force){
  const n=root.children.length,content=n>0;
  if(!force&&content===st.content&&n===lastN)return;
  const was=st.content;lastN=n;st.content=content;if(content)init0=false;
  if(!content&&st.flip){st.flip=false;emit('front')}      /* qo’lda burish faqat joriy model uchun */
  rig.setVisible(st.floorOn&&!st.gameOn);
  rig.setGrid(sc.showGridFloor);
  dirtyBox=true;
  if(was&&!content&&!force)st.pendingReset=true;           /* model olib tashlandi — keyingi kadrda boshlang’ich kadr (guruhlashda sakramasin) */
  else if(content)st.pendingReset=false;
  emit('mode')}
 /* pol, halqa, tuman va soya oynasi model o’lchamiga va joyiga moslanadi (model yo’q bo’lsa — manbadagi o’lchamlar) */
 function fitScale(){
  dirtyBox=false;
  let k=1,y=0,cx=0,cz=0;
  if(st.content&&!st.gameOn){
   box.setFromObject(root);
   if(!box.isEmpty()){
    box.getSize(bs);
    k=clamp(Math.max(bs.x,bs.y,bs.z)/4.8,.001,1e5);y=Math.min(0,box.min.y-.002*k);
    cx=(box.min.x+box.max.x)/2;cz=(box.min.z+box.max.z)/2}}
  /* kichik o’zgarishlar (animatsiya, qayta o’lchash) polni titratmasin */
  if(Math.abs(k-st.k)>=.02*st.k||Math.abs(y-rig.state.y)>=.01*st.k){rig.setScale(k,y);st.k=k}
  rig.setCenter(cx,cz);
  shadowFit()}
 st.sync=()=>{applyMode();dirtyBox=true;emit('sync')};
 st.markDirty=()=>{dirtyBox=true};
 /* o’yin rejimi (game.js): pol, halqa va soya tekisligi yashiriladi */
 st.setGame=on=>{
  st.gameOn=!!on;const sh=st.shadowsOn&&!st.gameOn;      /* o’yinda o’zining “blob” soyasi bor — soya oynasi o’chadi */
  R.shadowMap.enabled=sh;rig.key.castShadow=sh;applyMode(true);
  if(typeof VIEWQ!=='undefined'&&VIEWQ.invalidate)VIEWQ.invalidate()};   /* model o’yinga ko’chadi/qaytadi — near/far uchun chegara qayta hisoblansin */
 /* root.add / remove / clear: rejim darhol almashsin (model ochilgach darhol fit() chaqiriladi) */
 ['add','remove','clear','attach'].forEach(fn=>{
  const f0=root[fn];if(typeof f0!=='function')return;
  root[fn]=function(){const r=f0.apply(this,arguments);applyMode();dirtyBox=true;return r}});

 /* near/far: sahna bo’sh va perspektiva bo’lsa manbadagidek 0.1 / 180; aks holda viewq.js formulasi + pol uzoqligi */
 st.nearFar=(d,near,far)=>{
  /* o’yinda kamera mashinani ta’qib qiladi, viewq.js esa “model markazi”ni bir marta hisoblab qo’yadi — mashina uzoqlashgan sari near
     (d−r)·0.05 ga o’sib, yo’l va mashinaning o’zini kesib tashlar edi (v0.0.83 da ham bor edi). O’yinda qat’iy oraliq: tuman masofasigacha */
  if(st.gameOn){const f=S.fog&&S.fog.far;return[.25,Math.max(3000,(f||0)*1.2)]}
  if(!st.content&&cam.fov>10&&st.floorOn)return[.1,180];
  if(rig.floor.visible)far=Math.max(far,d+30*st.k);          /* pol radiusi 28·k — undan uzoqda hech narsa yo’q */
  return[near,far]};

 /* tuman (FogExp2) manbada kamera ≤ 18·k masofada bo’lgani uchun yengil. Orto rejimida (tor FOV, kamera ~25 marta uzoqroq) yoki model
    atrofida uzoqlashganda u hamma narsani yutib yuborar edi — shuning uchun 18·k dan uzoqda zichlik masofaga teskari kamayadi
    (nishondagi tuman miqdori o’zgarmaydi), yaqinroqda esa manbadagi qiymat saqlanadi */
 function fogFit(){
  const f=rig.fog,base=.022/st.k,dr=18*st.k,d=cam.position.distanceTo(ctl.target),v=d>dr?base*dr/d:base;
  if(Math.abs(f.density-v)>base*1e-4)f.density=v}

 /* ---------- har kadr: kamera o’tishi, 360° aylanish ---------- */
 let acc=0,rck=0;
 st.tick=dt=>{
  dt=Math.min(.1,Math.max(0,dt||0));
  if(root.children.length!==lastN)applyMode();
  if(st.pendingReset){st.pendingReset=false;if(!st.content)st.camPreset('default',true)}
  if(st.content&&!st.gameOn){rck+=dt;if(rck>.5){rck=0;dirtyBox=true}}   /* inspektor orqali o’zgargan o’lcham ham hisobga olinadi */
  if(dirtyBox){acc+=dt;if(acc>.08||dt===0){acc=0;fitScale()}}
  if(trans){
   const a=1-Math.exp(-7*dt);
   cam.position.lerp(tp,a);ctl.target.lerp(tl,a);
   if(cam.position.distanceTo(tp)<.02&&ctl.target.distanceTo(tl)<.02){cam.position.copy(tp);ctl.target.copy(tl);trans=false}}
  if(st.spin){
   /* v0.0.86: tezlik Sozlamalardagi “Avto aylanish tezligi” dan (st.spinSpeed): standart 2 → 0.45 rad/s — avvalgidek. Menyudagi alohida “Avto aylanish” olib tashlandi */
   const sp=(st.spinSpeed>0?st.spinSpeed:2)*.225,off=cam.position.clone().sub(ctl.target).applyAxisAngle(Y,-dt*sp);cam.position.copy(ctl.target).add(off)}
  fogFit()};

 /* ---------- suratga olish (captureRender) ---------- */
 st.capture=opt=>{
  opt=Object.assign({quality:'high',format:'png',width:1920,height:1080,transparentBg:false,cameraPreset:'free'},opt||{});
  const ps=R.getSize(new T.Vector2()),ppr=R.getPixelRatio(),pbg=S.background,pfog=S.fog,pa=cam.aspect;
  const pv=[rig.floor.visible,rig.ring.visible,st.tc?st.tc.visible:false],ph=st.helpers.map(o=>o.visible);
  const pc=R.getClearColor(new T.Color()),pca=R.getClearAlpha(),p0=cam.position.clone(),t0=ctl.target.clone();
  const sm={ultra:2,high:1.5,medium:1}[opt.quality]||.75;
  const w=Math.min(3840,Math.round(opt.width*(sw?1:sm*.65))),h=Math.min(2160,Math.round(opt.height*(sw?1:sm*.65)));
  if(opt.cameraPreset!=='free'){const q=pose(opt.cameraPreset,focus(),w/h);cam.position.copy(q.pos);ctl.target.copy(q.tg);ctl.update();fogFit()}
  cam.aspect=w/h;cam.updateProjectionMatrix();R.setPixelRatio(1);R.setSize(w,h,false);
  if(st.tc)st.tc.visible=false;st.helpers.forEach(o=>o.visible=false);
  const bgHex=opt.backgroundColor||'#'+(S.background&&S.background.isColor?S.background.getHexString():'18191c');
  if(opt.transparentBg&&opt.format!=='jpeg'){
   S.background=null;S.fog=null;rig.floor.visible=false;rig.ring.visible=false;R.setClearColor(0x000000,0)}
  else{S.background=new T.Color(bgHex);if(S.fog&&S.fog.isFogExp2)S.fog.color.set(bgHex)}
  let url='';
  try{
   rawRender(S,cam);
   url=cv.toDataURL(opt.format==='jpeg'?'image/jpeg':opt.format==='webp'?'image/webp':'image/png',.94)}
  finally{
   S.background=pbg;S.fog=pfog;
   if(S.fog&&S.fog.isFogExp2&&pbg&&pbg.isColor)S.fog.color.copy(pbg);
   rig.floor.visible=pv[0];rig.ring.visible=pv[1];if(st.tc)st.tc.visible=pv[2];
   st.helpers.forEach((o,i)=>o.visible=ph[i]);
   R.setClearColor(pc,pca);R.setPixelRatio(ppr);R.setSize(ps.x,ps.y,false);
   cam.aspect=ps.x/Math.max(1,ps.y);cam.updateProjectionMatrix();
   if(opt.cameraPreset!=='free'){cam.position.copy(p0);ctl.target.copy(t0);ctl.update()}}
  return url};
 /* shaffof PNG (settings.js “Render (PNG): shaffof fon”): pol, halqa va tuman yashiriladi */
 let tr0=null;
 st.transparent=on=>{
  if(on&&!tr0){tr0={fog:S.fog,v:[rig.floor.visible,rig.ring.visible]};S.fog=null;rig.floor.visible=rig.ring.visible=false}
  else if(!on&&tr0){S.fog=tr0.fog;[rig.floor.visible,rig.ring.visible]=tr0.v;tr0=null}};

 /* ---------- soya: sahna bo’sh bo’lsa manbadagi oyna; model bo’lsa uning o’lchamiga va joyiga moslanadi ----------
    Asosiy yorug’lik nishoni (key.target) model markaziga ko’chadi, yo’nalish (position − target) saqlanadi. */
 const KD=Math.hypot(6,9,6),tgt=rig.key.target.position,dv=new T.Vector3(),bc=new T.Vector3();
 function keyAt(x,y,z,L){
  dv.copy(rig.key.position).sub(tgt);if(dv.lengthSq()<1e-12)dv.set(6,9,6);
  dv.setLength(L);tgt.set(x,y,z);rig.key.position.copy(tgt).add(dv)}
 function shadowFit(){
  const key=rig.key,c=key.shadow.camera,gp=st.gp,on=!!key.castShadow,content=st.content&&!st.gameOn;
  /* model soyasi — host “soya tekisligi” (gp, qoralik sozlamasi bilan); studiya poli soya qabul qilmaydi */
  if(gp)gp.visible=on&&content;
  if(!on)return;
  if(content){
   box.setFromObject(root);
   const e=box.isEmpty(),d=e?10:(box.getSize(bs).length()||1e-3),r0=d/2;
   if(e)bc.set(0,0,0);else box.getCenter(bc);
   keyAt(bc.x,bc.y,bc.z,r0*3);
   const h=r0*1.1;c.left=c.bottom=-h;c.right=c.top=h;c.near=r0*.5;c.far=r0*15;c.updateProjectionMatrix();
   key.shadow.bias=-.0005;key.shadow.normalBias=.02*st.k;
   if(gp){gp.scale.set(d*3,1,d*3);gp.position.set(bc.x,rig.state.y+.003*st.k,bc.z)}}
  else{
   keyAt(0,0,0,KD);
   c.left=c.bottom=-5.5;c.right=c.top=5.5;c.near=1;c.far=30;c.updateProjectionMatrix();
   key.shadow.bias=-.0005;key.shadow.normalBias=.02}}
 st.shadowsOn=false;
 st.setShadows=on=>{
  st.shadowsOn=on=!!on;sc.shadowsEnabled=on;
  R.shadowMap.enabled=on;R.shadowMap.type=T.PCFSoftShadowMap;rig.key.castShadow=on;
  shadowFit();
  if(rig.key.shadow.map){rig.key.shadow.map.dispose();rig.key.shadow.map=null}
  emit('shadow')};
 /* host soya tekisligi (more.js, ShadowMaterial) shu yerga ulanadi */
 st.setGp=m=>{st.gp=m;shadowFit()};

 /* boshlang’ich holat */
 rig.setEnvironment(sc.environment||'studio',true);
 if(sc.useCustomBg)rig.setBackground(sc.backgroundColor);
 rig.setGrid(sc.showGridFloor!==false);
 rig.setReflection(sc.reflectionIntensity==null?1:sc.reflectionIntensity);
 st.shadowsOn=!sw&&sc.shadowsEnabled!==false;
 R.shadowMap.enabled=st.shadowsOn;rig.key.castShadow=st.shadowsOn;
 applyMode(true);fitScale();
 ctl.update();
 U.stage=st;
 return st};
})();
