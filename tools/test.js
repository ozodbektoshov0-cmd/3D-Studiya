/* Xatti-harakat testlari: node tools/test.js — Studiya+ (avto-rig, loyiha fayli) Node’da, brauzersiz */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');process.chdir(path.join(__dirname,'..'));
const saved=[],log=[],U8=()=>vm.runInContext('Uint8Array',ctx);
const ctx={TextEncoder,TextDecoder,Blob,console,toast:m=>log.push(m),menu:()=>{},grid:{},axs:{},tc:{detach(){},attach(){}},R:{},cv:{},
 vp:{style:{background:'#123456'}},saveBlob:b=>saved.push(b),name:'proj1',sel:null,addEventListener(){},loadAll(){},refresh(){},fit(){},anim(){},texNames(){},$:()=>({style:{}}),
 document:{createElement:()=>({}),body:{append(){}}},prompt:()=>'5',
 FileReader:class{readAsArrayBuffer(b){b.arrayBuffer().then(r=>{this.result=r;this.onloadend&&this.onloadend()})}}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of['vendor/three.min.js','vendor/GLTFExporter.js','vendor/GLTFLoader.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);   // Three.js shu kontekst ichida (realm to’qnashuvi bo’lmasin)
const T=ctx.THREE,root=new T.Group(),cam=new T.PerspectiveCamera(),ctl={target:new T.Vector3(),update(){}};
Object.assign(ctx,{root,cam,ctl,log,meshes:()=>{const a=[];root.traverse(o=>o.isMesh&&a.push(o));return a}});
vm.runInContext('async function load(f){log.push("ESKI load: "+f.name)}',ctx);
vm.runInContext(fs.readFileSync('js/studio-plus.js','utf8'),ctx);
const SP=ctx.StudioPlus,tests=[];const test=(n,f)=>tests.push([n,f]);
test('avto-rig: suyaklar soni va vaznlar yig’indisi 1',async()=>{
 const m=new T.Mesh(new T.BoxGeometry(1,4,1,2,12,2),new T.MeshStandardMaterial());const sm=SP.rig(m,5),g=sm.geometry,w=g.attributes.skinWeight.array;
 assert(sm.isSkinnedMesh);assert.equal(sm.skeleton.bones.length,5);
 for(let v=0;v<g.attributes.position.count;v++)assert(Math.abs(w[v*4]+w[v*4+1]-1)<1e-5,'vazn yig’indisi 1 emas');
 sm.skeleton.bones.forEach((k,i)=>{if(i)k.rotation.z=.2});sm.updateMatrixWorld(true);const lo=new T.Vector3(),hi=new T.Vector3();
 let a=0,b=0,P=g.attributes.position;for(let i=0;i<P.count;i++){if(P.getY(i)<P.getY(a))a=i;if(P.getY(i)>P.getY(b))b=i}
 const vp=(i,o)=>sm.getVertexPosition?sm.getVertexPosition(i,o):sm.boneTransform(i,o);vp(a,lo);vp(b,hi);   // r147: boneTransform, r151+: getVertexPosition
 assert(Math.abs(lo.x)<1e-6,'pastki nuqta qimirlamasligi kerak');assert(hi.x>.1,'yuqori nuqta egilishi kerak')});
test('loyiha fayli: pack/unpack va buzuq fayl',async()=>{
 const g=new(U8())(10).fill(7).buffer,p=SP.pack(g,{a:1}),r=SP.unpack(p.buffer);assert.deepEqual(r.meta,{a:1});assert.equal(r.glb.byteLength,10);
 assert.throws(()=>SP.unpack(new(U8())(20).buffer),/loyiha fayli emas/)});
test('loyiha fayli: saqlash → ochish (nom, userData, yashirinlik, kamera, fon)',async()=>{
 const a=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());a.name='quti';a.userData={tag:'A'};
 const b=new T.Mesh(new T.SphereGeometry(.5,8,6),new T.MeshStandardMaterial());b.name='shar';b.visible=false;b.userData={dummy:true};root.add(a,b);
 cam.position.set(3,4,5);ctl.target.set(0,1,0);SP.saveProj();await new Promise(r=>setTimeout(r,200));assert(saved.length,'saveBlob chaqirilmadi');
 const raw=await saved[0].arrayBuffer(),u=new(U8())(raw.byteLength);u.set(new Uint8Array(raw));
 assert(!a.userData.__hid&&!b.userData.__hid,'vaqtinchalik belgi tozalanmagan');
 root.clear();cam.position.set(0,0,0);ctx.vp.style.background='';
 await ctx.load({name:'p.s3dp',arrayBuffer:async()=>u.buffer});await ctx.load({name:'x.glb',arrayBuffer:async()=>new ArrayBuffer(0)});
 const ms=ctx.meshes(),q=ms.find(m=>m.name=='quti'),s=ms.find(m=>m.name=='shar');
 assert(q&&s&&q.userData.tag=='A'&&s.userData.dummy===true);assert(q.visible&&!s.visible,'yashirinlik saqlanmadi');
 assert.deepEqual(cam.position.toArray(),[3,4,5]);assert.deepEqual(ctl.target.toArray(),[0,1,0]);assert.equal(ctx.vp.style.background,'#123456');
 assert(log.includes('ESKI load: x.glb'),'oddiy fayllar eski yuklagichga o’tmadi')});
test('silliqlash: shovqinni kamaytiradi, hajmni saqlaydi, ochiq chekka joyida qoladi',async()=>{
 const noise=p=>{const x=Math.sin(p.x*127.1+p.y*311.7+p.z*74.7)*43758.5453;return x-Math.floor(x)-.5};
 const mk=ni=>{let g=new T.SphereGeometry(1,24,16);if(!ni)g=g.toNonIndexed();const P=g.attributes.position,v=new T.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const r=1+.3*noise(v.clone().multiplyScalar(1e3).round().multiplyScalar(1e-3));v.multiplyScalar(r);P.setXYZ(i,v.x,v.y,v.z)}return g};
 const st=g=>{const P=g.attributes.position,v=new T.Vector3(),r=[];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);r.push(v.length())}
  const m=r.reduce((a,b)=>a+b)/r.length;return{m,sd:Math.sqrt(r.reduce((a,b)=>a+(b-m)**2,0)/r.length)}};
 for(const ni of[true,false]){const g=mk(ni),a=st(g),s=SP.smooth(g,8),b=st(s);
  assert(b.sd<a.sd*.4,'shovqin yetarlicha kamaymadi: '+a.sd.toFixed(3)+' → '+b.sd.toFixed(3)+(ni?' (indexed)':' (non-indexed)'));
  assert(Math.abs(b.m-a.m)/a.m<.08,'hajm/radius keskin o’zgardi: '+a.m.toFixed(3)+' → '+b.m.toFixed(3));
  assert(!s.attributes.position.array.some(Number.isNaN)&&s.attributes.normal.count==g.attributes.position.count);
  assert(g.attributes.normal===undefined||g.attributes.normal.array!==s.attributes.normal.array,'asl geometriya o’zgargan bo’lmasligi kerak')}
 const pl=new T.PlaneGeometry(2,2,6,6),P=pl.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,.3*noise(new T.Vector3(P.getX(i),P.getY(i),0).multiplyScalar(1e3).round().multiplyScalar(1e-3)));
 const before=Array.from(P.array),sp=SP.smooth(pl,10),Q=sp.attributes.position;let moved=0;
 for(let i=0;i<P.count;i++){const edge=Math.abs(Math.abs(P.getX(i))-1)<1e-6||Math.abs(Math.abs(P.getY(i))-1)<1e-6;
  const d=Math.hypot(Q.getX(i)-before[i*3],Q.getY(i)-before[i*3+1],Q.getZ(i)-before[i*3+2]);if(edge)assert(d<1e-9,'ochiq chekka siljidi');else moved+=d}
 assert(moved>.1,'ichki nuqtalar silliqlanmadi')});
