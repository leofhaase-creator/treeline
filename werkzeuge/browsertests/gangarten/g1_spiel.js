// Gangarten im Spiel (Testordner): Wild im Revier, Kirrung/Fressen, Rudel, Schalldämpfer-Kurzflucht. Vorher: werkzeuge/testordner.sh, python3 -m http.server 8000
const {W,spiel,draussen}=require('../update/u.js');
// wie sim() in update/u.js, aber mit glbUpdateAll (Beine/Gangarten) und Statistik
const SIM=(sek,spawn)=>`(()=>{const pv=paused;paused=true;const st={g:{},nan:0,maxV:0,slip:0,schweb:0,n:0};const v=new THREE.Vector3();try{for(let i=0;i<${sek}/.05;i++){const dt=.05;time+=dt;
  if(typeof tdTick==='function')tdTick(dt);
  if(${spawn}){spawnT-=dt;const alive=animals.filter(a=>a.state!=='down').length;if(spawnT<=0){if(alive<tdMaxWild())spawnGroup(pickGroup());spawnT=R(2.6,5.2)}}
  if(cool>0)cool-=dt;if(schreckT>0)schreckT-=dt;for(let j=shots.length-1;j>=0;j--){if((shots[j].t-=dt)<=0){resolveShot(shots[j]);shots.splice(j,1)}}
  if((senseT-=dt)<=0){senseT=.25;warnLvl=senseUpdate(.25)}
  updateAnimals(dt);glbUpdateAll(dt);updateHealth(dt);if(typeof updateSearch==='function')updateSearch(dt);if(typeof KIRRUNG!=='undefined'&&KIRRUNG.tick)KIRRUNG.tick(dt);
  for(const a of animals){if(!a.glb||a.state==='down')continue;const p=a.g.position;if(!isFinite(p.x+p.y+p.z))st.nan++;const N=a.gang;if(!N)continue;st.n++;
    st.maxV=Math.max(st.maxV,N.vr);if(N.w>.5){const k=N.mixW<.5?N.gA:N.gB;st.g[k]=(st.g[k]||0)+1}
    if(N.w>.9&&Math.hypot(cam.position.x-p.x,cam.position.z-p.z)<GANG.far)for(const l of N.legs){if(!l.plant)continue;l.ft.getWorldPosition(v);{const h=Math.hypot(v.x-l.plant.x,v.z-l.plant.z);if(h>st.slip){st.slip=h;st.wo=[a.kk,a.state,+N.vr.toFixed(2),+a.yawRate.toFixed(2),N.gA,+(l.short*a.s).toFixed(2),l.front,+(N.drop[0]).toFixed(2),a.leader?'folgt':'',a.krgP!=null?'kirrung':'']}}}
    if(N.w<.01&&(a.state==='graze'||a.state==='stand'))for(const l of N.legs){l.ft.getWorldPosition(v);const d=v.y-heightAt(v.x,v.z)-l.ty*a.s;if(d<.06)st.schweb=Math.max(st.schweb,Math.abs(d))}}}}finally{paused=pv}
  st.slip=+(st.slip*100).toFixed(1)+' cm';st.schweb=+(st.schweb*100).toFixed(1)+' cm';st.maxV=+st.maxV.toFixed(1);return JSON.stringify(st)})()`;
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);await pg.q('tdSet(18*60+30,true)');await W(1500);
  console.log('Gangarten geladen:',await pg.q('typeof GANG+" "+Object.keys(GANG.art).join(",")+" Rotwild geh/lauf/flucht "+[BODY.deerG.walk,BODY.deerG.trot,BODY.deerG.run].join("/")'));
  await pg.q('for(const a of animals)scene.remove(a.g);animals.length=0;1');
  console.log('Revier 180 s:',await pg.q(SIM(180,true)));
  console.log('Wild:',await pg.q(`animals.filter(a=>a.state!=='down').map(a=>a.kk+':'+a.state+(a.leader?'(folgt)':'')+(a.gang?'':' OHNE')).join(' ')`));
  // Rudel Rotwild + Rotte Sauen: Folgetiere bleiben beim Leittier
  console.log('Rudel:',await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;spawnGroup(['alttier','kalb','schmaltier']);spawnGroup(['bache','frischling','frischling','frischling']);
    return animals.map(a=>a.kk+(a.leader?'→'+a.leader.kk:' Leit')).join(' ')})()`));
  console.log('  120 s:',await pg.q(SIM(120,false)));
  console.log('  Abstand zum Leittier:',await pg.q(`animals.filter(a=>a.leader).map(a=>a.kk+' '+Math.hypot(a.g.position.x-a.leader.g.position.x,a.g.position.z-a.leader.g.position.z).toFixed(1)+' m').join(', ')||'keine Folgetiere mehr'`));
  // Schalldämpfer-Kurzflucht: kurze Flucht (~50 m), danach stehen und sichern
  console.log('Kurzflucht:',await pg.q(`(()=>{const L=animals.filter(a=>a.state!=='down');const o=cam.position;for(const a of L){a.dfSchuss={x:o.x,z:o.z};startle(a,.1)}
    const p0=L.map(a=>a.g.position.clone());let vmax=0,gal=0,stand=0;for(let i=0;i<20/.05;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05);for(const a of L){if(a.gang){vmax=Math.max(vmax,a.gang.vr);if(/galopp|sprung/.test(a.gang.gB))gal++}}}
    stand=L.filter(a=>a.state==='stand').length;return 'vmax '+vmax.toFixed(1)+' m/s, Galopp-Bilder '+gal+', danach stehen '+stand+'/'+L.length+', Weg '+L.map((a,i)=>a.g.position.distanceTo(p0[i]).toFixed(0)).join('/')+' m'})()`));
  // Kirrung: Futter rein, Sauen und Rehe an die Schale, fressen
  const kr=await pg.q(`(()=>{if(typeof KIRRUNG==='undefined'||!KIRRUNG.stelle)return 'keine Kirrung';KIRRUNG.apply(Object.assign(KIRRUNG.collect(),{trog:[{art:'mais',menge:2.5,bis:wkNow()+5000}]}));
    for(const a of animals)scene.remove(a.g);animals.length=0;const st=KIRRUNG.stelle();
    for(const [k,dx,dz] of [['bache',-4,3],['frischling',-3,4],['frischling',3,4],['ricke',4,-3]]){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(st.x+dx,heightAt(st.x+dx,st.z+dz),st.z+dz);a.state='graze';a.wait=999;a.v=0}
    return 'Menge '+KIRRUNG.menge().toFixed(2)})()`);console.log('Kirrung:',kr);
  console.log('  60 s:',await pg.q(SIM(60,false)));
  console.log('  Fressen:',await pg.q(`'Menge '+KIRRUNG.menge().toFixed(2)+' · '+animals.map(a=>a.kk+(a.krgFrisst?' frisst':' –')+' Beine '+(a.gang?a.gang.w.toFixed(2):'?')).join(', ')`));
  await pg.q("optWant='glass'");await W(2500);await pg.q(`(()=>{const st=KIRRUNG.stelle(),dx=st.x-cam.position.x,dz=st.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(st.x,st.z)+.4-cam.position.y,Math.hypot(dx,dz));return 1})()`);await W(3500);
  await pg.shot('g1_kirrung');
}catch(e){console.log('FEHLER',e.message);await pg.shot('g1_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
