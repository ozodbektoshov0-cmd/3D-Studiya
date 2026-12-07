/* ---- DFF yozish (GTA SA, 0x1803FFFF) ---- */
/* Material rangi (RGBA): DFF dan kelgan material TXD qo’llanganda oqqa o’zgaradi — asl rang (rwCol) qaytariladi.
   Chiroq/rang belgilari (masalan 255,175,0) shu rangga bog’liq, shuning uchun yo’qolmasligi shart.
   v0.0.86: (1) “oq” chegarasi 254 emas, 250 dan (bekor qilish/qayta tiklashdan keyin oq 253 ga tushib qolgan edi — endi getHex yaxlitlaydi,
   ammo eski holatlar ham to’g’ri tiklanadi); faqat TEKSTURALI materialda — teksturasizda foydalanuvchi tanlagan oq rang oq bo’lib yoziladi.
   (2) O’zgartirilgan rang (rang tanlagich/preset — color.set(hex) chiziqli saqlanadi) sRGB 0–255 ga o’girib yoziladi: ekranda ko’ringan rang shu;
   avval chiziqli qiymat to’g’ridan-to’g’ri yozilardi (#336699 → 8,34,81 bo’lib qolardi). */
function rwMatCol(x){
 const t=x.userData.tex||(x.map&&x.map.name)||'',c=x.color||{r:1,g:1,b:1},u=x.userData.rwCol,q=v=>Math.max(0,Math.min(255,Math.round(v*255)));
 const sr=()=>{if(x.color&&typeof x.color.getHex=='function'){const h=x.color.getHex();return[h>>16&255,h>>8&255,h&255]}return[q(c.r),q(c.g),q(c.b)]};
 if(u){const same=Math.abs(q(c.r)-u[0])<2&&Math.abs(q(c.g)-u[1])<2&&Math.abs(q(c.b)-u[2])<2,white=!!t&&q(c.r)>=250&&q(c.g)>=250&&q(c.b)>=250;
  return same||white?[u[0],u[1],u[2],u[3]]:[...sr(),u[3]]}
 return t?[255,255,255,255]:[...sr(),255]}
const rwHex=h=>{const o=new Uint8Array(h.length>>1);for(let i=0;i<o.length;i++)o[i]=parseInt(h.substr(i*2,2),16);return o};
/* Material kengaytmasi (matfx env-map, specular, reflection) ichidagi tekstura nomlari (masalan “Ref”) — TXD ga ham kiritiladi */
function rwExtTex(h){const b=rwHex(h||''),dv=new DataView(b.buffer),r=[];
 for(let p=0;p+12<=b.length;p+=4){if(dv.getUint32(p,true)!=6)continue;const sz=dv.getUint32(p+4,true);if(!sz||p+12+sz>b.length)continue;
  for(let q=p+12;q+12<=p+12+sz;){const t=dv.getUint32(q,true),z=dv.getUint32(q+4,true);if(t==2){let n='';for(let i=0;i<z&&b[q+12+i];i++)n+=String.fromCharCode(b[q+12+i]);if(n)r.push(n);break}q+=12+z}}
 return r}

