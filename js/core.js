const $=s=>document.querySelector(s),vp=$('#vp'),cv=$('#c');
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)};
/* 3D ko’rinish sahnasi uz-car-studio (Viewport3D) dan olingan: js/uzview*.js. R / S / cam / ctl / root / dl nomlari avvalgidek qoladi */
const UZS=UZV.createStage({cv,vp,toast});
const R=UZS.R,S=UZS.S,cam=UZS.cam,ctl=UZS.ctl,root=UZS.root,dl=UZS.rig.key;
const grid=new THREE.GridHelper(20,20,0x5a6578,0x333a47),axs=new THREE.AxesHelper(10);grid.visible=axs.visible=false;S.add(grid,axs);UZS.helpers.push(grid,axs);   /* muharrir yordamchilari: “Panjara” tugmasi yoqadi; suratga olishda yashiriladi */
const tc=new THREE.TransformControls(cam,cv);S.add(tc);UZS.tc=tc;
tc.addEventListener('dragging-changed',e=>ctl.enabled=!e.value);
tc.addEventListener('objectChange',()=>UZS.markDirty());
let sel=null,wire=false,name='model';
cv.addEventListener('webglcontextlost',e=>e.preventDefault());   /* ko’rinadigan xabar — uzview-ui.js dagi qoplama */
cv.addEventListener('webglcontextrestored',()=>{try{R.setSize(vp.clientWidth||1,vp.clientHeight||1,false)}catch(x){}});
(()=>{let f=0;const go=()=>{f=0;const r=vp.getBoundingClientRect();if(r.width>0&&r.height>0){R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}};go();new ResizeObserver(()=>{if(!f)f=requestAnimationFrame(go)}).observe(vp)})();
(function loop(){requestAnimationFrame(loop);const t=performance.now(),dt=loop.t?(t-loop.t)/1000:0;loop.t=t;UZS.tick(dt);ctl.update();if(window.bh){bh.visible=!!sel;sel&&bh.setFromObject(sel)}R.render(S,cam)})();
