/* ---- tanlash va tahrirlash ---- */
const meshes=()=>{const a=[];root.traverse(o=>o.isMesh&&a.push(o));return a};
const mats=o=>[].concat(o.material||[]);
function select(o){sel=o;o?tc.attach(o):tc.detach();$('#prop').hidden=!o;
 if(o){$('#nm').value=o.name;const m=mats(o)[0];if(m&&m.color)$('#col').value='#'+m.color.getHexString()}refresh()}
const HK=new WeakSet(); /* ilgari ichida mesh bo’lgan guruhlar: bo’sh qolsa outlinerda ko’rsatilmaydi */
const inRoot=o=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false};
const hasMesh=o=>o.children.some(c=>c.isMesh||hasMesh(c));
function refresh(){applyTex();typeof sync=='function'&&sync();
 if(window.UZV&&UZV.stage)UZV.stage.sync();   /* sahna rejimi (bo’sh studiya / model) va pol o’lchami yangilansin */
 /* o’chirilgan obyektlar tanlovda (MS / sel) qolib ketmasin */
 [...MS].forEach(o=>{if(!inRoot(o))MS.delete(o)});
 if(sel&&!inRoot(sel)){sel=null;try{tc.detach()}catch(e){}$('#prop').hidden=true}
 const L=$('#list');L.textContent='';const ml=meshes();
 /* outliner daraxti: meshlar + nomli freym/dummy/guruhlar (Object3D, Group); har biri ochiladi-yopiladi */
 const nmI=new Map();ml.forEach((m,i)=>nmI.set(m,i+1));
 const OLC=window.OLC||(window.OLC=new Set());
 root.traverse(o=>{if(o!==root&&!o.isMesh&&o.children.length&&hasMesh(o))HK.add(o)});
 const cont=o=>!o.isMesh&&!o.isBone&&!o.isCamera&&!o.isLight&&!o.userData.grp&&(o.isGroup||o.type=='Object3D')&&!!o.name&&(!HK.has(o)||hasMesh(o));
 const skip=o=>o.isBone||o.isCamera||o.isLight||(o.userData&&o.userData.grp);
 const hasRow=o=>o.children.some(c=>!skip(c)&&(c.isMesh||cont(c)||hasRow(c)));
 const rows=[];
 const walk=(p,d)=>p.children.forEach(c=>{
  if(skip(c))return;
  if(c.isMesh||cont(c)){const k=hasRow(c);rows.push({o:c,d,k});if(k&&!OLC.has(c))walk(c,d+1)}
  else walk(c,d)});
 walk(root,0);
 const under=o=>{const a=[];o.traverse(x=>x.isMesh&&a.push(x));return a};
 rows.forEach(r=>{
  const o=r.o,isM=o.isMesh,b=document.createElement('button');
  b._o=o;b._d=r.d;b._k=r.k;
  b.textContent=o.name||(isM?'mesh '+nmI.get(o):'Group');
  const mine=isM?[o]:under(o);
  if(isM?(o==sel||MS.has(o)):(mine.length&&mine.every(x=>x==sel||MS.has(x))))b.className='on';
  b.onclick=e=>{
   const add=e.ctrlKey||e.shiftKey||ms;
   if(isM){if(add){if(!MS.size&&sel)MS.add(sel);MS.has(o)?MS.delete(o):MS.add(o);refresh()}else{MS.clear();select(o)}return}
   if(!mine.length)return toast((o.name||'Group')+': ichida mesh yo’q');
   if(add){if(!MS.size&&sel)MS.add(sel);const all=mine.every(x=>MS.has(x)||x==sel);
    mine.forEach(x=>all?MS.delete(x):MS.add(x));if(all&&mine.includes(sel)){const n=[...MS][0];MS.delete(n);select(n||null);return}refresh()}
   else{MS.clear();mine.forEach(x=>MS.add(x));select(mine[0])}};
  L.append(b)});
 /* v0.0.86: pastki o’ng burchakdagi “N ta mesh · M uchburchak” / “Model ochilmagan.” olib tashlandi — o’sha sonlar chap tomondagi
    holat yorliqlarida (Obyektlar, Uchlar, Uchburchak) bor; “Model ochilmagan” esa ko’rish oynasidagi yo’riqnomada. #st faqat “Razmer” (#dm) joyi uchun qoldi. */
}
function fit(o){const b=new THREE.Box3();(o||root).traverse(m=>{if(m.isMesh&&!m.userData.dummy)b.expandByObject(m)});if(b.isEmpty())b.setFromObject(o||root);if(b.isEmpty())return;   /* v0.0.87: dummylar kamera o’lchamiga ta’sir qilmaydi */
 const c=b.getCenter(new THREE.Vector3()),d=b.getSize(new THREE.Vector3()).length()||1,
  fk=cam.fov>10?Math.tan(25*Math.PI/180)/Math.tan(cam.fov*Math.PI/360)*(typeof UZS!=='undefined'?UZS.aspectK():1):1;   /* ko’rish burchagi 50° dan farq qilsa ham model avvalgidek to’liq sig’adi; tik (telefon) ekranda esa yana uzoqroq */
 /* kamera modelning OLD tomonidan (old-o’ng 3/4, yuqoridan) qaraydi — old tomon uzview-front.js orqali aniqlanadi (aks holda orqasi bilan ko’rinardi) */
 const fr=typeof UZS!=='undefined'&&UZS.frontRight?UZS.frontRight():null,
  dir=fr?fr.f.clone().add(fr.r.multiplyScalar(.8)).add(new THREE.Vector3(0,.6,0)).normalize():new THREE.Vector3(.8,.6,1).normalize();
 ctl.target.copy(c);cam.position.copy(c).add(dir.multiplyScalar(d*1.3*fk));cam.near=d/500;cam.far=d*50;cam.updateProjectionMatrix()}
