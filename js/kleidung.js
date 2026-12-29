'use strict';
// ===================== Kleidung: Werte, Wirkung, Ärmel in der eigenen Sicht, Kleiderschrank =====================
// Ein globaler Name: KLEIDUNG. Die Figur (js/figur/, models/figur/) wird erst geladen, wenn man sie sieht:
// im Kleiderschrank, in der Außenansicht von Quad und Carry und auf Selbstbildern. Zu Fuß gibt es keine Außenansicht.
// Tarnung und Leise: 50 = Wild wie ohne Kleidung-System. Wärme: passt sie viel zu schlecht, bis 15 % langsamer und Bildrand unscharf.
// Spielstand-Feld: kleidung = Auswahl wie FIGUR.auswahl (null = passend zum Monat angezogen).
const KLEIDUNG=(()=>{
const W=FIGUR_WERTE,PLATZ=['kopf','jacke','hose','hand','schuh'];
const PERSON={geschlecht:'m',gesicht:0,haut:0,haar:1,haarfarbe:0,bart:1};
const satz=m=>m>=12||m<=2?{kopf:'wollm',jacke:'loden',hose:'loden',hand:'winter',schuh:'winter',rucksack:false,fernglas:true}
  :m>=5&&m<=9?{kopf:'schirm',jacke:'tarn',hose:'tarn',hand:'ohne',schuh:'leder',rucksack:false,fernglas:true}
  :{kopf:'filzhut',jacke:'loden',hose:'loden',hand:'ohne',schuh:'leder',rucksack:false,fernglas:true};
let A=null,selbstGewaehlt=false;   // erst eine eigene Wahl wird gespeichert, bis dahin „passend zum Monat“
function pruefe(a){const o=Object.assign({},PERSON,satz(JL.monat),a&&typeof a==='object'?a:{});for(const p of PLATZ)if(!W.teile[p][o[p]])o[p]=satz(JL.monat)[p];o.rucksack=!!o.rucksack;o.fernglas=!!o.fernglas;return o}
const auswahl=()=>selbstGewaehlt?A:(A&&A.mon===JL.monat?A:(A=Object.assign(pruefe(null),{mon:JL.monat})));
const jahreszeit=()=>{const m=JL.monat;return m>=3&&m<=5?0:m>=6&&m<=8?1:m>=9&&m<=11?2:WETTER.schneit()?3:2};
function werte(a){a=a||auswahl();const j=jahreszeit(),sum=(art,hole)=>Math.round(Object.entries(W.anteil[art]).reduce((s,[p,g])=>s+g*hole(W.teile[p][a[p]]||{}),0));
  return {tarn:sum('tarn',t=>t.tarn?t.tarn[j]:50),leise:sum('leise',t=>t.leise!=null?t.leise:50),warm:sum('warm',t=>t.warm||0)}}
// ---------- Wirkung auf das Wild ----------
const faktor=v=>Math.max(.7,Math.min(1.3,1-(v-50)*.006));
let merk=null,merkT=0;const wk=()=>{const t=performance.now();if(!merk||t>merkT){merk=werte();merkT=t+1000}return merk};
const tarnF=()=>faktor(wk().tarn),leiseF=()=>faktor(wk().leise);
// ---------- Wärme ----------
const wohl=warm=>Math.round(28-warm*.34);           // angenehmste Temperatur für diese Kleidung
function urteil(temp,warm){const d=temp-wohl(warm),ueber=Math.abs(d)-11;return {k:Math.max(0,Math.min(1,ueber/7)),was:ueber>0?(d<0?'zu kalt':'zu warm'):''}}
let K=0,ziel={k:0,was:''},ov=null,hinweis=null,prueft=0;
const haeuser=()=>typeof REVIER!=='undefined'&&REVIER.HAUS||(typeof INSELHAUS!=='undefined'&&INSELHAUS)||null;
const drin=()=>(typeof LODGE!=='undefined'&&LODGE.in)||!!(haeuser()&&haeuser().drin);
const tempo=()=>1-.15*K;
function waerme(dt){if((prueft-=dt)<=0){prueft=1;ziel=drin()?{k:0,was:''}:urteil(WETTER.temp(),wk().warm)}
  K+=Math.max(-dt/6,Math.min(dt/6,ziel.k-K));if(Math.abs(K)<.001)K=0;
  if(!ov){if(!K&&!ziel.was)return;ov=document.createElement('div');ov.id='klRand';document.body.appendChild(ov);hinweis=document.createElement('div');hinweis.id='klHinweis';document.body.appendChild(hinweis)}
  // beim Zielen durch das Glas tritt der Rand zurück, Zielen bleibt immer möglich
  const o=+(K*(typeof optP==='number'?1-.7*optP:1)).toFixed(2),s=o>.01?'block':'none';if(ov.style.display!==s)ov.style.display=s;if(o>.01&&ov.dataset.o!=o){ov.dataset.o=o;ov.style.opacity=o}
  const t=ziel.was;if(hinweis.textContent!==t){hinweis.textContent=t;hinweis.style.display=t?'block':'none'}}
// ---------- Ärmel und Handschuhe in der eigenen Sicht: nur Stoff und Farbe ----------
const AERMEL={wolle:['#6e5c45','#6e5c45'],loden:['#46542f','#46542f'],regen:['#2f4a3c','#2f4a3c'],tarn:['#55603a','#2b2616'],schnee:['#e2e6e6','#9aa39c'],warn:['#e06a14','#e06a14']};
const HAND={leder:'#4a2f1c',winter:'#23271f'};
const U={uAermel:{value:new THREE.Color()},uAermel2:{value:new THREE.Color()},uHand:{value:new THREE.Color()},uStoff:{value:0}};
function farben(){const a=auswahl(),f=AERMEL[a.jacke];U.uAermel.value.set(f[0]);U.uAermel2.value.set(f[1]);U.uHand.value.set(a.hand==='ohne'?W.personen.haut[a.haut|0]:HAND[a.hand]);U.uStoff.value=a.jacke==='tarn'||a.jacke==='schnee'?1:a.jacke==='wolle'?2:a.jacke==='regen'?3:0}
function faerben(mesh){const g=mesh.geometry,m=mesh.material;if(m.userData.kl||!g.attributes.skinIndex)return;m.userData.kl=1;
  if(!g.attributes.aHand){const namen=mesh.skeleton.bones.map(b=>/wrist|thumb|point|middle|ring|pink|palm|hand|finger/i.test(b.name)),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,n=si.count,h=new Float32Array(n);
    for(let i=0;i<n;i++){let s=0;for(let c=0;c<4;c++){const j=c===0?si.getX(i):c===1?si.getY(i):c===2?si.getZ(i):si.getW(i),w=c===0?sw.getX(i):c===1?sw.getY(i):c===2?sw.getZ(i):sw.getW(i);if(namen[j])s+=w}h[i]=Math.min(1,s)}
    g.setAttribute('aHand',new THREE.BufferAttribute(h,1))}
  const alt=m.onBeforeCompile;
  m.onBeforeCompile=(sh,r)=>{alt&&alt.call(m,sh,r);Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute float aHand;varying float vHand;varying vec3 vKl;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHand=aHand;vKl=position;');
    sh.fragmentShader='uniform vec3 uAermel,uAermel2,uHand;uniform float uStoff;varying float vHand;varying vec3 vKl;\nfloat klr(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}\nfloat kln(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(klr(i),klr(i+vec3(1,0,0)),f.x),mix(klr(i+vec3(0,1,0)),klr(i+vec3(1,1,0)),f.x),f.y),mix(mix(klr(i+vec3(0,0,1)),klr(i+vec3(1,0,1)),f.x),mix(klr(i+vec3(0,1,1)),klr(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+
      sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));float t=clamp(l*5.5+.35,.45,1.);vec3 st=uAermel;\n'+
      ' if(uStoff==1.)st=mix(uAermel,uAermel2,step(.52,kln(vKl*(1./maxD)))) ;\n if(uStoff==2.)st*=.82+.34*kln(vKl*(6./maxD));\n'+
      ' diffuseColor.rgb=mix(st,uHand,smoothstep(.35,.65,vHand))*t;}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(uStoff==3.&&vHand<.5)roughnessFactor=.38;')};
  // Mustergröße an die Modellmaße anpassen (die Arme liegen nicht in Metern vor)
  g.computeBoundingBox();const bb=g.boundingBox,D=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)/18,v=m.onBeforeCompile;
  m.onBeforeCompile=(sh,r)=>{v(sh,r);sh.fragmentShader=sh.fragmentShader.replace(/maxD/g,D.toFixed(5))};
  m.customProgramCacheKey=()=>'kleidung'+D.toFixed(5);m.needsUpdate=true}