test('mesh tekshiruvi: yopiq shar/torus, ochiq tekislik, teskari yuza, buzuq uchburchak, bir nechta qism',async()=>{
 const A=SP.analyze,sph=new T.SphereGeometry(1,24,16),r1=A(sph),r2=A(sph.toNonIndexed());
 for(const r of[r1,r2]){assert(r.watertight&&r.components==1&&r.genus===0&&!r.boundary&&!r.nonManifold&&!r.flipped,'shar: '+JSON.stringify(r))}
 assert.equal(A(new T.TorusGeometry(1,.4,12,24)).genus,1,'torus genus 1 bo’lishi kerak');
 const pl=A(new T.PlaneGeometry(2,2,6,6));assert(!pl.watertight&&pl.boundary==24,'tekislik chekkasi: '+pl.boundary);
 const bx=new T.BoxGeometry(1,1,1),ix=bx.index.array;assert(A(bx).watertight);
 const f=bx.clone();const fi=f.index.array;[fi[1],fi[2]]=[fi[2],fi[1]];const rf=A(f);assert(!rf.watertight&&rf.flipped==3,'teskari yuza: '+rf.flipped);
 const dg=bx.clone();dg.setIndex([...ix,0,0,1]);assert.equal(A(dg).degenerate,1);
 const two=new T.BufferGeometry(),b2=bx.clone().translate(5,0,0),P1=bx.attributes.position,P2=b2.attributes.position,pos=new Float32Array(P1.count*6);
 pos.set(P1.array);pos.set(P2.array,P1.count*3);two.setAttribute('position',new T.BufferAttribute(pos,3));two.setIndex([...ix,...Array.from(ix,v=>v+P1.count)]);
 const rt=A(two);assert(rt.components==2&&rt.watertight,'ikki qism: '+rt.components)});
test('teshiklarni yopish: ochiq shar/quti yopiladi, yo’nalish mos, atributlar va yopiq mesh tegilmaydi',async()=>{
 const A=SP.analyze,F=SP.fillHoles,cut=(g,pred)=>{const P=g.attributes.position,ix=g.index.array,o=[];
  for(let t=0;t<ix.length;t+=3){const cy=(P.getY(ix[t])+P.getY(ix[t+1])+P.getY(ix[t+2]))/3;if(!pred(cy))o.push(ix[t],ix[t+1],ix[t+2])}g.setIndex(o);return g};
 for(const ni of[false,true]){let g=cut(new T.SphereGeometry(1,24,16),y=>y>.7);if(ni)g=g.toNonIndexed();
  const b=A(g);assert(!b.watertight&&b.boundary>0,'kesilgan shar ochiq bo’lishi kerak');const before=g.attributes.position.count,r=F(g);
  assert(r.geo&&r.holes==1&&r.tris==b.boundary,'1 teshik, '+b.boundary+' uchburchak kutilgan: '+JSON.stringify({h:r.holes,t:r.tris}));
  const a=A(r.geo);assert(a.watertight&&a.components==1&&a.genus===0&&a.flipped==0,'yopilgandan keyin: '+JSON.stringify(a));
  assert.equal(g.attributes.position.count,before,'asl geometriya o’zgarmasligi kerak');assert.equal(r.geo.attributes.uv.count,r.geo.attributes.position.count,'uv uzunligi mos emas');
  assert.equal(r.geo.attributes.normal.count,r.geo.attributes.position.count)}
 const bx=cut(new T.BoxGeometry(1,1,1),y=>y>.4),rb=F(bx);assert(A(bx).boundary==4&&rb.holes==1&&A(rb.geo).watertight,'quti teshigi yopilmadi');
 const closed=F(new T.SphereGeometry(1,16,12));assert(closed===null||closed.geo===null,'yopiq mesh o’zgarmasligi kerak');
 const gm=cut(new T.SphereGeometry(1,12,8),y=>y>.7);gm.clearGroups();gm.addGroup(0,gm.index.count,2);const rg=F(gm);
 assert(rg.geo.groups.length==2&&rg.geo.groups[1].materialIndex==2&&rg.geo.groups[1].start+rg.geo.groups[1].count==rg.geo.index.count,'material guruhi yangi uchburchaklarni qamramadi')});
test('vaznlar: xarita ranglari va silliqlash (yig’indi 1, ≤4 ta ta’sir, tarqaladi)',async()=>{
 const m=new T.Mesh(new T.BoxGeometry(1,4,1,2,12,2),new T.MeshStandardMaterial()),sm=SP.rig(m,4),g=sm.geometry,n=g.attributes.position.count;
 const C=SP.weightColors(g,0),P=g.attributes.position;let lo=-1,hi=-1;for(let i=0;i<n;i++){if(P.getY(i)<-1.99)lo=i;if(P.getY(i)>1.99)hi=i}
 assert.deepEqual([C[lo*3],C[lo*3+1],C[lo*3+2]],[1,0,0],'bo’lgan suyak 0 pastki uchda qizil bo’lishi kerak');assert.deepEqual([C[hi*3],C[hi*3+1],C[hi*3+2]],[0,0,1],'yuqori uch 0-suyakda ko’k bo’lishi kerak');
 const cnt=a=>{let c=0;for(let i=0;i<n;i++){let k=0;for(let j=0;j<4;j++)if(a.sw.getX&&a.sw['get'+'XYZW'[j]](i)>1e-4)k++;if(k>2)c++}return c};
 const before=cnt({sw:g.attributes.skinWeight}),r=SP.smoothWeights(g,4,3),after=cnt(r);
 assert.equal(before,0,'avto-rigda har uchda ko’pi bilan 2 ta ta’sir');assert(after>0,'silliqlashdan keyin vaznlar tarqalmadi');
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<4;j++){s+=r.sw['get'+'XYZW'[j]](i);const b=r.si['get'+'XYZW'[j]](i);assert(b>=0&&b<4)}assert(Math.abs(s-1)<1e-4,'vazn yig’indisi 1 emas: '+s)}
 assert(g.attributes.skinWeight.array!==r.sw.array,'asl vaznlar o’zgarmasligi kerak')});
