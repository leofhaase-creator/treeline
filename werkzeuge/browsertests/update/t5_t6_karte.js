// Aufgabe 5 + 6: Fernglas-Karte – führend / nicht führend, Zustand, Nervositäts-Balken; Haltung; keine Überlappung mit Knöpfen
const {W,spiel,draussen,sim}=require('./u.js');
const GR=(process.env.GR||'844x390').split('x').map(Number);
(async()=>{const {b,pg}=await spiel({w:GR[0],h:GR[1],touch:true});try{await draussen(pg);
  console.log('Rudel:',await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;let L=null;for(let i=0;i<30&&!L;i++)L=spawnGroup(['alttier','kalb','schmaltier']);
    const g=L.wgG.glieder,f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const c=cam.position.clone().addScaledVector(f,80);const ry=Math.atan2(f.x,f.z)+Math.PI/2;
    g.forEach((a,i)=>{a.g.position.set(c.x+(i-1)*Math.cos(ry)*0+ (i-1)*f.z*7,0,c.z-(i-1)*f.x*7);a.g.position.y=heightAt(a.g.position.x,a.g.position.z);a.g.rotation.y=ry;a.leader=null;a.state='graze';a.wait=1e9;a.aware=0;a.known=true;a.target=a.g.position.clone()});
    window._g=g;paused=true;return g.map(a=>a.kk+(a.mutter?'→'+g.indexOf(a.mutter):'')).join(',')})()`));
  await pg.q("optWant='glass'");await pg.until('glassOn()',60);
  const ziel=i=>pg.q(`(()=>{const a=window._g[${i}];const t=a.g.position.clone();t.y+=a.t.leg*a.s*.9+.25;const dx=t.x-cam.position.x,dz=t.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(t.y-cam.position.y,Math.hypot(dx,dz));return 1})()`);
  const karte=()=>pg.q(`JSON.stringify({n:cName.textContent,fr:cFree.textContent.slice(0,22),fu:(document.getElementById('cFuehr')||{}).textContent,fuSicht:getComputedStyle(document.getElementById('cFuehr')).display,z:document.getElementById('cZust').textContent,nerv:document.querySelector('#cNerv i').style.left})`);
  await ziel(0);await W(5000);console.log('Alttier mit Kalb:',await karte());
  // Zustände über die Wahrnehmung
  for(const [aw,st,extra] of [[0,'graze',''],[0,'walk',''],[.25,'graze',''],[.55,'stand',''],[.85,'stand',''],[.5,'flee',''],[.3,'stand','a.wounded=true;']]){
    await pg.q(`(()=>{const a=window._g[2];a.aware=${aw};a.state='${st}';a.after='walk';a.wait=1e9;a.wounded=false;${extra.replace('a.','a.')}a.target=a.g.position.clone().add(new THREE.Vector3(.01,0,.01));return 1})()`);
    await ziel(2);await W(1500);await pg.q('showCard(window._g[2],80)');const k=JSON.parse(await karte());console.log(' aware',aw,st,extra?'krank':'','→',k.z,'| Nervosität',k.nerv)}
  // Haltung „beunruhigt“: Vorderlauf stampft, Kopf hoch
  console.log('Haltung beunruhigt:',await pg.q(`(()=>{let a=null;for(let i=0;i<30&&!a;i++)a=spawnGroup(['schmaltier']);a.state='stand';a.wait=1e9;a.after='walk';a.aware=.85;a.leader=null;let mx=0;
    for(let i=0;i<40;i++){updateAnimals(.05);const L=a.legs.find(l=>l.front);mx=Math.max(mx,L.knee.rotation.x-L.kb)}const r='Knie max +'+mx.toFixed(2)+' rad, Kopf '+(a.hp.rotation.x-a.t.tilt).toFixed(2);
    a.aware=.25;a.state='graze';for(let i=0;i<40;i++)updateAnimals(.05);const r2=' | neugierig: Kopf '+(a.hp.rotation.x-a.t.tilt).toFixed(2)+', zum Jäger gedreht '+a.hp.rotation.y.toFixed(2);a.removed=true;scene.remove(a.g);animals.splice(animals.indexOf(a),1);return r+r2})()`));
  // Kalb erlegen → Alttier nicht führend
  await pg.q('(()=>{const k=window._g[1];hpDown(k);knockDown(k,"fold")})()');await ziel(0);await W(3000);console.log('Alttier nach Kalb:',await karte());
  await ziel(2);await W(2500);
  const ov=await pg.q(`(()=>{const c=document.getElementById('card').getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('button,.btn,#wpn,#mm,[id$="Btn"]')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).display==='none'||getComputedStyle(e).visibility==='hidden')continue;if(r.left<c.right-1&&c.left<r.right-1&&r.top<c.bottom-1&&c.top<r.bottom-1)o.push(e.id||e.className)}return JSON.stringify({karte:[Math.round(c.left),Math.round(c.top),Math.round(c.right),Math.round(c.bottom)],ueberlappt:o})})()`);
  console.log(GR.join('x'),'Karte:',ov);await pg.shot('n6_karte_'+GR.join('x'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
