/* USDZ eksporti faqat MeshStandardMaterial’ni yozadi (OBJ/STL/PLY/FBX kabi Phong/Lambert/Basic materiallar tashlab ketilib, bo’sh fayl chiqardi).
   Eksport vaqtida vaqtincha Standard materialga almashtiramiz, so’ng qaytaramiz. */
function usdzMats(){const bk=[];
 const cv=m=>{if(!m||m.isMeshStandardMaterial)return m;const s=new THREE.MeshStandardMaterial({color:m.color?m.color.clone():new THREE.Color(0xcccccc),map:m.map||null,opacity:m.opacity==null?1:m.opacity,transparent:!!m.transparent,roughness:.8,metalness:0,side:m.side});s.name=m.name||'';return s};
 root.traverse(o=>{if(!o.isMesh)return;bk.push([o,o.material]);o.material=Array.isArray(o.material)?o.material.map(cv):cv(o.material)});
 return()=>bk.forEach(([o,m])=>o.material=m)}
/* ---- OBJ (+MTL): o’zimizning yozuvchi — ko’rinmas meshlarni tashlaydi, material nomlari/UV/normal, dunyo koordinatalari ---- */
function objOut(base){
 root.updateMatrixWorld(true);const V=[],T=[],N=[],F=[],ml=new Map(),mtl=[];let iv=1,it=1,inn=1,mn=0;
 const san=x=>String(x||'').replace(/[^\w.-]+/g,'_')||'mat';
 const matName=m=>{if(ml.has(m))return ml.get(m);let n=san(m.name||'mat'+(++mn)),k=2,b=n;const used=new Set(ml.values());while(used.has(n))n=b+'_'+k++;ml.set(m,n);
  const c=m.color||{r:.8,g:.8,b:.8},tn=m.userData&&m.userData.tex||(m.map&&m.map.name)||'';
  mtl.push('newmtl '+n,'Kd '+c.r.toFixed(4)+' '+c.g.toFixed(4)+' '+c.b.toFixed(4),'Ka 0 0 0','Ks 0.1 0.1 0.1','d '+(m.opacity==null?1:m.opacity),'illum 2');
  if(tn)mtl.push('map_Kd '+san(tn).replace(/(\.(png|jpe?g|bmp|tga|dds))?$/i,'.png'));mtl.push('');return n};
 const v=new THREE.Vector3(),nm=new THREE.Matrix3();let cnt=0;
 for(const m of meshes()){if(!m.visible||m.userData.dummy||!m.geometry)continue;
  const g=m.geometry,P=g.getAttribute('position');if(!P||!P.count)continue;const Nn=g.getAttribute('normal'),U=g.getAttribute('uv'),ix=g.index?g.index.array:null,nt=Math.floor((ix?ix.length:P.count)/3);
  nm.getNormalMatrix(m.matrixWorld);F.push('o '+san(m.name||'mesh'+(++cnt)));
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);V.push('v '+(+v.x.toFixed(6))+' '+(+v.y.toFixed(6))+' '+(+v.z.toFixed(6)))}
  if(U)for(let i=0;i<U.count;i++)T.push('vt '+(+U.getX(i).toFixed(6))+' '+(+U.getY(i).toFixed(6)));
  if(Nn)for(let i=0;i<Nn.count;i++){v.fromBufferAttribute(Nn,i).applyMatrix3(nm).normalize();N.push('vn '+(+v.x.toFixed(5))+' '+(+v.y.toFixed(5))+' '+(+v.z.toFixed(5)))}
  const ma=[].concat(m.material),gr=g.groups.length?g.groups:[{start:0,count:nt*3,materialIndex:0}],flip=m.matrixWorld.determinant()<0;
  for(const r of gr){const mt=ma[Math.min(r.materialIndex||0,ma.length-1)];if(mt)F.push('usemtl '+matName(mt));
   const lim=Math.min(r.start+r.count,nt*3);
   for(let i=r.start;i+2<lim;i+=3){const f=[0,1,2].map(k=>{const a=(ix?ix[i+k]:i+k),x=iv+a;return x+(U||Nn?'/'+(U?it+a:'')+(Nn?'/'+(inn+a):''):'')});if(flip)f.reverse();F.push('f '+f.join(' '))}}
  iv+=P.count;if(U)it+=U.count;if(Nn)inn+=Nn.count}
 if(!V.length)throw Error('OBJ uchun ko’rinadigan mesh yo’q');
 const obj=['# 3D Studiya — OBJ','mtllib '+base+'.mtl',...V,...T,...N,...F].join('\n')+'\n';
 return{obj,mtl:mtl.join('\n')}}