test('zstd dekoder: ko’p blokli, RLE blokli va Huffman/FSE kadrlar (3ds Max 2024+ oqimlari uchun)',async()=>{
 vm.runInContext(fs.readFileSync('js/zstd.js','utf8'),ctx);const dec=vm.runInContext('zstdDecode',ctx);
 const hex=s=>Uint8Array.from(s.match(/../g).map(x=>parseInt(x,16)));
 const same=(u,e,nm)=>{assert.equal(u.length,e.length,nm+': uzunlik mos emas');for(let i=0;i<e.length;i++)if(u[i]!==e[i])assert.fail(nm+': '+i+'-bayt mos emas')};
 /* A: “ab”×80000 — 2 blok, bloklar orasidagi holat va standart jadvallar */
 same(dec(hex("28b52ffda4007102005400001061620100fbffe50e0b450000000100fd70bb03020edb20b1")),Uint8Array.from({length:160000},(_,i)=>i%2?98:97),'ko’p blokli');
 /* B: deterministik matn — Huffman literallar + FSE ketma-ketliklar + checksum */
 let seed=12345;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
 const W=['mesh','vertex','node','poly','material','bitmap','scene','chunk','editable','0.5','1.0','3ds','max','zstd','Scene','ClassDirectory3','Editable Poly'];
 let t='';while(t.length<4000)t+=W[(rnd()*W.length)|0]+(rnd()<.2?'\n':' ');
 same(dec(hex("28b52ffd64a00e251a0022871617903b072cb262f1b48c8625db71f6792b457b7991992354ffffc8ffffff8db65eca2ebced7f42ec21b94cd15eea60c6394bca0182afd3c265302b2b92e982db711bee93eb362509b1d724010457cd51d496ab9ecb001092d5108189a881332928d4d83a2108c240244c2ded01210c8f40661c191a924925496a340693cc1530e3d633fbac6ccf47c113479e0580fedb6207bdd20a6781350b223273f7f26f5a020cd23ce513fa9f268a86aadd2f8c66d19047051605c9871b5f0b1652fd1afea3171c8c5a21331e573bac33c8ae24a7167a40796833932b56f36487c68331d98c7da8a495a80cc200eb21e7f6a2e4eb4af8d79c8835510e6196c6426aa430ebcbecf7a67646e2408580366898db54f378db24ea3ac25c5514d8de7cbcbe82b72b382c2de91386c2e529a3f33344d6ba1047333b8ce854b5d1f091d9b12643bbb2c56b58af03162437c409e9016088513c00a35ccf4e5d63123f0194df014460c18dca67e63856cf738c46e3a42f9a7629f25aa63fd638dbcae3a00941a1e28b7b13f259c48178578fccd5edd3f515b13d29fd96552724f1dd58531bd0a988328c8a3df028abb39ee4dcb9aed2aa621acec789e43d219a89765fdfa122950ad83fe6827c08055bd5a25e335fbdd79e83b894678a710d538e16cdb046db16e087964d791cbbe26941685e9928230e0cbcd43523a413f57d8215064ecc5f8facf236861057449aaa7b534b598d3ae06a46d18833ba0dd6fba405947c49c7906f1714304d78315e77027d15e64b8c08f5e62c62b29b6d1acc818e9988ed77d9100e973a7251932b7fafe202bb5cd8a34eafc6ce2d6e26b92609c6b99aba1ca45946bf3a323b03f69bf30d67ff5b4b4c9db143295fc2ab233497445f49320bbc26e9f9934012c84a3c80137a9206ad7257e0a3be014f2632c502f04b93ffacdc610cc8606ec2e1fff7214d1e372db77318d312bfa278397895834ea9db7c8d512c8102f0ad9ce9c3105e3bcb3518c2f92b187a63ac1f1e8dcbe643fe65b54f181e0d597413e56666e213283e0ab04026dcb8298fee053cacb15a52dbedf96d994a306210de0c41b62b9f7d0d3496c21053b698f9fab059f6dece09554ec3ab6959ed4d8826fa1ef5900068513088f5e971cd41b4df81c9e023f02a0d967a65d475a502b97415bf")),new TextEncoder().encode(t.slice(0,4000)),'Huffman/FSE');
 /* C: 300000 nol — RLE bloklar (o’lchami oqimdagi 1 baytdan katta) */
 same(dec(hex("28b52ffda4e09304005400001000000100fbff39c00202001000039f04002d28de26")),new(U8())(300000),'RLE');
 assert.throws(()=>dec(new(U8())(16).fill(1)),/zstd/,'zstd bo’lmagan ma’lumot xato berishi kerak')});
