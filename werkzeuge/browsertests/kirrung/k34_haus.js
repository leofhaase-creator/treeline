// Aufgabe 3/4: Schlachthaus-Hütte östlich der Lodge (außen) und Innenausbau (Wildkammer). Bilder: außen + innen.
const {W,spiel}=require('../update/u.js');
const BILD=process.argv[2]||'';
(async()=>{const {b,pg}=await spiel();try{
  await pg.q('paused=false;if(LODGE.in)lodgeLeave(true);ISLE.arrive="lodge";isleSetup();tdSet(14*60,true)');await pg.until('WK.ext&&WK.extM',200);
  // außen: von schräg vorn auf Tür und Anbau
  await pg.q(`(()=>{const L=ISLE.lodge;PL.onFoot=true;PL.x=L.x+27;PL.z=L.z+12;document.body.classList.add('walk');const t={x:L.x+15,z:L.z};yaw=Math.atan2(-(t.x-PL.x),-(t.z-PL.z));pitch=-.08;updatePirsch(.016);return 1})()`);await W(3500);
  if(BILD!=='innen')await pg.shot('k3_haus_aussen');
  // Kollision: in die Hütte laufen geht nicht, in den Anbau schon
  console.log('Sperre Hauptraum:',await pg.q('wkFootW(ISLE.lodge.x+14,ISLE.lodge.z,0)'),'· Anbau innen frei:',await pg.q('!wkFootW(ISLE.lodge.x+20.6,ISLE.lodge.z-1.2,.35)'),'· Tür frei:',await pg.q('(()=>{const d=wkDoorW();return !wkFootW(d.x,d.z,.35)})()'));
  // innen
  await pg.q('(()=>{const d=wkDoorW();PL.x=d.x;PL.z=d.z;updateInteract();return actTarget&&actTarget.label})()').then(t=>console.log('An der Tür:',t));
  await pg.q('wkEnter()');await pg.until('WK.in',60);await W(2500);
  // Prüfen: Spots erreichbar (nicht in Hindernissen), Weg von der Tür zu allen Spots frei
  console.log('Spots:',await pg.q(`(()=>{const ok=(x,z)=>WK.rects.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])&&!WK.obst.some(q=>x>q[0]-.25&&x<q[1]+.25&&z>q[2]-.25&&z<q[3]+.25);
    const out=[];for(const s of WK.spots){// Breitensuche im 0,1-m-Raster von der Tür
      const st=[[2.57,2.3]],seen=new Set(['26,23']);let hit=false;while(st.length){const [x,z]=st.shift();if(Math.hypot(x-s.x,z-s.z)<s.r){hit=true;break}
        for(const [dx,dz] of [[.1,0],[-.1,0],[0,.1],[0,-.1]]){const nx=+(x+dx).toFixed(2),nz=+(z+dz).toFixed(2),k=Math.round(nx*10)+','+Math.round(nz*10);if(seen.has(k)||!ok(nx,nz))continue;seen.add(k);st.push([nx,nz])}}
      out.push(s.k+(hit?' ✓':' ✗'))}return out.join(' ')})()`));
  await pg.q(`(()=>{PL.x=WK.X+3.6;PL.z=WK.Z+2.6;yaw=Math.atan2(-(-2.0-3.6),-(-1.2-2.6));pitch=-.16;return 1})()`);await W(3000);
  if(BILD!=='aussen')await pg.shot('k4_haus_innen');
}catch(e){console.log('FEHLER',e.message);await pg.shot('k34_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