/* root (ildiz) tuguni: eksportda qo’shilmasin desa, bolalar to’g’ridan-to’g’ri eksport qilinadi; root’ning o’z o’zgarishi (Z-up) bolalarga singdiriladi */
function rootFlat(){
 root.updateMatrixWorld(true);root.updateMatrix();const M=root.matrix.clone(),rp=root.position.clone(),rq=root.quaternion.clone(),rs=root.scale.clone(),ks=root.children.map(c=>({c,p:c.position.clone(),q:c.quaternion.clone(),s:c.scale.clone()}));
 ks.forEach(({c})=>{c.updateMatrix();c.matrix.premultiply(M);c.matrix.decompose(c.position,c.quaternion,c.scale)});
 root.position.set(0,0,0);root.quaternion.identity();root.scale.set(1,1,1);root.updateMatrixWorld(true);
 return{kids:root.children.slice(),restore(){ks.forEach(({c,p,q,s})=>{c.position.copy(p);c.quaternion.copy(q);c.scale.copy(s)});root.position.copy(rp);root.quaternion.copy(rq);root.scale.copy(rs);root.updateMatrixWorld(true)}}}
/* ---- eksport ---- */
$('#ex').onclick=()=>{
 if(!meshes().length)return toast('Avval model oching');
 try{cleanBadVerts(root)}catch(e){}   /* v0.0.87: eski sahnadagi buzuq nuqtalar eksport o’lchamini buzmasin */
 if($('#onlysel')&&$('#onlysel').checked&&!pick().length)return toast('“Faqat tanlanganlar”: avval obyekt tanlang');
 if(/^(gta-car|gta5-car|gta-obj|col|ide|ipl)$/.test($('#fmt').value)&&!window._gp)return gtaAsk($('#fmt').value).then(v=>{if(v){window._gp=v;try{$('#ex').click()}finally{window._gp=null}}});
 const P=window._gp||null;
 if(window.xrayPause)xrayPause();const fmt=$('#fmt').value,r0=root.rotation.x,D=/^(dff|yft|ydr)$/.test(fmt)||/^gta/.test(fmt);tc.detach();const dm=meshes().filter(m=>m.userData.dummy&&!D);dm.forEach(m=>m.visible=false);
 let snowExp=null;if($('#exsnow')&&$('#exsnow').checked&&window.WINTER_SNOW&&window.WINTER_SNOW.prepareExport)try{snowExp=window.WINTER_SNOW.prepareExport(root)}catch(e){console.warn(e)}
 let hid=[];if($('#onlysel')&&$('#onlysel').checked){const ps=new Set(pick());hid=meshes().filter(m=>m.visible&&!ps.has(m)&&!(m.userData.dummy&&D)&&!(snowExp&&snowExp.has(m)));hid.forEach(m=>m.visible=false)}
 let hqRes=null;
 if(((P&&P.hq)||($('#hqexp')&&$('#hqexp').checked))&&window.HQUpgrade){
  const hqTargets=meshes().filter(m=>m.visible&&!m.userData.dummy);
  if(hqTargets.length)hqRes=HQUpgrade.upgradeToHQ(hqTargets,{commit:false,levels:1,creaseDeg:48,materials:true,upscaleTex:true});
 }
 if(D)try{ensureTexNames()}catch(e){}
 root.rotation.x=$('#zup').checked&&!D&&fmt!='skp'&&fmt!='z3d'&&fmt!='3ds'&&fmt!='col'&&fmt!='ide'&&fmt!='ipl'?Math.PI/2:0;root.updateMatrixWorld(true);
 let flat=null;const finish=()=>{if(flat){try{flat.restore()}catch(e){}flat=null}if(snowExp){try{snowExp.cleanup()}catch(e){}snowExp=null}if(hqRes)try{hqRes.restore()}catch(e){}if(window.xrayResume)xrayResume();hid.forEach(m=>m.visible=true);dm.forEach(m=>m.visible=true);root.rotation.x=r0;root.updateMatrixWorld(true);if(sel)tc.attach(sel)};
 const done=(d,mime)=>{const ytxAlso=fmt=='yft'&&$('#ytalso')&&$('#ytalso').checked;
  const xtraInfo=fmt=='dff'?dffOut.info:fmt=='yft'?(window.yftOut?yftOut.info:null):fmt=='skp'?skpOut.info:fmt=='z3d'?z3dOut.info:null;
  saveBlob(new Blob([d],{type:/^(text\/|application\/xml)/.test(mime||'')?'application/octet-stream':mime}),(done.fn||name)+'.'+(done.ext||fmt));
  if(fmt=='dff'&&$('#txalso')&&$('#txalso').checked)setTimeout(async()=>{try{const b=await txdOut();saveBlob(new Blob([b],{type:'application/octet-stream'}),name+'.txd');toast('TXD ham saqlandi (teksturalar)')}catch(e){}},600);
  if(ytxAlso&&typeof ytdOut==='function'){const hqHold=hqRes;hqRes=null;setTimeout(async()=>{try{const b=await ytdOut();saveBlob(new Blob([b],{type:'application/octet-stream'}),name+'.ytd');toast('YTD ham saqlandi (teksturalar)')}catch(e){}finally{if(hqHold)try{hqHold.restore()}catch(e){}}},600)}
  finish();toast(fmt.toUpperCase()+' tayyor'+(xtraInfo&&xtraInfo.length?' ('+xtraInfo.join(', ')+')':''))};
 const fail=e=>{finish();toast('Xato: '+(e.message||e))};
 try{
  if(fmt=='glb'||fmt=='gltf'){const x=new THREE.GLTFExporter(),o={binary:fmt=='glb',animations:window.CLIPS||[]},cb=r=>done(fmt=='glb'?r:JSON.stringify(r),'model/gltf');
   let inp=root;if(!$('#addroot')||!$('#addroot').checked){flat=rootFlat();inp=flat.kids}
   x.parse.length>3?x.parse(inp,cb,fail,o):x.parse(inp,cb,o)}
  else if(fmt=='dff')done(dffOut($('#addroot')&&$('#addroot').checked),'application/octet-stream');
  else if(fmt=='yft'||fmt=='ydr')done(yftOut({ydr:fmt=='ydr'}),'application/octet-stream');
  else if(fmt=='3ds'){toast('3DS tayyorlanmoqda…');engineOut('3ds',root,name).then(b=>done(b,'application/octet-stream'),fail)}
  else if(P){toast('GTA paketi tayyorlanmoqda…');gtaBuild(fmt,P,meshes().filter(m=>m.userData.dummy)).then(r=>{done.fn=r.name;done.ext=r.ext;done(r.blob,'application/octet-stream');if(r.notes.length)setTimeout(()=>toast(r.notes.join(' · ')),1800);else if(r.files)setTimeout(()=>toast('Zip ichida: '+r.files.join(', ')),1800)},fail)}
  else if(fmt=='skp')skpOut().then(b=>done(b,'application/octet-stream'),fail);
  else if(fmt=='z3d')done(z3dOut(),'application/octet-stream');
  else if(fmt=='dae')new THREE.ColladaExporter().parse(root,r=>done(r.data,'model/vnd.collada+xml'));
  else if(fmt=='usdz'){const rs=usdzMats();new THREE.USDZExporter().parse(root).then(b=>{rs();done(b,'model/vnd.usdz+zip')},e=>{rs();fail(e)})}
  else if(fmt=='fbx')done(fbxOut($('#zup').checked),'application/octet-stream');
  else if(fmt=='vtk')done(vtkOut(),'text/plain');
  else if(fmt=='wrl')done(wrlOut(),'model/vrml');
  else if(fmt=='usda'||fmt=='usd')done(usdaOut($('#zup').checked),'text/plain');
  else if(fmt=='3mf')done(x3mfOut(),'model/3mf');
  else if(fmt=='off')done(offOut(),'text/plain');
  else if(fmt=='x3d')done(x3dOut(),'model/x3d+xml');
  else if(fmt=='xyz')done(xyzOut(),'text/plain');
  else if(fmt=='pcd')done(pcdOut(),'text/plain');
  else if(fmt=='amf')done(amfOut(),'application/xml');
  else if(fmt=='vtp')done(vtpOut(),'application/xml');
  else if(fmt=='3dm')dmOut().then(b=>done(b,'application/octet-stream'),fail);
  else if(fmt=='obj'){const o=objOut(name),mt=o.mtl;done(o.obj,'application/octet-stream');if(mt)setTimeout(()=>{saveBlob(new Blob([mt],{type:'application/octet-stream'}),name+'.mtl');toast('MTL (material) ham saqlandi')},700)}
  else if(fmt=='stl')done(new THREE.STLExporter().parse(root,{binary:true}),'model/stl');
  else new THREE.PLYExporter().parse(root,r=>done(r,'application/octet-stream'),{binary:true});
 }catch(e){fail(e)}
};
