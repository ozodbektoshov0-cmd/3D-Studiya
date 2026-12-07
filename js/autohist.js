/* ---- Avto-tarix (Undo/Redo hamma narsada) ----
   Avvalgi tarix faqat ayrim amallarda yozilar edi (hist() chaqirilgan joylarda). Bu modul sahnaning to’liq holatini
   (obyektlar, ota-ona/tartib, nom, ko’rinish, pozitsiya/burilish/o’lcham, geometriya atributlari, materiallar) kuzatadi va
   foydalanuvchi amalidan keyin (sichqoncha/klaviatura/o’zgartirish/refresh) holat o’zgargan bo’lsa, bitta Command qo’shadi.
   Mavjud hist() buyruqlari bilan ikki marta yozilmaydi: ular chaqirilgach asos holat yangilanadi.
   Geometriya nusxalari faqat atribut versiyasi o’zgarganda olinadi (umumiy kesh), 1.5 mln uchdan kattasi nusxalanmaydi. */
(function(){
'use strict';
if(!window.CMD||typeof root==='undefined')return;
const MAXV=1500000,ATTRS=['position','normal','uv','color'];
let AID=0;const aid=a=>a._aid||(a._aid=++AID);
const acache=new WeakMap(); /* attribute → {v, data} */
let base=null,busy=false,timer=0;
const hex=c=>c&&c.getHex?c.getHex():0;
const MP=['opacity','transparent','roughness','metalness','side','wireframe','alphaTest','vertexColors','depthWrite','visible','name'];
const skip=o=>o===root||o.isBone||(o.userData&&o.userData.grp)||o.isLight||o.isCamera||o.isHelper;
function attrCopy(a){
 if(!a||!a.array||a.count>MAXV)return null;
 const c=acache.get(a);if(c&&c.v===a.version&&c.n===a.array.length)return c;
 const n={v:a.version,n:a.array.length,data:a.array.slice()};acache.set(a,n);return n}
function matState(m){
 const s={m,map:m.map||null,color:hex(m.color),emissive:hex(m.emissive),sig:''};
 MP.forEach(k=>s[k]=m[k]);
 s.sig=[s.color,s.emissive,s.opacity,s.transparent,s.roughness,s.metalness,s.side,s.wireframe,s.alphaTest,s.vertexColors,s.depthWrite,s.name,m.map?m.map.uuid:'',m.uuid].join('|');
 return s}
function snap(){
 const nodes=[],idx=new Map();let sig='';
 root.traverse(o=>{if(skip(o))return;
  const p=o.parent,r={o,p,i:p?p.children.indexOf(o):0,name:o.name,vis:o.visible,pos:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),ud:o.userData&&o.userData.dummy};
  sig+=o.uuid+'>'+(p?p.uuid:'')+':'+r.i+'|'+o.name+'|'+(o.visible?1:0)+'|'+r.pos.x.toFixed(5)+','+r.pos.y.toFixed(5)+','+r.pos.z.toFixed(5)+'|'+r.q.x.toFixed(5)+','+r.q.y.toFixed(5)+','+r.q.z.toFixed(5)+','+r.q.w.toFixed(5)+'|'+r.s.x.toFixed(5)+','+r.s.y.toFixed(5)+','+r.s.z.toFixed(5);
  if(o.isMesh&&o.geometry){const g=o.geometry;r.g=g;r.gs=g.groups.map(x=>({start:x.start,count:x.count,materialIndex:x.materialIndex}));r.at={};
   ATTRS.forEach(k=>{const a=g.getAttribute(k);if(a){r.at[k]={a,c:attrCopy(a)};sig+='|'+k+aid(a)+'.'+a.version}});
   if(g.index){r.ix={a:g.index,c:attrCopy(g.index)};sig+='|i'+g.index.version+':'+g.index.count}
   sig+='|g'+g.uuid+g.groups.length;
   r.mt=[].concat(o.material||[]).filter(Boolean).map(matState);r.mm=Array.isArray(o.material);r.mt.forEach(m=>sig+='|'+m.sig)}
  idx.set(o,nodes.length);nodes.push(r)});
 return{nodes,sig}}
function label(a,b){
 const A=new Set(a.nodes.map(n=>n.o)),B=new Set(b.nodes.map(n=>n.o));let add=0,del=0;B.forEach(o=>{if(!A.has(o))add++});A.forEach(o=>{if(!B.has(o))del++});
 if(add&&del)return'Obyektlarni almashtirish';if(add)return'Obyekt qo’shish ('+add+')';if(del)return'Obyekt o’chirish ('+del+')';
 const mb=new Map(a.nodes.map(n=>[n.o,n]));let tr=0,ge=0,ma=0,nm=0;
 b.nodes.forEach(n=>{const o=mb.get(n.o);if(!o)return;if(o.name!==n.name)nm++;if(o.pos.distanceTo(n.pos)>1e-6||o.q.angleTo(n.q)>1e-6||o.s.distanceTo(n.s)>1e-6)tr++;
  if(o.g!==n.g||ATTRS.some(k=>(o.at&&o.at[k]&&aid(o.at[k].a))!==(n.at&&n.at[k]&&aid(n.at[k].a))||(o.at&&o.at[k]&&o.at[k].c)!==(n.at&&n.at[k]&&n.at[k].c))||(o.ix&&o.ix.c)!==(n.ix&&n.ix.c))ge++;
  if((o.mt||[]).map(m=>m.sig).join()!==(n.mt||[]).map(m=>m.sig).join())ma++});
 return ge?'Shakl o’zgarishi':ma?'Material o’zgarishi':tr?'Ko’chirish / aylantirish':nm?'Nomini o’zgartirish':'Amal'}
function restore(S){
 busy=true;
 try{
  const keep=new Set(S.nodes.map(n=>n.o));
  /* 1) ota-ona va tartib */
  S.nodes.forEach(r=>{if(r.p&&r.o.parent!==r.p)r.p.add(r.o)});
  const byP=new Map();S.nodes.forEach(r=>{if(!r.p)return;(byP.get(r.p)||byP.set(r.p,[]).get(r.p)).push(r)});
  byP.forEach((rs,p)=>{rs.sort((a,b)=>a.i-b.i);const set=new Set(rs.map(r=>r.o));const others=p.children.filter(c=>!set.has(c));
   const out=others.slice();rs.forEach(r=>{out.splice(Math.min(r.i,out.length),0,r.o)});p.children.length=0;out.forEach(c=>p.children.push(c))});
  /* 2) tarixda bo’lmagan (keyin qo’shilgan) obyektlarni olib tashlash */
  const extra=[];root.traverse(o=>{if(!skip(o)&&!keep.has(o))extra.push(o)});extra.forEach(o=>{if(o.parent)o.parent.remove(o)});
  /* 3) xossalar */
  S.nodes.forEach(r=>{const o=r.o;o.name=r.name;o.visible=r.vis;o.position.copy(r.pos);o.quaternion.copy(r.q);o.scale.copy(r.s);
   if(r.g){if(o.geometry!==r.g)o.geometry=r.g;const g=r.g;
    ATTRS.forEach(k=>{const e=r.at[k];if(!e){return}if(g.getAttribute(k)!==e.a)g.setAttribute(k,e.a);
     if(e.c&&(e.a.version!==e.c.v||e.a.array.length!==e.c.n)){if(e.a.array.length===e.c.n)e.a.array.set(e.c.data);e.a.needsUpdate=true;e.c.v=e.a.version}});
    if(r.ix){if(g.index!==r.ix.a)g.setIndex(r.ix.a);const e=r.ix;if(e.c&&(e.a.version!==e.c.v||e.a.array.length!==e.c.n)){if(e.a.array.length===e.c.n)e.a.array.set(e.c.data);e.a.needsUpdate=true;e.c.v=e.a.version}}
    g.groups.length=0;r.gs.forEach(x=>g.addGroup(x.start,x.count,x.materialIndex));
    try{g.computeBoundingBox();g.computeBoundingSphere()}catch(e){}
    const ms=r.mt.map(s=>{const m=s.m;MP.forEach(k=>{try{m[k]=s[k]}catch(e){}});if(m.color&&m.color.setHex)m.color.setHex(s.color);if(m.emissive&&m.emissive.setHex)m.emissive.setHex(s.emissive);m.map=s.map;m.needsUpdate=true;return m});
    if(ms.length)o.material=r.mm?ms:ms[0]}});
  root.updateMatrixWorld(true);
 }finally{busy=false}}
function rebase(){if(busy)return;try{base=snap()}catch(e){}}
function commit(){
 timer=0;if(busy||document.hidden)return;
 if(typeof play!=='undefined'&&play)return;
 if(typeof tc!=='undefined'&&tc.dragging)return;
 let now;try{now=snap()}catch(e){return}
 if(!base){base=now;return}
 if(now.sig===base.sig)return;
 const before=base,lb=label(before,now);base=now;
 busy=true;try{
  CMD.register(()=>{restore(before);base=snap();try{refresh()}catch(e){}},()=>{restore(now);base=snap();try{refresh()}catch(e){}},lb)
 }finally{busy=false}
 try{if(typeof toast==='function'&&0)toast(lb)}catch(e){}}
const trig=()=>{if(busy)return;clearTimeout(timer);timer=setTimeout(commit,260)};
['pointerup','keyup','change','drop','click'].forEach(ev=>addEventListener(ev,trig,true));
/* refresh() — ko’p amaldan keyin chaqiriladi */
const r0=window.refresh;if(typeof r0==='function')window.refresh=function(){const x=r0.apply(this,arguments);trig();return x};
/* mavjud buyruqlardan keyin asosni yangilash (ikki marta yozilmasligi uchun) */
['register','execute','undo','redo','clear'].forEach(k=>{const f=CMD[k];if(typeof f!=='function')return;
 CMD[k]=function(){const r=f.apply(this,arguments);if(!busy){rebase();setTimeout(rebase,0)}return r}});
if(CMD.manager&&CMD.manager.maxHistory<150)CMD.manager.maxHistory=150;
rebase();
window.AUTOHIST={snap,restore,commit,rebase,get base(){return base}};
})();