test('nomer: rasmiy formatlar joyi, 36 belgi, o’lcham, tuzilma, ranglar, xatolar va GLB aylanishi',async()=>{
 vm.runInContext(fs.readFileSync('js/nomer.js','utf8'),ctx);const N=ctx.NomerPlate;assert(N,'NomerPlate yo’q');
 const xs=t=>Array.from(N.layout(t).glyphs,g=>+g.x.toFixed(3));
 assert.deepEqual(xs('A123BC'),[114.75,182.25,233.75,285.25,350.75,405.75],'jismoniy shaxs formati');
 assert.deepEqual(xs('502GDA'),[111.25,161.75,212.25,290.05,347.95,405.85],'yuridik shaxs formati');
 const all='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
 for(let i=0;i<36;i+=6)N.build({region:all[i]+all[i+1],text:all.slice(i,i+6)});   /* 36 belgining hammasi: uchburchaklash yuzasi build ichida tekshiriladi */
 const g=N.build({region:'01',text:'A123BC'});g.updateMatrixWorld(true);
 const sz=new T.Box3().setFromObject(g).getSize(new T.Vector3()).multiplyScalar(1000);
 assert(Math.abs(sz.x-519.5)<1e-3&&Math.abs(sz.y-109.5)<1e-3&&Math.abs(sz.z-3)<1e-3,'o’lcham '+sz.toArray());
 const names=[];g.traverse(o=>names.push(o.name));
 for(const n of['plastina','hoshiya','ajratgich','hudud_kodi','belgilar','bayroq','UZ','bayroq_qizil_1','bayroq_qizil_2','bayroq_oq'])assert(names.includes(n),n+' yo’q');
 assert.equal(g.getObjectByName('belgilar').children.length,6);
 const pl=g.getObjectByName('plastina');assert.deepEqual(Array.from(pl.material,m=>m.color.getHex()),[0xffffff,0xb5b5b5]);assert.equal(pl.geometry.groups.length,2);
 assert.equal(g.getObjectByName('bayroq_kok').material.color.getHex(),0x3b8bd0);
 assert.equal(N.build({region:'01',text:'A123BC',flag:'rasmiy'}).getObjectByName('bayroq_kok').material.color.getHex(),0x0099b5);
 let t0=0,m0=0;g.traverse(m=>{if(!m.isMesh)return;m0++;t0+=m.geometry.index.count/3;const n=m.geometry.attributes.normal.array,p=m.geometry.attributes.position.array;
  let mx=0;for(const v of m.geometry.index.array)mx=Math.max(mx,v);assert(mx<p.length/3,m.name+': indeks chegaradan chiqdi');
  for(let i=0;i<n.length;i+=3)assert(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<1e-4,m.name+': normal birlik emas')});
 for(const[r,t,re]of[['01','A?3',/belgisi yo’q/],['','A1',/Hudud/],['001','A1',/1–2/],['01','',/Raqamni/],['01','1234567890',/uzun/]])assert.throws(()=>N.parseInput(r,t),re,r+'|'+t);
 const pi=(r,t)=>{const o=N.parseInput(r,t);return o.region+'|'+o.text};
 assert.equal(pi('01',' 10 a123bc '),'10|A123BC','«10 A123BC» bitta maydonda');assert.equal(pi('01','a 123 bc'),'01|A123BC','harf+raqam+harf hududni almashtirmaydi');
 const bin=await new Promise((ok,no)=>new T.GLTFExporter().parse(g,ok,no,{binary:true}));
 const back=await new Promise((ok,no)=>new T.GLTFLoader().parse(new(U8())(new Uint8Array(bin)).buffer,'',ok,no));let tri=0,n=0;back.scene.traverse(o=>{if(o.isMesh){n++;tri+=o.geometry.index.count/3}});
 assert.equal(tri,t0,'GLB: uchburchaklar soni');assert(n>=m0,'GLB: mesh soni')});
test('nomer: 21 tur — qatorlarga bo’lish, o’lcham, sig’ish va GLB aylanishi',async()=>{
 vm.runInContext(fs.readFileSync('js/nomer.js','utf8'),ctx);const N=ctx.NomerPlate,TT=Object.values(N.TEMPLATES);assert.equal(TT.length,21);
 const sp=(t,x)=>N.parseInput('01',x,t).lines.join('/');
 assert.equal(sp('kv-ustun','123AB'),'123/AB');assert.equal(sp('kv-katak-sariq','000MMM'),'000M/MM');assert.equal(sp('kv-katak','M123MM'),'M123/MM');assert.equal(sp('kv-bayroq','PAA123'),'PAA/123');assert.equal(sp('kv-t','T123456'),'123456/T');
 assert.throws(()=>N.parseInput('01','123','kv-ustun'),/Pastki qator/);assert.throws(()=>N.parseInput('01','123','kv-t'),/harf/);
 assert.equal(N.parseInput('01','c m d 1234','yashil').region,'','hududsiz tur');
 for(const t of TT){
  const ex=t.ex,g=N.build({tpl:t.id,region:ex[0],text:ex[1]});g.updateMatrixWorld(true);
  const sz=new T.Box3().setFromObject(g).getSize(new T.Vector3()).multiplyScalar(1000);
  assert(Math.abs(sz.x-(t.W-0.5))<1e-3&&Math.abs(sz.y-(t.H-0.5))<1e-3&&sz.z>=3-1e-3&&sz.z<=3.5+1e-3,t.id+': o’lcham '+sz.toArray());
  const P=N.plan({tpl:t.id,region:ex[0],text:ex[1]});
  for(const it of P.items)for(const c of it.c)for(const p of c)assert(p[0]>=3.5&&p[0]<=t.W-3.5&&p[1]>=3.5&&p[1]<=t.H-3.5,t.id+': '+it.id+' plastinadan chiqdi');
  const pl=g.getObjectByName('plastina');assert.equal(pl.material[0].color.getHex(),P.bodyHex);
  if(t.region)assert(g.getObjectByName('hudud_kodi'),t.id+': hudud yo’q');else assert(!g.getObjectByName('hudud_kodi'),t.id+': hudud bor');
  if(/bayroq|ustun|katak|standart|traktor/.test(t.id)&&t.id!=='kv-t')assert(g.getObjectByName('bayroq_qizil_1')&&g.getObjectByName('bayroq_qizil_2'),t.id+': qizil chiziqlar');
 }
 const bin=await new Promise((ok,no)=>new T.GLTFExporter().parse(N.build({tpl:'kv-katak',region:'01',text:'0123AB'}),ok,no,{binary:true}));assert(bin.byteLength>1000)});
/* ---- GTA V: YTD yozish, HQ, (ixtiyoriy) YFT ---- */
for(const f of['vendor/fflate.min.js','js/rsc7.js','js/ytd-write.js','js/yft-write.js']){if(f=='vendor/fflate.min.js')ctx.Uint8ClampedArray=Uint8ClampedArray;vm.runInContext(fs.readFileSync(f,'utf8'),ctx)}
test('YTD: yozish → o’qish (xesh tartibi, format, PSNR)',async()=>{
 const R=ctx.RSC7,W=128,H=64,a=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;a[k]=x*2;a[k+1]=y*4;a[k+2]=120+Math.sin(x*.2)*50;a[k+3]=255}
 const g=new Uint8ClampedArray(32*32*4);for(let i=0;i<1024;i++){g[i*4]=200;g[i*4+3]=i%5<2?0:255}
 const out=await ctx.YTDW.build([{name:'Body',w:W,h:H,rgba:a},{name:'glass',w:32,h:32,rgba:g}],{max:1024});
 const u=R.unpack(out);assert.equal(u.ver,13);const v=new DataView(u.raw.buffer,u.raw.byteOffset,u.raw.length),u32=o=>v.getUint32(o,true),u16=o=>v.getUint16(o,true);
 const X=p=>{const k=p>>>28;return k==5?p-0x50000000:u.sysSize+p-0x60000000};const L=X(u32(0x30)),Hs=X(u32(0x20));assert.equal(u16(0x38),2);
 let prev=-1;for(let i=0;i<2;i++){const t=X(u32(L+i*8));let nm='';for(let o=X(u32(t+0x28));u.raw[o];o++)nm+=String.fromCharCode(u.raw[o]);
  assert.equal(u32(Hs+i*4),R.joaat(nm));assert(u32(Hs+i*4)>prev,'xeshlar o’sish tartibida emas');prev=u32(Hs+i*4);
  const f=u32(t+0x58);assert.equal(f,nm=='glass'?0x35545844:0x31545844);assert.equal(u.raw[t+0x5d],nm=='glass'?6:8)}});