function armePruefen(){if(typeof ARMS!=='undefined'&&ARMS.mesh)faerben(ARMS.mesh);if(typeof QARMS!=='undefined'&&QARMS.rig)QARMS.rig.traverse(o=>{if(o.isSkinnedMesh)faerben(o)})}
// ---------- Figur: erst bei Bedarf laden ----------
let ladend=null,gebaut='';
const basis=()=>(typeof window!=='undefined'&&window.TL_BASIS)||'';
const skript=src=>new Promise((ja,nein)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=ja;s.onerror=()=>nein(new Error(src));document.body.appendChild(s)});
function laden(){return ladend||(ladend=(async()=>{for(const n of ['stoff','bewegen','figur'])await skript(basis()+'js/figur/'+n+'.js')})().catch(e=>{ladend=null;throw e}))}
// In der Spielwelt rechnet das Spiel ohne sRGB-Ausgabe: Farben dort aufhellen (im Kleiderschrank nicht)
function helligkeit(){for(const g of FIGUR.netze())for(const m of g.children){const mt=m.material;if(mt.userData.klGamma)continue;mt.userData.klGamma=1;const alt=mt.onBeforeCompile;
  mt.onBeforeCompile=(sh,r)=>{alt&&alt.call(mt,sh,r);if(r&&r.outputEncoding!==THREE.sRGBEncoding){const i=sh.fragmentShader.lastIndexOf('}');sh.fragmentShader=sh.fragmentShader.slice(0,i)+' gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.55));\n}'}};mt.needsUpdate=true}}
