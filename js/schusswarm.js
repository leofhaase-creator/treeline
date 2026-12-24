'use strict';
// ===================== Schuss ohne Ruckeln („Flüssig“, 12/2026) =====================
// Gemessen: Im ersten Bild nach dem Abdrücken baute die Grafik erst die Schweiß-Shader (Lache, Tropfen, Wolke) und lud die
// Schweiß-Texturen (blood_*.png/jpg) – ein Bild mit Zehntelsekunde-Stau. Hier wird das einmal vorher erledigt, in kleinen Schritten
// (je Schritt eine Sache, ein Bild lang unter dem Boden mitgezeichnet) kurz nach dem Start der Jagd und wieder, wenn sich Licht/Nebel der Szene ändern.
// Dazu (12/2026) je Wildart einmal ein Stück samt Geweih bauen und kurz unter dem Boden mitzeichnen, möglichst schon hinter dem Startbild:
// sonst lädt das erste Wild im Revier Texturen und Shader mitten im Spiel.
// Einziger neuer globaler Name: SCHWARM.
const SCHWARM={sig:'',schritt:0,fertig:0,log:[],halt:[]};
(function(){
const NEU=()=>typeof scene!=='undefined'&&typeof renderer!=='undefined'&&typeof cam!=='undefined'&&typeof bloodTex==='function'&&typeof mkBloodMat==='function'&&typeof mistTexture==='function';
// Ändert sich Licht (Zahl/Art/Schatten), Nebel oder Schattenkarte, brauchen die Schweiß-Shader eine neue Fassung
function signatur(){let s='';scene.traverse(o=>{if(o.isLight)s+=o.type[0]+(o.castShadow?'s':'')});return s+'|'+(scene.fog?'f':'')+(renderer.shadowMap.enabled?'S':'')}
function bereit(){
  if(!NEU()||typeof started==='undefined'||!started||(typeof ended!=='undefined'&&ended))return false;
  if(typeof LODGE!=='undefined'&&LODGE.in)return false;      // in der Lodge gibt es keine Schüsse
  const T=bloodTex();return [T.splat,T.splatN,T.drops,T.dropsN].every(t=>t.image&&(t.image.complete!==false)&&t.image.width>0)}
function warm(){
  const T=bloodTex(),tint=BLOOD_TINT.vital,teile=[
    ()=>new THREE.Mesh(new THREE.PlaneGeometry(.05,.05),mkBloodMat(true,tint,false)),                                       // Tropfen (Fährte, Kranz)
    ()=>new THREE.Mesh(new THREE.PlaneGeometry(.05,.05),mkBloodMat(false,tint,true)),                                       // Lache am Anschuss (wächst)
    ()=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({color:0x7c0a0a,alphaMap:mistTexture(),transparent:true,depthWrite:false,opacity:.85}));sp.scale.setScalar(.05);return sp},   // Schweißwolke
    ()=>new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:0x8a6a45,transparent:true,opacity:.8}))];   // Staubwolke bei Fehlschuss (player.js resolveShot)
  const hin=SCHWARM.schritt;
  if(hin===0){for(const t of [T.splat,T.splatN,T.drops,T.dropsN])renderer.initTexture(t);renderer.initTexture(mistTexture())}   // Schweiß-Texturen in die Grafikkarte
  else if(hin<=teile.length){
    // Die Shader hängen vom Licht der Szene mit Schatten ab, renderer.compile kennt die Schatten nicht – darum zeichnet die Hauptschleife
    // das Teil zwei Bilder lang, versteckt unter dem Boden vor der Kamera (Tiefenprüfung verdeckt es), danach wird es entfernt.
    const o=teile[hin-1](),f=new THREE.Vector3();cam.getWorldDirection(f);f.y=0;f.normalize();
    const x=cam.position.x+f.x*14,z=cam.position.z+f.z*14;o.position.set(x,(typeof heightAt==='function'?heightAt(x,z):0)-2.5,z);o.frustumCulled=false;scene.add(o);
    SCHWARM.halt.push(o);   // Material NICHT freigeben: sonst wirft die Grafik den Shader sofort wieder weg
    requestAnimationFrame(()=>requestAnimationFrame(()=>scene.remove(o)))}
  SCHWARM.schritt++;
  return SCHWARM.schritt>teile.length}
