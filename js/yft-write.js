/* ---- YFT yozish (GTA V mashina fragmenti, RSC7 v162) (v0.0.73) ----
   Usul — DONOR: har qanday GTA V mashinasining .yft fayli olinadi; uning skeleti (suyaklar), fizikasi, to’qnashuv shakllari
   va boshqa tuzilmalari o’zgarmaydi. Faqat ko’rinadigan qism almashtiriladi:
     • asosiy drawable’ning yagona modeli → studiyadagi meshlardan yangi geometriyalar (har material/qism alohida);
     • shader guruhi → har material uchun donorning mos shaderi (paint1, vehglass, tire, mesh, interior2, lightsemissive)
       nusxalanib, diffuse tekstura nomi YTD dagi nomga almashtiriladi;
     • chegara qutisi/shar, model chegaralari yangilanadi.
   Donor ma’lumotlari joyida qoladi (pointerlar o’zgarmaydi); eski vertex/indeks bloklari bo’shatilib qayta ishlatiladi, yetmasa
   resurs sig’imi sahifa bayrog’idagi eng kichik sinf bo’yicha kengaytiriladi. Hamma ma’lumot tizim (virtual) qismida —
   namuna fayllardagidek. Vertex bloki ≤ 256 KB (namunalardagidek: geometriya shunga qarab bo’linadi). */
