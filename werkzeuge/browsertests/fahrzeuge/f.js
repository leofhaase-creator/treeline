// Testhelfer Fahrzeuge: Testordner, Freie Jagd, Insel an der Lodge, Fahrzeuge kaufen
const {W,spiel}=require('../update/u.js');
async function lodge(pg,ids=['quad','carry','truck']){
  await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive="lodge";isleSetup()');await W(2500);
  await pg.until('ISLE.lodge&&WK.ext',120);
  await pg.q(`(()=>{shopLoad();SH.vehicles=SH.vehicles||[];for(const id of ${JSON.stringify(ids)})if(!SH.vehicles.includes(id))SH.vehicles.push(id);shopSave();vehSync();const d=lodgeDoorWorld();PL.x=d.x+3;PL.z=d.z+1.5})()`);
  await pg.until(`${JSON.stringify(ids)}.every(id=>FZ.by[id].ready)`,240);await W(1000);
}
// Kamera-Ansicht über eine Fahrt außen (Fahrzeug steht): Blickwinkel yaw/pitch relativ
async function aussen(pg,id,dyaw=0,p=-.22){await pg.q(`(()=>{const f=FZ.by['${id}'];if(!FZ.driving)vehMount(f);fzKamera('aussen');yaw=f.h+${dyaw};pitch=${p};QIN.gas=QIN.brake=0})()`);await W(1500)}
module.exports={W,spiel,lodge,aussen};
