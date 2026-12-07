/* ---- UZ Car Studio 3D viewport → 3D Studiya (1/5): ma’lumotlar ----
   Manba: uz-car-studio (src/data/materialPresets.ts, utils/studioLogic.ts, types/studio.ts).
   Bu fayl faqat ma’lumot va sof funksiyalar: 8 ta muhit (yoritish) to’plami, sahna sozlamalari, kamera pozalari.
   (v0.0.85: namunaviy avtomobil va uning katalogi olib tashlandi — sahna bo’sh bo’lsa faqat studiya ko’rinadi.)
   THREE ga bog’liq emas, faqat ColorManagement yoqiladi (qo’shimcha modullar rang yaratishdan oldin).
   Eslatma: three r147 da ColorManagement.legacyMode=false — r152+ dagi “standart” rang konveyeri (sRGB → chiziqli). */
(function(){
'use strict';
if(typeof THREE!=='undefined'&&THREE.ColorManagement&&'legacyMode' in THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
/* v0.0.86: three r147 da Color.getHex() kasrni yaxlitlamay KESADI (oq 255 → 254). ColorManagement yoqilganda (sRGB ↔ chiziqli) bu xato
   rang har bir getHex()→setHex() aylanishida (bekor qilish, Teksturalar panelidan qaytarish, rang tanlagich) pasayib ketardi:
   oq 255 → 253 — DFF eksportida material rangi 253,253,253 bo’lib, asl rang (masalan 0,145,254) yo’qolardi. r152+ dagidek yaxlitlaymiz. */
if(typeof THREE!=='undefined'&&THREE.Color&&THREE.Color.prototype.getHex&&!THREE.Color.prototype.getHex.rounded){
 const P=THREE.Color.prototype,_c={r:0,g:0,b:0},q8=v=>Math.round(Math.min(255,Math.max(0,v*255)));
 P.getHex=function(cs){this.getRGB(_c,cs||'srgb');return q8(_c.r)<<16^q8(_c.g)<<8^q8(_c.b)};
 P.getHex.rounded=true;
 P.getHexString=function(cs){return('000000'+this.getHex(cs).toString(16)).slice(-6)}}

const ENV_ORDER=['studio','daylight','sunset','night','sunny','cloudy','soft','hard'];
/* envI — muhit (IBL) yorqinligi ko’paytiruvchisi. Manbada (r187) hamma muhitda 1 edi, shuning uchun modelning ko’rinishi deyarli o’zgarmasdi;
   3D Studiya’da yoritish rejimi ko’zga ko’rinishi uchun har bir rejimga o’z qiymati berilgan (Studiya = 1 — manbadagidek). */
const E=(bg,keyColor,keyIntensity,keyPos,hemiSky,hemiGround,hemiIntensity,rimColor,rimIntensity,floorHex,envI)=>({bgHex:bg,fogHex:bg,keyColor,keyIntensity,keyPos,hemiSky,hemiGround,hemiIntensity,rimColor,rimIntensity,floorHex,envI});
const ENVIRONMENT_PRESETS={
 studio:E('#18191C','#FFF7ED',2.3,[6,9,6],'#CBD5E1','#1E293B',.85,'#FF9F24',1.4,'#1D1E22',1),
 daylight:E('#93B5CE','#FFFBEB',2.8,[10,14,8],'#BAE6FD','#475569',1.1,'#E0F2FE',.9,'#3A414A',1.25),
 sunset:E('#2C1D24','#FB923C',2.7,[-11,4.5,7],'#FDBA74','#1E1B24',.75,'#F43F5E',1.6,'#241B20',.5),
 night:E('#0B0D14','#93C5FD',1.3,[5,10,-5],'#1E3A8A','#09090B',.45,'#FF9F24',1.9,'#101218',.2),
 sunny:E('#B8D4E8','#FEF3C7',3.1,[12,16,4],'#E0F2FE','#64748B',1,'#FDE68A',.8,'#464C54',1.4),
 cloudy:E('#5A6572','#E2E8F0',1.7,[4,12,6],'#CBD5E1','#334155',1.25,'#94A3B8',.7,'#373E47',1.1),
 soft:E('#1F2024','#FFFFFF',1.9,[4,10,8],'#F1F5F9','#27272A',1.15,'#E2E8F0',1,'#232428',1.15),
 hard:E('#101012','#FFFBEB',3.4,[9,8,5],'#475569','#09090B',.35,'#FF9F24',2.1,'#141416',.35)
};
/* to’ldiruvchi (fill) yorug’lik — barcha muhitlarda bir xil (environmentRig.ts) */
const FILL={color:'#93C5FD',intensity:.8,pos:[-7,5,4]};
const RIM_POS=[0,4.5,-8];

/* ---------- standart sozlamalar (studioLogic.ts) ---------- */
function createDefaultSceneSettings(){
 return {environment:'studio',shadowsEnabled:true,ambientOcclusion:true,reflectionIntensity:1,exposure:1.1,showGridFloor:true,backgroundColor:'#18191C',useCustomBg:false}}

/* ---------- kamera pozalari (getCameraPresetPose) ----------
   Manba kadri: avtomobil old tomoni −Z ga qaragan, o’ng tomoni +X. dim.length — old o’qi bo’ylab o’lcham. Modelning haqiqiy old tomoniga
   burish uzview.js dagi pose() da (Y o’qi atrofida). */
function getCameraPresetPose(preset,dim){
 const maxDim=Math.max(dim.length,dim.width,dim.height),dist=Math.max(4.8,maxDim*1.38),cy=dim.height*.42;
 switch(preset){
  case 'front':return {position:[0,cy+.35,-dist],target:[0,cy,0]};
  case 'rear':return {position:[0,cy+.4,dist],target:[0,cy,0]};
  case 'left':return {position:[-dist,cy+.3,0],target:[0,cy,0]};
  case 'right':return {position:[dist,cy+.3,0],target:[0,cy,0]};
  case 'top':return {position:[0,dist*1.25,.01],target:[0,0,0]};
  case 'bottom':return {position:[0,-dist*.9,.1],target:[0,.2,0]};
  default:return {position:[dist*.72,cy+dist*.34,-dist*.78],target:[0,cy,0]}}}

window.UZV=window.UZV||{};
window.UZV.data={ENV_ORDER,ENVIRONMENT_PRESETS,FILL,RIM_POS,createDefaultSceneSettings,getCameraPresetPose,
 CAMERA_PRESETS:['default','front','rear','left','right','top','bottom']};
})();
