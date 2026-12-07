/* ---- UZ Car Studio 3D viewport → 3D Studiya (2/5): grafika ----
   Manba: engine/proceduralTextures.ts (studiya poli teksturasi), engine/environmentRig.ts, Viewport3D.tsx (detectSoftwareGl).
   three r147 da r187 ko’rinishini aniq takrorlash uchun:
   · RoomEnvironment (vendor’da yo’q) r187 qiymatlari bilan qo’lda ko’chirildi (PointLight 900 / 28 / 2, scene.y = -3.5),
     PMREM pishirish vaqtida jismoniy yorug’lik birliklari yoqiladi (r147 da physicallyCorrectLights).
   · r147 da yorug’lik intensivligi π ga ko’paytiriladi (physicallyCorrectLights=false). Shuning uchun manbadagi qiymatlar
     π ga bo’linadi — natija r155+ dagi birliklar bilan bir xil (faqat masofa so’nishi farq qiladi, studiyada nuqtaviy yorug’lik yo’q).
   · r163+ da material.envMapIntensity faqat material.envMap bo’lsa ishlaydi, aks holda Scene.environmentIntensity qo’llanadi —
     MeshStandardMaterial.prototype.envMapIntensity orqali shu xatti-harakat taqlid qilinadi (UZV.envI).
   · tekstura ranglari: colorSpace o’rniga encoding = sRGBEncoding. */
(function(){
'use strict';
const T=THREE,U=window.UZV=window.UZV||{},D=U.data;
const SRGB=T.sRGBEncoding;

/* ---------- dasturiy GL (SwiftShader / llvmpipe) aniqlash ---------- */
function detectSoftwareGl(){
 try{
  const c=document.createElement('canvas'),gl=c.getContext('webgl2')||c.getContext('webgl');
  if(!gl)return true;
  const ext=gl.getExtension('WEBGL_debug_renderer_info'),gpu=String(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
  const lc=gl.getExtension('WEBGL_lose_context');lc&&lc.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
 }catch(e){return true}}

/* ---------- Scene.environmentIntensity (r163+) taqlidi ---------- */
U.envI=1;U.envR=1;U.envP=1;           /* envI = akslar kuchi (sozlama, envR) × yoritish rejimi ko’paytiruvchisi (envP) */
U.setEnvI=()=>{U.envI=Math.max(0,U.envR*U.envP)};
(function(){
 const P=T.MeshStandardMaterial.prototype;
 if(Object.getOwnPropertyDescriptor(P,'envMapIntensity'))return;
 Object.defineProperty(P,'envMapIntensity',{configurable:true,enumerable:true,
  get(){
   if(this.envMap)return this._ei==null?1:this._ei;
   /* viewq.js (host) o’z materiallariga 0.45 qo’yadi — ular shu ko’rsatkichni saqlaydi; sahna materiallari (pol, r187 xatti-harakati) — faqat muhit intensivligi */
   return this.userData&&this.userData.envSet?(this._ei==null?1:this._ei)*U.envI:U.envI},
  set(v){this._ei=v}});
 /* clone()/copy() getter qiymatini (muhit intensivligi bilan ko’paygan) o’qiydi — nusxada ikki marta ko’paymasin */
 const c0=P.copy;
 P.copy=function(s){c0.call(this,s);this._ei=s._ei;return this};
})();

/* ---------- protsedural teksturalar ---------- */
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rep=(t,x,y)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);return t};
function turntableGridTexture(){
 const size=512,c=cnv(size,size),x=c.getContext('2d');
 x.fillStyle='#1b1c20';x.fillRect(0,0,size,size);
 x.strokeStyle='rgba(255, 255, 255, 0.06)';x.lineWidth=1;
 for(let i=0;i<=size;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,size);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(size,i);x.stroke()}
 x.strokeStyle='rgba(255, 159, 36, 0.16)';x.lineWidth=2;x.strokeRect(0,0,size,size);
 const t=rep(new T.CanvasTexture(c),16,16);t.encoding=SRGB;return t}

