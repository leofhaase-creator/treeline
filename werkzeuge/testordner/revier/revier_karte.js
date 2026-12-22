// ===================== Revier (7/8) – Karte: Ort des Spielers, Grenzen beim Verschieben =====================
// Nur im Testordner mit ?revier=1. Wird nach revier_spiel.js geladen.
if(window.TL_REVIER&&typeof REVIER!=='undefined'&&REVIER.SPIEL)REVIER.KARTENBILD=(()=>{'use strict';
const R0=REVIER,KB={};
// ---------- Wo bin ich? ----------
// Im Fahrzeug zählt das Fahrzeug, nicht die Kamera dahinter; im Schlachthaus dessen Tür, nicht die der Hütte.
{const _i=isleMe;isleMe=function(){if(!isIsle())return _i.apply(this,arguments);
  if(LODGE.in)return typeof WK!=='undefined'&&WK.in?wkDoorW():lodgeDoorWorld();const f=typeof FZ!=='undefined'&&FZ.driving;if(f)return {x:f.x,z:f.z};
  return _i.apply(this,arguments)}}
// Die Spitze des Pfeils liegt genau auf dem Ort, an dem man steht (bisher lag dort die Mitte des Pfeils)
{const _d=drawMeArrow;drawMeArrow=function(x,px,py,h,s){if(!isIsle())return _d.apply(this,arguments);return _d.call(this,x,px+Math.sin(h)*-13*-s,py+Math.cos(h)*13*s,h,s)}}
// ---------- Verschieben und Zoomen: nur das Revier mit etwas Rand ----------
const RAND=110,G=KB.G=(()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of R0.KARTE){a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}return {x0:a-RAND,x1:b+RAND,z0:c-RAND,z1:d+RAND}})();
const mitte=(v,a,b,halb)=>b-a<=halb*2?(a+b)/2:clamp(v,a+halb,b-halb);
KB.zmin=(w,h)=>Math.max(Math.min(w/(G.x1-G.x0),h/(G.z1-G.z0)),w/3000,h/3000);
{const _c=mapClampZ;mapClampZ=function(){if(!isIsle())return _c.apply(this,arguments);const {w,h}=mapSize();MAPV.z=clamp(MAPV.z,KB.zmin(w,h),6);MAPV.cx=mitte(MAPV.cx,G.x0,G.x1,w/2/MAPV.z);MAPV.cz=mitte(MAPV.cz,G.z0,G.z1,h/2/MAPV.z)}}
// Gerät gedreht oder Fenster geändert: Ausschnitt neu begrenzen
{const _r=mapRender;mapRender=function(){if(isIsle())mapClampZ();return _r.apply(this,arguments)}}
return KB})();