(function(){
'use strict';
const R=window.RSC7,joaat=R.joaat;
const SZ=[0,4,4,8,8,8,12,16,16,4,4,4,4,4,4,4];
const CATS={
 paint:['vehicle_paint1','vehicle_paint2','vehicle_paint3','vehicle_paint4','vehicle_paint5','vehicle_paint6','vehicle_paint7','vehicle_paint8','vehicle_paint9','vehicle_paint1_enveff','vehicle_paint2_enveff','vehicle_paint3_enveff'],
 glass:['vehicle_vehglass','vehicle_vehglass_inner'],
 mesh:['vehicle_mesh','vehicle_mesh2_enveff','vehicle_mesh_enveff'],
 tire:['vehicle_tire'],
 interior:['vehicle_interior2','vehicle_interior','vehicle_dash_emissive'],
 lights:['vehicle_lightsemissive']};
const FALL={paint:['paint','mesh'],glass:['glass','paint','mesh'],mesh:['mesh','paint'],tire:['tire','mesh','paint'],interior:['interior','mesh','paint'],lights:['lights','paint','mesh']};
const HASH={};for(const c in CATS)CATS[c].forEach(n=>HASH[joaat(n)]=c);
const MAXBLK=0x3F000;
/* ---------- donorni tahlil qilish ---------- */
function parse(buf){
 const u=R.unpack(buf);if(u.ver!=162)throw Error('Donor YFT emas (RSC7 versiyasi '+u.ver+', 162 kutilgan)');
 const raw=new Uint8Array(u.raw.length);raw.set(u.raw);const v=new DataView(raw.buffer);
 const d={u,raw,v,sf:u.sf,sysSize:u.sysSize,gfxSize:u.gfxSize};
 d.u32=o=>v.getUint32(o,true);d.u16=o=>v.getUint16(o,true);d.f4=o=>v.getFloat32(o,true);
 d.X=p=>{const k=p>>>28;return k==5?p-0x50000000:-1};d.ptr=o=>d.X(d.u32(o));
 if(u.gfxSize)throw Error('Donor YFT grafika qismi bo’sh emas — qo’llanmaydi (vertex ma’lumoti tizim qismida bo’lgan fayl kerak)');
 const ok=(o,n)=>o>=0&&o+n<=raw.length;
 d.D=d.ptr(0x30);if(!ok(d.D,0xB0)||d.u32(d.D)!=0x52465244)throw Error('Donor YFT tuzilmasi tanilmadi (drawable)');
 d.SG=d.ptr(d.D+0x10);d.sa=d.ptr(d.SG+0x10);d.sn=d.u16(d.SG+0x18);
 d.LS=d.ptr(d.D+0x50);d.arr=d.ptr(d.LS);d.nm=d.u16(d.LS+8);
 if(d.SG<0||d.sa<0||d.LS<0||d.arr<0||!d.nm)throw Error('Donor YFT: yuqori LOD model topilmadi');
 d.str=o=>{let s='';while(o>=0&&o<raw.length&&raw[o]&&s.length<64)s+=String.fromCharCode(raw[o++]);return s};
 /* suyaklar */
 const S=d.ptr(d.D+0x18);d.bones=[];
 if(S>=0){const nb=d.u16(S+0x1A),Bn=d.ptr(S+0x20);d.nb=nb;for(let i=0;i<nb;i++){const p=Bn>=0?d.ptr(Bn+i*0x50+0x38):-1;d.bones.push(p>0?d.str(p).toLowerCase():'')}}
 /* modellar → geometriyalar */
 d.models=[];
 for(let mi=0;mi<d.nm;mi++){const m=d.ptr(d.arr+mi*8),ga=d.ptr(m+8),gc=d.u16(m+0x10),sm=d.ptr(m+0x20),G=[];
  for(let j=0;j<gc;j++){const g=d.ptr(ga+j*8),vb=d.ptr(g+0x18),ib=d.ptr(g+0x38),dc=d.ptr(vb+0x30);
   const sh=d.u16(sm+j*2),s=d.ptr(d.sa+sh*8),cat=HASH[d.u32(s+8)]||null;
   G.push({g,vb,ib,dc,sh,s,cat,dp:d.ptr(vb+0x10),vc:d.u32(vb+0x18),st:d.u16(vb+8),ip:d.ptr(ib+0x10),ic:d.u32(ib+8),bi:d.ptr(g+0x68),bn:d.u16(g+0x72)})}
  d.models.push({m,ga,gc,sm,G})}
 d.name=d.str(d.ptr(0x58));
 return d}
/* shader parametrlarini o’qish: [{type, ptr(ma’lumot), tex(nom)}] */
function shaderInfo(d,s){
 const pp=d.ptr(s),cnt=d.raw[s+0x10],size=d.u16(s+0x14),P=[];
 for(let k=0;k<cnt;k++){const ty=d.raw[pp+k*16],dp=d.ptr(pp+k*16+8);let tn='';if(ty==0&&dp>0){const np=d.ptr(dp+0x28);tn=np>0?d.str(np):''}P.push({ty,dp,tex:tn,off:pp+k*16})}
 return{pp,cnt,size,P}}
const generic=n=>!n||/^vehicle_generic|^vehicle_genericmud|^vehiclelights|^blank_normal$|^no_bump$|^black$|^white01$|^grey|^plate01/i.test(n);
/* kategoriya bo’yicha shablon: shader + geometriya nusxasi */
function templates(d){
 const T={},all=[];
 d.models.forEach(M=>M.G.forEach(g=>all.push(g)));
 for(const cat in CATS){let best=null;
  for(let i=0;i<d.sn;i++){const s=d.ptr(d.sa+i*8);if(HASH[d.u32(s+8)]!=cat)continue;
   const inf=shaderInfo(d,s);let bad=0;inf.P.forEach((p,k)=>{if(p.ty==0&&p.dp>0&&k>0&&!generic(p.tex))bad++});
   const diff=inf.P.findIndex(p=>p.ty==0&&p.dp>0);if(diff<0)continue;
   if(!best||bad<best.bad)best={s,i,bad,inf,diff}}
  const gg=all.find(g=>g.cat==cat);
  if(best&&gg)T[cat]={shader:best,geom:gg}}
 const first=all[0];
 for(const cat in CATS){if(T[cat])continue;for(const f of FALL[cat]){if(T[f]){T[cat]=T[f];break}}}
 if(!Object.keys(T).length)throw Error('Donorda mos shader/geometriya shabloni topilmadi');
 for(const cat in CATS)if(!T[cat])T[cat]=T[Object.keys(T)[0]];
 return T}
/* ---------- joy ajratish (arena) ---------- */
class Arena{
 constructor(d){this.d=d;this.raw=d.raw;this.fl=R.decodeFlags(d.sf);this.free=[];this.cap=this.raw.length;this.base=d.sf}
 pageOf(o){for(const p of this.fl.pages)if(o>=p.start&&o<p.start+p.size)return p;return null}
 addFree(s,len){ /* sahifa chegarasi bo’yicha bo’lib qo’shish */
  while(len>0){const p=this.pageOf(s);if(!p)return;const e=Math.min(s+len,p.start+p.size);this.free.push([s,e]);len-=e-s;s=e}}
 merge(){this.free.sort((a,b)=>a[0]-b[0]);const o=[];for(const r of this.free){const l=o[o.length-1];if(l&&l[1]>=r[0]&&this.pageOf(l[0])===this.pageOf(r[0]))l[1]=Math.max(l[1],r[1]);else o.push(r.slice())}this.free=o}
 /* mavjud sinflardan oxirgisiga (yoki undan kichiklariga) sahifa qo’shish */
 grow(){
  const cls=this.fl.cls.slice().sort((a,b)=>b.units-a.units),last=cls[cls.length-1];
  const counts={};cls.forEach(c=>counts[c.units]=c.n);
  const order=[last.units,...R.CL.map(c=>c[2]).filter(u=>u<last.units).sort((a,b)=>b-a)];
  for(const u of order){const mx=R.CL.find(c=>c[2]==u)[1];if((counts[u]||0)<mx){counts[u]=(counts[u]||0)+1;
   const shift=this.base&15,f=R.mkFlags(shift,counts);if(f<0)continue;
   const size=u*(0x200<<shift),start=this.fl.total;
   const nr=new Uint8Array(this.raw.length+size);nr.set(this.raw);this.raw=nr;this.d.raw=nr;this.d.v=new DataView(nr.buffer);
   this.base=f;this.fl=R.decodeFlags(f);this.free.push([start,start+size]);this.merge();return true}}
  return false}
 alloc(size,align){align=align||16;size=Math.ceil(size/16)*16;
  for(let tries=0;tries<2000;tries++){
   let bi=-1,bs=1e18;
   for(let i=0;i<this.free.length;i++){const[s,e]=this.free[i],a=Math.ceil(s/align)*align;if(a+size<=e&&e-s<bs){bs=e-s;bi=i}}
   if(bi>=0){const[s,e]=this.free[bi],a=Math.ceil(s/align)*align;
    const rep=[];if(a>s)rep.push([s,a]);if(a+size<e)rep.push([a+size,e]);this.free.splice(bi,1,...rep);return a}
   if(!this.grow())throw Error('Donor sig’imi yetmadi: yana '+Math.ceil(size/1024)+' KB kerak, lekin sahifa chegarasi to’ldi. Kattaroq donor tanlang (masalan adder.yft)')}
  throw Error('Joy ajratib bo’lmadi')}}
/* ---------- geometriyani tayyorlash ---------- */
const lerp=(a,b,t)=>a+(b-a)*t;
function tangents(P,N,UV,I,nv){
 const T=new Float32Array(nv*4),t1=new Float32Array(nv*3),t2=new Float32Array(nv*3);
 if(UV)for(let i=0;i+2<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2];
  const x1=P[b*3]-P[a*3],y1=P[b*3+1]-P[a*3+1],z1=P[b*3+2]-P[a*3+2],x2=P[c*3]-P[a*3],y2=P[c*3+1]-P[a*3+1],z2=P[c*3+2]-P[a*3+2];
  const s1=UV[b*2]-UV[a*2],s2=UV[c*2]-UV[a*2],q1=UV[b*2+1]-UV[a*2+1],q2=UV[c*2+1]-UV[a*2+1],dd=s1*q2-s2*q1;if(Math.abs(dd)<1e-12)continue;const r=1/dd;
  const sx=(q2*x1-q1*x2)*r,sy=(q2*y1-q1*y2)*r,sz=(q2*z1-q1*z2)*r,tx=(s1*x2-s2*x1)*r,ty=(s1*y2-s2*y1)*r,tz=(s1*z2-s2*z1)*r;
  for(const k of[a,b,c]){t1[k*3]+=sx;t1[k*3+1]+=sy;t1[k*3+2]+=sz;t2[k*3]+=tx;t2[k*3+1]+=ty;t2[k*3+2]+=tz}}
 for(let i=0;i<nv;i++){const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];let x=t1[i*3],y=t1[i*3+1],z=t1[i*3+2];
  const dt=nx*x+ny*y+nz*z;x-=nx*dt;y-=ny*dt;z-=nz*dt;let l=Math.hypot(x,y,z);
  if(l<1e-8){ /* UV yo’q: normalga perpendikulyar ixtiyoriy yo’nalish */
   if(Math.abs(nx)<.9){x=0;y=-nz;z=ny}else{x=nz;y=0;z=-nx}l=Math.hypot(x,y,z)||1}
  x/=l;y/=l;z/=l;const cx=ny*z-nz*y,cy=nz*x-nx*z,cz=nx*y-ny*x,w=(cx*t2[i*3]+cy*t2[i*3+1]+cz*t2[i*3+2])<0?-1:1;
  T[i*4]=x;T[i*4+1]=y;T[i*4+2]=z;T[i*4+3]=w}
 return T}
