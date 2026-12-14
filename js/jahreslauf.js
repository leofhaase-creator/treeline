'use strict';
// ===================== Jahreszeiten (Update 12/2026): Monat und Jahr, Tageslänge, Umgebung je Jahreszeit =====================
// - Jeder Spieltag ist ein Monat: um Mitternacht (tdNewDay, auch beim Schlafen) beginnt der nächste Monat. Neue Spielstände starten im September, Jahr 1.
// - Das Kästchen neben der Uhr zeigt „Oktober · Jahr 2“ statt „Tag N“ (der Tageszähler SAVE.tag läuft für Strecke/Wildkammer weiter).
// - Tageslänge je Monat wie in Norddeutschland: TD_CURVE und die Tageszeit-Phasen werden zu jedem Monat neu gesetzt.
// - Umgebung: Schnee (Dez–Feb), kahle Laubbäume, frisches Grün im Frühling, Herbstlaub – über Shader-Werte an den vorhandenen Materialien,
//   ohne neue Texturen. Übergänge weich: der Wert wandert über den Spieltag zum nächsten Monat. An manchen Wintertagen leichter Schneefall.
// Spielstand (SAVE_V 10): monat (1–12), jahr (ab 1). Wildbestand: wildbestand.js.
// Werte je Monat (Schnee, Laub, Herbst, Frühling, Trockenheit, Helligkeit, Sättigung): JZW (jahreszeit_werte.js).
// Neue globale Namen: JL, JL_U, jlName.
const JL=(()=>{
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const S={monat:9,jahr:1,hooks:[]};
const abs=()=>S.jahr*12+S.monat-1;                     // fortlaufende Monatsnummer (Geburtsmonate im Wildbestand)
// Sonnenaufgang / -untergang (Uhrzeit in Minuten), grob Hamburg
const SONNE={1:[505,990],2:[460,1045],3:[400,1100],4:[395,1210],5:[335,1260],6:[295,1305],7:[315,1295],8:[360,1245],9:[415,1175],10:[465,1105],11:[470,995],12:[510,965]};
// Dunkelheit über den Tag wie bisher (TD_CURVE), nur zu Sonnenauf- und -untergang des Monats verschoben
function kurve(){const [sr,ss]=SONNE[S.monat],noon=(sr+ss)/2;
  const P=[[0,1],[sr-120,1],[sr-60,.62],[sr,0],[sr+90,-1],[noon,-2],[ss-150,-1],[ss,0],[ss+120,1],[1440,1]];
  if(typeof TD_CURVE!=='undefined'){TD_CURVE.length=0;for(const p of P)TD_CURVE.push(p)}}
// Tageszeiten: Morgendämmerung 2 h vor bis 1,5 h nach Sonnenaufgang, Abend 1,5 h vor bis 2 h nach Sonnenuntergang
if(typeof tdPhaseOf==='function')tdPhaseOf=function(m){m=((m%1440)+1440)%1440;const [sr,ss]=SONNE[S.monat];
  return m>=sr-120&&m<sr+90?'morgen':m>=sr+90&&m<ss-90?'tag':m>=ss-90&&m<ss+120?'abend':'nacht'};
function name(m,j){m=m||S.monat;j=j||S.jahr;return MON[m-1]+' · Jahr '+j}
// Monat setzen (Spielstand, Test): Tageskurve, Uhr, Umgebung, Wild
function setzen(m,j,still){S.monat=Math.min(12,Math.max(1,m|0||9));S.jahr=Math.max(1,j|0||1);kurve();
  try{if(typeof tdSet==='function'&&typeof TD!=='undefined'){TD.phase='';tdSet(TD.min,true)}}catch(e){}
  saison(true);if(!still)for(const f of S.hooks)try{f('setzen')}catch(e){console.warn('Jahreslauf',e)}}
// nächster Monat (um Mitternacht)
function weiter(){S.monat++;if(S.monat>12){S.monat=1;S.jahr++}kurve();saison(true);
  for(const f of S.hooks)try{f('monat')}catch(e){console.warn('Jahreslauf',e)}}

// ---------- Jahreszeit-Werte je Monat: aus der gemeinsamen Tabelle JZW (jahreszeit_werte.js) ----------
// Je Pflanzen-Art (z. B. Tree-01-1) ein eigener Satz Shader-Werte; fehlt die Art in JZW, gilt ihre Gruppe (laub, busch, nadel, gras, boden, stein).
const PW=['schnee','kahl','herbst','frueh','duerr','hell','saett'],UN={schnee:'jlSchnee',kahl:'jlKahl',herbst:'jlHerbst',frueh:'jlFrueh',duerr:'jlDuerr',hell:'jlHell',saett:'jlSaett'};
const NULLW={schnee:0,kahl:0,herbst:0,frueh:0,duerr:0,hell:1,saett:1};
const SAETZE=new Map();      // Art-Schlüssel → {keys, U}
function satz(art,kind){const keys=JZW.pflanzeKette(art,kind),id=keys.join('|');let e=SAETZE.get(id);
  if(!e){const U={};for(const p of PW)U[UN[p]]={value:NULLW[p]};e={keys,U};SAETZE.set(id,e);werte(e,true)}return e}
let monF=null;   // Monate und Anteil für den Übergang (zuletzt berechnet)
function werte(e,sofort){const {a,b,f}=monF||mischung();for(const p of PW){const va=JZW.wert(e.keys,p,a),vb=JZW.wert(e.keys,p,b);
  e.U[UN[p]].value=va==null?NULLW[p]:va+((vb==null?va:vb)-va)*f}}
// Mitte des Spieltags = Wert des Monats; davor/danach weich zum Nachbarmonat
function mischung(){const t=typeof TD!=='undefined'?TD.min/1440:.5,m=S.monat;
  return {a:t<.5?((m+10)%12)+1:m,b:t<.5?m:(m%12)+1,f:t<.5?t+.5:t-.5}}
const U=satz(null,'g').U;    // Grundwerte Boden (für andere Dateien: JL.U)
function saison(sofort){monF=mischung();for(const e of SAETZE.values())werte(e);return U}

// ---------- Materialien der Umgebung anpassen (einmal je Material, Shader-Werte gemeinsam) ----------
const VERT='varying vec3 jlP;varying vec3 jlN;varying vec3 jlO;\n';
const VCODE=`{mat4 jm=modelMatrix;
#ifdef USE_INSTANCING
jm=modelMatrix*instanceMatrix;
#endif
jlP=(jm*vec4(transformed,1.)).xyz;jlN=normalize(mat3(jm)*objectNormal);jlO=(jm*vec4(0.,0.,0.,1.)).xyz;}`;
const FHEAD='varying vec3 jlP;varying vec3 jlN;varying vec3 jlO;uniform float jlSchnee,jlKahl,jlHerbst,jlFrueh,jlDuerr,jlHell,jlSaett;\n'+
  'float jlH(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+
  'float jlV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=jlH(vec3(i,0.)),b=jlH(vec3(i+vec2(1.,0.),0.)),c=jlH(vec3(i+vec2(0.,1.),0.)),d=jlH(vec3(i+vec2(1.,1.),0.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}\n';
const SNOW='vec3(.8,.82,.87)';
const FCODE={
  // Boden: trockener im Herbst/Winter, frischer im Frühling, Schnee auf flachen Stellen (im Wald weniger)
  g:`{vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.59,.11));
    c=mix(c,vec3(L*1.25,L*1.05,L*.62),jlDuerr*.55);c=mix(c,c*vec3(1.,1.1,.9),jlFrueh*.45);
    float fl=smoothstep(.8,.97,jlN.y),n=jlV(jlP.xz*.35)*.6+jlV(jlP.xz*1.7)*.4;float wald=JLWALD;
    float s=clamp(jlSchnee*1.2*fl*(1.-wald*.8)*(.45+.9*n)-(1.-jlSchnee)*.25,0.,1.);
    diffuseColor.rgb=mix(c,${SNOW}*(.92+.08*n),smoothstep(.25,.85,s)*.85);}`,
  // Gras: bräunlich im Herbst/Winter, hellgrün im Frühling, Raureif/Schnee im Winter
  r:`{vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.59,.11));
    c=mix(c,vec3(L*1.35,L*1.12,L*.6),jlDuerr*.7);c=mix(c,c*vec3(1.05,1.25,.8)+vec3(.0,.02,0.),jlFrueh*.6);
    diffuseColor.rgb=mix(c,${SNOW},jlSchnee*.55*(.5+.5*jlH(floor(jlP*6.))));}`,
  // Laubbaum: im Winter kahl (Blätter weg), Herbstlaub je Baum gelb/orange/braun, im Frühling hellgrün
  l:`{float h=jlH(floor(jlP*2.7)+floor(jlO));if(h<jlKahl*.96)discard;
    vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.59,.11))*2.1;float t=jlH(floor(jlO*.5)+vec3(3.1,0.,7.7)),u=jlH(floor(jlP*4.));
    vec3 hb=t<.4?vec3(.82,.64,.16):t<.75?vec3(.86,.42,.1):vec3(.55,.34,.15);hb=mix(hb,vec3(.6,.36,.12),u*.35);
    c=mix(c,hb*L,clamp(jlHerbst*(.7+.5*t)*(.75+.25*u),0.,1.));
    c=mix(c,vec3(.42,.31,.19)*L*(.85+.3*u),smoothstep(.45,.85,jlKahl)*(1.-jlFrueh)*.9);   // Restlaub im Winter welk/braun (nicht grün)
    c=mix(c,c*vec3(1.08,1.3,.72)+vec3(.02,.04,0.),jlFrueh*.65);
    diffuseColor.rgb=c;}`,
  // Busch: Laub wird lichter (nicht ganz kahl), Herbstfarben
  b:`{float h=jlH(floor(jlP*3.3)+floor(jlO));if(h<jlKahl*.7)discard;
    vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.3,.59,.11))*2.;float t=jlH(floor(jlO*.5)+vec3(1.3,0.,2.1));
    vec3 hb=t<.5?vec3(.75,.5,.15):vec3(.58,.32,.14);c=mix(c,hb*L,jlHerbst*.75);
    c=mix(c,vec3(.45,.34,.2)*L,smoothstep(.45,.85,jlKahl)*(1.-jlFrueh)*.75);   // Restlaub im Winter welk
    c=mix(c,c*vec3(1.06,1.25,.78),jlFrueh*.55);
    diffuseColor.rgb=mix(c,${SNOW},jlSchnee*.3*jlH(floor(jlP*5.)));}`,
  // Nadel-/immergrüne Bäume: leicht weiß im Winter
  e:`{vec3 c=diffuseColor.rgb;c=mix(c,c*vec3(1.04,1.15,.85),jlFrueh*.35);
    float w=jlSchnee*.5*smoothstep(.35,.9,jlH(floor(jlP*5.))*.6+max(jlN.y,0.)*.6);diffuseColor.rgb=mix(c,${SNOW},w);}`,
  // Steine, Stümpfe, Äste: Schnee auf den Oberseiten
  s:`{vec3 c=diffuseColor.rgb;float n=jlV(jlP.xz*2.3)*.6+jlV(jlP.xz*7.)*.4;
    float w=clamp(jlSchnee*1.15*smoothstep(.35,.85,jlN.y)*(.55+.7*n)-(1.-jlSchnee)*.2,0.,1.);diffuseColor.rgb=mix(c,${SNOW}*(.93+.07*n),smoothstep(.2,.75,w)*.9);}`};
// Helligkeit und Sättigung (1/1 = unverändert) nach der Jahreszeit-Farbe
const HS='{vec3 c=diffuseColor.rgb*jlHell;float L=dot(c,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(L),c,jlSaett);}';
function patch(m,kind,opt){
  if(!m||m.userData.jl||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
  const E=satz(opt&&opt.art||null,kind);m.userData.jl=kind;m.userData.jlKeys=E.keys;
  const ob=m.onBeforeCompile,ok=m.customProgramCacheKey,wald=opt&&opt.dirt?'clamp(vDirt,0.,1.)':'0.';m.userData.jlOrig={ob,ok};
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);Object.assign(sh.uniforms,E.U);
    sh.vertexShader=VERT+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+VCODE);
    sh.fragmentShader=FHEAD+sh.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\n'+FCODE[kind].replace('JLWALD',wald)+HS)};
  m.customProgramCacheKey=function(){return (ok?ok.call(this):'')+'|jl'+kind};m.needsUpdate=true}
// Welche Materialien sind was? Pflanzen-Bausatz (PLANT), Gras (gras2), Waldboden, alte Kegelbäume/Gras/Büsche
// Gruppe aus dem Namen der Pflanze (Blätter = Material mit alphaTest)
const kindName=(n,leaf)=>/^(Grass|Flowers|Clover)/.test(n)?'r':!leaf?null:/^Teebaum/.test(n)?'e':/^Tree/.test(n)?'l':/^(Bush|Hedge|Busch)/.test(n)?'b':null;
// Art-Schlüssel = Familie (Tree-01-3 → Tree-01, Bush-04 → Bush, Teebaum_A_LOD2 → Teebaum): fest, egal in welcher Reihenfolge geladen wird
const famName=n=>/^Teebaum/.test(n)?'Teebaum':n.replace(/-\d+$/,'');
let plantKind=null;
function plantKinds(){if(plantKind||typeof PLANT==='undefined'||!Object.keys(PLANT).length)return plantKind;plantKind=new Map();
  for(const [n,prims] of Object.entries(PLANT))for(const p of prims){const k=kindName(n,p.mat&&p.mat.alphaTest>0);
    if(k&&!plantKind.has(p.mat))plantKind.set(p.mat,{k,art:famName(n)})}
  return plantKind}
// Manche Arten teilen ihr Blatt-Material mit einer anderen Gruppe (Laubbaum 01 = Blätter von Busch 01). Dann bekommt die Art
// eine eigene Kopie des Materials, damit Baum und Busch je ihre Jahreszeit-Werte haben (Atlas 12/2026).
const EIGEN=new Map();
function pflanzenMat(n,m){if(!m||typeof PLANT==='undefined')return null;const k=kindName(n,m.alphaTest>0);if(!k)return null;const pk=plantKinds(),e0=pk&&pk.get(m);
  if(!e0||e0.k===k)return {m,k,art:e0?e0.art:famName(n)};
  const id=m.uuid+'|'+k;let e=EIGEN.get(id);
  if(!e){const c=m.clone(),o=m.userData.jlOrig;c.onBeforeCompile=o?o.ob:m.onBeforeCompile;c.customProgramCacheKey=o?o.ok:m.customProgramCacheKey;
    delete c.userData.jl;delete c.userData.jlKeys;delete c.userData.jlOrig;e={m:c,k,art:famName(n)};EIGEN.set(id,e)}
  return e}
// Gras (gras2.js): Material → Name der Gras-Art
let grasArt=null;
function grasArten(){if(grasArt||typeof GRAS2==='undefined'||!GRAS2.ready)return grasArt;grasArt=new Map();
  for(const t of GRAS2.types)for(const p of t.prims)if(!grasArt.has(p.mat))grasArt.set(p.mat,'gras2:'+t.name);return grasArt}
// Art einer Fläche: {k: Gruppe (g Boden, r Gras, l Laub, b Busch, e Nadel, s Stein/Holz), art: Name der Pflanzen-Art oder null}
function kindOf(o,m){
  if(o.geometry&&o.geometry.attributes&&o.geometry.attributes.dirt)return {k:'g'};
  if(typeof ground!=='undefined'&&o===ground)return {k:'g'};
  const pk=plantKinds();if(pk&&pk.has(m))return pk.get(m);
  const ga=grasArten();if(ga&&ga.has(m))return {k:'r',art:ga.get(m)};
  const key=m.customProgramCacheKey&&m.customProgramCacheKey!==THREE.Material.prototype.customProgramCacheKey?String(m.customProgramCacheKey()):'';
  if(/^gras2/.test(key))return {k:'r'};
  if(/^prop-/.test(key))return {k:'s',art:key.replace(/^prop-/,'')};
  if(typeof treeMat!=='undefined'&&m===treeMat)return {k:'e',art:'kegelbaum'};
  if(typeof grassMat!=='undefined'&&m===grassMat)return {k:'r',art:'grasbuschel'};
  if(typeof bushMat!=='undefined'&&m===bushMat)return {k:'b',art:'kugelbusch'};
  return null}
let scanN=-1,scanT=0;
function scan(force){if(typeof world==='undefined')return;const n=world.children.length;if(n===scanN&&!force)return;scanN=n;
  // Namen der Pflanzen-Arten der Insel (islandforest.js): Instanzen → Name
  const NAMEN=new Map();if(typeof ISF!=='undefined')for(const t of ISF.types)for(const im of t.ims)NAMEN.set(im,t.name);
  world.traverse(o=>{if(!o.isMesh)return;
    if(!Array.isArray(o.material)&&NAMEN.has(o)){const r=pflanzenMat(NAMEN.get(o),o.material);if(r){if(r.m!==o.material)o.material=r.m;if(!r.m.userData.jl)patch(r.m,r.k,{art:r.art});return}}
    for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||m.userData.jl)continue;const k=kindOf(o,m);if(k)patch(m,k.k,{art:k.art,dirt:k.k==='g'&&!!(o.geometry.attributes&&o.geometry.attributes.dirt)})}})}

