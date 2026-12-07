/* ---- 3D ko’rinish sifati (v0.0.74) ----
   Muammo: bir xil model turli formatdan ochilganda rang har xil chiqar edi va aylantirganda “bijir-bijir” (titrash) bor edi.
   Sabablari va yechimlari:
   1) Rang konveyeri. three r147 da renderer chiqishi chiziqli (Linear), GLTF teksturalari esa sRGB deb belgilanadi, DFF/YTD/OBJ
      kabi qo’lda yaratilgan teksturalar — belgilanmagan. Natijada formatga qarab yorqinlik/rang farq qilardi. Endi: renderer
      sRGB chiqaradi, ColorManagement yoqiladi, rang teksturalari (map/emissive) sRGB, qolganlari (normal, roughness…) chiziqli.
   2) Muhit yoritishi. Metallik materiallar (xrom, kuzov) muhit xaritasiz qora/noturg’un ko’rinardi. Protsedural studiya muhiti
      (PMREM) qo’shildi — aylantirganda ranglar barqaror, akslar tiniq.
   3) Teksturalar: mipmap + anizotropik filtr (DataTexture’lar ko’pincha mipmapsiz — masofada titrar edi).
   4) Chuqurlik aniqligi: near/far kamera masofasiga qarab doim moslanadi (avval 0.01…5000 — tekis yuzalar “jang qilardi”).
   5) Shaffof materiallarda chuqurlik yozish o’chiriladi (saralash sakrashi yo’qoladi). */
(function(){
'use strict';
if(typeof THREE==='undefined'||typeof R==='undefined'||typeof S==='undefined')return;
const T=THREE,SRGB=T.sRGBEncoding,LIN=T.LinearEncoding;
if(T.ColorManagement&&'legacyMode' in T.ColorManagement)T.ColorManagement.legacyMode=false;
R.outputEncoding=SRGB;
const COLORMAPS=['map','emissiveMap'],DATAMAPS=['normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','alphaMap','displacementMap'];
let maxAn=8;try{maxAn=Math.min(8,R.capabilities.getMaxAnisotropy())}catch(e){}
/* ---------- muhit ---------- */
let envTex=null;
/* v0.0.84: muhit xaritasi uz-car-studio ko’rinishidan (uzview-gfx.js: RoomEnvironment + PMREM) — u allaqachon S.environment da bo’lsa, almashtirilmaydi */
function makeEnv(){
 if(S.environment){envTex=S.environment;return}
 try{
  const sc=new T.Scene(),g=new T.SphereGeometry(50,32,16),pos=g.attributes.position,col=new Float32Array(pos.count*3),c=new T.Color();
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/50; /* tepa: ochiq havorang-oq, gorizont: kul, past: iliq to’q */
   if(y>0)c.setRGB(.55+.45*y,.62+.4*y,.75+.3*y);else c.setRGB(.34+.2*y,.32+.2*y,.3+.2*y);col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));
  sc.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  const panel=(w,h,x,y,z,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);sc.add(m)};
  panel(30,18,0,40,10,7);panel(14,22,-38,12,6,4.5);panel(14,22,38,10,-8,3.5);panel(26,8,0,6,-42,2.5);
  const pm=new T.PMREMGenerator(R);envTex=pm.fromScene(sc,.03).texture;pm.dispose();S.environment=envTex;
 }catch(e){console.warn('Muhit yaratilmadi:',e)}}
/* ---------- materiallar va teksturalar ---------- */
const seen=new WeakSet();
function fixTex(t,color){
 if(!t||!t.isTexture)return false;let ch=false;
 const enc=color?SRGB:LIN;if(t.encoding!==enc&&!t.isCompressedTexture){t.encoding=enc;ch=true}
 if(t.image&&!t.isDataTexture||t.isDataTexture){
  if(t.anisotropy<maxAn){t.anisotropy=maxAn;ch=true}
  if(!t.generateMipmaps||t.minFilter===T.NearestFilter||t.minFilter===T.LinearFilter){if(!t.isCompressedTexture&&!t.isCubeTexture){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;ch=true}}}
 if(ch)t.needsUpdate=true;return ch}
function fixMat(m){
 if(!m)return;let ch=false;
 COLORMAPS.forEach(k=>{if(fixTex(m[k],true))ch=true});DATAMAPS.forEach(k=>{if(fixTex(m[k],false))ch=true});
 if((m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)&&!(m.userData&&m.userData.envSet)){m.userData=m.userData||{};m.userData.envSet=1;m.envMapIntensity=.45;ch=true}
 if(m.transparent&&m.depthWrite&&m.opacity<.98&&!(m.userData&&m.userData.dwSet)){m.userData=m.userData||{};m.userData.dwSet=1;m.depthWrite=false;ch=true}
 if(ch)m.needsUpdate=true}
function fixAll(){
 try{root.traverse(o=>{if(!o.isMesh)return;[].concat(o.material||[]).forEach(fixMat)})}catch(e){console.warn(e)}}
/* ---------- near/far ---------- */
let rad=1,ctr=new T.Vector3(),dirty=true;
function bounds(){
 root.updateWorldMatrix(true,true);   /* o’yinda root yangi guruhga ko’chadi — ota-ona matritsalari birinchi renderdan oldin eskirgan bo’ladi (near/far noto’g’ri chiqardi) */
 const b=new T.Box3().setFromObject(root);
 if(b.isEmpty()){rad=3;ctr.set(0,0,0)}else{const s=b.getBoundingSphere(new T.Sphere());rad=Math.max(s.radius,1e-3);ctr.copy(s.center)}dirty=false}
function nearFar(){
 if(dirty)bounds();
 const d=cam.position.distanceTo(ctr),near=Math.max(rad*.0015,(d-rad)*.05,1e-4),far=Math.max(d+rad*3,30,near*500);
 let nr=near,fr=far;const sg=window.UZV&&UZV.stage;if(sg){const q=sg.nearFar(d,near,far);nr=q[0];fr=q[1]}   /* sahna bo’sh bo’lsa manbadagi 0.1 / 180, aks holda pol ham ko’rinadigan masofa */
 if(Math.abs(cam.near-nr)/nr>.02||Math.abs(cam.far-fr)/fr>.02){cam.near=nr;cam.far=fr;cam.updateProjectionMatrix()}}
if(typeof ctl!=='undefined'){ctl.addEventListener('change',nearFar)}
/* dolly/fit va boshqa joylar near/far ni o’zgartirsa ham, har kadrdan oldin tekshirib turamiz */
const r0=R.render.bind(R);let last=0;
R.render=function(sc,cm){if(cm===cam){const t=performance.now();if(t-last>100){last=t;try{nearFar()}catch(e){}}}return r0(sc,cm)};
/* refresh() dan keyin */
const rf=window.refresh;
if(typeof rf==='function')window.refresh=function(){const x=rf.apply(this,arguments);dirty=true;fixAll();return x};
makeEnv();fixAll();
window.VIEWQ={fixAll,fixTex,makeEnv,nearFar,invalidate(){dirty=true},get env(){return envTex}};
})();
