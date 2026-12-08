// Aufgabe 9: Nachsuche mit Wundbett – Flucht in den Wald, Wundbett, Aufstehen, Verenden, Frist 10 echte Minuten (Freie Jagd: nur −300 $, keine Punkte)
const {W,spiel,draussen}=require('./u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);
  const stueck=(kk,zone)=>pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;
    const a=makeAnimal('${kk}');a.g.userData.animal=a;scene.add(a.g);animals.push(a);
    const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const p=cam.position.clone().addScaledVector(f,80);p.y=heightAt(p.x,p.z);
    a.g.position.copy(p);a.g.rotation.y=Math.atan2(f.x,f.z)+Math.PI/2;a.state='stand';a.wait=999;a.v=0;a.g.updateMatrixWorld(true);
    // wie wound() in player.js
    const hp=p.clone();hp.y+=.8;anschuss(a,hp,f.clone(),'${zone}');addAnschuss(a,a.anschuss.x,a.anschuss.z,'${zone}');
    hpHit(a,'${zone}',0);a.wounded=true;a.leader=null;a.hitWhat='Test ${zone}';a.shotDist='80 m';a.state='flee';a.target=exitFor(a,true);a.v=a.t.run*.5;
    window._a=a;window._p0=p.clone();return a.kk+' Endwert '+a.hpFloor})()`);
  const lauf=sek=>pg.q(`(()=>{paused=true;const a=window._a,out=[];let last='';for(let i=0;i<${sek}*20;i++){time+=.05;updateAnimals(.05);glbUpdateAll(.05);updateHealth(.05);
      const s=a.state+(a.nsLiegt?'/Wundbett':'');if(s!==last){last=s;out.push(Math.round(i/20)+'s '+s+' '+Math.round(a.g.position.distanceTo(window._p0))+'m Wald '+forestD(a.g.position.x,a.g.position.z).toFixed(2)+' HP '+Math.round(hpOf(a)))}}
    return out.join(' | ')})()`);
  // A) Keulenschuss (überlebbar): Wundbett, nach einer Weile auf, nächstes Wundbett
  console.log('A:',await stueck('rehbock','keule'));
  console.log('A Verlauf:',await lauf(60));
  console.log('A Eintrag:',await pg.q('JSON.stringify(NSU.liste.map(e=>({an:e.an,bett:!!e.bett,ok:e.ok})))+" Betten:"+NSU.betten.length'));
  // Bild: zu Fuß 7 m neben dem Wundbett
  await pg.q(`(()=>{const a=window._a,p=a.g.position;PL.onFoot=true;PL.x=p.x+6;PL.z=p.z+3;document.body.classList.add('walk');updatePirsch(.016);a.aware=0;
    const v=window._p0.clone().sub(p);v.y=0;v.normalize();PL.x=p.x+v.x*4.5;PL.z=p.z+v.z*4.5;updatePirsch(.016);
    const dx=p.x-PL.x,dz=p.z-PL.z;yaw=Math.atan2(-dx,-dz);pitch=-.42;paused=false;return 1})()`);await W(3500);
  await pg.q('(()=>{const p=window._a.g.position,dx=p.x-cam.position.x,dz=p.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(p.y-cam.position.y,Math.hypot(dx,dz));return 1})()');await W(1500);
  await pg.q('window._a.aware=0');
  await pg.q('PL.onFoot=false;window._a.nsAuf=time+.1');console.log('A Aufstehen:',await lauf(40));
  console.log('A Betten:',await pg.q('window._a.nsBetten+" / Bettmarken "+NSU.betten.length'));
  // Frist: 10 echte Minuten ohne Kontrolle → Strafe
  const s0=await pg.q('score+" Punkte "+SH.money+" $"');await pg.q('NSU.liste.forEach(e=>e.t0-=10*60*1000+1000);nsuPruefen(1)');
  console.log('A Strafe:',s0,'→',await pg.q('score+" Punkte "+SH.money+" $"'),await pg.q('JSON.stringify(report.slice(-1).map(r=>r.how+" "+r.p+" "+r.usd))'));
  // B) Weidwund (tödlich): verendet im Wundbett; Spieler war an Anschuss und Wundbett → keine Strafe
  console.log('B:',await stueck('ricke','pansen'));
  console.log('B Verlauf:',await lauf(90));
  await pg.q('(()=>{const e=NSU.liste.find(e=>e.a===window._a);PL.onFoot=true;PL.x=e.ax+2;PL.z=e.az;nsuPruefen(1);PL.x=e.bett.x+1;PL.z=e.bett.z+1;nsuPruefen(1);return 1})()');
  const s1=await pg.q('score');await pg.q('NSU.liste.forEach(e=>e.t0-=10*60*1000+1000);nsuPruefen(1)');
  console.log('B Kontrolle:',await pg.q('JSON.stringify(NSU.liste.filter(e=>e.a===window._a).map(e=>({an:e.an,bettOK:e.bettOK,ok:e.ok})))'),'Punkte',s1,'→',await pg.q('score'),await pg.q('JSON.stringify(report.slice(-2).map(r=>r.name+": "+r.how+" "+r.p+" "+r.usd))'));
  // C) Jagdende vor Ablauf der Frist: zählt der Stand bis dahin
  console.log('C:',await stueck('rehbock','leg'));await lauf(20);
  await pg.q('endHunt("Test")');console.log('C Jagdende:',await pg.q('JSON.stringify(report.slice(-1).map(r=>r.how+" "+r.p+" "+r.usd))'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('u_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