async function figur(){await laden();const a=auswahl(),k=JSON.stringify(a);if(gebaut!==k){gebaut=k;await FIGUR.bauen(a)}else if(!FIGUR.objekt)await FIGUR.bauen(a);helligkeit();FIGUR_BEWEGEN.boden=()=>0;FIGUR.objekt.visible=true;return FIGUR.objekt}
async function selbstFigur(){const o=await figur();FIGUR_BEWEGEN.boden=heightAt;FIGUR.bewegung('stehen');FIGUR.update(.5,cam);return o}
function selbstTakt(){const o=FIGUR.objekt;if(o.parent!==scene)scene.add(o);if(FAHR.da)fahrEnde();FIGUR_BEWEGEN.boden=heightAt;FIGUR.bewegung('stehen');FIGUR.update(.5,cam)}
// ---------- Außenansicht der Fahrzeuge (Quad und Carry sind offen) ----------
const FAHR={da:false,laedt:false};
function fahrEnde(){if(!FAHR.da)return;FAHR.da=false;const o=FIGUR.objekt;o.parent&&o.parent.remove(o)}
function fahren(dt){const f=typeof FZ!=='undefined'&&FZ.driving,zeig=!!f&&FZ.kamera==='aussen'&&(f.id==='quad'||f.id==='carry')&&f.g&&!offen&&!(typeof HANDY!=='undefined'&&HANDY.ui&&HANDY.ui.app==='kamera'&&HANDY.gross_());
  if(!zeig){if(FAHR.da)fahrEnde();return}
  if(!FAHR.da){if(FAHR.laedt)return;FAHR.laedt=true;figur().then(()=>{FAHR.laedt=false;FAHR.da=true;FIGUR.bewegung('fahren')},()=>{setTimeout(()=>FAHR.laedt=false,5000)});return}
  const o=FIGUR.objekt;o.visible=true;FIGUR_BEWEGEN.boden=()=>0;if(o.parent!==f.g){f.g.add(o);FIGUR.bewegung('fahren')}
  const e=f.t.eye;o.rotation.set(0,Math.PI,0);o.position.set(f.id==='quad'?0:e[0],f.id==='quad'?0:e[1]-1.45,f.id==='quad'?0:e[2]-.2);haende(f,o);FIGUR.update(dt,cam)}
// Hände an den echten Lenker (Quad) bzw. ans Lenkrad (Carry)
function haende(f,o){f.g.updateMatrixWorld(true);
  const an=side=>{if(f.id==='quad')return o.worldToLocal(vehGrip(-side));const p=f.lenk.g.getWorldPosition(new THREE.Vector3());o.worldToLocal(p);p.x+=side*.13;return p};
  if(f.id!=='quad'&&!f.lenk){FIGUR_BEWEGEN.lenker=null;return}
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),quad=f.id==='quad';
  // im Carry sitzt er im geschlossenen Fahrerhaus: Beine und Ellbogen eng, sonst stoßen sie durch die Tür
  FIGUR_BEWEGEN.lenker=quad?{sitz:.82,L:an(1),R:an(-1),fussL:V(.39,.4,.06),fussR:V(-.39,.4,.06)}:{sitz:.82,L:an(1),R:an(-1),fussL:V(.11,.62,.22),fussR:V(-.11,.62,.22),knie:.04,ellbogen:.1}}
