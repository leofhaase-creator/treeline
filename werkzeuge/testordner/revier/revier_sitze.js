'use strict';
// ===================== Revier (Test): sechs fertige Hochsitze – NUR im Testordner bei test/?revier=1 =====================
// Eine feste Liste: je Fläche (außer dem Waldstück, dort steht die Kanzel Waldlichtung) ein Hochsitz. Kostet nichts, ist kein eigener Bau, nicht abbaubar.
// Modelle, Maße, Aufbaumen, Sitzen und Wildverhalten kommen aus js/bauen.js (BAU.fest = feste Liste neben BAU.obj; steht nicht im Spielstand-Feld „bauen“).
// Lädt gleich nach revier_daten.js (Orte und freies Schussfeld für die Bäume); anschluss() läuft aus revier_spiel.js, wenn BAU da ist.
// Spielstand: revier.s = {Fläche:[x,z]} (darf fehlen). Der Ort wird nur einmal gesucht und bleibt danach, auch wenn später ein Fahrzeug daneben parkt.
// ISLE.kanz bleibt unverändert: daran hängen Wald, Lichtungen und Tutorial. Ein globaler Name: REVIER.SITZE.
REVIER.SITZE=(()=>{
const R0=REVIER,BC=R0.BC,S={};
// Orte nach dem Kartenfoto. Rotwild-Wald 6 m neben den Weg, Moorfelder 5 m von der Grenze weg gerückt, die anderen genau wie im Foto. yaw: Blick, 0 = Norden (−z), π/2 = Westen (−x)
const DEF=[
  {f:'guts',typ:'hs_spitzdach',x:-175,z:-320,yaw:1.5},
  {f:'stadt',typ:'hs_wellblech',x:441,z:-295,yaw:-2.45},
  {f:'rotwild',typ:'hs_spitzdach',x:-450,z:73.5,yaw:1.3},
  {f:'moorfeld',typ:'hs_wellblech',x:-374,z:262,yaw:3.25},
  {f:'feld',typ:'turm_hoch',x:420,z:65,yaw:-1.65},
  {f:'moor',typ:'turm_hoch',x:287,z:427,yaw:0}];
S.DEF=DEF;
const HB=1.4,HT=2.1,vorn=y=>[-Math.sin(y),-Math.cos(y)];
// ---------- Ausweichen: was in einem alten Stand schon dort steht, bleibt stehen, der Sitz rückt daneben ----------
function eigenes(st){const L=[],n=(o,r,t)=>{if(o&&isFinite(o.x)&&isFinite(o.z)&&o.x!==null&&o.z!==null)L.push({x:+o.x,z:+o.z,r,t,yaw:+o.yaw||0})},b=st.bauen||{},r=st.revier||{},h=r.h||{};
  for(const o of b.obj||[])n(o,/^schlacht|^lodge/.test(o&&o.typ)?9:/^(hs_|turm)/.test(o&&o.typ)?2.6:1.4,/^(hs_|turm)/.test(o&&o.typ)?'sitz':'');for(const o of b.stapel||[])n(o,1.6);for(const o of [].concat(h.haus||[]))n(o,9);
  const fz=st.quad||{};n(fz,2.4,'fz');for(const k in fz)if(fz[k]&&typeof fz[k]==='object')n(fz[k],2.4,'fz');for(const k in r.m||{}){const m=r.m[k];if(Array.isArray(m)&&k!=='bauer')n({x:m[0],z:m[1]},2.4,'fz')}return L}
const ecken=(x,z,y)=>{const c=Math.cos(y),s=Math.sin(y);return [[0,0],[-HB,-HT],[HB,-HT],[-HB,HT],[HB,HT],[0,HT+1.2]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c])};
function boden(d,x,z){let lo=1e9,hi=-1e9;for(const [px,pz] of ecken(x,z,d.yaw)){if((R0.flaeche(px,pz)||{}).id!==d.f||R0.ackerAn(px,pz)||R0.wegAbst(px,pz)<2.8||R0.grenzAbst(px,pz)<3||R0.lotAn(px,pz,3)||R0.platzAn(px,pz,1)||R0.strasseAn(px,pz,2))return false;const b=R0.belag(px,pz);if(b===BC.WASSER||b===BC.GRABEN||b===BC.HECKE)return false;const h=R0.hoehe(px,pz);lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo<.7}
// frei: nichts Eigenes im Weg, und weder steht der neue Sitz einem eigenen Hochsitz vor der Nase noch umgekehrt
const kegel=(a,yaw,b)=>{const [fx,fz]=vorn(yaw),dx=b.x-a.x,dz=b.z-a.z,t=dx*fx+dz*fz;return t>0&&t<45&&Math.abs(dx*fz-dz*fx)<2.5+t*.45};
const frei=(d,x,z,E,nah)=>E.every(e=>Math.hypot(e.x-x,e.z-z)>=e.r+2.6+(e.t==='fz'?0:nah)&&!(e.t==='sitz'&&nah&&(kegel({x,z},d.yaw,e)||kegel(e,e.yaw,{x,z}))));
S.suchen=function(d,E){if(frei(d,d.x,d.z,E,0))return [d.x,d.z];
  for(const nah of [2,0])for(const max of [15,40])for(let r=3;r<=max;r++){const n=Math.ceil(r*2.2);for(let i=0;i<n;i++){const a=d.yaw+Math.PI/2+(i%2?-1:1)*Math.ceil(i/2)/n*6.2832,x=d.x+Math.sin(a)*r,z=d.z+Math.cos(a)*r;if(frei(d,x,z,E,nah)&&boden(d,x,z))return [Math.round(x*10)/10,Math.round(z*10)/10]}}
  return [d.x,d.z]};
let L=null;
S.liste=function(){if(L)return L;let st={};try{st=JSON.parse(localStorage.getItem('treeline-gast')||'null')||{}}catch(e){}
  const fest=st.revier&&st.revier.s||{};let E=null;L=DEF.map(d=>{const g=fest[d.f];let p=Array.isArray(g)&&isFinite(g[0])&&isFinite(g[1])&&Math.hypot(g[0]-d.x,g[1]-d.z)<60?g:null;if(!p)try{p=S.suchen(d,E||(E=eigenes(st)))}catch(e){console.warn('Hochsitz-Platz',d.f,e);p=[d.x,d.z]}
    return {id:'f_'+d.f,f:d.f,typ:d.typ,x:p[0],z:p[1],yaw:d.yaw,holz:0,fertig:true,fest:true,nah:false}});return L};
S.packen=()=>Object.fromEntries(S.liste().map(o=>[o.f,[o.x,o.z]]));
S.eigenes=eigenes;S.boden=boden;
// ---------- Freies Schussfeld: einzelne Bäume und Büsche direkt vor dem Sitz und auf seinem Platz ----------
// weg(x,z,busch): nur kurzer Kegel nach vorn. Alles andere (Wald dahinter und daneben, Hecken weiter weg) bleibt.
S.weg=(x,z,busch)=>{for(const o of S.liste()){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz>1700)continue;const [fx,fz]=vorn(o.yaw),t=dx*fx+dz*fz,q=Math.abs(dx*fz-dz*fx);if(busch?t>-5.5&&t<3&&q<2.9:t>-6&&t<6&&q<6.5)return true;if(t>0&&t<(busch?24:38)&&q<3+t*.5)return true}return false};
S.lichten=function(by,gr){const weg=new Set();for(const n in by){const b=/^Bush|^Hedge|^Busch/.test(n);by[n]=by[n].filter(e=>{const r=S.weg(e[0],e[1],b);if(r)weg.add(e[0]+','+e[1]);return !r})}
  if(weg.size)for(let i=gr.length-1;i>=0;i--)if(weg.has(gr[i][0]+','+gr[i][1]))gr.splice(i,1)};
S.amFuss=(x,z)=>S.liste().some(o=>Math.abs(x-o.x)<4&&Math.abs(z-o.z)<4&&Math.hypot(x-o.x,z-o.z)<2.6);
S.nahKachel=(x0,z0,k)=>S.liste().some(o=>o.x>x0-42&&o.x<x0+k+42&&o.z>z0-42&&o.z<z0+k+42);
// ---------- Anschluss an Bauen ----------
S.FREMD='Fremdes Revier – hier darfst du nur schauen. Nach dem Kauf kannst du von hier jagen.';
S.offen=o=>!!o&&!!o.fest&&!R0.besitz.has(o.f);
S.fremd=()=>!PL.onFoot&&!LODGE.in&&S.offen(BAU.sitzObj());   // sitzt auf einem Sitz in einer Fläche, die noch nicht gekauft ist
S.anschluss=function(){BAU.fest=S.liste();
  for(const o of BAU.fest)o.name='Hochsitz '+R0.BY[o.f].name;
  const _g=BAU.gruss;BAU.gruss=o=>S.offen(o)?S.FREMD:_g(o);
  // Fern nur eine einfache Form (ein Netz je Sitz, ohne Texturen), das volle Modell erst in der Nähe oder im Glas
  let t=0;const _u=updateAnimals;updateAnimals=function(dt){const r=_u.apply(this,arguments);if((t-=dt)<=0&&isIsle()&&started){t=.25;try{takt()}catch(e){if(!S.fehler)console.error('Hochsitze',S.fehler=e)}}return r}};
const NAH=85;
function takt(){const c=cam.position,gl=cam.fov/60;for(const o of BAU.fest){const d=Math.hypot(o.x-c.x,o.z-c.z),nah=d<30||d*gl<(o.nah?NAH+15:NAH)&&d<520;if(nah!==o.nah){o.nah=nah;BAU.dirty=true}
    const v=BAU.S.obj.get(o.id);if(!o.ferne){o.ferne=ferne(o);isleG.add(o.ferne)}else if(!o.ferne.parent)isleG.add(o.ferne);o.ferne.visible=!v&&d<760}}
let FM=null;
function ferne(o){FM=FM||new THREE.MeshLambertMaterial({vertexColors:true});const P=[],N=[],C=[],c=new THREE.Color(),turm=o.typ==='turm_hoch';
  const quad=(a,b,q,d,f)=>{const u=new THREE.Vector3().subVectors(b,a),w=new THREE.Vector3().subVectors(d,a),n=u.cross(w).normalize();c.setHex(f);for(const v of [a,b,q,a,q,d]){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b)}},V=(x,y,z)=>new THREE.Vector3(x,y,z);
  // Kasten zwischen zwei Rechtecken (unten/oben), auch schief
  const kasten=(x0,x1,z0,z1,y0,X0,X1,Z0,Z1,y1,f)=>{const a=[V(x0,y0,z0),V(x1,y0,z0),V(x1,y0,z1),V(x0,y0,z1)],b=[V(X0,y1,Z0),V(X1,y1,Z0),V(X1,y1,Z1),V(X0,y1,Z1)];for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[j],a[i],b[i],b[j],f)}quad(b[0],b[3],b[2],b[1],f);quad(a[0],a[1],a[2],a[3],f)},gerade=(x0,x1,y0,y1,z0,z1,f)=>kasten(x0,x1,z0,z1,y0,x0,x1,z0,z1,y1,f);
  FORM[turm?'turm':o.typ](kasten,gerade,quad,V);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(g,FM);
  let y=1e9;for(const [a,b] of ecken(o.x,o.z,o.yaw).slice(0,5))y=Math.min(y,heightAt(a,b));m.position.set(o.x,y,o.z);m.rotation.y=o.yaw;m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.name='sitz_fern_'+o.f;return m}