// ---------- Schneefall: Punkte um die Kamera, Bewegung im Shader (billig) ----------
let FALL=null;
function fallBau(){if(FALL||typeof scene==='undefined')return FALL;const N=1400,p=new Float32Array(N*3);for(let i=0;i<N*3;i++)p[i]=Math.random();
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e9);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uOp:{value:0},uPx:{value:1}},
    vertexShader:'uniform float uT;uniform vec3 uC;uniform float uPx;varying float vA;void main(){vec3 b=position;vec3 q=fract(b-vec3(sin(uT*.3+b.y*6.)*.02,uT*.045+b.z*.0,cos(uT*.25+b.x*5.)*.02)-uC/vec3(46.,26.,46.));'+
      'vec3 w=uC+(q-.5)*vec3(46.,26.,46.);vec4 mv=modelViewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vA=smoothstep(23.,8.,d)*smoothstep(.3,1.2,d);gl_PointSize=clamp(uPx*38./d,1.,5.*uPx);}',
    fragmentShader:'uniform float uOp;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float r=dot(c,c);if(r>.25)discard;gl_FragColor=vec4(.95,.96,1.,uOp*vA*(1.-r*3.));}'});
  FALL=new THREE.Points(g,m);FALL.frustumCulled=false;FALL.renderOrder=5;FALL.visible=false;scene.add(FALL);return FALL}