$('#fit').onclick=()=>fit();
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{tc.setMode(b.dataset.m);document.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x==b))});
$('#wf').onclick=e=>{wire=!wire;e.target.classList.toggle('on',wire);meshes().forEach(m=>mats(m).forEach(x=>x.wireframe=wire))};
let nm0='',col0=null;
$('#nm').onfocus=()=>{if(sel)nm0=sel.name};
$('#nm').oninput=e=>{if(sel){sel.name=e.target.value;refresh()}};
$('#nm').onchange=()=>{if(!sel)return;const o=sel,a=nm0,b=o.name;nm0=b;if(a===b)return;const fn=v=>{o.name=v;if(sel===o)$('#nm').value=v;refresh()};
 if(window.CMD)CMD.register(()=>fn(a),()=>fn(b),'Nom: '+b)};
$('#col').onfocus=()=>{if(sel)col0=mats(sel).map(m=>m.color?m.color.getHex():null)};
$('#col').oninput=e=>{if(!sel)return;if(!col0)col0=mats(sel).map(m=>m.color?m.color.getHex():null);mats(sel).forEach(m=>m.color&&m.color.set(e.target.value))};
$('#col').onchange=()=>{if(!sel||!col0)return;const ms=mats(sel),a=col0,b=ms.map(m=>m.color?m.color.getHex():null);col0=null;
 const set=L=>ms.forEach((m,i)=>{if(m.color&&L[i]!=null)m.color.setHex(L[i])});
 if(window.CMD)CMD.register(()=>set(a),()=>set(b),'Rang');else if(typeof hist=='function')hist(()=>set(a),()=>set(b),'Rang')};
$('#vis').onclick=()=>{if(!sel)return;const o=sel,nv=!o.visible;
 if(window.CMD)CMD.execute({label:'Ko’rinish: '+(o.name||'obyekt'),execute:()=>o.visible=nv,redo:()=>o.visible=nv,undo:()=>o.visible=!nv});else o.visible=nv;refresh()};
$('#del').onclick=()=>{if(sel){const o=sel;select(null);o.parent.remove(o);refresh()}};
let dn=null;cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{
 if(!dn||tc.axis||window.em||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;
 const r=cv.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);
 const h=rc.intersectObjects(root.children,true).find(x=>x.object.isMesh&&x.object.visible);if(!e.shiftKey&&!e.ctrlKey)MS.clear();select(h?h.object:null)});
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 const m={g:'translate',w:'translate',r:'rotate',e:'rotate',s:'scale'}[k];if(m)document.querySelector('[data-m='+m+']').click();if(k=='delete')$('#del').click()});
