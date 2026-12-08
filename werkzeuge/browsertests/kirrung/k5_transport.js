// Aufgabe 5: Tragen (1 Sack oder 1 Bütt, langsamer), Quad: 4 Säcke ODER 1 volle Bütt, Ladung sichtbar, Abladen per E
const {W,spiel}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{
  await pg.q('paused=false;if(LODGE.in)lodgeLeave(true);ISLE.arrive="lodge";isleSetup();tdSet(14*60,true);shopLoad();SH.vehicles=SH.vehicles||[];if(!SH.vehicles.includes("quad"))SH.vehicles.push("quad");shopSave();vehSync()');
  await pg.until('WK.ext&&WK.extM&&VEHG.ready&&KIRRUNG.stelle',200);await W(1500);
  await pg.q('for(const k of ["mais","mais","rueben","heu","trester","reste"])KIRRUNG.bestellen(k);1');
  // Tragen: langsamer gehen
  const v=await pg.q(`(()=>{const it=KIRRUNG.ware[0];PL.onFoot=true;PL.x=it.x+.5;PL.z=it.z;document.body.classList.add('walk');updateInteract();const lab=actTarget&&actTarget.label;doAct();
    const tr=KIRRUNG.carry?KIRRUNG.itName(KIRRUNG.carry):'-';
    // Bewegung messen: 1 s vorwärts
    const m=(n)=>{const x0=PL.x,z0=PL.z;joy.x=0;joy.y=-.8;for(let i=0;i<20;i++)updatePirsch(.05);joy.y=0;return Math.hypot(PL.x-x0,PL.z-z0)};
    const mit=m();const c=KIRRUNG.carry;KIRRUNG.carry=null;const ohne=m();KIRRUNG.carry=c;
    // zweiter Sack geht nicht
    updateInteract();return lab+' → trägt '+tr+' · Weg in 1 s mit/ohne: '+mit.toFixed(2)+'/'+ohne.toFixed(2)+' m · zweites Aufnehmen: '+(actTarget?actTarget.label:'kein Knopf')})()`);
  console.log('Tragen:',v);
  // Quad heranholen und beladen
  console.log('Quad:',await pg.q(`(()=>{const L=ISLE.lodge;VEHG.x=L.x+27;VEHG.z=L.z-1.5;VEHG.h=0;vehPose(1);PL.x=L.x+26.2;PL.z=L.z-1.5;updateInteract();const lab=actTarget&&actTarget.label;doAct();
    const out=[lab+' → '+KIRRUNG.ql.length];
    for(const it of KIRRUNG.ware.filter(w=>w.art!=='reste').slice()){const r=KIRRUNG.aufsQuad(it,false);out.push(it.art+(r?' ✓':' ✗ '+KIRRUNG.quadPasst(it)))}
    out.push('auf Quad '+KIRRUNG.ql.length+' · Bütt: '+(KIRRUNG.quadPasst(KIRRUNG.ware.find(w=>w.art==='reste'))||'passt'));return out.join(' · ')})()`));
  await pg.q(`(()=>{const L=ISLE.lodge;PL.x=L.x+29.5;PL.z=L.z+1.2;yaw=Math.atan2(-(27-29.5),-(-1.5-1.2));pitch=-.42;return 1})()`);await W(2500);await pg.shot('k5_quad_saecke');
  // Quad leer machen (vom Quad nehmen + ablegen), dann Bütt
  console.log('Bütt:',await pg.q(`(()=>{const out=[];while(KIRRUNG.ql.length){KIRRUNG.vomQuad();KIRRUNG.ablegen()}
    const b=KIRRUNG.ware.find(w=>w.art==='reste');out.push('aufs leere Quad: '+(KIRRUNG.aufsQuad(b,false)?'✓':'✗'));const s=KIRRUNG.ware.find(w=>w.art==='mais');out.push('Sack dazu: '+(KIRRUNG.quadPasst(s)||'passt'));
    out.push('Wild aufs Quad: '+(wkQuadFit('rehbock')||'gesperrt'));return out.join(' · ')})()`));
  // Fahren mit Ladung: Ladung hängt am Quad
  console.log('Ladung am Quad:',await pg.q('KIRRUNG.ql.length+" Teil(e), Modelle am Quad: "+(VEHG.g.children.some(c=>c.children&&c.children.length&&c.children[0].userData&&c.children[0].userData.inh)?"Bütt sichtbar":"?")'));
}catch(e){console.log('FEHLER',e.message);await pg.shot('k5_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
