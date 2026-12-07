/* ---- GTA SA: avto tayyorlash (faqat ANIQ bo’lgan qismlar) ----
   1) Tashqi kuzov (bo’yaladigan sirt) → yashil belgi (60,255,0): o’yinda mashina rangi shu materialga tushadi
   2) Oynalar → shaffof (alfa 128)
   3) Old/orqa chiroqlar → SA chiroq belgilari (chap/o’ng): o’yinda chiroq yonadi; headlights/taillights dummylari
   4) Eshik, kapot, bagaj → <nom>_dummy (sharnir) + <nom>_ok: o’yinda ochiladi
   Qoida: nomi/materiali aniq tanilmagan qismga TEGILMAYDI — hisobotda “aniqlanmadi” deb yoziladi.
   Chap/o’ng va old/orqa faqat ishonchli manbadan olinadi (kapot↔bagaj yoki old↔orqa chiroq yoki DFF yo’nalishi), bo’lmasa o’tkazib yuboriladi. */
(function(){
'use strict';
const V3=THREE.Vector3,UP=new V3(0,1,0);
const COL={body:[60,255,0,255],hl:{L:[255,175,0,255],R:[0,255,200,255]},tl:{L:[185,255,0,255],R:[255,60,0,255]},glass:128};
const MARK=new Set(['60,255,0','255,0,175','0,255,255','255,0,255','255,175,0','0,255,200','185,255,0','255,60,0']);
const lc=s=>String(s||'').toLowerCase(),bn=n=>lc(n).replace(/_mesh$/,'').replace(/\.\d+$/,'');
const B=(s)=>'(?<![a-z])'+s+'(?![a-z])';
const R_HEAD=/head.?(l|lamp)|headlight|headlamp|front.?l(ight|amp)|(?<![a-z])fara(?![a-z])|old.?chiroq/,
 R_TAIL=/tail.?l|rear.?l(ight|amp)|taillight|brake.?l|stop.?l|stoplight|orqa.?chiroq/,
 R_LENS=/lens|glass|bulb|lamp|light|emis|(?<![a-z])led(?![a-z])|chiroq/,
 R_GLASS=/glass|window|windscreen|windshield|oyna|stekl|(?<![a-z])wind(?![a-z])/,
 R_PAINT=/paint|carpaint|bodywork|(?<![a-z])body(?![a-z])|kuzov|lacquer|exterior|(?<![a-z])lak(?![a-z])|boyoq|bo.yoq/,
 R_NOPAINT=/handle|mirror|glass|window|windscreen|lock|trim|strip|grille?|logo|badge|emblem|chrome|rubber|light|lamp|wheel|tire|tyre|rim|interior|seat|plate|nomer|number|dash|steer|carbon|plastic|black|exhaust|engine|undercar|brake|wiper|antenna|vent/,
 R_BODYPART=/(?<![a-z])(door|bonnet|hood|boot|trunk|fender|wing|body|kuzov|roof|kapot|bagaj|eshik)/,
 R_GLASSMESH=/window|windscreen|windshield|oyna|stekl|glass/,
 R_SKIPNAME=/_dam\b|_dam_|damaged|dummy/;
const SIDE=s=>{const l=/(?<![a-z])(l|lf|lr|lb|left|chap)(?![a-z0-9])/.test(s),r=/(?<![a-z])(r|rf|rr|rb|right)(?![a-z0-9])|o.?ng/.test(s);return l&&!r?'L':r&&!l?'R':null};
const hasMark=m=>{const u=m.userData.rwCol,c=m.color,q=v=>Math.round(v*255);
 return (u&&MARK.has(u[0]+','+u[1]+','+u[2]))||(c&&MARK.has(q(c.r)+','+q(c.g)+','+q(c.b)))};
const mname=m=>lc((m.name||'')+' '+(m.userData.tex||''));
const slotsOf=o=>[].concat(o.material||[]);

/* ---------- geometriya yordamchilari ---------- */
function eachTri(o,cb){
 const g=o.geometry,P=g.getAttribute('position');if(!P)return;
 const I=g.index?g.index.array:null,n=I?I.length:P.count,gr=g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}];
 o.updateWorldMatrix(true,false);const a=new V3(),b=new V3(),c=new V3(),ctr=new V3();
 gr.forEach(q=>{for(let i=q.start;i+2<q.start+q.count&&i+2<n;i+=3){
  const ia=I?I[i]:i,ib=I?I[i+1]:i+1,ic=I?I[i+2]:i+2;
  a.fromBufferAttribute(P,ia).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(P,ib).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(P,ic).applyMatrix4(o.matrixWorld);
  ctr.copy(a).add(b).add(c).multiplyScalar(1/3);cb(q.materialIndex||0,ctr,i)}})}