if(process.env.YFT_DONOR)test('YFT: donor asosida yozish → o’qish',async()=>{
 const buf=fs.readFileSync(process.env.YFT_DONOR),P=[],mk=(x,cat,key)=>{const n=24,pos=new Float32Array(n*3),nor=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=x+i%4;pos[i*3+1]=Math.floor(i/4);pos[i*3+2]=i%3;nor[i*3+2]=1}
  const idx=[];for(let i=0;i+2<n;i++)idx.push(i,i+1,i+2);return{name:'p',bone:null,cat,matKey:key,pos,nor,uv:null,col:null,idx}};
 const r=ctx.YFTW.build(buf,[mk(0,'paint','a'),mk(3,'glass','b')],[{key:'a',cat:'paint',tex:'t_a'},{key:'b',cat:'glass',tex:'t_b'}],{name:'x'});
 assert.equal(r.info.geoms,2);assert.equal(r.info.shaders,2);const u=ctx.RSC7.unpack(r.bytes);assert.equal(u.ver,162)});

test('GTA V sarlavha: YFT 162 / YDR 165 / YTD 13 va versiya bayroqlari',async()=>{
 const G=ctx.GTA5Write||(typeof GTA5Write!='undefined'&&GTA5Write);if(!G)return;
 const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());m.updateMatrixWorld(true);
 for(const[o,ver,sn,gn]of[[{},162,0xa,0x2],[{ydr:true},165,0xa,0x5]]){const b=G.yftBuildFromMeshes([m],Object.assign({fflate:ctx.fflate},o),T),h=new DataView(b.buffer,b.byteOffset);
  assert.equal(h.getUint32(4,true),ver);assert.equal(h.getUint32(8,true)>>>28,sn);assert.equal(h.getUint32(12,true)>>>28,gn)}});

/* ---- v0.0.74: OBJ eksport, avto-tarix, root yo’q DFF ---- */
function sandbox(files,setup){const c={console,setTimeout,clearTimeout,TextEncoder,TextDecoder,addEventListener(){},document:{hidden:false},toast(){},tex:{}};c.window=c;vm.createContext(c);
 vm.runInContext(fs.readFileSync('vendor/three.min.js','utf8'),c);setup&&setup(c);files.forEach(f=>vm.runInContext(typeof f=='string'?fs.readFileSync(f,'utf8'):f.code,c));return c}
test('OBJ eksport: ko’rinmas/dummy tashlanadi, material guruhlari, MTL',async()=>{
 const src=fs.readFileSync('js/export.js','utf8'),part=src.slice(src.indexOf('function objOut'),src.indexOf('/* ---- eksport ---- */'));
 const c=sandbox([{code:part}],c=>{const T=c.THREE;c.root=new T.Group();c.meshes=()=>{const a=[];c.root.traverse(o=>o.isMesh&&a.push(o));return a}});
 const T=c.THREE,mk=(n,x,d)=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),[0,1,2,3,4,5].map(i=>new T.MeshStandardMaterial({name:'m'+i})));m.name=n;m.position.x=x;if(d)m.userData.dummy=true;c.root.add(m);return m};
 mk('a',0);mk('b',3,true);mk('c',5).visible=false;c.root.updateMatrixWorld(true);
 const o=c.objOut('x'),L=o.obj.split('\n');assert.equal(L.filter(l=>l.startsWith('v ')).length,24);assert.equal(L.filter(l=>l.startsWith('f ')).length,12);
 assert(/mtllib x\.mtl/.test(o.obj));assert.equal((o.mtl.match(/newmtl/g)||[]).length,6)});
test('Avto-tarix: qo’shish/ko’chirish/rang/geometriya/o’chirish — undo va redo',async()=>{
 const U=[],R2=[];const c=sandbox(['js/autohist.js'],c=>{const T=c.THREE;c.root=new T.Group();c.tc={dragging:false};c.refresh=()=>{};
  c.CMD={register(u,r,l){U.push({u,r,l});R2.length=0},undo(){const k=U.pop();if(k){k.u();R2.push(k)}},redo(){const k=R2.pop();if(k){k.r();U.push(k)}},execute(k){k.execute();U.push({u:k.undo,r:k.redo,l:k.label})},clear(){},manager:{maxHistory:50}}});
 const T=c.THREE,A=c.AUTOHIST,m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xff0000}));c.root.add(m);A.commit();
 m.position.x=4;A.commit();m.material.color.set(0x00ff00);A.commit();const P=m.geometry.attributes.position,v0=P.array[0];P.array[0]=7;P.needsUpdate=true;A.commit();c.root.remove(m);A.commit();
 assert.equal(U.length,5);while(U.length)c.CMD.undo();assert.equal(c.root.children.length,0);
 while(R2.length)c.CMD.redo();assert.equal(c.root.children.length,0);c.CMD.undo();assert.equal(c.root.children[0],m);assert.equal(P.array[0],7);
 c.CMD.undo();assert.equal(P.array[0],v0);assert.equal(m.material.color.getHex(),0x00ff00);c.CMD.undo();assert.equal(m.material.color.getHex(),0xff0000);c.CMD.undo();assert.equal(m.position.x,0)});
test('DFF: root dummy yozilmaydi (addRoot=false) va bor (true)',async()=>{
 const c=sandbox(['js/dff-write.js'],c=>{const T=c.THREE;c.root=new T.Group();c.meshes=()=>{const a=[];c.root.traverse(o=>o.isMesh&&a.push(o));return a}});
 const T=c.THREE;[['body',0],['door_lf_dummy',2]].forEach(([n,x])=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());m.name=n;m.position.x=x;c.root.add(m)});
 const names=a=>{const d=c.dffOut(a);return Buffer.from(d).toString('latin1')};
 assert(/root/.test(names(true)));assert(!/root/.test(names(false)))});
/* ---- v0.0.86: DFF eksport — rang yaxlitlash va asl tuzilish (foydalanuvchi: Scene.dff → exportScene.dff farqi) ---- */
test('Rang: getHex yaxlitlaydi (oq 255 qoladi), aylanishda rang pasaymaydi',async()=>{
 const c=sandbox(['js/uzview-data.js']),T=c.THREE;
 assert.equal(T.ColorManagement.legacyMode,false,'rang konveyeri yoqilgan bo’lishi kerak (ilovadagidek)');
 const k=new T.Color();let bad=0;
 for(let i=0;i<256;i++){const h=i<<16|((i*7)&255)<<8|((255-i)&255);k.setHex(h);if(k.getHex()!==h)bad++}
 assert.equal(bad,0,'getHex()→setHex() aylanishi aniq bo’lishi kerak');
 k.set(0xffffff);for(let i=0;i<5;i++)k.setHex(k.getHex());
 assert.equal(Math.round(k.r*255),255,'oq rang aylanishda pasaymasligi kerak');assert.equal(k.getHexString(),'ffffff');
 k.set(0x336699);assert.equal(k.getHexString(),'336699')});