/* ---------- RoomEnvironment (three r187, examples/jsm/environments) ---------- */
function roomEnvironment(){
 const sc=new T.Scene();sc.name='RoomEnvironment';sc.position.y=-3.5;
 const g=new T.BoxGeometry();g.deleteAttribute('uv');
 const roomM=new T.MeshStandardMaterial({side:T.BackSide}),boxM=new T.MeshStandardMaterial();
 const main=new T.PointLight(0xffffff,900,28,2);main.position.set(.418,16.199,.3);sc.add(main);
 const room=new T.Mesh(g,roomM);room.position.set(-.757,13.219,.717);room.scale.set(31.713,28.305,28.591);sc.add(room);
 [[-10.906,2.009,1.846,-.195,2.328,7.905,4.651],[-5.607,-.754,-.758,.994,1.97,1.534,3.955],[6.167,.857,7.803,.561,3.927,6.285,3.687],
  [-2.017,.018,6.124,.333,2.002,4.566,2.064],[2.291,-.756,-2.621,-.286,1.546,1.552,1.496],[-2.193,-.369,-5.547,.516,3.875,3.487,2.986]].forEach(a=>{
  const m=new T.Mesh(g,boxM);m.position.set(a[0],a[1],a[2]);m.rotation.set(0,a[3],0);m.scale.set(a[4],a[5],a[6]);sc.add(m)});
 const area=i=>{const m=new T.MeshLambertMaterial({color:0x000000,emissive:0xffffff});m.emissiveIntensity=i;return m};
 [[-16.116,14.37,8.208,.1,2.428,2.739,50],[-16.109,18.021,-8.207,.1,2.425,2.751,50],[14.904,12.198,-1.832,.15,4.265,6.331,17],
  [-.462,8.89,14.52,4.38,5.441,.088,43],[3.235,11.486,-12.541,2.5,2,.1,20],[0,20,0,1,.1,1,100]].forEach(a=>{
  const m=new T.Mesh(g,area(a[6]));m.position.set(a[0],a[1],a[2]);m.scale.set(a[3],a[4],a[5]);sc.add(m)});
 return sc}
function bakeEnvironment(R){
 const pm=new T.PMREMGenerator(R),was=R.physicallyCorrectLights;let tex=null,env=null;
 R.physicallyCorrectLights=true;            /* PointLight(900 cd) jismoniy birliklarda pishiriladi */
 try{env=roomEnvironment();tex=pm.fromScene(env,.04).texture}
 finally{R.physicallyCorrectLights=was;pm.dispose();if(env)env.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}
 return tex}

