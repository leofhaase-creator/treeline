// Aufgabe 3: Kamera innen (Lenkrad dreht mit, freie Sicht nach vorn) und außen; iPad 1180×820 und Handy 844×390 (Bilder zusammengesetzt)
const {W,spiel,lodge}=require('./f.js');
const VP=JSON.parse(process.env.VP||'{}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['carry','truck']);
 for(const id of ['carry','truck']){
  // ein Stück vom Parkplatz weg fahren, damit die Sicht frei aufs Gelände geht
  await pg.q(`(()=>{paused=false;const f=FZ.by['${id}'];vehMount(f);fzKamera('innen');QIN.gas=1;for(let i=0;i<30;i++)vehStep(.05);QIN.gas=0;QIN.brake=1;for(let i=0;i<40;i++)vehStep(.05);QIN.brake=0;f.v=0;
    yaw=f.h;pitch=f.t.pitch;QIN.wheelTouch=1;QIN.wheel=1.4;for(let i=0;i<12;i++)vehStep(.05);f.v=0})()`);await W(2500);
  console.log(id,'innen:',await pg.q(`(()=>{const f=FZ.by['${id}'];return 'Lenkrad gedreht '+f.lenk.g.quaternion.angleTo(f.lenk.q0).toFixed(2)+' rad bei Lenkung rechts; Kamera '+cam.position.toArray().map(x=>x.toFixed(2)).join(',')})()`));
  // Sicht nach vorn: Strahlen von den Augen geradeaus (±25° seitlich, 3° unter bis 10° über waagerecht) – trifft einer ein Fahrzeugteil (außer Glas) näher als 4 m?
  console.log(id,'Sicht:',await pg.q(`(()=>{const f=FZ.by['${id}'],rc=new THREE.Raycaster(),e=f.t.eye,eye=new THREE.Vector3(e[0],e[1],e[2]).applyMatrix4(f.g.matrixWorld);let n=0,hit=0,W2={};
    for(let a=-25;a<=25;a+=5)for(let el=-3;el<=10;el+=1){const A=f.h+a*Math.PI/180,E=el*Math.PI/180;rc.set(eye,new THREE.Vector3(-Math.sin(A)*Math.cos(E),Math.sin(E),-Math.cos(A)*Math.cos(E)));n++;
      const h=rc.intersectObject(f.g,true).filter(i=>!(i.object.material&&i.object.material.name==='glas'));if(h.length&&h[0].distance<4){hit++;W2[a]=(W2[a]||0)+1}}
    return hit+' von '+n+' Blickstrahlen nach vorn treffen ein Fahrzeugteil (nach Winkel links−/rechts+: '+JSON.stringify(W2)+')'})()`));
  await pg.q(`(()=>{QIN.wheelTouch=1;QIN.wheel=1.4;for(let i=0;i<8;i++)vehStep(.05);FZ.driving.v=0})()`);await W(600);await pg.shot('t3_'+id+'_innen'+TAG);
  await pg.q(`(()=>{fzKamera('aussen');QIN.wheel=0;QIN.wheelTouch=null})()`);await W(2000);await pg.shot('t3_'+id+'_aussen'+TAG);
  await pg.q('vehDismount()');await W(500);
 }
}catch(e){console.log('FEHLER',e.message);await pg.shot('t3_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
