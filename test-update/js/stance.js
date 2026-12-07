'use strict';
// ===================== Liegend-Anschlag =====================
// Hinlegen: kaum Wackeln, niedrige Augenhöhe, nicht gehen. Auf der Pirsch, zu Fuß unterm Hochsitz und am Schießstand.
// Knopf „Liegen“ (Touch) oder Taste L (PC). Auf dem Hochsitz sitzt man ohnehin aufgelegt.
PL.prone=false;
const PRONE_EYE=.4,PRONE_STAND=new THREE.Vector3(0,.42,-2.05);
function proneAllowed(){return started&&!ended&&(PL.onFoot||MP.mode==='stand')}
function setProne(v){
  if(v&&!proneAllowed()){if(started&&!ended)msg('Auf dem Hochsitz sitzt du schon aufgelegt',2.4);return}
  if(v===PL.prone)return;
  PL.prone=v;if(v){PL.crouch=false;PL.stick=false;const st=document.getElementById('stick');if(st)st.classList.remove('on');const s=document.getElementById('stance');if(s)s.textContent='Ducken'}
  clothSound();if(typeof stepSound==='function')stepSound(.5,false);
  if(MP.mode==='stand'){if(v)cam.position.copy(PRONE_STAND);else cam.position.set(0,RG_EYE,.15)}
  const b=document.getElementById('prone');if(b){b.classList.toggle('on',v);b.textContent=v?'Aufstehen':'Liegen'}
  document.body.classList.toggle('prone',v);
  msg(v?'Liegend angestrichen – kaum Wackeln':'Aufgestanden',1.8);
}
// Wackeln: liegend fast ruhig
{const _s=stanceSway;stanceSway=function(){if(PL.prone)return .12;return _s.apply(this,arguments)}}
// Gehen gesperrt, Augen am Boden
{const _u=updatePirsch;updatePirsch=function(dt){
  if(PL.prone){if(joy.x||joy.y){if(!PL._pmsg){PL._pmsg=1;msg('Erst aufstehen, dann gehen',1.6)}}joy.x=0;joy.y=0}else PL._pmsg=0;
  _u.apply(this,arguments);
  if(PL.prone){cam.position.y=heightAt(PL.x,PL.z)+PRONE_EYE;PL.noise*=.6}
}}
// Moduswechsel und neue Jagd: wieder aufrecht
{const _sm=setupMode;setupMode=function(){PL.prone=false;document.body.classList.remove('prone');const b=document.getElementById('prone');if(b){b.classList.remove('on');b.textContent='Liegen'}return _sm.apply(this,arguments)}}
// Hochsitz besteigen beendet das Liegen
{const _d=doAct;doAct=function(){if(PL.prone&&PL.onFoot){setProne(false)}return _d.apply(this,arguments)}}
// Knopf
(()=>{const b=document.createElement('button');b.className='btn';b.id='prone';try{b.setAttribute('aria-label','Hinlegen')}catch(x){}b.textContent='Liegen';document.body.appendChild(b);
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setProne(!PL.prone)})})();
addEventListener('keydown',e=>{if(e.repeat||/input|textarea/i.test((e.target&&e.target.tagName)||''))return;if(e.key.toLowerCase()==='l'&&started&&!ended&&!(typeof PC!=='undefined'&&PC.menu))setProne(!PL.prone)});
// Matte am Schießstand
{const _br=buildRange;buildRange=function(){_br.apply(this,arguments);const m=new THREE.Mesh(new THREE.BoxGeometry(.9,.03,2.1),new THREE.MeshLambertMaterial({color:0x3f5a3a}));m.position.set(0,.03,-1.55);m.receiveShadow=true;world.add(m)}}