/* qism (part) geometriyasini bo’laklarga bo’lish: bo’lak = bitta GTA geometriyasi */
function chunkify(part,maxV,maxI){
 const {pos,nor,uv,col,idx}=part,nt=Math.floor(idx.length/3),out=[];
 let cur=null;const fresh=()=>({map:new Map(),src:[],I:[]});cur=fresh();
 for(let t=0;t<nt;t++){const a=idx[t*3],b=idx[t*3+1],c=idx[t*3+2];
  let add=0;for(const x of[a,b,c])if(!cur.map.has(x))add++;
  if(cur.src.length+add>maxV||cur.I.length+3>maxI){out.push(cur);cur=fresh()}
  for(const x of[a,b,c]){if(!cur.map.has(x)){cur.map.set(x,cur.src.length);cur.src.push(x)}cur.I.push(cur.map.get(x))}}
 if(cur.I.length)out.push(cur);
 return out.map(ch=>{const n=ch.src.length,P=new Float32Array(n*3),N=new Float32Array(n*3),UV=uv?new Float32Array(n*2):null,C=col?new Uint8Array(n*4):null;
  for(let i=0;i<n;i++){const o=ch.src[i];P[i*3]=pos[o*3];P[i*3+1]=pos[o*3+1];P[i*3+2]=pos[o*3+2];N[i*3]=nor[o*3];N[i*3+1]=nor[o*3+1];N[i*3+2]=nor[o*3+2];
   if(UV){UV[i*2]=uv[o*2];UV[i*2+1]=uv[o*2+1]}if(C){C[i*4]=col[o*4];C[i*4+1]=col[o*4+1];C[i*4+2]=col[o*4+2];C[i*4+3]=col[o*4+3]}}
  return{P,N,UV,C,I:ch.I,n}})}
