// Acht feste Blickwinkel (Fahrzeug-Koordinaten, vorne = −z) bei Tag, Abend, Nacht.
// node blick.js <vorsatz> [ansichten,…|alle] [tag,abend,nacht] [Vorbereitung als JS]   Alter Stand: LASTER_URL auf Runde 1 zeigen lassen
const start=require('./start.js'),fs=require('fs'),path=require('path');
const A={vorn:[[0,1.75,-8.2],[0,1.3,-2],38],hinten:[[0,2.1,8.6],[0,1.25,2],38],seite:[[-11.5,1.7,.05],[0,1.35,.05],33],schraeg:[[-5.6,2.5,-7.2],[-.1,1.2,-.5],38],rad:[[-3.0,.95,-3.35],[-1.0,.68,-2.1],38],kran:[[-2.5,2.95,2.0],[-.15,1.95,-.3],40],cockpit:[[-.47,2.13,-1.36],[-.40,1.88,-2.4],72],pritsche:[[2.5,2.85,3.9],[0,1.35,1.2],42]};
module.exports=A;
if(require.main===module)(async()=>{const [vor='b',an='alle',ze='tag',js='']=process.argv.slice(2),{b,p,fehler}=await start(1180,820);
if(!await p.evaluate(()=>!!LASTER.ZEIT))await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'../zeit.js'),'utf8')});
await p.addStyleTag({content:'body>*:not(#game){display:none!important}'});if(js)await p.evaluate(js);
for(const z of ze.split(','))for(const n of an==='alle'?Object.keys(A):an.split(',')){
 await p.evaluate(async([z,n,q])=>{const S=LASTER.SEITE,f=LASTER.FAHRT.f,M=S.M;S.setzeZeit?S.setzeZeit(z):LASTER.ZEIT.setzen(z);const an=z!=='tag';if(S.setzeLicht)S.setzeLicht(an);else{M.uni.uLicht.value=an?1:0;M.nah.traverse(o=>{if(o.isSpotLight)o.intensity=an?1.5:0})}
  if(S.innen)await S.innen(n==='cockpit');for(let i=0;i<3;i++)S.schritt(.02);const g=M.g;g.updateMatrixWorld(true);cam.fov=q[2];cam.updateProjectionMatrix();
  const v=(a)=>new THREE.Vector3(...a).applyMatrix4(g.matrixWorld);S.kameraFest=()=>{cam.position.copy(v(q[0]));cam.up.set(0,1,0);cam.lookAt(v(q[1]));cam.fov=q[2];cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(cam.position)};
  if(S.bildFest)S.bildFest(S.kameraFest);else{const r=renderer.render.bind(renderer);S.bild(.02);S.kameraFest();sky.position.copy(cam.position);cam.fov=q[2];cam.updateProjectionMatrix();r(scene,cam)}},[z,n,A[n]]);
 await p.screenshot({path:(process.env.LASTER_BILD||'/tmp')+'/'+vor+'_'+n+'_'+z+'.jpg',type:'jpeg',quality:88})}
console.log('Fehler',fehler.length,fehler.slice(0,4));await b.close()})();