// An manchen Wintertagen schneit es (fest je Monat und Jahr, etwa jeder zweite Wintertag, eher morgens und nachts)
function schneitHeute(){if(![12,1,2].includes(S.monat))return false;const h=Math.sin((S.jahr*12+S.monat)*12.9898)*43758.5453;return h-Math.floor(h)<.55}
function fallTick(dt){
  const an=typeof tdOn==='function'&&tdOn()&&schneitHeute()&&!(typeof LODGE!=='undefined'&&LODGE.in);
  const t=typeof TD!=='undefined'?TD.min:0,stark=an?.55+.45*Math.sin(t/1440*Math.PI*4+S.monat):0;
  if(!an&&!FALL)return;fallBau();const U2=FALL.material.uniforms;U2.uOp.value+=(stark-U2.uOp.value)*Math.min(1,dt*.5);
  FALL.visible=U2.uOp.value>.02;if(!FALL.visible)return;U2.uT.value+=dt;U2.uC.value.copy(cam.position);
  U2.uPx.value=typeof renderer!=='undefined'?renderer.getPixelRatio():1}

// ---------- Takt ----------
function tick(dt){saison();if((scanT-=dt)<=0){scanT=1.2;try{scan()}catch(e){}}try{fallTick(dt)}catch(e){}}
kurve();
return {MON,S,SONNE,U,SAETZE,satz,kindOf,pflanzenMat,famName,abs,name,setzen,weiter,saison,tick,scan,patch,schneitHeute,get monat(){return S.monat},get jahr(){return S.jahr},onMonat(f){S.hooks.push(f)}};
})();
const JL_U=JL.U;
function jlName(m,j){return JL.name(m,j)}