function slotCentroid(o,slot,filter){const s=new V3();let n=0;eachTri(o,(k,c)=>{if(k==slot&&(!filter||filter(c))){s.add(c);n++}});return n?s.multiplyScalar(1/n):null}
const wbox=o=>new THREE.Box3().setFromObject(o);

/* ---------- reja: har mesh/materialni tasniflash ---------- */
function classify(o){
 const ms=slotsOf(o),nm=bn(o.name),out=[],single=ms.length==1;
 const lightMesh=R_HEAD.test(nm)?'hl':R_TAIL.test(nm)?'tl':null,bodyPart=R_BODYPART.test(nm)&&!R_NOPAINT.test(nm);
 ms.forEach((m,k)=>{
  if(!m)return;const mn=mname(m),r={o,k,m,kind:null,why:''};
  if(R_HEAD.test(mn))r.kind='hl',r.why='material nomi';
  else if(R_TAIL.test(mn))r.kind='tl',r.why='material nomi';
  else if(lightMesh&&(single||R_LENS.test(mn)))r.kind=lightMesh,r.why='mesh nomi';
  else if(R_GLASS.test(mn))r.kind='glass',r.why='material nomi';
  else if(R_GLASSMESH.test(nm)&&single&&!R_PAINT.test(mn))r.kind='glass',r.why='mesh nomi';
  else if(R_PAINT.test(mn)&&!/glass|window|light|lamp|wheel|tire|tyre|interior|seat/.test(mn))r.kind='body',r.why='material nomi';
  else if(bodyPart&&single&&!R_NOPAINT.test(mn))r.kind='body',r.why='kuzov qismi (bitta material)';
  out.push(r)});
 return out}

/* ---------- yo’nalish: old (F) va o’ng (R) — faqat ishonchli manbadan ---------- */
function orientation(real,cls,roles){
 let a=null,b=null,src='';
 const cen=list=>{if(!list.length)return null;const bx=new THREE.Box3();list.forEach(o=>bx.union(wbox(o)));return bx.getCenter(new V3())};
 const bon=roles.bonnet&&roles.bonnet.length==1?roles.bonnet[0]:null,boo=roles.boot&&roles.boot.length==1?roles.boot[0]:null;
 if(bon&&boo){a=cen([bon]);b=cen([boo]);src='kapot↔bagaj'}
 if(!a){const pts=k=>{const s=new V3();let n=0;cls.filter(r=>r.kind==k).forEach(r=>{const c=slotCentroid(r.o,r.k);if(c){s.add(c);n++}});return n?s.multiplyScalar(1/n):null};
  const h=pts('hl'),t=pts('tl');if(h&&t){a=h;b=t;src='old↔orqa chiroq'}}
 let F=null;
 if(a&&b){const d=a.clone().sub(b);d.y=0;const ax=Math.abs(d.x),az=Math.abs(d.z);
  if(Math.max(ax,az)>1.5*Math.min(ax,az)&&Math.max(ax,az)>1e-4)F=ax>az?new V3(Math.sign(d.x),0,0):new V3(0,0,Math.sign(d.z))}
 else if(real.some(o=>{let p=o;while(p){if(p.userData&&p.userData.dffFrame)return true;p=p.parent}return false})){F=new V3(0,0,-1);src='DFF yo’nalishi (old = −Z)'}
 if(!F)return null;
 const bx=new THREE.Box3();real.forEach(o=>{const x=wbox(o);if(!x.isEmpty())bx.union(x)});
 return{F,R:new V3(-F.z,0,F.x),C:bx.getCenter(new V3()),W:bx.getSize(new V3()),src}}

