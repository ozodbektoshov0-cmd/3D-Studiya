/* ---- 3D Studiya: modelning OLD tomonini aniqlash ----
   Import qilingan avtomobil qaysi tomoni bilan turganini bilish kerak: kamera pozalari (Old, Orqa, Chap, O’ng…) va boshlang’ich
   ko’rinish shunga qarab qo’yiladi — aks holda orqasi bilan turgan model “180° burilgandek” ko’rinadi.
   Model o’zgartirilmaydi (eksport o’sha-o’sha qoladi), faqat kamera moslanadi.
   Tartib: 1) nomlar (kapot/bagaj, faralar, g’ildiraklar, bamperlar, shlangi…)  2) geometriya (tom va kabina orqa tomonga siljigan,
   orqa uchi balandroq)  3) standart −Z (GTA/DFF importi avtomobilni shunday qo’yadi; uz-car-studio manbasida ham old tomon −Z).
   Natija — o’qqa tekislangan birlik vektor (±X yoki ±Z), CarFX (“Mashina” paneli) bilan bir xil qoida. */
(function(){
'use strict';
const T=THREE,U=window.UZV=window.UZV||{},V3=T.Vector3;

/* nom → kichik harf, so’zlar bo’sh joy bilan (camelCase va _ . - ajratiladi): “Wheel_FL.001” → “wheel fl 001” */
const norm=n=>String(n||'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

const SF='(?:lf|rf|fl|fr|front|frnt)',SR='(?:lr|rr|lb|rb|rl|bl|br|rear|back)',
 WH='(?:wheel|whl|tire|tyre|rim|hub|disc|caliper|susp\\w*|brake)',PT='(?:door|wing|fender|mudguard|arch|mirror)';
/* [ibora, vazn, tomon]: tomon +1 = old, −1 = orqa. Birinchi mos kelgan qoida ishlaydi (aniqrog’i oldinda). */
const RULES=[
 [/(?:rear|back) ?(?:glass|window|windscreen|windshield)/,1,-1],
 [/front ?(?:spoiler|splitter|lip|diffuser)|splitter/,2,1],
 [/\b(?:bonnet|hood|kapot|capot)\b/,3,1],
 [/\b(?:boot|trunk|bagaj|tailgate|liftgate|hatch)\b/,3,-1],
 [/head ?(?:light|lamp)|headlight|headlamp|\bfara\b|\bfaralar\b/,3,1],
 [/tail ?(?:light|lamp)|taillight|taillamp|\btaill|stop ?(?:light|lamp)|stoplight|brake ?(?:light|lamp)|brakelight|rear ?(?:light|lamp)/,3,-1],
 [new RegExp(WH+' '+SF+'\\b|'+SF+' '+WH+'\\b|front ?wheel'),3,1],
 [new RegExp(WH+' '+SR+'\\b|'+SR+' '+WH+'\\b|(?:rear|back) ?wheel'),3,-1],
 [/bump(?:er)? ?(?:f|fr|front)\b|front ?bump|\bfbump/,2,1],
 [/bump(?:er)? ?(?:r|rr|rear|back)\b|(?:rear|back) ?bump|\brbump/,2,-1],
 [/grille|\bgrill\b|radiator/,2,1],
 [/exhaust|muffler|tailpipe/,2,-1],
 [/wind ?(?:screen|shield)|windscreen|windshield|front ?(?:glass|window)/,1,1],
 [new RegExp(PT+' '+SF+'\\b'),1,1],
 [new RegExp(PT+' '+SR+'\\b'),1,-1],
 [/\bstop\b/,2,-1],
 [/spoiler|petrol ?cap|fuel ?cap/,1,-1]];

const tb=new T.Box3(),tv=new V3();
const geoBox=(m,out)=>{const g=m.geometry;if(!g||!g.getAttribute||!g.getAttribute('position'))return false;
 if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox||g.boundingBox.isEmpty())return false;
 out.copy(g.boundingBox).applyMatrix4(m.matrixWorld);return !out.isEmpty()};
/* tugun joyi: ichidagi meshlarning dunyo markazi; mesh yo’q bo’lsa (dummy) — tugunning o’zi */
function posOf(o){
 const b=new T.Box3();let any=false;
 o.traverse(m=>{if(m.isMesh&&geoBox(m,tb)){b.union(tb);any=true}});
 if(any)return b.getCenter(new V3());
 return new V3().setFromMatrixPosition(o.matrixWorld)}

function solid(root){const a=[];root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.visible&&!(o.userData&&o.userData.dummy)&&o.geometry&&o.geometry.getAttribute&&o.geometry.getAttribute('position'))a.push(o)});return a}