const HOLZ=0x624529,DACH=0x7a4a2c,BLECH=0x3a4340;
const beine=(k,x,z0,z1,x2,Z0,Z1,y)=>{for(const s of [-1,1])for(const [a,b] of [[z0,Z0],[z1,Z1]])k(s*x-.07,s*x+.07,a-.07,a+.07,0,s*x2-.07,s*x2+.07,b-.07,b+.07,y,HOLZ)};
const leiter=(k,z0,z1,y)=>{for(const s of [-.28,.28])k(s-.04,s+.04,z0-.05,z0+.05,0,s-.04,s+.04,z1-.05,z1+.05,y,HOLZ);for(let i=1;i<9;i++){const t=i/9,z=z0+(z1-z0)*t;k(-.28,.28,z-.03,z+.03,t*y-.03,-.28,.28,z-.03,z+.03,t*y+.03,HOLZ)}};
const FORM={
  hs_wellblech(k,g){beine(k,1.12,-1.9,.52,.95,-1.72,.35,3.4);g(-1,1,3.36,4.46,-1.8,.38,BLECH);g(-1,1,3.36,4.4,.38,.44,HOLZ);for(const x of [-.95,.95])for(const z of [-1.74,.36])g(x-.05,x+.05,4.46,5.8,z-.05,z+.05,HOLZ);k(-1.22,1.22,-1.95,.48,5.86,-1.22,1.22,-1.95,.48,5.98,BLECH);leiter(k,2,.45,3.4)},
  hs_spitzdach(k,g,q,V){beine(k,1.12,-1.9,.52,.95,-1.72,.35,3.4);g(-1,1,3.33,4.46,-1.8,.4,HOLZ);for(const x of [-.95,.95])for(const z of [-1.74,.34])g(x-.05,x+.05,4.46,5.6,z-.05,z+.05,HOLZ);k(-1.14,1.14,-1.95,.55,5.74,-.05,.05,-.75,-.65,6.7,DACH);leiter(k,2,.45,3.4)},
  turm(k,g){beine(k,1.28,-1.28,1.28,.8,-.8,.8,5.1);g(-.85,.85,5.05,6.05,-.85,.85,HOLZ);for(const x of [-.8,.8])for(const z of [-.8,.8])g(x-.05,x+.05,6.05,7.1,z-.05,z+.05,HOLZ);k(-1.06,1.06,-1.06,1.06,7.08,-.05,.05,-.05,.05,7.5,DACH);
    for(const s of [-1,1])for(const e of [-1,1]){k(s*1.1-.05,s*1.1+.05,-e*1.1-.05,-e*1.1+.05,2,s*.85-.05,s*.85+.05,e*.85-.05,e*.85+.05,4.6,HOLZ);k(-e*1.1-.05,-e*1.1+.05,s*1.1-.05,s*1.1+.05,2,e*.85-.05,e*.85+.05,s*.85-.05,s*.85+.05,4.6,HOLZ)}leiter(k,1.3,.8,5.1)}};
S.takt=takt;S.ferneBauen=ferne;return S})();