// ---------- Kleiderschrank: drehen und kostenlos anziehen ----------
let offen=false,O=null;
const REITER=[['saetze','Sätze'],['kopf','Kopf'],['jacke','Jacke'],['hose','Hose'],['hand','Hände'],['schuh','Schuhe'],['mehr','Gepäck'],['person','Person']];
let reiter='jacke',vorPause=false;
const balken=(n,v)=>'<div class="klB"><span>'+n+'</span><i><b style="width:'+v+'%"></b></i><em>'+v+'</em></div>';
function knopf(p,w,name,an){return '<button class="'+(an?'an':'')+'" data-p="'+p+'" data-w="'+w+'">'+name+'</button>'}
function inhalt(){const a=auswahl(),P=W.personen;
  if(reiter==='saetze')return Object.entries(W.saetze).map(([k,s])=>knopf('satz',k,s.name,PLATZ.every(p=>a[p]===s[p]))).join('');
  if(reiter==='mehr')return knopf('rucksack',String(!a.rucksack),a.rucksack?'Rucksack ✓':'Rucksack',a.rucksack)+knopf('fernglas',String(!a.fernglas),a.fernglas?'Fernglas ✓':'Fernglas',a.fernglas);
  if(reiter==='person'){const g=a.geschlecht;return knopf('geschlecht','m','Mann',g==='m')+knopf('geschlecht','f','Frau',g==='f')+
    [0,1,2].map(i=>knopf('gesicht',i,'Gesicht '+(i+1),a.gesicht===i)).join('')+[0,1,2].map(i=>knopf('haut',i,'Haut '+(i+1),a.haut===i)).join('')+
    P.haar[g].map((n,i)=>knopf('haar',i+1,'Haar: '+n,a.haar===i+1)).join('')+P.haarfarbe.map((c,i)=>knopf('haarfarbe',i,c[0],a.haarfarbe===i)).join('')+(g==='m'?P.bart.map((n,i)=>knopf('bart',i,'Bart: '+n,a.bart===i)).join(''):'')}
  return Object.entries(W.teile[reiter]).map(([k,t])=>knopf(reiter,k,t.name,a[reiter]===k)).join('')}
function zeichne(){if(!O)return;const v=werte(),t=WETTER.temp(),u=urteil(t,v.warm);
  O.el.querySelector('.klR').innerHTML=REITER.map(([k,n])=>'<button class="'+(k===reiter?'an':'')+'" data-r="'+k+'">'+n+'</button>').join('');
  O.el.querySelector('.klT').innerHTML=inhalt();
  O.el.querySelector('.klW').innerHTML=balken('Tarnung',v.tarn)+balken('Leise',v.leise)+balken('Wärme',v.warm)+'<p>Angenehm um '+wohl(v.warm)+' °C. Draußen sind es '+t+' °C'+(u.was?' – damit bist du <b>'+u.was+'</b>.':'.')+'</p>'}
function setze(p,w){const a=Object.assign({},auswahl());
  if(p==='satz'){const s=W.saetze[w];for(const k of PLATZ.concat(['rucksack','fernglas']))a[k]=s[k]}
  else a[p]=w==='true'?true:w==='false'?false:isNaN(+w)?w:+w;
  delete a.mon;A=pruefe(a);selbstGewaehlt=true;merk=null;prueft=0;farben();saveSoon('kleidung');zeichne();if(O)figur().then(()=>{if(O)O.neu=true})}