// ---------- Anzeige neben der Uhr: „Oktober · Jahr 2“ ----------
{const _h=tdHud;tdHud=function(){const r=_h.apply(this,arguments);const e=document.getElementById('tagNr');if(e&&tdOn())e.textContent=JL.name();return r}}
// ---------- Mitternacht: nächster Monat (der Tageszähler läuft weiter für Strecke und Wildkammer) ----------
{const _n=tdNewDay;tdNewDay=function(){JL.weiter();const r=_n.apply(this,arguments);tdHud();
  try{msg('Mitternacht – der '+JL.MON[JL.monat-1]+' beginnt'+(JL.monat===1?' · Jahr '+JL.jahr:''),3.5)}catch(e){}return r}}
// ---------- Schlafen: Aufwachen „morgen · November“ statt „Tag N“ ----------
if(typeof sleepRender==='function'){const _r=sleepRender;sleepRender=function(){const r=_r.apply(this,arguments);try{const {m}=sleepTarget(),k=Math.floor(m/1440);let mo=JL.monat,j=JL.jahr;for(let i=0;i<k;i++){mo++;if(mo>12){mo=1;j++}}
  $('slDay').textContent=(k?(k>1?'übermorgen':'morgen'):'heute')+' · '+JL.name(mo,j)+' · '+TD_NAME[tdPhaseOf(m%1440)]}catch(e){}return r}}
// ---------- Takt: aus der Hauptschleife (tdTick läuft jedes Bild, solange die Insel-Uhr läuft) ----------
{const _t=tdTick;tdTick=function(dt){const r=_t.apply(this,arguments);if(r)JL.tick(dt);return r}}
// ---------- Spielstand: monat, jahr (fehlen sie → September, Jahr 1) ----------
{const _c=saveCollect;saveCollect=function(){const s=_c.apply(this,arguments);s.monat=JL.monat;s.jahr=JL.jahr;return s}}
{const _a=saveApply;saveApply=function(s){const r=_a.apply(this,arguments);const b=SAVE.base||{};JL.setzen(b.monat||9,b.jahr||1);return r}}
{const _b=saveBegin;saveBegin=function(save,from){if(!save)JL.setzen(9,1);return _b.apply(this,arguments)}}
// tdLoad setzt die Uhr aus dem Spielstand – danach Tageskurve/Phase zum Monat
{const _l=tdLoad;tdLoad=function(s){JL.setzen(JL.monat,JL.jahr,true);const r=_l.apply(this,arguments);tdHud();return r}}
