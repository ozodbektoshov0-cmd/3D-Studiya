/* ---- RSC7 (GTA V) yozish uchun umumiy yordamchilar (v0.0.73) ----
   • joaat — GTA V nom xeshi (kichik harfga o’tkaziladi)
   • sahifa bayroqlari: o’qish (decodeFlags) va yangi resurs uchun tanlash (planPages)
   • Packer — bloklarni sahifa chegarasidan chiqarmasdan joylash
   • pack — 16 bayt RSC7 sarlavha + raw-deflate (tizim + grafika qismlari)
   Resurs pointerlari: 0x5xxxxxxx — tizim (virtual) qism, 0x6xxxxxxx — grafika (physical) qism. */
(function(){
'use strict';
const joaat=s=>{s=String(s).toLowerCase();let h=0;for(let i=0;i<s.length;i++){h=(h+s.charCodeAt(i))>>>0;h=(h+(h<<10))>>>0;h=(h^(h>>>6))>>>0}
 h=(h+(h<<3))>>>0;h=(h^(h>>>11))>>>0;h=(h+(h<<15))>>>0;return h>>>0};
/* [bit, eng ko’p son, birlik]: sahifa o’lchami = birlik × base, base = 0x200 << (bayroq & 15) */
const CL=[[27,1,1],[26,1,2],[25,1,4],[24,1,8],[17,127,16],[11,63,32],[7,15,64],[5,3,128],[4,1,256]];
function decodeFlags(f){
 const base=0x200<<(f&15),cls=[];
 for(const[sh,mx,u]of CL){const n=(f>>>sh)&mx;if(n)cls.push({units:u,n,size:u*base,shift:sh,max:mx})}
 cls.sort((a,b)=>b.units-a.units);
 const pages=[];let off=0;for(const c of cls)for(let i=0;i<c.n;i++){pages.push({start:off,size:c.size});off+=c.size}
 return{base,cls,pages,total:off}}
const mkFlags=(shift,counts)=>{let f=shift&15;for(const[sh,mx,u]of CL){const n=counts[u]||0;if(n>mx)return -1;f|=n<<sh}return f>>>0};
/* Bir xil o’lchamli sahifalardan iborat eng kichik sig’imni tanlash: maxBlock — eng katta blok */
function planPages(total,maxBlock){
 let best=null;
 for(let sh=0;sh<=15;sh++){const base=0x200<<sh;
  for(const[,mx,u]of CL){const P=u*base;if(P<maxBlock)continue;const n=Math.max(1,Math.ceil(total/P));if(n>mx)continue;
   const cap=n*P;if(!best||cap<best.cap||(cap==best.cap&&P>best.P))best={sh,u,n,P,cap}}}
 if(!best)throw Error('Resurs juda katta (sahifalarga sig’maydi)');
 const c={};c[best.u]=best.n;return{flags:mkFlags(best.sh,c),pageSize:best.P,count:best.n,cap:best.cap}}
/* Bloklarni ketma-ket joylash: blok sahifa chegarasidan chiqib ketsa, keyingi sahifaga o’tadi */
class Packer{
 constructor(pageSize){this.P=pageSize;this.pos=0;this.blocks=[]}
 place(size,align){align=align||16;let p=Math.ceil(this.pos/align)*align;
  if(size>this.P)throw Error('Blok sahifadan katta: '+size);
  if(Math.floor(p/this.P)!=Math.floor((p+size-1)/this.P))p=Math.ceil(p/this.P)*this.P;
  this.pos=p+size;return p}
 get end(){return this.pos}}
const U8=a=>a instanceof Uint8Array?a:new Uint8Array(a);
/* RSC7 qadoqlash: sysU8/gfxU8 — to’liq sig’im uzunligida (nol bilan to’ldirilgan) bo’lishi kerak */
function pack(ver,sysU8,sysFlags,gfxU8,gfxFlags,level){
 const all=new Uint8Array(sysU8.length+gfxU8.length);all.set(sysU8,0);all.set(gfxU8,sysU8.length);
 if(typeof fflate=='undefined')throw Error('fflate yuklanmagan');
 const z=fflate.deflateSync(all,{level:level||(all.length>2e7?5:7),mem:12}),h=new DataView(new ArrayBuffer(16));
 h.setUint32(0,0x37435352,true);h.setUint32(4,ver,true);
 h.setUint32(8,((sysFlags&0x0FFFFFFF)|((ver>>4&15)<<28))>>>0,true);h.setUint32(12,((gfxFlags&0x0FFFFFFF)|((ver&15)<<28))>>>0,true);
 const o=new Uint8Array(16+z.length);o.set(new Uint8Array(h.buffer),0);o.set(z,16);return o}
/* RSC7 faylini ochish (sinxron, fflate bilan): {ver,sysFlags,gfxFlags,sys,gfx,raw,skip} */
function unpack(buf){
 const u=U8(buf),d=new DataView(u.buffer,u.byteOffset,u.byteLength);
 if(d.getUint32(0,true)!=0x37435352)throw Error('Bu RSC7 resurs emas');
 const skip=d.getUint32(16,true)==0x37435352?32:16,sf=d.getUint32(8,true),gf=d.getUint32(12,true);
 const sys=decodeFlags(sf).total,gfx=decodeFlags(gf).total;
 let raw;for(const fn of[fflate.inflateSync,fflate.unzlibSync]){try{raw=fn(u.subarray(skip));break}catch(e){}}
 if(!raw)throw Error('RSC7 siqilgan ma’lumoti buzuq');
 return{ver:d.getUint32(4,true),sf,gf,sysSize:sys,gfxSize:gfx,raw,skip,sys:raw.subarray(0,sys),gfx:raw.subarray(sys,sys+gfx)}}
window.RSC7={joaat,decodeFlags,mkFlags,planPages,Packer,pack,unpack,CL};
})();