/* declarationdan vertexlarni yozish */
function declInfo(d,dc){
 const fl=d.u32(dc),st=d.u16(dc+4),ty=[d.u32(dc+8),d.u32(dc+12)],slots=[];let o=0;
 for(let i=0;i<16;i++)if(fl>>i&1){const t=(ty[i>>3]>>>(4*(i&7)))&15;slots.push({i,t,o});o+=SZ[t]}
 if(o!=st)throw Error('Donor vertex deklaratsiyasi noto’g’ri (stride '+st+' ≠ '+o+')');
 return{fl,st,slots}}
function writeVerts(ch,di,bone,dv,base){
 const {P,N,UV,C,n}=ch,T=di.slots.some(s=>s.i==14)?tangents(P,N,UV,ch.I,n):null;
 for(let v=0;v<n;v++){const b=base+v*di.st;
  for(const s of di.slots){const q=b+s.o,k=s.i;
   if(k==0){dv.setFloat32(q,P[v*3],true);dv.setFloat32(q+4,P[v*3+1],true);dv.setFloat32(q+8,P[v*3+2],true)}
   else if(k==1){dv.setUint8(q+2,255)}
   else if(k==2){dv.setUint8(q+2,bone)}
   else if(k==3){dv.setFloat32(q,N[v*3],true);dv.setFloat32(q+4,N[v*3+1],true);dv.setFloat32(q+8,N[v*3+2],true)}
   else if(k==4||k==5){const c=C&&k==4?[C[v*4],C[v*4+1],C[v*4+2],C[v*4+3]]:[255,255,255,255];dv.setUint8(q,c[2]);dv.setUint8(q+1,c[1]);dv.setUint8(q+2,c[0]);dv.setUint8(q+3,c[3])}
   else if(k>=6&&k<=13){if(s.t!=5)throw Error('Qo’llanmaydigan UV formati ('+s.t+')');dv.setFloat32(q,UV?UV[v*2]:0,true);dv.setFloat32(q+4,UV?UV[v*2+1]:0,true)}
   else if(k==14){dv.setFloat32(q,T[v*4],true);dv.setFloat32(q+4,T[v*4+1],true);dv.setFloat32(q+8,T[v*4+2],true);dv.setFloat32(q+12,T[v*4+3],true)}
   else if(k==15){dv.setFloat32(q,0,true);dv.setFloat32(q+4,0,true);dv.setFloat32(q+8,0,true);dv.setFloat32(q+12,1,true)}}}}
/* ---------- asosiy qurish ----------
   parts: [{name, bone(nom|null), cat, matKey, pos, nor, uv, col, idx}] (GTA koordinatalarida, Z-up)
   mats:  [{key, cat, tex}]  — har bir noyob (kategoriya+tekstura) shader uchun bitta
   opt:   {name, hideWheels} */
