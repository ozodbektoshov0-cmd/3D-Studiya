/* ---- YTD yozish (GTA V teksturalar lug’ati, RSC7 v13) (v0.0.73) ----
   Namuna YTD fayllar (adder/felon/oracle/premier/onixsfx) tuzilmasiga mos: tizim qismida TXD sarlavhasi, xesh ro’yxati
   (o’sish tartibida), tekstura pointerlari, 0x90 baytli tekstura yozuvlari va nomlar; grafika qismida piksel ma’lumoti.
   Kodlash: DXT1 (shaffofsiz) yoki DXT5 (shaffof), to’liq mipmap zanjiri (1×1 gacha). Rang kodlagichi: PCA o’qi bo’yicha
   so’nggi nuqtalar + eng kichik kvadratlar bilan aniqlashtirish — oddiy min/max usulidan ancha toza. */
(function(){
'use strict';
const R=window.RSC7;
const p2=n=>Math.max(4,2**Math.round(Math.log2(Math.max(1,n))));
/* ---------- RGBA ni o’zgartirish (toza JS, brauzersiz ham ishlaydi) ---------- */
function scaleRGBA(src,w,h,nw,nh){
 if(w==nw&&h==nh)return src;const o=new Uint8ClampedArray(nw*nh*4);
 if(nw<=w&&nh<=h){ /* kichraytirish: maydon bo’yicha o’rtacha (alfa bilan vaznlangan, qirrada qora hoshiya bo’lmaydi) */
  for(let y=0;y<nh;y++){const y0=y*h/nh,y1=(y+1)*h/nh;
   for(let x=0;x<nw;x++){const x0=x*w/nw,x1=(x+1)*w/nw;let r=0,g=0,b=0,a=0,ws=0;
    for(let yy=Math.floor(y0);yy<Math.ceil(y1);yy++){const wy=Math.min(yy+1,y1)-Math.max(yy,y0);
     for(let xx=Math.floor(x0);xx<Math.ceil(x1);xx++){const wx=Math.min(xx+1,x1)-Math.max(xx,x0),k=(yy*w+xx)*4,ww=wx*wy,aa=src[k+3]*ww;
      r+=src[k]*aa;g+=src[k+1]*aa;b+=src[k+2]*aa;a+=aa;ws+=ww}}
    const q=(y*nw+x)*4;if(a>0){o[q]=r/a;o[q+1]=g/a;o[q+2]=b/a}o[q+3]=ws?a/ws:0}}
  return o}
 for(let y=0;y<nh;y++){const fy=Math.max(0,Math.min(h-1,(y+.5)*h/nh-.5)),y0=Math.floor(fy),y1=Math.min(h-1,y0+1),ty=fy-y0;
  for(let x=0;x<nw;x++){const fx=Math.max(0,Math.min(w-1,(x+.5)*w/nw-.5)),x0=Math.floor(fx),x1=Math.min(w-1,x0+1),tx=fx-x0,q=(y*nw+x)*4;
   for(let c=0;c<4;c++){const a=src[(y0*w+x0)*4+c],b=src[(y0*w+x1)*4+c],d=src[(y1*w+x0)*4+c],e=src[(y1*w+x1)*4+c];
    o[q+c]=(a*(1-tx)+b*tx)*(1-ty)+(d*(1-tx)+e*tx)*ty}}}
 return o}
const mip=(src,w,h)=>scaleRGBA(src,w,h,Math.max(1,w>>1),Math.max(1,h>>1));
/* ---------- DXT kodlagich ---------- */
const e565=(r,g,b)=>(Math.round(Math.max(0,Math.min(255,r))*31/255)<<11)|(Math.round(Math.max(0,Math.min(255,g))*63/255)<<5)|Math.round(Math.max(0,Math.min(255,b))*31/255);
const d565=c=>[(c>>11&31)*255/31,(c>>5&63)*255/63,(c&31)*255/31];
/* 16 ta piksel (RGB, 3×16 Float64) → 8 bayt blok */
const bp=new Float64Array(48);
function colorBlock(px,out,o){
 let mr=0,mg=0,mb=0;for(let i=0;i<16;i++){mr+=px[i*3];mg+=px[i*3+1];mb+=px[i*3+2]}mr/=16;mg/=16;mb/=16;
 let cxx=0,cxy=0,cxz=0,cyy=0,cyz=0,czz=0;
 for(let i=0;i<16;i++){const r=px[i*3]-mr,g=px[i*3+1]-mg,b=px[i*3+2]-mb;cxx+=r*r;cxy+=r*g;cxz+=r*b;cyy+=g*g;cyz+=g*b;czz+=b*b}
 if(cxx+cyy+czz<1e-3){const c=e565(mr,mg,mb);out[o]=c&255;out[o+1]=c>>8;out[o+2]=c&255;out[o+3]=c>>8;out[o+4]=out[o+5]=out[o+6]=out[o+7]=0;return}
 let vx=cxx+cxy+cxz,vy=cxy+cyy+cyz,vz=cxz+cyz+czz;
 for(let it=0;it<6;it++){const x=cxx*vx+cxy*vy+cxz*vz,y=cxy*vx+cyy*vy+cyz*vz,z=cxz*vx+cyz*vy+czz*vz,m=Math.max(Math.abs(x),Math.abs(y),Math.abs(z))||1;vx=x/m;vy=y/m;vz=z/m}
 const vl=Math.hypot(vx,vy,vz)||1;vx/=vl;vy/=vl;vz/=vl;
 let tmin=1e9,tmax=-1e9;
 for(let i=0;i<16;i++){const t=(px[i*3]-mr)*vx+(px[i*3+1]-mg)*vy+(px[i*3+2]-mb)*vz;if(t<tmin)tmin=t;if(t>tmax)tmax=t}
 /* aniqlashtirish: indekslarni topib, eng kichik kvadratlar bilan so’nggi nuqtalarni yangilash */
 let c0=e565(mr+vx*tmax,mg+vy*tmax,mb+vz*tmax),c1=e565(mr+vx*tmin,mg+vy*tmin,mb+vz*tmin),bestErr=1e18,bestC0=c0,bestC1=c1,bestIdx=0;
 for(let pass=0;pass<3;pass++){
  if(c0<c1){const t=c0;c0=c1;c1=t}
  const A=d565(c0),B=d565(c1),pal=[A,B,[(2*A[0]+B[0])/3,(2*A[1]+B[1])/3,(2*A[2]+B[2])/3],[(A[0]+2*B[0])/3,(A[1]+2*B[1])/3,(A[2]+2*B[2])/3]];
  let idx=0,err=0;const ix=new Array(16);
  if(c0==c1){for(let i=0;i<16;i++){const d=(px[i*3]-A[0])**2+(px[i*3+1]-A[1])**2+(px[i*3+2]-A[2])**2;err+=d;ix[i]=0}}
  else for(let i=0;i<16;i++){let bi=0,bd=1e18;for(let j=0;j<4;j++){const q=pal[j],d=(px[i*3]-q[0])**2+(px[i*3+1]-q[1])**2+(px[i*3+2]-q[2])**2;if(d<bd){bd=d;bi=j}}ix[i]=bi;err+=bd;idx|=bi<<(2*i)}
  if(err<bestErr){bestErr=err;bestC0=c0;bestC1=c1;bestIdx=idx>>>0}
  if(c0==c1||err<1)break;
  /* LSQ: p_i ≈ a_i·A + b_i·B, a=w_i/3 ... (indeks 0:1, 1:0, 2:2/3, 3:1/3 — A ning ulushi) */
  const W=[1,0,2/3,1/3];let aa=0,bb=0,ab=0,ar=0,ag=0,ab2=0,br=0,bg=0,bb2=0;
  for(let i=0;i<16;i++){const a=W[ix[i]],b=1-a;aa+=a*a;bb+=b*b;ab+=a*b;ar+=a*px[i*3];ag+=a*px[i*3+1];ab2+=a*px[i*3+2];br+=b*px[i*3];bg+=b*px[i*3+1];bb2+=b*px[i*3+2]}
  const det=aa*bb-ab*ab;if(Math.abs(det)<1e-6)break;
  const nA=[(ar*bb-br*ab)/det,(ag*bb-bg*ab)/det,(ab2*bb-bb2*ab)/det],nB=[(br*aa-ar*ab)/det,(bg*aa-ag*ab)/det,(bb2*aa-ab2*ab)/det];
  c0=e565(nA[0],nA[1],nA[2]);c1=e565(nB[0],nB[1],nB[2])}
 out[o]=bestC0&255;out[o+1]=bestC0>>8;out[o+2]=bestC1&255;out[o+3]=bestC1>>8;
 out[o+4]=bestIdx&255;out[o+5]=bestIdx>>8&255;out[o+6]=bestIdx>>16&255;out[o+7]=bestIdx>>>24}
function alphaBlock(al,out,o){
 let mn=255,mx=0;for(let i=0;i<16;i++){if(al[i]<mn)mn=al[i];if(al[i]>mx)mx=al[i]}
 const a0=Math.round(mx),a1=Math.round(mn);out[o]=a0;out[o+1]=a1;
 if(a0==a1){for(let i=2;i<8;i++)out[o+i]=0;return}
 const pal=[a0,a1];for(let k=1;k<=6;k++)pal.push(((7-k)*a0+k*a1)/7);
 let lo=0n;for(let i=0;i<16;i++){let bi=0,bd=1e9;for(let j=0;j<8;j++){const d=Math.abs(al[i]-pal[j]);if(d<bd){bd=d;bi=j}}lo|=BigInt(bi)<<BigInt(3*i)}
 for(let i=0;i<6;i++)out[o+2+i]=Number((lo>>BigInt(8*i))&255n)}
/* bir daraja: RGBA (w×h) → DXT baytlari */
function encodeLevel(d,w,h,alpha){
 const bw=Math.max(1,w+3>>2),bh=Math.max(1,h+3>>2),bs=alpha?16:8,out=new Uint8Array(bw*bh*bs),al=new Float64Array(16);let p=0;
 for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){
  for(let i=0;i<16;i++){const x=Math.min(w-1,bx*4+(i&3)),y=Math.min(h-1,by*4+(i>>2)),k=(y*w+x)*4;bp[i*3]=d[k];bp[i*3+1]=d[k+1];bp[i*3+2]=d[k+2];al[i]=d[k+3]}
  if(alpha){alphaBlock(al,out,p);p+=8}
  colorBlock(bp,out,p);p+=8}
 return out}
/* ---------- YTD qurish ----------
   list: [{name, w, h, rgba(Uint8ClampedArray), alpha?}] → Uint8Array (.ytd fayl) */
const FMT={dxt1:0x31545844,dxt5:0x35545844};
async function build(list,opt){
 opt=opt||{};const maxT=opt.max||1024,tick=opt.tick||(()=>0);
 const seen=new Set(),T=[];
 for(const t of list){const nm=String(t.name||'tex').replace(/[^\w.-]/g,'_').slice(0,63)||'tex';if(seen.has(nm.toLowerCase()))continue;seen.add(nm.toLowerCase());
  await tick(nm);
  let W=p2(t.w),H=p2(t.h);while(W>maxT||H>maxT){W>>=1;H>>=1}W=Math.max(4,W);H=Math.max(4,H);
  let al=t.alpha;if(al==null){al=false;for(let i=3;i<t.rgba.length;i+=4)if(t.rgba[i]<250){al=true;break}}
  let cur=scaleRGBA(t.rgba,t.w,t.h,W,H),w=W,h=H;const lv=Math.floor(Math.log2(Math.max(W,H)))+1,parts=[];let size=0;
  for(let l=0;l<lv;l++){const b=encodeLevel(cur,w,h,al);parts.push(b);size+=b.length;if(l<lv-1){cur=mip(cur,w,h);w=Math.max(1,w>>1);h=Math.max(1,h>>1)}}
  T.push({name:nm,hash:R.joaat(nm),w:W,h:H,lv,al,parts,size});
  if(opt.sleep)await new Promise(r=>setTimeout(r))}
 if(!T.length)throw Error('YTD: tekstura yo’q');
 T.sort((a,b)=>a.hash-b.hash);const n=T.length;
 /* tizim qismi */
 const names=T.map(t=>t.name),nmBytes=names.map(s=>s.length+1);
 let o=0;const A=(sz,al)=>{o=Math.ceil(o/(al||16))*(al||16);const p=o;o+=sz;return p};
 const oTxd=A(0x40),oMap=A(0x10),oHash=A(n*4),oPtr=A(n*8),oTex=T.map(()=>A(0x90)),oNm=names.map((s,i)=>A(nmBytes[i],4));
 const sysUsed=Math.ceil(o/16)*16,sp=R.planPages(Math.max(sysUsed,0x2000),0x2000);
 /* grafika qismi: kattalikdan kelib chiqib sahifa tanlash, so’ng bloklarni joylash */
 const bigBlk=T.reduce((m,t)=>Math.max(m,Math.ceil(t.size/0x1000)*0x1000),0x1000);
 let est=T.reduce((s,t)=>s+Math.ceil(t.size/0x1000)*0x1000,0),gp,pos;
 for(let tr=0;tr<8;tr++){gp=R.planPages(est,bigBlk);const pk=new R.Packer(gp.pageSize);pos=T.map(t=>pk.place(Math.ceil(t.size/0x1000)*0x1000,0x1000));if(pk.end<=gp.cap)break;est=pk.end+gp.pageSize}
 const sys=new Uint8Array(sp.cap),gfx=new Uint8Array(gp.cap),dv=new DataView(sys.buffer);
 const P5=x=>(0x50000000+x)>>>0,P6=x=>(0x60000000+x)>>>0;
 dv.setUint32(oTxd,0x40571500,true);dv.setUint32(oTxd+4,1,true);dv.setUint32(oTxd+8,P5(oMap),true);dv.setUint32(oTxd+0x18,1,true);
 dv.setUint32(oTxd+0x20,P5(oHash),true);dv.setUint16(oTxd+0x28,n,true);dv.setUint16(oTxd+0x2a,n,true);
 dv.setUint32(oTxd+0x30,P5(oPtr),true);dv.setUint16(oTxd+0x38,n,true);dv.setUint16(oTxd+0x3a,n,true);
 sys[oMap+8]=sp.count&255;sys[oMap+9]=gp.count&255;
 T.forEach((t,i)=>{
  dv.setUint32(oHash+i*4,t.hash,true);dv.setUint32(oPtr+i*8,P5(oTex[i]),true);
  for(let k=0;k<names[i].length;k++)sys[oNm[i]+k]=names[i].charCodeAt(k);
  const q=oTex[i],stride=t.al?t.w:Math.max(1,t.w>>1);
  dv.setUint32(q,0xb6f0ee97,true);dv.setUint32(q+0x28,P5(oNm[i]),true);dv.setUint32(q+0x30,0x00800001,true);
  dv.setUint32(q+0x40,(0x20000000|Math.ceil(t.size/0x1000)*0x1000|1)>>>0,true);
  dv.setUint16(q+0x50,t.w,true);dv.setUint16(q+0x52,t.h,true);dv.setUint16(q+0x54,1,true);dv.setUint16(q+0x56,stride,true);
  dv.setUint32(q+0x58,t.al?FMT.dxt5:FMT.dxt1,true);sys[q+0x5d]=t.lv;dv.setUint32(q+0x70,P6(pos[i]),true);
  let p=pos[i];for(const b of t.parts){gfx.set(b,p);p+=b.length}});
 return R.pack(13,sys,sp.flags,gfx,gp.flags,opt.level);
}
/* ---------- sahnadan teksturalarni yig’ish (brauzer) ---------- */
const isFlat=m=>!(m.userData&&m.userData.tex)&&!(m.map&&m.map.image&&m.map.image.width);
const hex2=c=>{const h=n=>Math.round(Math.max(0,Math.min(1,n))*255).toString(16).padStart(2,'0');return h(c.r)+h(c.g)+h(c.b)};
/* har materialga tekstura nomi beradi (m.userData.v5tex): teksturali → o’z nomi, tekis rangli → col_rrggbb */
function v5Names(){
 try{ensureTexNames()}catch(e){}
 const out=new Map();
 meshes().forEach(o=>{if(!o.visible||o.userData.dummy)return;mats(o).forEach(m=>{if(out.has(m))return;
  const t=m.userData&&m.userData.tex||(m.map&&m.map.name)||'';
  const nm=t&&!isFlat(m)||(t&&tex[String(t).toLowerCase()])?String(t).replace(/[^\w.-]/g,'_').slice(0,63):'col_'+hex2(m.color||{r:.7,g:.7,b:.7});
  m.userData.v5tex=nm;out.set(m,nm)})});
 return out}
function collect(){
 const names=v5Names(),seen=new Map(),res=[];
 const cvs=document.createElement('canvas'),cx=cvs.getContext('2d',{willReadFrequently:true});
 const grab=im=>{const w=im.naturalWidth||im.videoWidth||im.width,h=im.naturalHeight||im.videoHeight||im.height;if(!w||!h)return null;cvs.width=w;cvs.height=h;cx.clearRect(0,0,w,h);cx.drawImage(im,0,0);return{w,h,rgba:cx.getImageData(0,0,w,h).data}};
 names.forEach((nm,m)=>{const key=nm.toLowerCase();if(seen.has(key))return;
  let im=m.map&&m.map.image&&m.map.image.width?m.map.image:null;if(!im){const t=tex[key];if(t&&t.image&&t.image.width)im=t.image}
  let g=im?grab(im):null;
  if(!g){const c=m.color||{r:.7,g:.7,b:.7},d=new Uint8ClampedArray(16*16*4);for(let i=0;i<256;i++){d[i*4]=c.r*255;d[i*4+1]=c.g*255;d[i*4+2]=c.b*255;d[i*4+3]=255}g={w:16,h:16,rgba:d}}
  seen.set(key,1);res.push({name:nm,w:g.w,h:g.h,rgba:new Uint8ClampedArray(g.rgba)})});
 return res}
async function out(opt){
 const list=collect();if(!list.length)throw Error('Tekstura yo’q');
 const sel=typeof document!='undefined'&&document.querySelector('#txm');
 return build(list,Object.assign({max:sel?+sel.value||1024:1024,sleep:true,tick:n=>{try{toast('YTD: '+n+'…')}catch(e){}}},opt||{}))}
window.YTDW={build,collect,scaleRGBA,encodeLevel,v5Names};
window.ytdOutV2=out;
})();
