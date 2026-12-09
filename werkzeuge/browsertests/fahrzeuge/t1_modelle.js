// Aufgabe 1: Modelle an der Lodge – Größe, Räder auf dem Boden, Fahrtrichtung, Räder drehen/lenken
const {W,spiel,lodge,aussen}=require('./f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{
 await lodge(pg);
 console.log(await pg.q(`(()=>{const o=[];for(const f of FZ.list){const bb=new THREE.Box3().setFromObject(f.g),sz=bb.getSize(new THREE.Vector3());
   const wl=f.wheels.map(w=>{const p=new THREE.Vector3();w.steer.getWorldPosition(p);return +(p.y-f.t.WR-heightAt(p.x,p.z)).toFixed(3)});
   o.push(f.id+': Maße '+sz.toArray().map(x=>x.toFixed(2)).join('×')+' m, Pos '+f.x.toFixed(1)+','+f.z.toFixed(1)+' Blick '+f.h.toFixed(2)+' | Rad unten über Boden: '+wl.join(' '))}
   // Überlappung der Parkplätze
   const L=FZ.list;let ov=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=new THREE.Box3().setFromObject(L[i].g),c=new THREE.Box3().setFromObject(L[j].g);if(a.intersectsBox(c))ov.push(L[i].id+'/'+L[j].id)}
   o.push('Überlappung: '+(ov.join(',')||'keine'));return o.join('\\n')})()`));
 // Fahrtrichtung + Räder: Truck 2 s Gas mit Lenkung rechts
 console.log(await pg.q(`(()=>{const o=[];for(const id of ['carry','truck']){const f=FZ.by[id];vehMount(f);const x0=f.x,z0=f.z,h0=f.h;const s0=f.wheels[0].spin.rotation.x;
   QIN.gas=1;QIN.wheel=1.2;for(let i=0;i<40;i++)updatePirsch(.05);QIN.gas=0;
   const fw=new THREE.Vector3(0,0,-1).applyQuaternion(f.g.quaternion),mv=new THREE.Vector3(f.x-x0,0,f.z-z0);
   o.push(id+': gefahren '+mv.length().toFixed(2)+' m, Richtung passt zur Nase: '+(mv.normalize().dot(fw)>.8)+', v='+(f.v*3.6).toFixed(1)+' km/h, Lenkung rechts dreht nach rechts: '+(f.h<h0)+', Vorderrad gelenkt '+f.wheels[0].steer.rotation.y.toFixed(2)+' / hinten '+f.wheels[2].steer.rotation.y.toFixed(2)+', Rad gedreht '+(f.wheels[0].spin.rotation.x-s0).toFixed(1)+' rad, Lenkrad '+(f.lenk?'ja':'nein'));
   QIN.wheel=0;f.v=0;vehDismount();const p=fzParkSpot(id);f.x=p.x;f.z=p.z;f.h=p.h;vehPose(1,f)}return o.join('\\n')})()`));
 await aussen(pg,'truck',2.6,-.32);await pg.shot('t1_lodge'+(process.env.TAG||''));
}catch(e){console.log('FEHLER',e.message);await pg.shot('t1_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