/* ---------- eshik / kapot / bagaj rollari ---------- */
function findRoles(real){
 const roles={},add=(k,o)=>{(roles[k]=roles[k]||[]).push(o)};
 real.forEach(o=>{const n=bn(o.name).replace(/_ok$/,'');if(R_SKIPNAME.test(lc(o.name)))return;
  let m;
  if((m=n.match(/^door_?(lf|rf|lr|rr)$/)))add('door_'+m[1],o);
  else if(/^(bonnet|hood|kapot)$/.test(n))add('bonnet',o);
  else if(/^(boot|trunk|bagaj)$/.test(n))add('boot',o);
  else if(/^(door|eshik)$/.test(n))add('door_?',o)});
 return roles}

const ancestorNamed=(o,nm)=>{for(let p=o.parent;p;p=p.parent)if(lc(p.name).replace(/_mesh$/,'')==nm)return true;return false};
const findNamed=nm=>{let r=null;root.traverse(o=>{if(!r&&o!==root&&lc(o.name).replace(/_mesh$/,'')==nm)r=o});return r};

/* ---------- asosiy ---------- */
function run(){
 const real=meshes().filter(m=>!m.userData.dummy&&m.visible&&m.geometry);
 if(!real.length)return{err:'Model yo’q'};
 const rep=[],ops=[],act=(redo,undo)=>{ops.push([redo,undo]);redo()};
 const cls=real.flatMap(classify),roles=findRoles(real);
 const O=orientation(real,cls,roles);
 rep.push(O?'Yo’nalish: '+O.src:'Yo’nalish aniqlanmadi — geometriyaga bog’liq qadamlar o’tkazib yuboriladi');
 if(O&&Math.abs(O.F.z)<.5){O.noHinge=true;rep.push('⚠ Mashina old tomoni X o’qida — SA uchun Z o’qida bo’lishi kerak (“Avto razmer” bilan buring). Eshik/kapot/bagaj o’tkazib yuboriladi')}
 else if(O&&O.F.z>0)rep.push('⚠ Mashina old tomoni +Z; GTA SA da old tomon −Z bo’lishi kerak (aks holda mashina teskari ketadi)');
 const lat=c=>O?c.clone().sub(O.C).dot(O.R):0,fwd=c=>O?c.clone().sub(O.C).dot(O.F):0;

 /* --- 1) materiallar: kuzov / oyna / chiroq --- */
 const byMesh=new Map();cls.filter(r=>r.kind).forEach(r=>{(byMesh.get(r.o)||byMesh.set(r.o,[]).get(r.o)).push(r)});
 const cnt={body:0,glass:0,hl:0,tl:0,skip:0,have:0},lights={hl:[],tl:[]};
 const setMat=(m,rgba)=>{const n=m.clone();n.userData=JSON.parse(JSON.stringify(m.userData||{}));n.userData.rwCol=rgba.slice();
  n.color.setRGB(rgba[0]/255,rgba[1]/255,rgba[2]/255);if(rgba[3]<255){n.transparent=true;n.opacity=rgba[3]/255}return n};
 const glassOf=m=>{const n=m.clone();n.userData=JSON.parse(JSON.stringify(m.userData||{}));const u=m.userData.rwCol||[Math.round(m.color.r*255),Math.round(m.color.g*255),Math.round(m.color.b*255),255];
  n.userData.rwCol=[u[0],u[1],u[2],COL.glass];n.transparent=true;n.opacity=COL.glass/255;return n};
 byMesh.forEach((list,o)=>{
  const old=o.material,oldG=o.geometry,arr=slotsOf(o).slice();let geo=null,newArr=arr.slice(),changed=false,notes=[];
  list.forEach(r=>{
   const m=arr[r.k];
   if(r.kind=='body'){if(hasMark(m)){cnt.have++;return}newArr[r.k]=setMat(m,COL.body);cnt.body++;changed=true;notes.push('kuzov: '+(m.name||'material '+r.k)+' ('+r.why+')')}
   else if(r.kind=='glass'){if((m.transparent&&m.opacity<.98)||(m.userData.rwCol&&m.userData.rwCol[3]<255))return;newArr[r.k]=glassOf(m);cnt.glass++;changed=true;notes.push('oyna: '+(m.name||'material '+r.k))}
   else{ /* chiroq */
    if(hasMark(m))return;
    let side=SIDE(bn(o.name)+' '+mname(m));
    if(!side){
     if(!O){cnt.skip++;rep.push('⚠ chiroq “'+(m.name||o.name)+'”: chap/o’ng aniqlanmadi (yo’nalish yo’q)');return}
     let L=0,Rr=0;eachTri(o,(k,c)=>{if(k!=r.k)return;lat(c)<0?L++:Rr++});
     const tot=L+Rr;if(!tot)return;
     if(Math.min(L,Rr)/tot<.02)side=L>=Rr?'L':'R';
     else{ /* material ikki tomonda — uchburchaklar chap/o’ngga bo’linadi */
      geo=geo||splitGeo(o,geo);const nk=newArr.length;geo.split(r.k,nk,c=>lat(c)<0?'L':'R');
      newArr[r.k]=setMat(m,COL[r.kind].L);newArr.push(setMat(m,COL[r.kind].R));cnt[r.kind]+=2;changed=true;
      notes.push((r.kind=='hl'?'old':'orqa')+' chiroq: '+(m.name||o.name)+' → chap+o’ng (bo’lindi)');
      lights[r.kind].push([o,r.k,'R',nk]);return}
    }
    newArr[r.k]=setMat(m,COL[r.kind][side]);cnt[r.kind]++;changed=true;notes.push((r.kind=='hl'?'old':'orqa')+' chiroq '+(side=='L'?'chap':'o’ng')+': '+(m.name||o.name));
    lights[r.kind].push([o,r.k,side,r.k])}
  });
  if(changed){const ng=geo?geo.build():null,single=!Array.isArray(old)&&newArr.length==1;
   act(()=>{if(ng)o.geometry=ng;o.material=single?newArr[0]:newArr},()=>{o.geometry=oldG;o.material=old});
   notes.forEach(t=>rep.push('✓ '+t))}
 });
 /* chiroq dummylari (o’ng tomon markazi, SA kabi) */
 const mkD=(name,pos)=>{if(findNamed(name))return;const d=mkDummy(name),par=findNamed('chassis_dummy')||root;
  root.updateMatrixWorld(true);d.position.copy(par.worldToLocal(pos.clone()));
  act(()=>par.add(d),()=>par.remove(d));rep.push('✓ dummy: '+name)};
 ['hl','tl'].forEach(k=>{const ps=lights[k].filter(x=>x[2]=='R'||!O).map(x=>slotCentroid(x[0],x[3],O?c=>lat(c)>=0:null)).filter(Boolean);
  if(!ps.length||!O)return;const s=new V3();ps.forEach(p=>s.add(p));s.multiplyScalar(1/ps.length);mkD(k=='hl'?'headlights':'taillights',s)});

 /* --- 2) eshik / kapot / bagaj --- */
 const door=roles['door_?']||[];
 if(door.length){ /* nomida yon yo’q eshiklar: geometriya bilan */
  if(!O||O.noHinge)rep.push('⚠ eshiklar ('+door.length+' ta) nomida yon/old ko’rsatilmagan va yo’nalish aniqlanmadi — o’tkazib yuborildi');
  else{const per={L:[],R:[]};door.forEach(o=>per[lat(wbox(o).getCenter(new V3()))<0?'L':'R'].push(o));
   ['L','R'].forEach(s=>{const a=per[s].sort((x,y)=>fwd(wbox(y).getCenter(new V3()))-fwd(wbox(x).getCenter(new V3())));
    if(a.length>2)return rep.push('⚠ '+(s=='L'?'chap':'o’ng')+' tomonda '+a.length+' ta eshik — aniq emas, o’tkazib yuborildi');
    a.forEach((o,i)=>{(roles['door_'+(s=='L'?'l':'r')+(i==0?'f':'r')]=roles['door_'+(s=='L'?'l':'r')+(i==0?'f':'r')]||[]).push(o)})})}}
 Object.keys(roles).filter(k=>k!='door_?').forEach(role=>{
  const list=roles[role];if(list.length!=1)return rep.push('⚠ '+role+': '+list.length+' ta mos mesh — aniq emas, o’tkazib yuborildi');
  const o=list[0],dn=role+'_dummy',okn=role+'_ok';
  if(ancestorNamed(o,dn)){if(bn(o.name)!=okn&&!(o.parent&&bn(o.parent.name)==okn)){const on=o.name;act(()=>o.name=okn,()=>o.name=on)}return rep.push('• '+role+': allaqachon '+dn+' ostida')}
  if(!O||O.noHinge)return rep.push('⚠ '+role+': sharnir joyi uchun yo’nalish kerak — o’tkazib yuborildi');
  const bx=wbox(o),c=bx.getCenter(new V3()),sz=bx.getSize(new V3()),eF=sz.x*Math.abs(O.F.x)+sz.z*Math.abs(O.F.z);
  const pv=c.clone().addScaledVector(O.F,(role=='bonnet'?-1:1)*eF/2);   // eshik/bagaj: old chet; kapot: orqa chet
  const par=findNamed('chassis_dummy')||root,d=mkDummy(dn),oldP=o.parent,oP=o.position.clone(),oQ=o.quaternion.clone(),oS=o.scale.clone(),on=o.name;
  root.updateMatrixWorld(true);d.position.copy(par.worldToLocal(pv.clone()));
  act(()=>{par.add(d);d.updateMatrixWorld(true);d.attach(o);o.name=okn},
      ()=>{oldP.add(o);o.position.copy(oP);o.quaternion.copy(oQ);o.scale.copy(oS);o.name=on;par.remove(d)});
  rep.push('✓ '+role+': '+dn+' (sharnir) + '+okn)});
 ['door_lf','door_rf','door_lr','door_rr','bonnet','boot'].forEach(r=>{if(!roles[r])rep.push('• '+r+': topilmadi')});

 if(!cnt.body)rep.push(cnt.have?'• Kuzov: belgisi allaqachon bor ('+cnt.have+' ta material)':'• Kuzov: nomi aniq material topilmadi (“Tanlanganni kuzov qilish” tugmasidan foydalaning)');
 cls.filter(r=>!r.kind&&!hasMark(r.m)&&/glass|light|lamp|paint|body/.test(mname(r.m))).slice(0,6).forEach(r=>rep.push('? aniqlanmadi: '+(r.m.name||'material')+' ('+r.o.name+')'));
 return{ops,rep,cnt}}