test('DFF: material rangi — asl rang tiklanadi, o’zgartirilgani sRGB bo’lib yoziladi',async()=>{
 const c=sandbox(['js/uzview-data.js','js/dff-write.js'],c=>{c.rwName=n=>String(n)}),T=c.THREE,tex=new T.Texture();
 const mk=(o,withMap)=>{const m=new T.MeshStandardMaterial();m.userData=Object.assign({},o);if(withMap)m.map=tex;return m},raw=(m,v)=>m.color.setRGB(v/255,v/255,v/255);
 let m=mk({tex:'kuk',rwCol:[0,145,254,254]},true);raw(m,253);   // eski xato: oq 253 ga tushgan
 assert.deepEqual(c.rwMatCol(m),[0,145,254,254],'253 gacha tushgan teksturali material asl rangini qaytarishi kerak');
 m=mk({tex:'kuk',rwCol:[0,145,254,254]},true);m.color.set(0xffffff);
 assert.deepEqual(c.rwMatCol(m),[0,145,254,254],'oq (tekstura qo’llangan) → asl rang');
 m=mk({rwCol:[60,255,0,255]});raw(m,60);m.color.setRGB(60/255,1,0);
 assert.deepEqual(c.rwMatCol(m),[60,255,0,255],'teksturasiz, o’zgarmagan → asl');
 m=mk({rwCol:[60,255,0,200]});m.color.set('#336699');
 assert.deepEqual(c.rwMatCol(m),[51,102,153,200],'rang tanlagichdagi rang sRGB bo’lib yoziladi, alfa saqlanadi');
 m=mk({rwCol:[60,255,0,255]});m.color.set(0xffffff);
 assert.deepEqual(c.rwMatCol(m),[255,255,255,255],'teksturasiz materialda foydalanuvchi tanlagan oq rang yo’qolmasligi kerak');
 m=mk({});m.color.set('#336699');assert.deepEqual(c.rwMatCol(m),[51,102,153,255],'dastur materiali (rwCol yo’q)');
 m=mk({tex:'oq'},true);m.color.set(0xffffff);assert.deepEqual(c.rwMatCol(m),[255,255,255,255])});
test('DFF: BinMesh asl faylda bo’lsa saqlanadi (ixcham rejimda ham), bo’lmasa yozilmaydi',async()=>{
 const c=sandbox(['js/uzview-data.js','js/dff-write.js','js/dff-read.js'],c=>{c.rwName=n=>String(n);c.mkDummy=n=>{const d=new c.THREE.Mesh(new c.THREE.BufferGeometry(),new c.THREE.MeshBasicMaterial());d.userData.dummy=true;d.name=n;return d}}),T=c.THREE;
 const has=(u,t)=>{for(let i=0;i+12<=u.length;i++)if(u[i]==(t&255)&&u[i+1]==(t>>8&255)&&u[i+2]==0&&u[i+3]==0&&u[i+8]==255&&u[i+9]==255&&u[i+10]==3&&u[i+11]==0x18)return true;return false};
 const box=()=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());m.name='body';return m};
 const out=(m)=>{c.root=new T.Group();c.root.add(m);c.root.updateMatrixWorld(true);return c.dffOut(false)};
 assert(!has(out(box()),0x50E),'ixcham rejimda oddiy mesh BinMesh’siz yoziladi');
 c.DFF_COMPACT=false;const full=out(box());assert(has(full,0x50E),'ixcham o’chiq — BinMesh yoziladi');
 const g=c.dff(full.buffer.slice(full.byteOffset,full.byteOffset+full.byteLength));let im=null;g.traverse(o=>{if(o.isMesh&&!o.userData.dummy)im=o});
 assert(im&&im.userData.rwBin===1,'import BinMesh borligini eslab qolishi kerak');
 c.DFF_COMPACT=true;const again=(()=>{c.root=new T.Group();c.root.add(g);c.root.updateMatrixWorld(true);return c.dffOut(false)})();
 assert(has(again,0x50E),'asl DFF da BinMesh bo’lgan — ixcham rejimda ham saqlanadi');
 assert(!has(out(box()),0x50E),'yangi mesh — ixcham rejimda BinMesh’siz')});
/* ---- v0.0.84/85: uz-car-studio 3D ko’rinishi (js/uzview-*.js) ---- */
function uzBox(){const noop=()=>{},g2=new Proxy({},{get:(t,k)=>/^create.*Gradient$/.test(k)?()=>({addColorStop:noop}):k==='measureText'?()=>({width:10}):noop,set:()=>true});
 return sandbox(['js/uzview-data.js','js/uzview-gfx.js','js/uzview-front.js'],c=>{c.document={hidden:false,createElement:()=>({width:0,height:0,style:{},getContext:()=>g2})}})}
