// Fuchs: echte Spiel-KI, Bild für Bild (ohne Grafik): Körper-Tempo, Gangart, Beinausschlag, Fußrutschen in der Standphase
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await draussen(pg);
 console.log(await pg.q(`(()=>{paused=true;for(const a of animals)scene.remove(a.g);animals.length=0;const c=cam.position;
   const a=makeAnimal('fuchs');a.g.userData.animal=a;scene.add(a.g);animals.push(a);window.FX=a;const x=c.x+25,z=c.z;a.g.position.set(x,heightAt(x,z),z);a.state='walk';a.target=new THREE.Vector3(x+80,0,z+30);a.wpLeft=99;
   const log=[];window.LOG=log;const feet=[null,null,null,null];let lastP=a.g.position.clone();
   const tmp=new THREE.Vector3();
   for(let i=0;i<400;i++){const dt=.05;time+=dt;updateAnimals(dt);glbPose(a,dt);
     const sp=a.g.position.distanceTo(lastP)/dt;lastP.copy(a.g.position);
     const N=a.gang;const slip=[];
     if(N)N.legs.forEach((l,j)=>{l.ft.getWorldPosition(tmp);const st=l.st;if(feet[j]&&st&&feet[j].st){slip.push(+Math.hypot(tmp.x-feet[j].x,tmp.z-feet[j].z).toFixed(3))}else slip.push(null);feet[j]={x:tmp.x,z:tmp.z,st}});
     log.push({i,st:a.state,v:+a.v.toFixed(2),sp:+sp.toFixed(2),g:N?N.gA+'>'+N.gB:'-',w:N?+N.w.toFixed(2):0,amp:N?+N.amp.toFixed(2):0,slip})}
   // Zusammenfassung: Zeit, in der Körper schneller als .3 m/s, aber Beine kaum bewegen
   let glide=0,mv=0,maxSlip=0;for(const r of log){if(r.sp>.3){mv++;if(r.amp<.15||r.w<.3)glide++}for(const s of r.slip)if(s!=null)maxSlip=Math.max(maxSlip,s)}
   const st={};for(const r of log)st[r.st+'/'+r.g]=(st[r.st+'/'+r.g]||0)+1;
   return 'bewegt '+mv+' Bilder, davon fast ohne Beinschwung '+glide+', größtes Fußrutschen je Bild '+maxSlip+' m ('+(maxSlip/.05).toFixed(2)+' m/s)\\n'+JSON.stringify(st)})()`));
 console.log(await pg.q(`LOG.filter((r,i)=>i%15===0).map(r=>JSON.stringify(r)).join('\\n')`));
}catch(e){console.log('FEHLER',e.message)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