/* ---------- uchburchaklarni material bo’yicha bo’lish ---------- */
function splitGeo(o){
 const g0=o.geometry,P=g0.getAttribute('position'),I0=g0.index?Array.from(g0.index.array):Array.from({length:P.count},(_,i)=>i);
 let groups=(g0.groups.length?g0.groups:[{start:0,count:I0.length,materialIndex:0}]).map(q=>({start:q.start,count:q.count,materialIndex:q.materialIndex||0}));
 let idx=I0;
 return{
  split(k,nk,side){
   const out=[],ng=[],a=new V3(),b=new V3(),c=new V3(),ct=new V3();
   groups.forEach(q=>{
    if(q.materialIndex!=k){const s=out.length;for(let i=q.start;i<q.start+q.count;i++)out.push(idx[i]);ng.push({start:s,count:q.count,materialIndex:q.materialIndex});return}
    const Lt=[],Rt=[];
    for(let i=q.start;i+2<q.start+q.count;i+=3){
     a.fromBufferAttribute(P,idx[i]).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(P,idx[i+1]).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(P,idx[i+2]).applyMatrix4(o.matrixWorld);
     ct.copy(a).add(b).add(c).multiplyScalar(1/3);(side(ct)=='L'?Lt:Rt).push(idx[i],idx[i+1],idx[i+2])}
    if(Lt.length){ng.push({start:out.length,count:Lt.length,materialIndex:k});out.push(...Lt)}
    if(Rt.length){ng.push({start:out.length,count:Rt.length,materialIndex:nk});out.push(...Rt)}});
   idx=out;groups=ng},
  build(){const g=g0.clone();g.setIndex(idx);g.clearGroups();groups.forEach(q=>g.addGroup(q.start,q.count,q.materialIndex));return g}}}