function dffOut(addRoot){
 const VER=0x1803FFFF,U=a=>new Uint8Array(new Uint32Array(a).buffer),f=a=>new Uint8Array(new Float32Array(a).buffer),
  cat=a=>{let n=0;a.forEach(x=>n+=x.length);const o=new Uint8Array(n);let p=0;a.forEach(x=>{o.set(x,p);p+=x.length});return o},
  ck=(t,...a)=>{const d=cat(a);return cat([U([t,d.length,VER]),d])},
  s4=s=>{const o=new Uint8Array(Math.ceil((s.length+1)/4)*4);for(let i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o},E=()=>ck(3);
 root.updateMatrixWorld(true);const Z=new THREE.Matrix4().makeRotationX(Math.PI/2),Id=new THREE.Matrix4();
 const used=new Set(),uniq=b=>{b=b||'obj';let n=b,i=2;while(used.has(n.toLowerCase())){const sx='_'+i++;n=b.slice(0,23-sx.length)+sx}used.add(n.toLowerCase());return n};
 const fb=(M,par)=>{const e=M.elements;return cat([f([e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],e[12],e[13],e[14]]),U([par,0x20003])])};
 dffOut.info=[];
 /* 1) Sahnadan freym daraxti: DFF dan ochilgan freymlar (userData.dffFrame) o’z ierarxiyasi va nomlari bilan saqlanadi */
 const mk=(name,o,explicit)=>({name,W:new THREE.Matrix4().multiplyMatrices(Z,o.matrixWorld),kids:[],explicit,obj:o,mesh:null,bake:null,dummy:false}),TOP={kids:[]};let oc=0;
 const visit=(o,pn)=>{let cur=pn;
  if(o.isMesh){
   if(o.userData.dummy){
    if(pn.explicit&&pn.obj===o.parent&&o.name===pn.name&&o.matrix.equals(Id))pn.dummy=true;   // freymning o’z dummysi — alohida freym kerak emas
    else{const n=mk(o.name||'dummy',o,false);n.dummy=true;pn.kids.push(n);cur=n}
   }else if(o.visible){
    if(pn.explicit&&pn.obj===o.parent&&!pn.mesh){pn.mesh=o;pn.bake=o.matrix.clone()}      // mesh o’z freymiga yoziladi (mesh ning lokal matritsasi uchlarga qo’shiladi)
    else{const n=mk(o.name.replace(/_mesh$/,'')||'obj'+oc++,o,false);n.mesh=o;n.bake=new THREE.Matrix4();pn.kids.push(n);cur=n}
   }
  }else if(o.userData.dffFrame){const n=mk(o.name||'frame',o,true);pn.kids.push(n);cur=n}
  o.children.forEach(c=>visit(c,cur))};
 visit(root,TOP);
 const prune=n=>{n.kids=n.kids.filter(prune);return !!(n.mesh||n.dummy||n.kids.length)};TOP.kids=TOP.kids.filter(prune);
 /* 2) Ildiz: DFF ning o’z ildizi bo’lsa — o’shanisi; aks holda “Root dummy” belgisiga qarab */
 let R;const roots=TOP.kids;
 if(roots.length==1&&roots[0].explicit)R=roots[0];
 else if(addRoot||!roots.length)R={name:'root',W:new THREE.Matrix4(),kids:roots,explicit:true,syn:true};
 else{R=roots[0];R.kids=R.kids.concat(roots.slice(1))}
 /* 3) Nomlar noyob bo’lishi shart; DFF freymlari asl nomini birinchi bo’lib oladi */
 if(R.syn)used.add('root');   /* “root” faqat o’zimiz qo’shgan ildiz uchun band; DFF ning o’z “Root” freymi nomini saqlaydi */
 const all=[];(function w(n){all.push(n);n.kids.forEach(w)})(R);
 all.forEach(n=>{if(n.syn)n.nm='root';else if(n.explicit)n.nm=uniq(n.name.slice(0,23)||'frame')});   /* takroriy nom (wheel ×6) → birinchisi asl nomda qoladi, qolganlari wheel_2… (Zmodeler “name is repeated” xatosi bermasligi uchun) */
 all.forEach(n=>{if(!n.nm)n.nm=uniq(n.name)});
 /* 4) Yozish */
 const names=[],fr=[],geos=[],atoms=[],hanim=[];
 /* Skin (ped): asl vaznlar/suyak indekslari uch tartibiga ko’ra qayta joylanadi (faqat uchlar soni o’zgarmagan bo’lsa) */
 const skinExt=(pt,mesh)=>{const u=mesh&&mesh.userData;if(!u||!u.rwSkin)return null;
  if(mesh.geometry.getAttribute('position').count!=u.rwSkinNv||!pt.src){dffOut.info.push((mesh.name||'mesh')+': uchlar o’zgargan — skin (suyak vaznlari) yozilmadi');return null}
  const b=rwHex(u.rwSkin),nv=u.rwSkinNv,nu=b[1],h=4+nu,n=pt.src.length,o=new Uint8Array(h+n*20+(b.length-h-nv*20));
  o.set(b.subarray(0,h),0);
  for(let i=0;i<n;i++){const s=pt.src[i];o.set(b.subarray(h+s*4,h+s*4+4),h+i*4);o.set(b.subarray(h+nv*4+s*16,h+nv*4+s*16+16),h+n*4+i*16)}
  o.set(b.subarray(h+nv*20),h+n*20);return ck(0x116,o)};
 const geoChunk=(pt,mesh)=>{const sk=skinExt(pt,mesh),ma=pt.ma,UV=pt.uv,n=pt.pos.length/3,pp=pt.pos;let mnx=1e30,mny=1e30,mnz=1e30,mxx=-1e30,mxy=-1e30,mxz=-1e30;
  for(let i=0;i<n;i++){const x=pp[i*3],y=pp[i*3+1],z=pp[i*3+2];mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mny=Math.min(mny,y);mxy=Math.max(mxy,y);mnz=Math.min(mnz,z);mxz=Math.max(mxz,z)}
  const cx=(mnx+mxx)/2,cy=(mny+mxy)/2,cz=(mnz+mxz)/2;let rr=0;
  for(let i=0;i<n;i++)rr=Math.max(rr,Math.hypot(pp[i*3]-cx,pp[i*3+1]-cy,pp[i*3+2]-cz));
  const cp=window.DFF_COMPACT!==false&&!sk;   /* ixcham: prelit rang va BinMesh yozilmaydi (SA asl DFF lari ham shunday) — fayl ~30% kichik */
  const bin=!cp||!!(mesh&&mesh.userData.rwBin);   /* v0.0.86: asl DFF da BinMesh bo’lgan geometriyada u saqlanadi (ixcham rejimda ham) — eksport asl tuzilishga yaqin */
  const fl=(cp?0x72:0x7A)|(UV?4|1<<16:0),tn=pt.bins.reduce((s,x)=>s+x[1].length,0);
  const st=ck(1,U([fl,pt.tris.length/4,n,1]),cp?new Uint8Array(0):new Uint8Array(n*4).fill(255),UV?f(UV):new Uint8Array(0),new Uint8Array(new Uint16Array(pt.tris).buffer),f([cx,cy,cz,rr]),U([1,1]),f(pt.pos),f(pt.nor));
  const ml=ck(8,ck(1,U([ma.length,...ma.map(()=>-1)])),...ma.map(x=>{const t=x.userData.tex||(x.map&&x.map.name)||'',c=rwMatCol(x),ex=x.userData.rwExt;
   return ck(7,ck(1,U([0]),new Uint8Array(c),U([1,t?1:0]),f(x.userData.rwSurf||[1,1,1])),...(t?[ck(6,ck(1,U([0x1106])),ck(2,s4(rwName(t))),ck(2,s4('')),E())]:[]),ex?ck(3,rwHex(ex)):E())}));
  return ck(0xF,st,ml,ck(3,...(sk?[sk]:[]),...(mesh&&mesh.userData.rwGeoExt||[]).map(([t,h])=>ck(t,rwHex(h))),...(bin?[ck(0x50E,U([0,pt.bins.length,tn]),...pt.bins.map(([k,bi])=>cat([U([bi.length,k]),U(bi)])))]:[])))};
 /* Emission tartibi: DFF dan ochilgan bo’lsa — asl freym tartibi (HAnim/skin uchun muhim), aks holda daraxt bo’yicha */
 const par=new Map();(function lk(n,p){par.set(n,p);n.kids.forEach(k=>lk(k,n))})(R,null);
 const dfs=[];(function w(n){dfs.push(n);n.kids.forEach(w)})(R);
 const dx=n=>n.explicit&&!n.syn&&n.obj&&n.obj.userData.dffIdx!=null;
 let order=dfs;
 {const ex=dfs.filter(dx).sort((a,b)=>a.obj.userData.dffIdx-b.obj.userData.dffIdx),rest=dfs.filter(n=>!dx(n));
  const cand=R.syn?[R,...ex,...rest.filter(n=>n!==R)]:[...ex,...rest],seen=new Set();let ok=cand.length==dfs.length;
  for(const n of cand){const p=par.get(n);if(p&&!seen.has(p)){ok=false;break}seen.add(n)}
  if(ok)order=cand}
 const idxOf=new Map();
 order.forEach(n=>{const idx=fr.length,p=par.get(n);idxOf.set(n,idx);
  const o=n.obj&&n.explicit?n.obj.userData:null;
  names.push(o&&o.dffNoName?null:n.nm);
  const L=p?new THREE.Matrix4().multiplyMatrices(p.W.clone().invert(),n.W):n.W,e=L.elements;
  fr.push(cat([f([e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],e[12],e[13],e[14]]),U([p?idxOf.get(p):-1,o&&o.dffFl!=null?o.dffFl:0x20003])]));
  hanim.push(o&&o.rwHAnim?o.rwHAnim:null);
  if(n.mesh){const parts=dffParts(n.mesh,n.bake);if(parts.length>1)dffOut.info.push(n.nm+': '+parts.length+' qismga bo’lindi');
   parts.forEach((pt,k)=>{let fi=idx;if(k){fi=fr.length;names.push(uniq(n.nm));hanim.push(null);fr.push(fb(Id,idx))}atoms.push([fi,geos.length,n.mesh]);geos.push(geoChunk(pt,n.mesh))})}});
 const enc=new TextEncoder();
 return cat([ck(0x10,ck(1,U([atoms.length,0,0])),
  ck(0xE,ck(1,U([fr.length]),...fr),...names.map((nm,i)=>ck(3,...(hanim[i]?[ck(0x11E,rwHex(hanim[i]))]:[]),...(nm==null?[]:[ck(0x253F2FE,enc.encode(nm))])))),
  ck(0x1A,ck(1,U([geos.length])),...geos),
  ...atoms.map(([fi,gi,m])=>{const u=m&&m.userData||{};return ck(0x14,ck(1,U([fi,gi,u.rwAtomFl!=null?u.rwAtomFl:5,0])),u.rwAtomExt?ck(3,rwHex(u.rwAtomExt)):E())}),E())]);
}

