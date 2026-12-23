'use strict';
// Nur für den Knopf „Vorher“: Aufbrechen, wie es heute im Spiel ist (Abschrift aus js/wildkammer.js WK_ORG und wkAufbrechen, Stand 23.12.2026).
const VORHER=(()=>{const R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const WK_ORG=(()=>{const S=new THREE.SphereGeometry(1,12,9),T=new THREE.TorusGeometry(.05,.021,6,14),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:0});
  const kugel=(mt,sx,sy,sz,x=0,y=0,z=0)=>{const o=new THREE.Mesh(S,mt);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;return o};
  const M={pans:m(0x7d8463),magen:m(0xb98f80),darm:m(0xcfa491),leber:m(0x4e1712),herz:m(0x8a1c1c),lunge:m(0xd79a92),niere:m(0x5a2320),fett:m(0xeadcc0)};
  return [
   {n:'Gescheide/Pansen',mk:sau=>{const g=new THREE.Group();g.add(kugel(sau?M.magen:M.pans,.17,.11,.14));g.add(kugel(M.fett,.08,.03,.07,.05,.09,0));return g}},
   {n:'Gedärme',mk:()=>{const g=new THREE.Group();for(let i=0;i<6;i++){const t=new THREE.Mesh(T,M.darm);t.position.set(((i%3)-1)*.075,.02+Math.floor(i/3)*.035,(i%2?.04:-.04));t.rotation.set(1.3+i*.3,i*.9,i*.5);t.castShadow=true;g.add(t)}return g}},
   {n:'Leber',mk:()=>kugel(M.leber,.13,.035,.09)},
   {n:'Herz',mk:()=>{const g=new THREE.Group();g.add(kugel(M.herz,.05,.065,.045,0,.04,0));g.add(kugel(M.fett,.035,.018,.03,0,.1,0));return g}},
   {n:'Lunge',mk:()=>{const g=new THREE.Group();g.add(kugel(M.lunge,.065,.04,.1,-.06,.03,0));g.add(kugel(M.lunge,.065,.04,.1,.06,.03,0));return g}},
   {n:'Nieren',mk:()=>{const g=new THREE.Group();g.add(kugel(M.niere,.025,.02,.04,-.045,.02,0));g.add(kugel(M.niere,.025,.02,.04,.045,.02,0));return g}}]})();
// seite = Seite, auf die die Organe fallen; melden(text); Ergebnis: Funktion je Bild (gibt false am Ende)
function start(a,szene,heightAt,PL,melden){const p=a.haltung?{x:a.haltung.ort.x,y:0,z:a.haltung.ort.z}:a.g.position.clone(),ry=a.haltung?a.haltung.ry:a.g.rotation.y,f={x:Math.sin(ry),z:Math.cos(ry)},l={x:Math.cos(ry),z:-Math.sin(ry)},sz=clamp(Math.cbrt((a.kg||20)/20),.7,1.9),sau=!!(a.k&&a.k.body==='sau');
  const G=new THREE.Group();G.position.set(p.x,0,p.z);szene.add(G);const side=((PL.x-p.x)*l.x+(PL.z-p.z)*l.z)<0?-1:1,ab=.2*sz+.12,y0=heightAt(p.x,p.z);
  const la=new THREE.Mesh(new THREE.CircleGeometry(.22*sz,14),new THREE.MeshBasicMaterial({color:0x4a0a0a,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));la.rotation.x=-Math.PI/2;la.position.set(l.x*side*(ab-.1),y0+.015,l.z*side*(ab-.1));la.scale.setScalar(.2);G.add(la);
  const st={x:-l.x*side*.05*sz,y:y0+.28*sz,z:-l.z*side*.05*sz},teile=WK_ORG.map((o,i)=>{const m=new THREE.Group();m.add(o.mk(sau));m.scale.setScalar(sz);m.visible=false;G.add(m);const k=(i-2.5)*.19*sz,ex=l.x*side*ab+f.x*k,ez=l.z*side*ab+f.z*k;return {m,n:o.n,ende:{x:ex,y:heightAt(p.x+ex,p.z+ez)+.01,z:ez},rot:R(-1,1)}});
  const D=520,P=110;let t=0;const an=dt=>{t+=dt*1000;teile.forEach((o,i)=>{const u=clamp((t-i*(D+P))/D,0,1);if(u<=0)return;o.m.visible=true;const e=u*u*(3-2*u);o.m.position.set(st.x+(o.ende.x-st.x)*e,st.y+(o.ende.y-st.y)*e+Math.sin(e*Math.PI)*.32*sz,st.z+(o.ende.z-st.z)*e);o.m.rotation.y=ry+o.rot*e;if(u>=1&&!o.da){o.da=true;melden(o.n+' heraus')}});
    la.scale.setScalar(.2+.8*clamp(t/(WK_ORG.length*(D+P)),0,1));return t<WK_ORG.length*(D+P)+60};an.gruppe=G;return an}
return {start}})();
