// Trophäe frei drehen: vorne, seitlich, oben (eigene Szene)
const {W,start,spiel,draussen,helfer,speichern}=require('./basis2.js');
const kk=process.argv[2]||'hirsch';
(async()=>{const b=await start();const {pg}=await spiel(b,{w:1180,h:820});
 await draussen(pg);await pg.until('typeof RWS!=="undefined"&&RWS.ready&&RSC.ready&&HT.ready',300);
 const img=await pg.q(`(()=>{const T=${kk==='hirsch'?'HT.make(4,777,.6,false)':'Object.assign(RBS.bock(3240188032,5,.5),{kk:"rehbock"})'};const g=HT.trophyGroup(T),sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x665544,1.1));const d=new THREE.DirectionalLight(0xffffff,.8);d.position.set(1,2,3);sc.add(d);g.scale.setScalar(g.userData.sk||1);sc.add(g);
  const cv=document.createElement('canvas');cv.width=1200;cv.height=400;const c2=cv.getContext('2d');
  const views=[[0,10,150],[150,10,10],[0,150,10]];let i=0;
  for(const v of views){const c=new THREE.PerspectiveCamera(35,innerWidth/innerHeight,1,1000);c.position.set(...v);c.up.set(v[1]>100?0:0,v[1]>100?0:1,v[1]>100?-1:0);c.lookAt(0,20,0);renderer.render(sc,c);c2.drawImage(renderer.domElement,i*400,0,400,278);i++}
  return cv.toDataURL('image/jpeg',.85)})()`);speichern(img,'dbg_'+kk);await b.close()})();
