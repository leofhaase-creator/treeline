// ===================== Taschenlampe (Teil 3, 05.12.) =====================
// Nur zu Fuß. Ein Lichtkegel ohne Schatten (sparsam fürs iPad). Das Licht wird erst beim ersten Einschalten
// in die Szene gesetzt (einmal Shader neu bauen) und danach nur noch hell/dunkel geschaltet.
// Schweiß leuchtet im Kegel auf (blood.js, LAMPU). Licht macht dich für Wild sichtbarer (Sichtbarkeit, senseUpdate).
// Kaufen: Shop → Ausrüstung (SH.extras enthält 'lampe'), 100 $.
const LAMP={on:false,light:null,target:null,tipped:false};
function lampOwned(){return !!(SH&&Array.isArray(SH.extras)&&SH.extras.includes('lampe'))||(typeof RANGE_FREE!=='undefined'&&RANGE_FREE.on)}
function lampAllowed(){return started&&!ended&&(PL.onFoot||(typeof isStand==='function'&&isStand()))&&!(typeof LODGE!=='undefined'&&LODGE.in)&&!(typeof VEHG!=='undefined'&&VEHG.driving)}
function lampMake(){
  if(LAMP.light)return;
  const l=new THREE.SpotLight(0xfff0d8,0,48,.36,.5,1.3);l.castShadow=false;
  const t=new THREE.Object3D();scene.add(t);l.target=t;scene.add(l);LAMP.light=l;LAMP.target=t;
}
function lampSet(on,quiet){
  on=!!on;
  if(on&&!lampOwned()){if(!quiet)msg('Keine Taschenlampe – im Waffenschrank unter „Zubehör“ kaufen',3);return}
  if(on&&!lampAllowed()){if(!quiet)msg('Die Taschenlampe geht nur zu Fuß',2.5);return}
  LAMP.on=on;if(on)lampMake();
  document.body.classList.toggle('lampOn',on);
  try{click(on?2400:1800,.18)}catch(e){}
  if(on&&!LAMP.tipped&&typeof PC!=='undefined'&&PC.on){LAMP.tipped=true;msg('Taschenlampe an · Taste L',2.2)}
}
function lampToggle(){lampSet(!LAMP.on)}
function lampTick(){
  requestAnimationFrame(lampTick);
  const owned=lampOwned();document.body.classList.toggle('hasLamp',owned);
  if(LAMP.on&&(!owned||!lampAllowed()))lampSet(false,true);
  if(!LAMP.light){LAMPU.uLampOn.value=0;return}
  const on=LAMP.on;
  // Etwas heller, je dunkler es ist (tagsüber kaum zu sehen)
  const dark=Math.max(0,Math.min(1,typeof dayT!=='undefined'?dayT:1));
  LAMP.light.intensity=on?2.2+1.2*dark:0;LAMP.light.visible=on;
  if(!on){LAMPU.uLampOn.value=0;return}
  const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),r=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion);
  LAMP.light.position.copy(cam.position).addScaledVector(r,.22).add(new THREE.Vector3(0,-.18,0));
  LAMP.target.position.copy(cam.position).addScaledVector(d,12);LAMP.target.updateMatrixWorld();
  LAMPU.uLampOn.value=.35+.65*dark;LAMPU.uLampPos.value.copy(LAMP.light.position);
  LAMPU.uLampDir.value.copy(LAMP.target.position).sub(LAMP.light.position).normalize();
}
requestAnimationFrame(lampTick);

// ---------- Sichtbarkeit ----------
// Anzeige: mit Licht mindestens „auffällig“, nachts „gesehen“
{const _v=visibility;visibility=function(){const v=_v.apply(this,arguments);if(!LAMP.on)return v;
  const dark=Math.max(0,Math.min(1,dayT));return Math.max(v,.42+.4*dark)}}
// Wild: Licht hebt die Nacht-Abschwächung auf; wer in den Kegel gerät, sieht dich noch weiter
function lampSee(a){
  if(!LAMP.on)return 1;
  const nf=typeof wildNight==='function'?wildNight():1,dark=Math.max(0,Math.min(1,dayT));
  let m=(1/nf)*(1+.4*dark);
  const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),dx=a.g.position.x-cam.position.x,dz=a.g.position.z-cam.position.z,l=Math.hypot(dx,dz)||1;
  if((dx*d.x+dz*d.z)/l/Math.hypot(d.x,d.z||1e-6)>.9)m*=1.8;
  return m;
}

// ---------- Knopf (Milchglas) und Taste L ----------
(()=>{
  const b=document.createElement('button');b.className='btn ico';b.id='lampBtn';try{b.setAttribute('aria-label','Taschenlampe')}catch(e){}
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l-1 5H9z"/><path d="M9 8h6v11a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/><path d="M12 12v3"/></svg>';
  document.body.appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();lampToggle()});
  const st=document.createElement('style');st.textContent=
    '#lampBtn{display:none;right:max(136px,calc(env(safe-area-inset-right) + 116px));bottom:184px;width:68px;height:68px}'+
    'body.walk.hasLamp:not(.inLodge):not(.drive) #lampBtn,body.stand.hasLamp #lampBtn{display:grid}body.pc #lampBtn{display:none!important}'+
    'body.lampOn #lampBtn#lampBtn.btn{background:rgba(246,190,90,.92)!important;color:#241604!important;border-color:#ffe2a8!important;box-shadow:0 0 18px rgba(255,200,110,.55)}';
  document.head.appendChild(st);
  addEventListener('keydown',e=>{try{if(typeof isTyping==='function'&&isTyping(e))return}catch(x){}
    if(e.repeat||!started||ended||(typeof PC!=='undefined'&&PC.menu))return;if(e.key.toLowerCase()==='l')lampToggle()});
})();