/* ---------- yorug’lik, pol, halqa, kontakt soya (environmentRig.ts) ---------- */
function createRig(S,R,sw){
 const LK=()=>R.physicallyCorrectLights?1:Math.PI;        /* manba intensivligi → r147 intensivligi */
 const envTex=bakeEnvironment(R);S.environment=envTex;
 const P0=D.ENVIRONMENT_PRESETS.studio;
 const hemi=new T.HemisphereLight('#CBD5E1','#1E293B',.85/LK());S.add(hemi);
 const key=new T.DirectionalLight('#FFF7ED',2.3/LK());key.position.set(6,9,6);key.castShadow=!sw;
 key.shadow.mapSize.set(1024,1024);
 const sc=key.shadow.camera,d=5.5;sc.left=-d;sc.right=d;sc.top=d;sc.bottom=-d;sc.near=1;sc.far=30;
 key.shadow.bias=-.0005;key.shadow.normalBias=.02;S.add(key);
 const fill=new T.DirectionalLight(D.FILL.color,D.FILL.intensity/LK());fill.position.set(...D.FILL.pos);S.add(fill);
 const rim=new T.DirectionalLight('#FF9F24',1.4/LK());rim.position.set(...D.RIM_POS);S.add(rim);
 const gridTex=turntableGridTexture();gridTex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 const floorGeo=new T.CircleGeometry(28,64);floorGeo.rotateX(-Math.PI/2);
 const floorMat=new T.MeshStandardMaterial({color:'#202226',roughness:.55,metalness:.15,map:gridTex,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});   /* polygonOffset: host panjarasi (GridHelper) polga “yopishmasin” */
 const floor=new T.Mesh(floorGeo,floorMat);floor.position.y=0;floor.receiveShadow=false;floor.name='studio_floor';S.add(floor);   /* soyani model uchun host “soya tekisligi” qabul qiladi (more.js) */
 const ringGeo=new T.RingGeometry(2.95,3.01,72);ringGeo.rotateX(-Math.PI/2);
 const ringMat=new T.MeshBasicMaterial({color:'#FF9F24',transparent:true,opacity:.48,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const ring=new T.Mesh(ringGeo,ringMat);ring.position.y=.008;ring.name='studio_turntable_ring';S.add(ring);
 [floor,ring].forEach(m=>{m.userData.uzStage=1});
 const fog=new T.FogExp2(P0.fogHex,.022);S.fog=fog;S.background=new T.Color(P0.bgHex);

 /* hozirgi holat */
 const st={env:'studio',useCustomBg:false,bg:'#18191C',grid:true,shadows:true,k:1,y:0,visible:true};

 const rig={hemi,key,fill,rim,floor,ring,fog,floorMat,ringMat,gridTex,envTex,state:st,lk:LK,
  /* muhit to’plami: orqa fon, tuman, yorug’lik ranglari. Intensivliklarni sozlamalar (settings.js) alohida qo’llaydi; keyPos — asosiy yorug’lik */
  setEnvironment(id,applyLights){
   const p=D.ENVIRONMENT_PRESETS[id]||P0;st.env=D.ENVIRONMENT_PRESETS[id]?id:'studio';
   U.envP=p.envI==null?1:p.envI;U.setEnvI();        /* muhit (IBL) yorqinligi rejimga qarab o’zgaradi: tunda qorong’i, kunduzi yorqin */
   rig.paintBackdrop();
   hemi.color.set(p.hemiSky);hemi.groundColor.set(p.hemiGround);
   rim.color.set(p.rimColor);rim.intensity=p.rimIntensity/LK();
   floorMat.color.set(st.grid?'#ffffff':p.floorHex);
   if(applyLights!==false){key.color.set(p.keyColor);key.intensity=p.keyIntensity/LK();key.position.set(...p.keyPos);hemi.intensity=p.hemiIntensity/LK()}
   return p},
  paintBackdrop(){
   const p=D.ENVIRONMENT_PRESETS[st.env]||P0,hex=st.useCustomBg?st.bg:p.bgHex;
   if(S.background&&S.background.isColor)S.background.set(hex);else if(S.background===undefined||S.background===null)S.background=new T.Color(hex);
   fog.color.set(hex)},
  setBackground(hex){      /* hex=null → muhit fon rangiga qaytadi */
   st.useCustomBg=!!hex;if(hex)st.bg=hex;S.background=new T.Color('#000000');rig.paintBackdrop()},
  setGrid(on){
   st.grid=!!on;const p=D.ENVIRONMENT_PRESETS[st.env]||P0;
   floorMat.color.set(st.grid?'#ffffff':p.floorHex);floorMat.map=st.grid?gridTex:null;floorMat.needsUpdate=true;ring.visible=st.grid&&st.visible},
  setReflection(v){U.envR=Math.max(0,+v||0);U.setEnvI()},
  setShadows(on){
   st.shadows=!!on&&!sw;R.shadowMap.enabled=st.shadows;key.castShadow=st.shadows;
   if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null}},
  /* katta modellar uchun sahnani masshtablash: pol, halqa, tuman va soya oynasi */
  setScale(k,y){
   k=Math.max(1e-3,k||1);y=y||0;if(k===st.k&&y===st.y)return;st.k=k;st.y=y;
   floor.scale.set(k,1,k);ring.scale.set(k,1,k);floor.position.y=y;ring.position.y=y+.008*k;
   fog.density=.022/k;const d=5.5*k;sc.left=-d;sc.right=d;sc.top=d;sc.bottom=-d;sc.near=1*k;sc.far=30*k;sc.updateProjectionMatrix();
   key.shadow.normalBias=.02*k;key.shadow.bias=-.0005},
  /* model markazi (x, z): pol va halqa model ostida turadi */
  setCenter(x,z){floor.position.x=ring.position.x=x;floor.position.z=ring.position.z=z},
  setVisible(v){
   st.visible=!!v;floor.visible=ring.visible=!!v;if(v)ring.visible=st.grid},
  dispose(){[envTex,gridTex,floorGeo,floorMat,ringGeo,ringMat].forEach(o=>o&&o.dispose&&o.dispose())}};
 return rig}

U.gfx={detectSoftwareGl,tex:{grid:turntableGridTexture},
 roomEnvironment,bakeEnvironment,createRig};
})();