const axisOf=(x,z)=>Math.abs(x)>Math.abs(z)?[Math.sign(x),0]:[0,Math.sign(z)||1];

/* 1) nomlar */
function byNames(root,C,L){
 const mk=[];
 root.traverse(o=>{
  if(o===root||o.isBone||o.isCamera||o.isLight||!o.name)return;
  const n=norm(o.name);if(!n)return;
  for(const r of RULES)if(r[0].test(n)){const p=posOf(o);if(isFinite(p.x+p.y+p.z))mk.push({p,w:r[1],s:r[2]});break}});
 if(!mk.length)return null;
 const pf=new V3(),pr=new V3();let wf=0,wr=0;
 mk.forEach(m=>{if(m.s>0){pf.addScaledVector(m.p,m.w);wf+=m.w}else{pr.addScaledVector(m.p,m.w);wr+=m.w}});
 let d;
 if(wf&&wr)d=pf.divideScalar(wf).sub(pr.divideScalar(wr));
 else if(wf)d=pf.divideScalar(wf).sub(C).multiplyScalar(.7);      /* faqat old belgilar — markazga nisbatan */
 else d=C.clone().sub(pr.divideScalar(wr)).multiplyScalar(.7);
 d.y=0;
 return Math.hypot(d.x,d.z)>.05*L?axisOf(d.x,d.z):null}

/* 2) geometriya: avtomobilning tomi/kabinasi odatda orqa tomonga siljigan va orqa uchi old uchidan (kapotdan) balandroq */
function byShape(list,B){
 const sx=B.max.x-B.min.x,sz=B.max.z-B.min.z,H=B.max.y-B.min.y;
 if(!(H>0))return null;
 let ax;if(sx>=sz*1.08)ax='x';else if(sz>=sx*1.08)ax='z';else return null;
 const lo=B.min[ax],Ls=ax==='x'?sx:sz,uc=lo+Ls/2;
 let total=0;list.forEach(m=>total+=m.geometry.getAttribute('position').count);
 const step=Math.max(1,Math.floor(total/24000)),pts=[];
 list.forEach(m=>{const P=m.geometry.getAttribute('position');m.updateWorldMatrix(true,false);
  for(let i=0;i<P.count;i+=step){tv.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);pts.push(ax==='x'?tv.x:tv.z,tv.y)}});
 if(pts.length<40)return null;
 let st=0,sn=0;const nb=10,hi=new Array(nb).fill(0);
 for(let i=0;i<pts.length;i+=2){const u=pts[i],y=pts[i+1],h=(y-B.min.y)/H;
  if(h>.62){st+=u;sn++}
  const k=Math.min(nb-1,Math.max(0,Math.floor((u-lo)/Ls*nb)));if(y>hi[k])hi[k]=y}
 if(!sn)return null;
 const s1=(st/sn-uc)/Ls,
  e=(a,b)=>{let m=0,n=0;for(let k=a;k<b;k++){m+=hi[k];n++}return n?m/n:0},
  s2=(e(nb-2,nb)-e(0,2))/H,
  s=s1+.5*s2;                              /* s > 0: yuqori massa va balandroq uch +o’q tomonda → orqa +o’q, old −o’q */
 if(Math.abs(s)<.015)return null;
 const sg=s>0?-1:1;
 return ax==='x'?[sg,0]:[0,sg]}

/* root ichidagi modelning old tomoni: {v: Vector3(±1,0,0)|(0,0,±1), src:'nomlar'|'shakl'|'standart'} */
function detect(root){
 root.updateMatrixWorld(true);
 const list=solid(root),B=new T.Box3();
 list.forEach(m=>{if(geoBox(m,tb))B.union(tb)});
 const dflt={v:new V3(0,0,-1),src:'standart'};
 if(B.isEmpty())return dflt;
 const C=B.getCenter(new V3()),L=Math.max(B.max.x-B.min.x,B.max.z-B.min.z,1e-6);
 let a=null;
 try{a=byNames(root,C,L)}catch(e){console.warn(e)}
 if(a)return{v:new V3(a[0],0,a[1]),src:'nomlar'};
 try{a=byShape(list,B)}catch(e){console.warn(e)}
 if(a)return{v:new V3(a[0],0,a[1]),src:'shakl'};
 return dflt}

U.front={detect,norm,RULES};
})();
