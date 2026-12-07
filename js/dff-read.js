/* ---- DFF (RenderWare) o’qish ---- */
function dff(b){
 const v=new DataView(b);
 const LEN=b.byteLength,
 /* chunk ro’yxati: fayl uzunligidan chiqib ketmaydi (kesilgan/buzuq fayllarda DataView xatosi o’rniga tushunarli xabar) */
 K=(p,e)=>{const r=[];e=Math.min(e,LEN);while(p+12<=e){const s=v.getUint32(p+4,true);r.push([v.getUint32(p,true),p+12,Math.min(s,Math.max(0,e-p-12))]);p+=12+s}return r};
 const TRUNC=LEN>=12&&v.getUint32(4,true)+12>LEN;   // sarlavhada ko’rsatilgan hajm haqiqiy fayldan katta
 const str=(p,n)=>{let s='';for(let i=0;i<n&&v.getUint8(p+i);i++)s+=String.fromCharCode(v.getUint8(p+i));return s};
 const f4=p=>v.getFloat32(p,true);
 const hx=(p,n)=>{let h='';for(let i=0;i<n;i++)h+=(v.getUint8(p+i)+256).toString(16).slice(1);return h};
 function G(d,e){
  let ver=v.getUint32(d-4,true);if(ver&0xFFFF0000)ver=((ver>>>14)&0x3FF00)+((ver>>>16)&0x3F)+0x30000;
  const ch=K(d,e);let q=ch[0][1];
  const fl=v.getUint32(q,true),nt=v.getUint32(q+4,true),nv=v.getUint32(q+8,true);q+=16;if(ver<0x34000)q+=12;
  const NATIVE=!!(fl&0x01000000);let uv,tri=[],pos,nor;
  if(NATIVE){
   /* PS2 native: ‘0x510’ ichida bitta vertex havzasi (pos f32x3, UV s16x2, [rang RGBA8], [normal s8x3+pad]); uchburchaklar BinMesh (0x50E) tristrip ro’yxatidan */
   const gx0=ch.find(c=>c[0]==3);if(!gx0)throw Error('PS2 DFF: native ma’lumot topilmadi'+(TRUNC?' (fayl kesilgan)':''));
   const ge=K(gx0[1],gx0[1]+gx0[2]),nd=ge.find(c=>c[0]==0x510),bm=ge.find(c=>c[0]==0x50E);
   if(!nd||!bm||nd[1]+nd[2]>LEN)throw Error('PS2 DFF: geometriya to’liq emas (fayl kesilgan)');
   if(ge.some(c=>c[0]==0x116))throw Error('PS2 DFF: skinli (ped) native geometriya hozircha qo’llanmaydi');
   const nu2=Math.min(1,(fl>>>16)&255),hasC=!!(fl&8),hasN=!!(fl&0x10),stride=12+nu2*4+(hasC?4:0)+(hasN?4:0),o0=nd[1]+76;   /* 2-chi UV to’plami alohida massivda — o’qilmaydi */
   if(o0+nv*stride>nd[1]+nd[2])throw Error('PS2 DFF: noma’lum vertex tuzilishi (stride '+stride+', vertex '+nv+', ma’lumot '+nd[2]+' bayt)');
   pos=new Float32Array(nv*3);nor=hasN?new Float32Array(nv*3):null;uv=nu2?new Float32Array(nv*2):null;let col=hasC?new Float32Array(nv*3):null;
   for(let i=0;i<nv;i++){let r=o0+i*stride;pos[i*3]=f4(r);pos[i*3+1]=f4(r+4);pos[i*3+2]=f4(r+8);r+=12;
    if(nu2){if(uv){uv[i*2]=v.getInt16(r,true)/512;uv[i*2+1]=1-v.getInt16(r+2,true)/512}r+=4}
    if(hasC)r+=4;
    if(hasN){nor[i*3]=v.getInt8(r)/127;nor[i*3+1]=v.getInt8(r+1)/127;nor[i*3+2]=v.getInt8(r+2)/127}}
   let r=bm[1]+12;const nm=v.getUint32(bm[1]+4,true);
   for(let k=0;k<nm;k++){const n=v.getUint32(r,true),mt=v.getUint32(r+4,true);r+=8;const ix=[];for(let i=0;i<n;i++,r+=2)ix.push(v.getUint16(r,true));
    const T=tri[mt]=tri[mt]||[];for(let i=2;i<n;i++){const a=ix[i-2],b2=ix[i-1],c2=ix[i];if(a==b2||b2==c2||a==c2)continue;if(i&1)T.push(b2,a,c2);else T.push(a,b2,c2)}}
  }else{
  const nu=((fl>>>16)&255)||(fl&4?1:fl&0x80?2:0);if(fl&8)q+=nv*4;
  uv=nu?new Float32Array(nv*2):null;
  for(let k=0;k<nu;k++)for(let i=0;i<nv;i++,q+=8)if(!k){uv[i*2]=f4(q);uv[i*2+1]=1-f4(q+4)}
  for(let i=0;i<nt;i++,q+=8){const m=v.getUint16(q+4,true);(tri[m]=tri[m]||[]).push(v.getUint16(q+2,true),v.getUint16(q,true),v.getUint16(q+6,true))}
  q+=16;const hv=v.getUint32(q,true),hn=v.getUint32(q+4,true);q+=8;
  pos=new Float32Array(nv*3);nor=hn?new Float32Array(nv*3):null;
  if(hv)for(let i=0;i<nv*3;i++)pos[i]=f4(q+i*4);q+=hv*nv*12;
  if(hn)for(let i=0;i<nv*3;i++)nor[i]=f4(q+i*4);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  if(nor)g.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  let idx=[];tri.forEach((t,m)=>{if(t){g.addGroup(idx.length,t.length,m);idx=idx.concat(t)}});
  g.setIndex(idx);if(!nor)g.computeVertexNormals();
  const mats=[],ml=ch.find(c=>c[0]==8);
  if(ml)K(ml[1],ml[1]+ml[2]).filter(c=>c[0]==7).forEach(c=>{
   const x=c[1]+12,m=new THREE.MeshStandardMaterial({color:new THREE.Color(v.getUint8(x+4)/255,v.getUint8(x+5)/255,v.getUint8(x+6)/255),side:2});
   /* Asl RGBA va material kengaytmasi (matfx/specular/reflection) saqlanadi: TXD qo’llanganda rang oqqa almashadi, eksportda esa asl qaytariladi */
   m.userData.rwCol=[v.getUint8(x+4),v.getUint8(x+5),v.getUint8(x+6),v.getUint8(x+7)];m.userData.rwSurf=[f4(x+16),f4(x+20),f4(x+24)];
   const mx=K(c[1],c[1]+c[2]).find(z=>z[0]==3&&z[2]>0);
   if(mx){let h='';for(let i=0;i<mx[2];i++)h+=(v.getUint8(mx[1]+i)+256).toString(16).slice(1);m.userData.rwExt=h}
   const tx=K(c[1],c[1]+c[2]).find(z=>z[0]==6);
   if(tx){const s=K(tx[1],tx[1]+tx[2]).find(z=>z[0]==2);if(s)m.name=m.userData.tex=str(s[1],s[2])}mats.push(m)});
  /* Skin (peds), kichik kengaytmalar: eksportda qaytarish uchun saqlanadi (uch tartibi o’zgarmasa). BinMesh (0x50E) bor-yo’qligi (rwBin) ham eslab qolinadi — eksportda shu tuzilish saqlansin */
  const ud={};const gx=ch.find(c=>c[0]==3);
  if(gx)K(gx[1],gx[1]+gx[2]).forEach(z=>{if(z[0]==0x116){ud.rwSkin=hx(z[1],z[2]);ud.rwSkinNv=nv}else if(z[0]==0x50E)ud.rwBin=1;else if(z[2]<=16)(ud.rwGeoExt=ud.rwGeoExt||[]).push([z[0],hx(z[1],z[2])])});
  return[g,mats.length?mats:[new THREE.MeshStandardMaterial({color:0xb0b8c4,side:2})],ud];
 }
 const top=K(0,b.byteLength).find(c=>c[0]==0x10);if(!top)throw Error('Bu DFF fayl emas');
 const need=[0x0E,0x1A];
 const cl=K(top[1],top[1]+top[2]),fl=cl.find(c=>c[0]==0x0E),gl=cl.find(c=>c[0]==0x1A);
 if(!fl||!gl)throw Error('DFF ichida kadrlar yoki geometriya topilmadi'+(TRUNC?' (fayl kesilgan)':''));
 const fch=K(fl[1],fl[1]+fl[2]),n=v.getUint32(fch[0][1],true),base=fch[0][1]+4;
 const fext=fch.slice(1).map(c=>K(c[1],c[1]+c[2])),names=fext.map(a=>{const z=a.find(y=>y[0]==0x253F2FE);return z?str(z[1],z[2]):''});
 const F=[],par=[];
 for(let i=0;i<n;i++){const p=base+i*56,o=new THREE.Object3D(),r=j=>new THREE.Vector3(f4(p+j*12),f4(p+j*12+4),f4(p+j*12+8));
  o.name=names[i]||'frame'+i;o.userData.dffFrame=1;o.userData.dffIdx=i;o.userData.dffFl=v.getUint32(p+52,true);if(!names[i])o.userData.dffNoName=1;
  const ha=fext[i]&&fext[i].find(y=>y[0]==0x11E);if(ha)o.userData.rwHAnim=hx(ha[1],ha[2]);o.applyMatrix4(new THREE.Matrix4().makeBasis(r(0),r(1),r(2)).setPosition(r(3)));F.push(o);par.push(v.getInt32(p+48,true))}
 const out=new THREE.Group();
 F.forEach((o,i)=>(par[i]>=0&&F[par[i]]?F[par[i]]:out).add(o));
 const geos=[];let lost=0;
 K(gl[1],gl[1]+gl[2]).filter(c=>c[0]==0xF).forEach(c=>{try{geos.push(G(c[1],c[1]+c[2]))}catch(e){if(!(e&&e.name=='RangeError'))throw e;geos.push(null);lost++}});
 const declared=(()=>{try{return v.getUint32(K(gl[1],gl[1]+gl[2])[0][1],true)}catch(e){return geos.length}})();
 if(TRUNC||lost)lost+=Math.max(0,declared-geos.length);
 cl.filter(c=>c[0]==0x14).forEach(c=>{const s=c[1]+12,fi=v.getUint32(s,true),gi=v.getUint32(s+4,true);
  if(F[fi]&&geos[gi]){const m=new THREE.Mesh(geos[gi][0],geos[gi][1]);m.name=F[fi].name+'_mesh';Object.assign(m.userData,geos[gi][2]);
   m.userData.rwAtomFl=v.getUint32(s+8,true);const ax=K(c[1],c[1]+c[2]).find(z=>z[0]==3&&z[2]>0);if(ax)m.userData.rwAtomExt=hx(ax[1],ax[2]);F[fi].add(m)}});
 /* Kesilgan fayl: atomiklar (geometriya↔kadr bog’lanishi) yo’qolgan bo’lishi mumkin — saqlanib qolgan geometriyalar ildizga qo’yiladi */
 const used=new Set();F.forEach(o=>o.children.forEach(c=>c.isMesh&&used.add(c.geometry)));
 let rec=0;geos.forEach((g,i)=>{if(g&&!used.has(g[0])){const m=new THREE.Mesh(g[0],g[1]);m.name='tiklangan_'+i;Object.assign(m.userData,g[2]);F[0]?F[0].add(m):out.add(m);rec++}});
 if(TRUNC||lost)try{toast('DFF fayl kesilgan: '+(geos.length-lost>0?(geos.length-(lost-Math.max(0,declared-geos.length)))+' ta geometriya o’qildi':'geometriya o’qilmadi')+', '+Math.max(lost,declared-geos.filter(Boolean).length)+' tasi yo’qolgan. Faylni to’liq qayta nusxalang.')}catch(e){}
 F.forEach((o,i)=>{if(i&&!o.children.some(c=>c.isMesh))o.add(mkDummy(o.name))});
 out.rotation.x=-Math.PI/2;const w=new THREE.Group();w.add(out);return w;
}