/* ---------- tugmalar ---------- */
const info=t=>{const e=document.getElementById('gtainfo');if(e)e.textContent=t};
const bAuto=document.getElementById('gtasa');
if(bAuto)bAuto.onclick=()=>{
 let r;try{r=run()}catch(e){console.error(e);return toast('Xato: '+(e.message||e))}
 if(r.err)return toast(r.err);
 if(r.ops.length)hist(()=>r.ops.slice().reverse().forEach(o=>o[1]()),()=>r.ops.forEach(o=>o[0]()));
 refresh();info(r.rep.join('\n'));
 toast(r.ops.length?'GTA SA: kuzov '+r.cnt.body+', oyna '+r.cnt.glass+', chiroq '+(r.cnt.hl+r.cnt.tl)+' — hisobot GTA menyusida':'GTA SA: o’zgartirish kerak bo’lgan aniq qism topilmadi — hisobot GTA menyusida')};
/* tanlangan meshlar = kuzov (foydalanuvchi o’zi aytadi, shuning uchun aniq): oyna/chiroq/shina/salon nomli materiallar tegilmaydi */
const bSel=document.getElementById('gtapaint');
if(bSel)bSel.onclick=()=>{
 const L=pickReal();if(!L.length)return toast('Avval kuzov meshlarini tanlang');
 const ops=[];let n=0,skip=0;
 L.forEach(o=>{const old=o.material,arr=slotsOf(o).slice(),na=arr.map(m=>{
   if(!m)return m;const mn=mname(m);
   if(hasMark(m)||R_GLASS.test(mn)||R_HEAD.test(mn)||R_TAIL.test(mn)||/light|lamp|wheel|tire|tyre|rubber|interior|seat|chrome|plate|nomer/.test(mn)){skip++;return m}
   const c=m.clone();c.userData=JSON.parse(JSON.stringify(m.userData||{}));c.userData.rwCol=COL.body.slice();c.color.setRGB(60/255,1,0);n++;return c});
  ops.push([()=>o.material=Array.isArray(old)?na:na[0],()=>o.material=old])});
 if(!n)return toast('O’zgaradigan material yo’q ('+skip+' ta o’tkazib yuborildi)');
 ops.forEach(o=>o[0]());hist(()=>ops.forEach(o=>o[1]()),()=>ops.forEach(o=>o[0]()));refresh();
 toast(n+' ta material yashil (60,255,0) qilindi'+(skip?' · '+skip+' ta o’tkazib yuborildi (oyna/chiroq/shina/salon/belgili)':''))};
window.GtaSaAuto={run,classify,orientation};
})();