function tick(){
  try{
    if(!NEU()||typeof started==='undefined'||!started)return;
    const s=signatur();
    if(s!==SCHWARM.sig){if(!bereit())return;SCHWARM.sig=s;SCHWARM.schritt=0;SCHWARM.fertig=0}
    if(SCHWARM.fertig)return;
    if(typeof paused!=='undefined'&&paused&&SCHWARM.schritt>0)return;
    const t0=performance.now(),ende=warm();SCHWARM.log.push(+(performance.now()-t0).toFixed(1));if(ende)SCHWARM.fertig=1;
  }catch(e){SCHWARM.fertig=1;console.warn('Schuss-Aufwärmen',e)}}
setInterval(tick,700);
const ARTEN=['ricke','rehbock','bache','keiler','damtier','damhirsch','alttier','hirsch','fuchs'];
let warten=0;
function wild(){
  const wieder=()=>setTimeout(wild,typeof started!=='undefined'&&started?900:120);
  try{
    if(!NEU()||typeof GLBA==='undefined'||!GLBA.ready||typeof makeAnimal!=='function'){setTimeout(wild,300);return}
    if(++warten<150&&(typeof RSC!=='undefined'&&!RSC.ready&&!RSC.failed||typeof HT!=='undefined'&&!HT.ready)){setTimeout(wild,300);return}   // erst wenn die Geweihe geladen sind
    const kk=ARTEN.shift();if(!kk)return;
    const so=typeof HT!=='undefined'&&HT.sofort;if(typeof HT!=='undefined')HT.sofort=true;let a;try{a=makeAnimal(kk)}finally{if(typeof HT!=='undefined')HT.sofort=so}
    const f=new THREE.Vector3();cam.getWorldDirection(f);f.y=0;f.normalize();const x=cam.position.x+f.x*14,z=cam.position.z+f.z*14;a.g.position.set(x,(typeof heightAt==='function'?heightAt(x,z):0)-4,z);
    a.g.traverse(o=>{o.frustumCulled=false});scene.add(a.g);SCHWARM.halt.push(a.g);   // Material nicht freigeben, sonst wirft die Grafik den Shader wieder weg
    requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{a.removed=true;scene.remove(a.g)})));wieder();
  }catch(e){console.warn('Wild-Aufwärmen',e)}}
setTimeout(wild,300);
// Bilder (Texturen) geladener Dinge vorab einzeln in die Grafikkarte legen, auch die noch nicht gesehenen: sonst staut sich beim ersten Hinsehen
// (Lodge betreten, erstes Wild) alles in einem Bild.
const GES=new WeakSet(),ARTT=['map','normalMap','alphaMap','emissiveMap','roughnessMap','aoMap'];let LISTE=[],naechst=0;
function sammeln(){const nimm=t=>{if(!t||!t.isTexture||GES.has(t)||!t.version)return;const i=t.image;if(!i||!(t.isDataTexture?i.data:i.width>0&&i.complete!==false))return;GES.add(t);LISTE.push(t)};
  scene.traverse(o=>{const M=o.material;if(!M)return;for(const m of Array.isArray(M)?M:[M]){for(const k of ARTT)nimm(m[k]);if(m.uniforms)for(const k in m.uniforms){const u=m.uniforms[k];if(u)nimm(u.value)}}})}
setInterval(()=>{try{if(!NEU())return;if(!LISTE.length){if(performance.now()<naechst)return;naechst=performance.now()+2500;sammeln()}const t=LISTE.shift();if(t)renderer.initTexture(t)}catch(e){}},90);
})();