test('3D ko’rinish: 8 ta muhit to’plami va 7 ta kamera pozasi to’g’ri',async()=>{
 const c=uzBox(),D=c.UZV.data;assert.equal(D.ENV_ORDER.length,8);
 for(const id of D.ENV_ORDER){const p=D.ENVIRONMENT_PRESETS[id];
  assert(p.keyPos.every(Number.isFinite)&&Math.hypot(...p.keyPos)>1,id+': keyPos');
  for(const k of['bgHex','fogHex','keyColor','rimColor','hemiSky','hemiGround','floorHex'])assert(/^#[0-9a-f]{6}$/i.test(p[k]),id+'.'+k);
  assert(p.hemiIntensity>0&&p.keyIntensity>0,id+': intensivlik');
  assert(Number.isFinite(p.envI)&&p.envI>0&&p.envI<3,id+': envI (muhit yorqinligi)')}
 /* Studiya = manbadagidek (1); tun va kechqurun qorong’i, kunduz yorqin — yoritish rejimi ko’zga ko’rinishi uchun */
 const E=D.ENVIRONMENT_PRESETS;assert.equal(E.studio.envI,1);assert(E.night.envI<E.sunset.envI&&E.sunset.envI<1&&E.daylight.envI>1&&E.sunny.envI>E.daylight.envI,'envI tartibi');
 assert.equal(D.CAMERA_PRESETS.length,7);
 for(const pr of D.CAMERA_PRESETS){const q=D.getCameraPresetPose(pr,{length:4.8,width:2,height:1.4});assert(q.position.concat(q.target).every(Number.isFinite),pr)}});
test('3D ko’rinish: namunaviy avtomobil butunlay olib tashlangan (katalog, quruvchi, sozlamalar, fayl)',async()=>{
 const c=uzBox(),D=c.UZV.data;
 assert.equal(c.UZV.car,undefined,'UZV.car qolmasligi kerak');
 for(const k of['CAR_CATALOG','CAR_CATEGORIES','PAINT_SWATCHES','find','createDefaultCarConfig','applyPaintFinishPreset','applyTuningPackage'])assert.equal(D[k],undefined,k+' qolmasligi kerak');
 assert(!fs.existsSync('js/uzview-car.js'),'js/uzview-car.js o’chirilgan bo’lishi kerak');
 for(const f of fs.readdirSync('js').filter(f=>/^(uzview|settings|core|editor)/.test(f))){const t=fs.readFileSync('js/'+f,'utf8');
  assert(!/tcCar|setCarOn|UZS\.setCar|CAR_CATALOG|selectPart|uzv-car-only/.test(t),f+': avtomobil izlari qolgan')}});
test('Old tomonni aniqlash: GTA uslubidagi nomlar — 4 yo’nalish (±X, ±Z) to’g’ri topiladi',async()=>{
 const c=uzBox(),T=c.THREE,F=c.UZV.front,V=T.Vector3;
 const box=(n,w,h,d,x,y,z,dm)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());m.name=n;m.position.set(x,y,z);if(dm)m.userData.dummy=1;return m};
 const car=(th,off)=>{const g=new T.Group();   // old tomon −Z da qurilgan, so’ng Y atrofida buriladi
  [['chassis',1.8,.6,4.4,0,.6,0],['cabin',1.5,.5,2,0,1.1,.4],['wheel_lf_dummy',.3,.6,.6,.9,.3,-1.4,1],['wheel_rf_dummy',.3,.6,.6,-.9,.3,-1.4,1],['wheel_lb_dummy',.3,.6,.6,.9,.3,1.4,1],['wheel_rb_dummy',.3,.6,.6,-.9,.3,1.4,1],['bonnet_dummy',1,.1,1,0,.9,-1.7,1],['boot_dummy',1,.1,.8,0,.95,1.9,1]].forEach(r=>g.add(box(...r)));
  g.rotation.y=th;g.position.set(off[0],0,off[1]);const r=new T.Group();r.add(g);return r};
 for(const[th,ex,ez] of[[0,0,-1],[Math.PI,0,1],[-Math.PI/2,1,0],[Math.PI/2,-1,0]]){
  const r=F.detect(car(th,[11,-5]));assert.equal(r.src,'nomlar');assert(Math.abs(r.v.x-ex)<1e-6&&Math.abs(r.v.z-ez)<1e-6,'th='+th+' → ('+r.v.x+','+r.v.z+')')}
 /* faqat farlar bor: markazga nisbatan */
 const o=new T.Group();o.add(box('body',1.8,.6,4.4,0,.6,0),box('headlights',1.5,.2,.1,0,.8,2.2));const r=F.detect(o);assert(r.v.z===1&&r.src==='nomlar')});
test('Old tomonni aniqlash: nomlar yo’q — geometriya (kabina orqada), kub va bo’sh sahna — standart −Z',async()=>{
 const c=uzBox(),T=c.THREE,F=c.UZV.front;
 const box=(n,w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());m.name=n;m.position.set(x,y,z);return m};
 const car=th=>{const g=new T.Group();g.add(box('mesh1',1.8,.55,4.4,0,.55,0),box('mesh2',1.5,.5,1.9,0,1.05,.5),box('mesh3',1.8,.25,.9,0,.85,1.7));g.rotation.y=th;const r=new T.Group();r.add(g);return r};
 for(const[th,ex,ez] of[[0,0,-1],[Math.PI,0,1],[-Math.PI/2,1,0],[Math.PI/2,-1,0]]){
  const r=F.detect(car(th));assert.equal(r.src,'shakl');assert(Math.abs(r.v.x-ex)<1e-6&&Math.abs(r.v.z-ez)<1e-6,'shakl th='+th)}
 const k=new T.Group();k.add(box('Cube',1,1,1,0,.5,0));let r=F.detect(k);assert(r.v.z===-1&&r.src==='standart');
 r=F.detect(new T.Group());assert(r.v.z===-1&&r.src==='standart')});
test('Old tomonni aniqlash: nom qoidalari (kapot/bagaj, faralar, g’ildiraklar, bamper) old va orqani adashtirmaydi',async()=>{
 const F=uzBox().UZV.front,side=n=>{const x=F.norm(n);for(const r of F.RULES)if(r[0].test(x))return r[2];return 0};
 for(const n of['bonnet_dummy','headlights','headlights2','Wheel_FL.001','WheelFR','wheel_rf_dummy','bump_front_dummy','Front_Bumper','door_lf_dummy','kapot','fara','HeadLight_L','front_spoiler','windscreen_dummy'])assert.equal(side(n),1,n+' → old');
 for(const n of['boot_dummy','taillights','taillights2','Wheel_RR','wheel_lb_dummy','bump_rear_dummy','Rear_Bumper','door_rr_dummy','bagaj','BrakeLight','Tail_Lamp_R','exhaust_ok','rear_window','Spoiler','stop'])assert.equal(side(n),-1,n+' → orqa');
 for(const n of['chassis_vlo','body','Cube','mesh 1','roof','Object003'])assert.equal(side(n),0,n+' → belgisiz')});
test('3D ko’rinish: muhit intensivligi (envMapIntensity) — host materiallari .45 ni saqlaydi, nusxada ikki marta ko’paymaydi',async()=>{
 const c=uzBox(),T=c.THREE,U=c.UZV;U.envI=.5;
 const a=new T.MeshStandardMaterial();assert.equal(a.envMapIntensity,.5,'sahna materiali: faqat muhit intensivligi');
 const h=new T.MeshStandardMaterial();h.userData.envSet=1;h.envMapIntensity=.45;assert(Math.abs(h.envMapIntensity-.225)<1e-9,'host materiali: .45 × muhit');
 const k=h.clone();assert(Math.abs(k.envMapIntensity-.225)<1e-9,'nusxa: ikki marta ko’paymasligi kerak');
 U.envI=1;assert(Math.abs(k.envMapIntensity-.45)<1e-9);
 const e=new T.MeshStandardMaterial({envMap:new T.Texture()});e.envMapIntensity=2;assert.equal(e.envMapIntensity,2,'o’z envMap i bor material: o’z qiymati');
 /* akslar kuchi (sozlama) × yoritish rejimi ko’paytiruvchisi */
 U.envR=.5;U.envP=.4;U.setEnvI();assert(Math.abs(U.envI-.2)<1e-9,'envI = envR × envP');
 const f=new T.MeshStandardMaterial();assert(Math.abs(f.envMapIntensity-.2)<1e-9,'pol materiali rejim yorqinligini oladi')});