function build(donorBuf,parts,mats,opt){
 opt=opt||{};const d=parse(donorBuf),T=templates(d),A=new Arena(d),P5=x=>(0x50000000+x)>>>0;
 if(!parts.length)throw Error('Eksport uchun geometriya yo’q');
 /* 1) eski blokları bo’shatish */
 const old=[];
 d.models.forEach(M=>M.G.forEach(g=>{if(g.dp>0&&g.vc)old.push([g.dp,g.vc*g.st]);if(g.ip>0&&g.ic)old.push([g.ip,g.ic*2])}));
 /* g’ildirak bolalari (donor g’ildiraklarini o’chirish) */
 const kids=[];
 if(opt.hideWheels){const S=d.ptr(d.D+0x18),ar=d.ptr(S+0x10),bk=d.u16(S+0x18),tags=new Map();
  for(let i=0;i<bk;i++){let p=d.u32(ar+i*8);for(let k=0;p>>>28==5&&k<64;k++){const o=d.X(p);tags.set(d.u32(o),d.u32(o+4));p=d.u32(o+8)}}
  for(let o=0;o+0xb0<=d.raw.length;o+=16)if(d.u32(o)==0x43425553&&d.u32(o+4)==0){
   const dp=d.ptr(o+0xa0);if(dp<0||d.u32(dp)!=0x52465244)continue;const bi=tags.get(d.u16(o+0x12));
   if(bi===undefined||!/^(wheel_|hub_)/.test(d.bones[bi]||''))continue;
   for(let l=0;l<4;l++){const LS=d.ptr(dp+0x50+l*8);if(LS<0)continue;const arr=d.ptr(LS),cnt=d.u16(LS+8);
    for(let mi=0;mi<cnt&&arr>=0;mi++){const m=d.ptr(arr+mi*8),ga=d.ptr(m+8),gc=d.u16(m+0x10);
     for(let j=0;j<gc;j++){const g=d.ptr(ga+j*8),vb=d.ptr(g+0x18),ib=d.ptr(g+0x38);if(vb<0||ib<0)continue;
      const dp2=d.ptr(vb+0x10),vc=d.u32(vb+0x18),st=d.u16(vb+8),ip=d.ptr(ib+0x10),ic=d.u32(ib+8);
      if(dp2>0&&vc)old.push([dp2,vc*st]);if(ip>0&&ic)old.push([ip,ic*2])}}
    kids.push(LS)}}}
 const seen=new Set();
 for(const[s,n]of old){if(seen.has(s)||s<0||s+n>A.raw.length)continue;seen.add(s);A.raw.fill(0,s,s+n);const a=Math.ceil(s/16)*16,e=Math.floor((s+n)/16)*16;if(e>a)A.addFree(a,e-a)}
 A.merge();
 kids.forEach(LS=>{d.v.setUint16(LS+8,0,true);d.v.setUint16(LS+10,0,true)});
 /* 2) bo’laklarga bo’lish va shablon bo’yicha vertex yozish rejasi */
 const DI={};for(const c in T)DI[c]=declInfo(d,T[c].geom.dc);
 const boneIdx=n=>{if(!n)return 0;const i=d.bones.indexOf(String(n).toLowerCase());return i<0?0:i};
 const G=[];
 for(const p of parts){const cat=p.cat||'paint',di=DI[cat],maxV=Math.min(65535,Math.floor(MAXBLK/di.st));
  for(const ch of chunkify(p,maxV,Math.floor(MAXBLK/2)))G.push({ch,cat,di,bone:boneIdx(p.bone),mat:p.matKey,tpl:T[cat].geom})}
 /* 3) shaderlar: material → nusxa */
 const shaderOf=new Map(),shList=[];
 const allocStr=s=>{const o=A.alloc(s.length+1,4);for(let i=0;i<s.length;i++)A.raw[o+i]=s.charCodeAt(i);return o};
 for(const m of mats){const t=T[m.cat]||T.paint,inf=t.shader.inf,s0=t.shader.s;
  const pb=A.alloc(inf.size,16),sb=A.alloc(0x30,16);
  A.raw.set(A.raw.subarray(inf.pp,inf.pp+inf.size),pb);A.raw.set(A.raw.subarray(s0,s0+0x30),sb);
  A.d.v=new DataView(A.raw.buffer);const dv=A.d.v;dv.setUint32(sb,P5(pb),true);
  inf.P.forEach((p,k)=>{const q=pb+k*16+8;
   if(p.ty==0){
    if(k==t.shader.diff){const tb=A.alloc(0x40,16);A.raw.set(A.raw.subarray(p.dp,p.dp+0x40),tb);dv.setUint32(tb+0x28,P5(allocStr(m.tex)),true);dv.setUint32(tb+0x2c,0,true);dv.setUint32(q,P5(tb),true)}
    else if(p.dp>0&&!generic(p.tex)){dv.setUint32(q,0,true);dv.setUint32(q+4,0,true)} /* donorga xos tekstura: bo’sh */
    else if(p.dp>0){const tb=A.alloc(0x40,16);A.raw.set(A.raw.subarray(p.dp,p.dp+0x40),tb);dv.setUint32(q,P5(tb),true)}}
   else{ /* vektor ma’lumoti blok ichida — siljitish */
    const od=dv.getUint32(q,true),oo=A.d.X(od);if(oo>=inf.pp&&oo<inf.pp+inf.size)dv.setUint32(q,P5(pb+(oo-inf.pp)),true)}});
  shaderOf.set(m.key,shList.length);shList.push(sb)}
 /* 4) vertex/indeks bloklari (katta bloklar birinchi) */
 const order=G.map((g,i)=>i).sort((a,b)=>G[b].ch.n*G[b].di.st-G[a].ch.n*G[a].di.st);
 for(const i of order){const g=G[i],vbytes=g.ch.n*g.di.st,ibytes=g.ch.I.length*2;
  g.vOff=A.alloc(vbytes,16);g.iOff=A.alloc(ibytes,16);
  writeVerts(g.ch,g.di,g.bone,A.d.v,g.vOff);
  const dv=A.d.v;for(let k=0;k<g.ch.I.length;k+=3){const a=g.ch.I[k],b=g.ch.I[k+1],c=g.ch.I[k+2]; /* o’ng qo’l qoidasi: o’qishdagidek ikkinchi/uchinchi almashadi */
   dv.setUint16(g.iOff+k*2,a,true);dv.setUint16(g.iOff+k*2+2,c,true);dv.setUint16(g.iOff+k*2+4,b,true)}}
 /* 5) tuzilmalar: geometriya, VB, IB */
 const N=G.length,dv0=()=>A.d.v;
 const gArr=A.alloc(N*8,16),sMap=A.alloc(N*2,16),bnd=A.alloc((N+1)*32,16),mOff=A.alloc(0x30,16);
 let mnx=1e30,mny=1e30,mnz=1e30,mxx=-1e30,mxy=-1e30,mxz=-1e30;
 G.forEach((g,j)=>{const tp=g.tpl,gb=A.alloc(0x98,16),vb=A.alloc(0x80,16),ib=A.alloc(0x60,16),dv=dv0();
  A.raw.set(A.raw.subarray(tp.g,tp.g+0x98),gb);A.raw.set(A.raw.subarray(tp.vb,tp.vb+0x80),vb);A.raw.set(A.raw.subarray(tp.ib,tp.ib+0x60),ib);
  dv.setUint32(vb+0x08,0,true);dv.setUint16(vb+0x08,g.di.st,true);dv.setUint16(vb+0x0a,0,true);
  dv.setUint32(vb+0x10,P5(g.vOff),true);dv.setUint32(vb+0x14,0,true);dv.setUint32(vb+0x18,g.ch.n,true);dv.setUint32(vb+0x20,P5(g.vOff),true);dv.setUint32(vb+0x24,0,true);
  dv.setUint32(vb+0x30,P5(tp.dc),true);dv.setUint32(vb+0x34,0,true);
  dv.setUint32(ib+0x08,g.ch.I.length,true);dv.setUint32(ib+0x10,P5(g.iOff),true);dv.setUint32(ib+0x14,0,true);
  dv.setUint32(gb+0x18,P5(vb),true);dv.setUint32(gb+0x1c,0,true);dv.setUint32(gb+0x38,P5(ib),true);dv.setUint32(gb+0x3c,0,true);
  dv.setUint32(gb+0x58,g.ch.I.length,true);dv.setUint32(gb+0x5c,g.ch.I.length/3,true);dv.setUint16(gb+0x60,g.ch.n,true);dv.setUint16(gb+0x62,3,true);
  dv.setUint32(gb+0x78,P5(g.vOff),true);dv.setUint32(gb+0x7c,0,true);dv.setUint16(gb+0x70,g.di.st,true);
  /* BoneIds — donor geometriyasidagi (identik) massiv qayta ishlatiladi; geometriya shablonidagi qiymatlar saqlanadi */
  dv.setUint32(gArr+j*8,P5(gb),true);dv.setUint32(gArr+j*8+4,0,true);
  dv.setUint16(sMap+j*2,shaderOf.get(g.mat),true);
  let x0=1e30,y0=1e30,z0=1e30,x1=-1e30,y1=-1e30,z1=-1e30;const Pp=g.ch.P;
  for(let i=0;i<g.ch.n;i++){const x=Pp[i*3],y=Pp[i*3+1],z=Pp[i*3+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  const q=bnd+(j+1)*32;dv.setFloat32(q,x0,true);dv.setFloat32(q+4,y0,true);dv.setFloat32(q+8,z0,true);dv.setFloat32(q+12,x0,true);
  dv.setFloat32(q+16,x1,true);dv.setFloat32(q+20,y1,true);dv.setFloat32(q+24,z1,true);dv.setFloat32(q+28,x1,true);
  mnx=Math.min(mnx,x0);mny=Math.min(mny,y0);mnz=Math.min(mnz,z0);mxx=Math.max(mxx,x1);mxy=Math.max(mxy,y1);mxz=Math.max(mxz,z1)});
 const dv=dv0();
 [mnx,mny,mnz,1,mxx,mxy,mxz,1].forEach((x,i)=>dv.setFloat32(bnd+i*4,x,true));
 /* 6) model, shader massivi, drawable chegaralari */
 const M0=d.models[0].m;A.raw.set(A.raw.subarray(M0,M0+0x30),mOff);
 dv.setUint32(mOff+0x08,P5(gArr),true);dv.setUint32(mOff+0x0c,0,true);dv.setUint16(mOff+0x10,N,true);dv.setUint16(mOff+0x12,N,true);
 dv.setUint32(mOff+0x18,P5(bnd),true);dv.setUint32(mOff+0x1c,0,true);dv.setUint32(mOff+0x20,P5(sMap),true);dv.setUint32(mOff+0x24,0,true);dv.setUint16(mOff+0x2e,N,true);
 dv.setUint32(d.arr,P5(mOff),true);dv.setUint32(d.arr+4,0,true);dv.setUint16(d.LS+8,1,true);dv.setUint16(d.LS+10,1,true);
 for(const k of[0x58,0x60,0x68]){dv.setUint32(d.D+k,0,true);dv.setUint32(d.D+k+4,0,true)} /* o’rta/past/juda past LOD — eski shader indekslari bilan mos emas */
 const sArr=A.alloc(shList.length*8,16);shList.forEach((s,i)=>{dv.setUint32(sArr+i*8,P5(s),true);dv.setUint32(sArr+i*8+4,0,true)});
 dv.setUint32(d.SG+0x10,P5(sArr),true);dv.setUint32(d.SG+0x14,0,true);dv.setUint16(d.SG+0x18,shList.length,true);dv.setUint16(d.SG+0x1a,shList.length,true);
 const cx=(mnx+mxx)/2,cy=(mny+mxy)/2,cz=(mnz+mxz)/2,rad=Math.hypot(mxx-mnx,mxy-mny,mxz-mnz)/2;
 for(const base of[d.D,0]){dv.setFloat32(base+0x20,cx,true);dv.setFloat32(base+0x24,cy,true);dv.setFloat32(base+0x28,cz,true);dv.setFloat32(base+0x2c,rad,true)}
 [mnx,mny,mnz].forEach((x,i)=>dv.setFloat32(d.D+0x30+i*4,x,true));[mxx,mxy,mxz].forEach((x,i)=>dv.setFloat32(d.D+0x40+i*4,x,true));
 if(opt.name){const nb=d.ptr(0x58);if(nb>0&&opt.name.length<=d.name.length)for(let i=0;i<=d.name.length;i++)A.raw[nb+i]=i<opt.name.length?opt.name.charCodeAt(i):0}
 const out=R.pack(162,A.raw,A.base,new Uint8Array(0),0x20000000&0x0FFFFFFF,6);
 let tris=0,verts=0;G.forEach(g=>{tris+=g.ch.I.length/3;verts+=g.ch.n});
 return{bytes:out,info:{geoms:N,tris,verts,shaders:shList.length,capacity:A.raw.length,donor:d.name,bones:d.bones.length,bbox:[mnx,mny,mnz,mxx,mxy,mxz]}}}
/* ---------- sahnadan qismlarni yig’ish ---------- */
const BONE_ALIAS=[
 [/^(bonnet|hood)/,'bonnet'],[/^boot|^trunk/,'boot'],[/^bump(er)?_?f(ront)?/,'bumper_f'],[/^bump(er)?_?r(ear)?/,'bumper_r'],
 [/^door_(lf|dside_f)/,'door_dside_f'],[/^door_(rf|pside_f)/,'door_pside_f'],[/^door_(lr|lb|dside_r)/,'door_dside_r'],[/^door_(rr|rb|pside_r)/,'door_pside_r'],
 [/^wheel_(lf)/,'wheel_lf'],[/^wheel_(rf)/,'wheel_rf'],[/^wheel_(lr|lb|lm1?)/,'wheel_lr'],[/^wheel_(rr|rb|rm1?)/,'wheel_rr'],
 [/^windscreen/,'windscreen'],[/^exhaust/,'exhaust'],[/^steer/,'steeringwheel'],[/^chassis/,'chassis']];
const clean=n=>String(n||'').toLowerCase().replace(/\.\d+$/,'').replace(/_(dummy|ok|dam|mesh|hi|lo)$/,'').replace(/_(dummy|ok|dam|mesh)$/,'');
function boneFor(name,bones){
 const n=clean(name);if(!n)return null;if(bones.includes(n))return n;
 for(const[re,b]of BONE_ALIAS)if(re.test(n)&&(!bones.length||bones.includes(b)))return b;return null}
function catFor(mat,nm){
 const s=(String(nm||'')+' '+(mat&&mat.name||'')+' '+(mat&&mat.userData&&mat.userData.tex||'')).toLowerCase();
 const ov=mat&&mat.userData&&mat.userData.v5cat;if(ov&&CATS[ov])return ov;
 if((mat&&mat.transparent&&mat.opacity<.95)||/glass|window|windscreen|wind_|oyna|shisha|stek/.test(s))return'glass';
 if(/tire|tyre|rubber|shina|pokryshk/.test(s))return'tire';
 if(/light|lamp|fara|headl|taill|indic|brake|signal|reverse/.test(s))return'lights';
 if(/interior|seat|dash|leather|fabric|carpet|salon|steer|panel_in|inside/.test(s))return'interior';
 if(/chrome|metal|trim|grille|exhaust|rim|disk|disc|wheel|plastic|rubber|black|mesh|bumper_lower|handle|mirror/.test(s)||(mat&&mat.metalness>.7))return'mesh';
 return'paint'}
/* sahnadan: parts + mats (GTA koordinatalari, Z-up, old = +Y) */
function collect(bones){
 root.updateMatrixWorld(true);
 const Zm=new THREE.Matrix4().makeRotationX(Math.PI/2),parts=[],matMap=new Map(),mats=[];
 const names=window.YTDW?YTDW.v5Names():new Map();
 for(const m of meshes()){if(!m.visible||m.userData.dummy||!m.geometry)continue;
  const g=m.geometry,Ps=g.getAttribute('position');if(!Ps)continue;
  let Ns=g.getAttribute('normal');if(!Ns){const c=g.clone();c.computeVertexNormals();Ns=c.getAttribute('normal')}
  const UVs=g.getAttribute('uv'),Cs=g.getAttribute('color'),M=new THREE.Matrix4().multiplyMatrices(Zm,m.matrixWorld),NM=new THREE.Matrix3().getNormalMatrix(M),flip=M.determinant()<0;
  const ix=g.index?g.index.array:null,nt=Math.floor((ix?ix.length:Ps.count)/3),ma=[].concat(m.material),gr=g.groups.length?g.groups:[{start:0,count:nt*3,materialIndex:0}];
  /* qism nomi: mesh yoki ota-obyektlar nomi bo’yicha suyak */
  let bone=null;for(let o=m;o&&o!==root&&!bone;o=o.parent)bone=boneFor(o.name,bones);
  const n=Ps.count,pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=UVs?new Float32Array(n*2):null,col=Cs?new Uint8Array(n*4):null,v=new THREE.Vector3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(Ps,i).applyMatrix4(M);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;
   v.fromBufferAttribute(Ns,i).applyMatrix3(NM).normalize();nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z;
   if(uv){uv[i*2]=UVs.getX(i);uv[i*2+1]=1-UVs.getY(i)}
   if(col){col[i*4]=Cs.getX(i)*255;col[i*4+1]=Cs.getY(i)*255;col[i*4+2]=Cs.getZ(i)*255;col[i*4+3]=Cs.itemSize>3?Cs.getW(i)*255:255}}
  const acc=new Map();
  for(const r of gr){const mt=ma[Math.min(r.materialIndex||0,ma.length-1)];if(!mt)continue;
   const tx=names.get(mt)||(mt.userData&&mt.userData.v5tex)||'col_b0b8c4',cat=catFor(mt,m.name),key=cat+'|'+tx;
   if(!matMap.has(key)){matMap.set(key,mats.length);mats.push({key,cat,tex:tx})}
   const I=[],lim=Math.min(r.start+r.count,nt*3);
   for(let i=r.start;i+2<lim;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;if(flip)I.push(a,c,b);else I.push(a,b,c)}
   if(!I.length)continue;
   const e=acc.get(key);if(e)for(const x of I)e.idx.push(x);else{const pt={name:m.name,bone,cat,matKey:key,pos,nor,uv,col,idx:I};acc.set(key,pt);parts.push(pt)}}}
 return{parts,mats}}
async function out(donorBuf,opt){
 opt=opt||{};const d=parse(donorBuf),bones=d.bones;
 const{parts,mats}=collect(bones);
 if(!parts.length)throw Error('Eksport uchun ko’rinadigan mesh yo’q');
 const r=build(donorBuf,parts,mats,opt);return r}
window.YFTW={parse,build,collect,boneFor,catFor,out,CATS};
window.yftDonorOut=out;
})();