function zu(){if(!O)return;offen=false;if(typeof pcZurueck==='function')pcZurueck();cancelAnimationFrame(O.raf);const o=typeof FIGUR!=='undefined'&&FIGUR.objekt;if(o&&o.parent===O.szene)O.szene.remove(o);O.R.dispose();O.R.forceContextLoss&&O.R.forceContextLoss();O.el.remove();O=null;paused=vorPause}
function auf(){if(O)return;offen=true;vorPause=paused;paused=true;if(typeof pcUnlock==='function'&&typeof PC!=='undefined'&&PC.on)pcUnlock(true);
  const el=document.createElement('div');el.id='klOv';el.innerHTML='<div class="klF"><canvas></canvas><span class="klL">Figur wird geladen …</span></div><div class="klP"><div class="klK"><h2>Kleiderschrank</h2><button data-zu="1">✕ Schließen</button></div><div class="klR"></div><div class="klT"></div><div class="klW"></div></div>';document.body.appendChild(el);
  const cv=el.querySelector('canvas'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.outputEncoding=THREE.sRGBEncoding;
  const szene=new THREE.Scene(),kam=new THREE.PerspectiveCamera(32,1,.1,30);szene.add(new THREE.HemisphereLight(0xfff4e0,0x4a3c2c,.95));const d=new THREE.DirectionalLight(0xfff0d8,1.1);d.position.set(1.5,2.6,3);szene.add(d);const g=new THREE.DirectionalLight(0xbdd0ff,.35);g.position.set(-3,2,-2.5);szene.add(g);
  const boden=new THREE.Mesh(new THREE.CircleGeometry(.75,40),new THREE.MeshStandardMaterial({color:0x6b4f34,roughness:.95}));boden.rotation.x=-Math.PI/2;szene.add(boden);
  O={el,R,szene,kam,dreh:.25,raf:0,neu:true,t:performance.now()};
  let zieh=null;cv.addEventListener('pointerdown',e=>{zieh={x:e.clientX,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener('pointermove',e=>{if(!zieh||e.pointerId!==zieh.id||!O)return;O.dreh+=(e.clientX-zieh.x)*.011;zieh.x=e.clientX});   // die Vorderseite folgt dem Finger
  cv.addEventListener('pointerup',()=>zieh=null);cv.addEventListener('pointercancel',()=>zieh=null);
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.zu)zu();else if(b.dataset.r){reiter=b.dataset.r;zeichne()}else if(b.dataset.p)setze(b.dataset.p,b.dataset.w)});
  for(const t of ['pointerdown','touchstart','wheel'])el.addEventListener(t,e=>e.stopPropagation(),{passive:true});
  zeichne();
  const lauf=()=>{if(!O)return;O.raf=requestAnimationFrame(lauf);const t=performance.now(),dt=Math.min(.05,(t-O.t)/1000);O.t=t;
    const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;if(cv.width!==Math.floor(w*R.getPixelRatio())||cv.height!==Math.floor(h*R.getPixelRatio())){R.setSize(w,h,false);kam.aspect=w/h;kam.updateProjectionMatrix()}
    const f=typeof FIGUR!=='undefined'&&FIGUR.objekt;if(f){if(f.parent!==szene){szene.add(f);FIGUR.bewegung('stehen')}f.position.set(0,0,0);f.rotation.set(0,O.dreh,0);FIGUR.update(dt,kam)}
    const weit=Math.max(3.9,1.25/kam.aspect/Math.tan(16*Math.PI/180)*.5);kam.position.set(0,1.05,weit);kam.lookAt(0,.9,0);R.render(szene,kam)};
  figur().then(()=>{if(O){el.querySelector('.klL').style.display='none';FIGUR.bewegung('stehen')}},e=>{console.warn('Figur',e);if(O)el.querySelector('.klL').textContent='Die Figur ließ sich nicht laden.'});lauf()}
addEventListener('keydown',e=>{if(!O)return;if(e.code==='Escape'){e.preventDefault();zu()}e.stopImmediatePropagation()},true);
// ---------- Der Schrank zum Anfassen: in der Jagdhütte und in der großen Lodge ----------
// Rustikaler Holzschrank mit Kassettentüren, Sockel, Gesims und Eisenbeschlägen (unter 1 000 Dreiecke). Er übernimmt Material,
// Farbton und gebackenes Licht der Möbel im selben Haus, damit er genau wie sie aussieht. Vorderseite +z, Füße bei y = 0.
function schrankForm(B,T){
  const holz={p:[],n:[],u:[],f:[]},eisen={p:[],n:[],u:[],f:[]},a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
  // Viereck (gegen den Uhrzeigersinn von außen); die Maserung läuft entlang „faser“ (0 = x, 1 = y, 2 = z)
  const viereck=(G,q,faser,ton,vu)=>{a.fromArray(q[1]).sub(b.fromArray(q[0]));c.fromArray(q[3]).sub(b);const n=a.cross(c).normalize().toArray();
    let f=faser;if(Math.abs(n[f])>.7)f=f===1?0:1;const g=[0,1,2].filter(i=>i!==f).sort((i,j)=>Math.abs(n[i])-Math.abs(n[j]))[0];
    for(const i of [0,1,2,0,2,3]){G.p.push(...q[i]);G.n.push(...n);G.u.push(q[i][f]*T+vu,q[i][g]*T+vu*1.7);G.f.push(ton)}};
  let zahl=0;
  const kiste=(G,x,y,z,w,h,d,faser,ton)=>{const X=w/2,Y=h/2,Z=d/2,P=(i,j,k)=>[x+i*X,y+j*Y,z+k*Z],v=(zahl++*.137)%1,F=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
      [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]];
    for(const q of F)viereck(G,q.map(e=>P(...e)),faser,ton==null?1:ton,v)};
  // Kassette: erhöhtes Feld mit schrägen Kanten
  const kassette=(x,y,w,h,z0,z1,r,ton)=>{const A=[[x-w/2,y-h/2,z0],[x+w/2,y-h/2,z0],[x+w/2,y+h/2,z0],[x-w/2,y+h/2,z0]],I=[[x-w/2+r,y-h/2+r,z1],[x+w/2-r,y-h/2+r,z1],[x+w/2-r,y+h/2-r,z1],[x-w/2+r,y+h/2-r,z1]],v=(zahl++*.211)%1;
    viereck(holz,I,1,ton,v);for(let i=0;i<4;i++){const j=(i+1)%4;viereck(holz,[A[i],A[j],I[j],I[i]],1,ton*.92,v)}};
  const {w:W,h:H,d:D}=B,vorn=D/2,tw=(W-.11)/2,ty0=.17,ty1=H-.17,th=ty1-ty0;
  // Sockel mit Füßen, Korpus, Gesims
  for(const sx of [-1,1])for(const sz of [-1,1])kiste(holz,sx*(W/2-.04),.03,sz*(D/2-.04),.1,.06,.1,1,.72);
  kiste(holz,0,.11,0,W+.05,.1,D+.05,0,.82);kiste(holz,0,.165,0,W+.02,.02,D+.02,0,.92);
  kiste(holz,0,(ty0+ty1)/2,-.01,W,th+.02,D-.02,1,.9);
  for(const s of [-1,1])kiste(holz,s*(W/2-.022),(ty0+ty1)/2,vorn-.005,.055,th,.03,1,1.02);
  kiste(holz,0,H-.15,0,W+.02,.035,D+.02,0,.94);kiste(holz,0,H-.105,.005,W+.06,.055,D+.05,0,.86);kiste(holz,0,H-.06,.015,W+.11,.035,D+.08,0,.98);kiste(holz,0,H-.025,.02,W+.13,.035,D+.09,0,.8);
  // zwei Kassettentüren
  for(const s of [-1,1]){const cx=s*(tw/2+.003),z=vorn+.006,st=.072;
    for(const e of [-1,1])kiste(holz,cx+e*(tw/2-st/2),(ty0+ty1)/2,z,st,th-.01,.022,1,1.04);
    const R=[[ty0+.005,.1],[ty0+th*.42,.085],[ty1-.095,.09]];for(const [y,h] of R)kiste(holz,cx,y+h/2,z,tw-st*2,h,.022,0,1.02);
    for(const [y0,y1] of [[R[0][0]+R[0][1],R[1][0]],[R[1][0]+R[1][1],R[2][0]]]){kiste(holz,cx,(y0+y1)/2,vorn-.004,tw-st*2,y1-y0,.012,1,.8);kassette(cx,(y0+y1)/2,tw-st*2-.035,y1-y0-.035,vorn+.002,vorn+.018,.035,.97)}
    // Langbänder aus Eisen mit Spitze und Nägeln
    for(const y of [ty0+.16,ty1-.16]){const x0=s*(tw+.004),x1=s*(tw-.2);kiste(eisen,(x0+x1)/2,y,z+.013,Math.abs(x0-x1),.035,.006);kiste(eisen,x1-s*.012,y,z+.013,.03,.052,.006);kiste(eisen,x0-s*.006,y,z+.012,.018,.085,.012);
      for(const k of [.03,.11,.17])kiste(eisen,s*(tw-k),y,z+.019,.012,.012,.008)}
    // Ziehring mit Schild
    const gx=s*.043,gy=ty0+th*.52;kiste(eisen,gx,gy,z+.014,.04,.12,.006);kiste(eisen,gx,gy+.03,z+.026,.022,.022,.022);
    const N=10;for(let i=0;i<N;i++){const w0=i/N*6.283,w1=(i+1)/N*6.283,P=(w,r,dz)=>[gx+Math.cos(w)*r,gy-.005+Math.sin(w)*r,z+.024+dz];
      viereck(eisen,[P(w0,.026,0),P(w0,.035,0),P(w1,.035,0),P(w1,.026,0)].reverse(),0,1,0);viereck(eisen,[P(w0,.035,0),P(w0,.035,.008),P(w1,.035,.008),P(w1,.035,0)].reverse(),0,1,0);
      viereck(eisen,[P(w0,.026,.008),P(w1,.026,.008),P(w1,.035,.008),P(w0,.035,.008)].reverse(),0,1,0)}}
  kiste(holz,0,(ty0+ty1)/2,vorn+.006,.008,th-.02,.02,1,.45);   // Fuge zwischen den Türen
  return {holz,eisen}}