/* ---- v0.0.86: takroriy boshqaruvlar olib tashlandi (har bir vazifa faqat bitta joyda) ---- */
test('Interfeys: takroriy boshqaruvlar yo’q (Old/O’ng/Yuqori faqat dockda, bitta Ortho, bitta statistika, id lar noyob)',async()=>{
 const html=fs.readFileSync('index.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),seen=new Set(),dup=ids.filter(i=>seen.has(i)||!seen.add(i));
 assert.deepEqual(dup,[],'id lar noyob bo’lishi kerak: '+dup);
 assert(!/data-v=/.test(html),'yuqori paneldagi data-v (Old/O’ng/Yuqori) tugmalari olib tashlangan bo’lishi kerak');
 assert(!/id="gzo"/.test(html),'gizmo yonidagi ikkinchi Ortho tugmasi olib tashlangan bo’lishi kerak');
 assert.equal((html.match(/id="ortho"/g)||[]).length,1);
 assert(/<span id="st"><\/span>/.test(html),'#st bo’sh: sonlar faqat chap holat yorliqlarida');
 const vh=/<div id="vh">([\s\S]*?)<\/div>/.exec(html)[1],labels=[...vh.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]);
 for(const t of['Old','O’ng','Yuqori','Orqa','Chap','Pastdan'])assert(!labels.includes(t),'#vh da “'+t+'” bo’lmasligi kerak (pastdagi dockda bor)');
 assert.equal(new Set(labels).size,labels.length,'#vh tugma yozuvlari takrorlanmasin');
 /* menyu bandlari: index.html dagi va more.js da yaratiladigan bir xil yozuvlar ikki marta uchramasin */
 const stat=[...html.matchAll(/<details class="mn"><summary>[^<]*<\/summary>([\s\S]*?)<\/details>/g)].flatMap(m=>[...m[1].matchAll(/<button[^>]*>([^<]+)<\/button>/g)].map(b=>b[1].trim().toLowerCase()));
 const dyn=[...fs.readFileSync('js/more.js','utf8').matchAll(/\['(\w+)','([^']+)',/g)].map(m=>m[2].trim().toLowerCase()),all=stat.concat(dyn),cnt={};
 all.forEach(t=>cnt[t]=(cnt[t]||0)+1);const twice=Object.keys(cnt).filter(t=>cnt[t]>1);
 assert.deepEqual(twice,[],'menyularda bir xil yozuv takrorlangan: '+twice.join(' | '));
 /* Numpad 1/3/7 — dockdagi ko’rinishlar (modelning old/o’ng/yuqori tomoni) */
 const ft=fs.readFileSync('js/features.js','utf8');assert(/camPreset\(p\)/.test(ft)&&!/data-v/.test(ft),'Numpad dock ko’rinishlarini ishlatadi');
 /* tarjima kaliti: yangi yozuv uchala lug’atda bor, eskisi qolmagan */
 const lab='Ko’rinish tugmalari (Ortho, Karkas…)';
 assert(fs.readFileSync('js/settings.js','utf8').includes(lab));
 for(const f of['i18n.js','i18n-ar.js','i18n-extra.js']){const t=fs.readFileSync('js/'+f,'utf8');assert(t.includes(lab),f+': yangi kalit yo’q');assert(!t.includes('Ko’rinish tugmalari (Ortho, Old…)'),f+': eski kalit qolgan')}});
test('Interfeys: olib tashlangan tugmalarga havolalar qolmagan (#gzo, #rot, #flp, #iso, #shw, #gtahq, [data-v])',async()=>{
 for(const f of fs.readdirSync('js').filter(f=>f.endsWith('.js'))){const t=fs.readFileSync('js/'+f,'utf8');
  const m=/['"`]#(gzo|rot|flp|iso|shw|gtahq)['"` ]|\[data-v[\]=]/.exec(t);assert(!m,f+': olib tashlangan elementga havola: '+(m&&m[0]))}
 /* yashirin qoldirilganlar (boshqa modullar ularni bosadi / holatini o’qiydi) hamon mavjud */
 const html=fs.readFileSync('index.html','utf8'),more=fs.readFileSync('js/more.js','utf8'),css=fs.readFileSync('css/simple.css','utf8');
 assert(/id="edit"/.test(html)&&/#vh #edit\{display:none\}/.test(css),'#edit yashirin, lekin DOM da');
 assert(/\['msr',/.test(more)&&/#msr\{display:none!important\}/.test(css),'#msr yashirin, lekin DOM da (#tmsr uni bosadi)')});
test('Ko’rinish yorlig’i: dockdagi 6 ta ko’rinish modelning old tomoniga nisbatan to’g’ri nomlanadi (4 yo’nalish)',async()=>{
 const src=fs.readFileSync('js/blender-ui.js','utf8'),m=/function viewKey\(\)\{[\s\S]*?\n return 'user'\}/.exec(src);assert(m,'viewKey topilmadi');
 const c=sandbox([],()=>{}),T=c.THREE,Y=new T.Vector3(0,1,0),D=uzBox().UZV.data;let FR=null;
 c.UZV={stage:{frontRight:()=>FR}};c.cam=new T.PerspectiveCamera();c.ctl={target:new T.Vector3()};vm.runInContext(m[0],c);
 const key=(pos,tg)=>{c.cam.position.copy(pos);c.ctl.target.copy(tg);return vm.runInContext('viewKey()',c)};
 for(const fd of[[0,0,-1],[0,0,1],[1,0,0],[-1,0,0]]){
  FR={f:new T.Vector3(fd[0],0,fd[2]),r:new T.Vector3(-fd[2],0,fd[0])};const th=Math.atan2(-fd[0],-fd[2]);
  for(const [p,k] of[['front','front'],['rear','back'],['left','left'],['right','right'],['top','top'],['bottom','bottom'],['default','user']]){
   const q=D.getCameraPresetPose(p,{length:4.8,width:1.9,height:1.4}),pos=new T.Vector3(...q.position),tg=new T.Vector3(...q.target);
   pos.applyAxisAngle(Y,th);tg.applyAxisAngle(Y,th);assert.equal(key(pos,tg),k,'old tomon '+fd+': '+p+' → '+k)}}
 /* ~8° dan ko’p og’gan ko’rinish — “Erkin”; model ochilmagan (stage yo’q) bo’lsa ham tepa/past aniqlanadi */
 FR={f:new T.Vector3(0,0,-1),r:new T.Vector3(1,0,0)};
 assert.equal(key(new T.Vector3(3,.3,-10),new T.Vector3()),'user','~17° og’gan — Erkin');assert.equal(key(new T.Vector3(.5,.5,-10),new T.Vector3()),'front','~3° og’gan — Old');
 c.UZV={};assert.equal(key(new T.Vector3(0,9,.01),new T.Vector3()),'top');assert.equal(key(new T.Vector3(0,.2,-9),new T.Vector3()),'user')});
(async()=>{let bad=0;for(const[n,f]of tests){try{await f();console.log('✓',n)}catch(e){bad++;console.log('✗',n,'\n   ',e.message)}}
 console.log(bad?'\n'+bad+' ta test yiqildi':'\nHamma testlar o’tdi');process.exit(bad?1:0)})();