/* Mesh'ni DFF uchun qismlarga bo'lish: bir geometriyada ko'pi bilan 65535 uch (RenderWare cheklovi).
   Avval bir xil uchlar birlashtiriladi (weld), keyin kerak bo'lsa 2, 3... qismga bo'linadi. */
function dffParts(m,B){
 const MAX=65535,g=m.geometry,P=g.getAttribute('position'),n=P.count;
 let N=g.getAttribute('normal');if(!N){const c=g.clone();c.computeVertexNormals();N=c.getAttribute('normal')}
 const UV=g.getAttribute('uv'),ix=g.index?g.index.array:null,nt=Math.floor((ix?ix.length:n)/3),I=i=>ix?ix[i]:i,
  ma0=[].concat(m.material),gr=g.groups.length?g.groups:[{start:0,count:nt*3,materialIndex:0}];
 const mk=x=>(x.userData.tex||(x.map&&x.map.name)||'')+'|'+rwMatCol(x).join(',')+'|'+(x.userData.rwExt||''),
  kid=new Map(),ma=[],cm=ma0.map(x=>{const key=mk(x);if(!kid.has(key)){kid.set(key,ma.length);ma.push(x)}return kid.get(key)});
 const T=[];
 gr.forEach(r=>{const k=cm[Math.min(r.materialIndex||0,ma0.length-1)];
  for(let i=r.start;i+2<Math.min(r.start+r.count,nt*3);i+=3)T.push(I(i),I(i+1),I(i+2),k)});
 let W=null;
 if(n>MAX){
  W=new Uint32Array(n);const mp=new Map(),q=(v,s)=>Math.round(v*s);
  for(let i=0;i<n;i++){
   const key=q(P.getX(i),1e5)+','+q(P.getY(i),1e5)+','+q(P.getZ(i),1e5)+','+q(N.getX(i),1e3)+','+q(N.getY(i),1e3)+','+q(N.getZ(i),1e3)+(UV?','+q(UV.getX(i),1e5)+','+q(UV.getY(i),1e5):'');
   const j=mp.get(key);if(j===undefined){mp.set(key,i);W[i]=i}else W[i]=j}
 }
 const raw=[],nw=()=>({map:new Map(),src:[],T:[]});let cur=nw();
 for(let t=0;t<T.length;t+=4){
  const v=[W?W[T[t]]:T[t],W?W[T[t+1]]:T[t+1],W?W[T[t+2]]:T[t+2]];
  const s=[];v.forEach(x=>{if(!cur.map.has(x)&&s.indexOf(x)<0)s.push(x)});
  if(cur.src.length+s.length>MAX){raw.push(cur);cur=nw()}
  v.forEach(x=>{if(!cur.map.has(x)){cur.map.set(x,cur.src.length);cur.src.push(x)}});
  cur.T.push(cur.map.get(v[0]),cur.map.get(v[1]),cur.map.get(v[2]),T[t+3]);
 }
 if(cur.T.length)raw.push(cur);
 return raw.map(r=>{
  const c=r.src.length,pos=new Float32Array(c*3),nor=new Float32Array(c*3),uv=UV?new Float32Array(c*2):null,
   bk=B&&!B.equals(new THREE.Matrix4())?B:null,nm3=bk?new THREE.Matrix3().getNormalMatrix(bk):null,tv=new THREE.Vector3();
  for(let i=0;i<c;i++){const o=r.src[i];
   if(bk){tv.set(P.getX(o),P.getY(o),P.getZ(o)).applyMatrix4(bk);pos[i*3]=tv.x;pos[i*3+1]=tv.y;pos[i*3+2]=tv.z;
    tv.set(N.getX(o),N.getY(o),N.getZ(o)).applyMatrix3(nm3).normalize();nor[i*3]=tv.x;nor[i*3+1]=tv.y;nor[i*3+2]=tv.z}
   else{pos[i*3]=P.getX(o);pos[i*3+1]=P.getY(o);pos[i*3+2]=P.getZ(o);nor[i*3]=N.getX(o);nor[i*3+1]=N.getY(o);nor[i*3+2]=N.getZ(o)}
   if(uv){uv[i*2]=UV.getX(o);uv[i*2+1]=1-UV.getY(o)}}
  const tris=[],bm=new Map(),lm=new Map(),pm=[];
  for(let t=0;t<r.T.length;t+=4){const a=r.T[t],b=r.T[t+1],d=r.T[t+2],g0=r.T[t+3];
   if(!lm.has(g0)){lm.set(g0,pm.length);pm.push(ma[g0])}const k=lm.get(g0);
   tris.push(b,a,k,d);let bi=bm.get(k);if(!bi){bi=[];bm.set(k,bi)}bi.push(a,b,d)}
  return{pos,nor,uv,tris,bins:[...bm.entries()],ma:pm,src:r.src};
 });
}