// Im Haus das Möbelholz (Hütte: holz, Lodge: Eiche) und das Eisen finden; Licht vom nächstgelegenen Eckpunkt übernehmen
function schrankNetz(o,y){
  const G0=o.e.G,inv=new THREE.Matrix4(),M=new THREE.Matrix4(),v=new THREE.Vector3(),nv=new THREE.Vector3(),mitte=new THREE.Vector3(o.S.x,y+1,o.S.z);G0.updateMatrixWorld(true);inv.copy(G0.matrixWorld).invert();
  let holz=null,eisen=null,pool=[];
  G0.traverse(m=>{if(!m.isMesh)return;const t=[].concat(m.material)[0],g=m.geometry,A=g&&g.attributes;if(!A||!A.uv||!(A.aFarbe||A.aT))return;
    const istHolz=o.lodge?!!(t.map&&t.map.image&&/eiche/.test(t.map.image.src||'')):t.name==='gebaeude_holz'&&!/fern/.test(m.name),istEisen=o.lodge?!t.map&&t.color&&t.color.getHex()===0x25252a:t.name==='gebaeude_glatt'&&!/fern/.test(m.name);
    if(istHolz&&(!holz||A.position.count>holz.n))holz={m:t,n:A.position.count};if(istEisen&&!eisen)eisen={m:t};
    if(!istHolz)return;M.multiplyMatrices(inv,m.matrixWorld);const nm=new THREE.Matrix3().getNormalMatrix(M);
    for(let i=0;i<A.position.count;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(M);if(Math.abs(v.x-mitte.x)>1.3||Math.abs(v.z-mitte.z)>1.6||v.y<y-.05||v.y>y+2.4)continue;
      const e=A.normal.array,k=i*A.normal.itemSize;nv.set(e[k],e[k+1],e[k+2]).normalize().applyMatrix3(nm).normalize();pool.push({g,i,p:v.clone(),n:nv.clone()})}});
  if(!holz||pool.length<20)return null;const alle=pool;
  if(pool.length>2500){const s=Math.ceil(pool.length/2500);pool=pool.filter((q,i)=>i%s===0)}
  // Farbton: mittlerer Wert der Möbel und Balken ringsum
  const farbName=o.lodge?'aT':'aFarbe',FA=pool[0].g.attributes[farbName],farbe=[];
  const R0=o.S.ref,nah=R0?alle.filter(q=>q.p.x>R0[0]&&q.p.x<R0[1]&&q.p.z>R0[2]&&q.p.z<R0[3]&&q.p.y>y+.02&&q.p.y<y+1.05):[],muster=nah.length>50?nah:pool;
  for(let k=0;k<FA.itemSize;k++){const L=muster.map(q=>q.g.attributes[farbName].array[q.i*FA.itemSize+k]).sort((a,b)=>a-b);farbe.push(L[L.length>>1])}
  const bild=holz.m.map&&holz.m.map.image,form=schrankForm(o.S,o.lodge?.42:.5),G=new THREE.Group();G.name='kleiderschrank';
  const R=new THREE.Matrix4().makeRotationY(o.S.ry).setPosition(o.S.x,y,o.S.z),RN=new THREE.Matrix3().getNormalMatrix(R);
  const bauen=(F,mat,istEisen)=>{const n=F.p.length/3,g=new THREE.BufferGeometry(),quelle=new Array(n);let letzt='',hit=null;
    g.setAttribute('position',new THREE.Float32BufferAttribute(F.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(F.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(F.u,2));
    for(let i=0;i<n;i++){v.set(F.p[i*3],F.p[i*3+1],F.p[i*3+2]).applyMatrix4(R);nv.set(F.n[i*3],F.n[i*3+1],F.n[i*3+2]).applyMatrix3(RN);const key=v.x.toFixed(1)+v.y.toFixed(1)+v.z.toFixed(1)+nv.x.toFixed(0)+nv.y.toFixed(0)+nv.z.toFixed(0);
      if(key!==letzt){letzt=key;let bd=1e9;for(const q of pool){const d=q.p.distanceTo(v)+(1-q.n.dot(nv))*.7;if(d<bd){bd=d;hit=q}}}quelle[i]=hit}
    for(const name of Object.keys(pool[0].g.attributes)){if(name==='position'||name==='normal'||name==='uv')continue;const S0=pool[0].g.attributes[name],w=S0.itemSize,arr=new S0.array.constructor(n*w);
      for(let i=0;i<n;i++){const q=quelle[i],A=q.g.attributes[name];for(let k=0;k<w;k++)arr[i*w+k]=A.array[q.i*w+k]}
      if(name===farbName)for(let i=0;i<n;i++){const t=F.f[i];for(let k=0;k<Math.min(3,w);k++)arr[i*w+k]=istEisen?(o.lodge?1:[34,31,29][k]):Math.min(S0.normalized?255:4,farbe[k]*t);if(w>3)arr[i*w+3]=istEisen?0:farbe[3]}
      if(istEisen&&name==='aLicht')for(let i=0;i<n;i++){arr[i*w+2]=110;arr[i*w+3]=200}
      g.setAttribute(name,new THREE.BufferAttribute(arr,w,S0.normalized))}
    g.applyMatrix4(R);   // in Haus-Koordinaten: Licht und Innen-Prüfung der Häuser rechnen damit
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;G.add(m);return m};
  bauen(form.holz,holz.m,false);bauen(form.eisen,eisen?eisen.m:holz.m,true);
  return G}
// ref: Kasten der Möbel, deren Farbton gilt · x, z: an der Wand (Hütte: zwischen Eckbank und Fenster); Breite, Höhe, Tiefe; die Höhe über dem Gelände kommt vom Boden des Hauses
const SCHRAENKE={huette:{ref:[-4.34,-3.85,-3.3,-.9],x:-4.085,z:-.28,ry:Math.PI/2,r:2.0,w:.94,h:1.9,d:.44},lodge:{x:-6.73,z:4.15,ry:Math.PI/2,r:2.2,w:1.2,h:2.05,d:.5}};   // Halle: an der Wand links neben der Tür zum Kaminzimmer
const orte=()=>{const L=[];const H=haeuser();if(H&&H.huette)L.push({e:H.huette,S:SCHRAENKE.huette});
  if(typeof REVIER!=='undefined'&&REVIER.LODGE&&REVIER.LODGE.e)L.push({e:REVIER.LODGE.e,S:SCHRAENKE.lodge,lodge:true});return L};
function schraenke(){const H=haeuser();for(const o of orte()){if(o.e.schrank){if(o.lodge)o.e.schrank.visible=REVIER.LODGE.fertig();continue}if(!(o.lodge?REVIER.LODGE.fertig()&&o.e.y0:o.e.da&&o.e.nah)||!o.e.G)continue;
  // Boden des Gebäudes an dieser Stelle (nie von Hand eintragen)
  const y=H.boedenHoehe(o.e,o.S.x,o.S.z,1);if(y==null)continue;const g=schrankNetz(o,y);if(!g)continue;o.e.G.add(g);g.updateMatrixWorld(true);o.e.schrank=g}}
function ziele(){if(!PL.onFoot||offen)return [];for(const o of orte()){if(!o.e.schrank)continue;const w=o.e.welt(o.S.x,o.S.z),d=Math.hypot(w.x-PL.x,w.z-PL.z);if(d>o.S.r)continue;
    const v=lookDir(),hl=Math.hypot(v.x,v.z)||1;if(((w.x-PL.x)*v.x+(w.z-PL.z)*v.z)/(hl*(d||1))<.55)continue;return [{label:'Kleiderschrank öffnen',tun:auf}]}return []}
function haken(){const H=haeuser();if(!H||H.klHaken)return;H.klHaken=1;
  if(H.STELLEN){const s=SCHRAENKE.huette;H.STELLEN.push({x:s.x+.3,z:s.z,r:s.r,label:'Kleiderschrank öffnen',tun:auf,wenn:()=>!!H.huette.schrank})}
  H.ziele.push(()=>H.drin&&H.drin===(typeof REVIER!=='undefined'&&REVIER.LODGE&&REVIER.LODGE.e)?ziele():[])}
// ---------- Ins Spiel eingehängt ----------
let t=0,vorher=performance.now(),monatAlt=0;
{const _l=loop;loop=function(){const r=_l.apply(this,arguments),jetzt=performance.now(),dt=Math.min(.05,(jetzt-vorher)/1000);vorher=jetzt;
  if(started&&!ended&&!offen)try{waerme(dt);fahren(dt);if((t-=dt)<0){t=.5;farben();armePruefen();haken();schraenke()}}catch(e){if(!KLEIDUNG.fehler)console.error('Kleidung',KLEIDUNG.fehler=e)}return r}}
// ---------- Speichern und Laden ----------
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);s.kleidung=selbstGewaehlt?Object.assign({},A):null;return s}}
{const _a=saveApply;saveApply=function(){const r=_a.apply(this,arguments);try{const k=SAVE.base&&SAVE.base.kleidung;A=k?pruefe(k):null;selbstGewaehlt=!!k;merk=null;gebaut='';prueft=0;farben()}catch(e){console.warn('Kleidung laden',e)}return r}}
{const _b=saveBegin;saveBegin=function(save){const r=_b.apply(this,arguments);if(!save){A=null;selbstGewaehlt=false;merk=null;gebaut=''}return r}}
return {auswahl,setze,werte,tarnF,leiseF,tempo,urteil,wohl,auf,zu,selbstFigur,selbstTakt,get offen(){return offen},get k(){return K}};
})();
