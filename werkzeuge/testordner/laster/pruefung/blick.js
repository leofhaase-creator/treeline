// Acht feste Blickwinkel (Fahrzeug-Koordinaten, vorne = −z) bei Tag, Abend, Nacht.
// node blick.js <vorsatz> [ansichten,…|alle] [tag,abend,nacht] [Vorbereitung als JS]   Alter Stand: LASTER_URL auf Runde 1 zeigen lassen
const start=require('./start.js'),fs=require('fs'),path=require('path');
const A={profil:[[-1.9,.75,-3.7],[-1.0,.6,-2.5],40],radnah:[[-2.0,.55,-2.5],[-1.05,.45,-2.15],40],front:[[-1.5,1.5,-4.6],[-.35,1.25,-2.7],40],unten:[[-3.4,.35,-.3],[0,.75,.1],50],heck:[[-1.9,1.5,4.9],[-.2,1.0,2.8],42],haken:[[1.6,2.0,1.6],[.1,1.95,-.3],36],vorn:[[0,1.75,-8.2],[0,1.3,-2],38],hinten:[[0,2.1,8.6],[0,1.25,2],38],seite:[[-11.5,1.7,.05],[0,1.35,.05],33],schraeg:[[-5.6,2.5,-7.2],[-.1,1.2,-.5],38],rad:[[-3.0,.95,-3.35],[-1.0,.68,-2.1],38],kran:[[-2.5,2.95,2.0],[-.15,1.95,-.3],40],cockpit:[[-.47,2.16,-1.17],[-.47,1.988,-2.17],72],hand:[[-.42,2.05,-1.25],[-.40,1.74,-1.62],62],duese:[[-.05,1.98,-1.42],[-.03,1.87,-1.75],40],griff:[[-.05,1.98,-1.35],[-.30,1.77,-1.58],50],griffl:[[-.80,2.0,-1.30],[-.66,1.77,-1.60],50],uhr:[[-.47,2.10,-1.27],[-.47,1.80,-1.80],34],mitte:[[-.40,2.12,-1.17],[.18,1.72,-1.8],50],rechts:[[-.47,2.16,-1.17],[.5,1.55,-1.5],72],pritsche:[[2.5,2.85,3.9],[0,1.35,1.2],42]};
module.exports=A;
if(require.main===module)(async()=>{const [vor='b',an='alle',ze='tag',js='']=process.argv.slice(2),{b,p,fehler}=await start(1180,820);
if(!await p.evaluate(()=>!!LASTER.ZEIT))await p.addScriptTag({content:fs.readFileSync(path.join(__dirname,'../zeit.js'),'utf8')});
await p.addStyleTag({content:'body>*:not(#game){display:none!important}'});if(js)await p.evaluate(js);
for(const z of ze.split(','))for(const n of an==='alle'?Object.keys(A).filter(k=>['vorn','hinten','seite','schraeg','rad','kran','cockpit','pritsche'].includes(k)):an.split(',')){
 await p.evaluate(async([z,n,q])=>{const S=LASTER.SEITE,f=LASTER.FAHRT.f,M=S.M;S.setzeZeit?S.setzeZeit(z):LASTER.ZEIT.setzen(z);const an=z!=='tag';if(S.setzeLicht)S.setzeLicht(an);else{M.uni.uLicht.value=an?1:0;M.nah.traverse(o=>{if(o.isSpotLight)o.intensity=an?1.5:0})}
  if(S.innen)await S.innen(/^(hand|griffl?|duese|uhr|cockpit|mitte|rechts)$/.test(n));for(let i=0;i<3;i++)S.schritt(.02);const g=M.g;g.updateMatrixWorld(true);cam.fov=q[2];cam.updateProjectionMatrix();
  const v=(a)=>new THREE.Vector3(...a).applyMatrix4(g.matrixWorld);S.kameraFest=()=>{cam.position.copy(v(q[0]));cam.up.set(0,1,0);cam.lookAt(v(q[1]));cam.fov=q[2];cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(cam.position)};
  if(S.bildFest)S.bildFest(S.kameraFest);else{const r=renderer.render.bind(renderer);S.bild(.02);S.kameraFest();sky.position.copy(cam.position);cam.fov=q[2];cam.updateProjectionMatrix();r(scene,cam)}},[z,n,A[n]]);
 await p.screenshot({path:(process.env.LASTER_BILD||'/tmp')+'/'+vor+'_'+n+'_'+z+'.jpg',type:'jpeg',quality:88})}
console.log('Fehler',fehler.length,fehler.slice(0,4));await b.close()})();
