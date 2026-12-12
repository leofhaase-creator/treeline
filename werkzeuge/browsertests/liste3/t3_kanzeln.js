// Liste 3, Punkte 9–10: neue Kanzeln (kleine Hochsitze aus dem Bauen-Update) und Sitzhöhe der Türme
const {W,spiel,lodge}=require('./l.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await pg.q(`document.body.classList.remove('pc')`);
 console.log('Kanzeln:',await pg.q(`HS.ready+' '+(HS.kg||[]).length+' · '+ISLE.kanz.map((k,i)=>k.name+'='+k.typ+(HS.kg&&HS.kg[i].visible?'':'(unsichtbar)')).join(', ')`));
 // auf die Kanzel Waldwiese
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=1;ISLE.arrive=null;isleSetup();hsSeat()');await W(3000);
 console.log('Sitz:',await pg.q(`(()=>{const k=ISLE.kanz[1];return 'Auge '+(cam.position.y-heightAt(k.x,k.z)).toFixed(2)+' m über Boden · Zone '+JSON.stringify(isleSeatZone()&&isleSeatZone().cl)+' · Schuss blockiert: '+!!hsShotBlocked(cam.position.clone(),lookDir())})()`));
 await pg.q('pitch=-.12');await W(1500);await pg.shot('t3_sitz_waldwiese'+TAG);
 // nach unten schauen → Abbaumen
 await pg.q('pitch=-.6;updateInteract()');console.log('nach unten:',await pg.q(`actTarget&&actTarget.k+' '+actTarget.label`));
 await pg.q('doAct()');await pg.until('PL.onFoot',20);await W(1200);
 // von außen ansehen: 9 m vor die Kanzel, zurückschauen
 await pg.q(`(()=>{const k=ISLE.kanz[1];PL.x=k.x-Math.sin(k.yaw)*9;PL.z=k.z-Math.cos(k.yaw)*9;yaw=k.yaw+Math.PI;pitch=.12;scatterGrass(PL.x,PL.z,52,grassFilter)})()`);await W(2500);await pg.shot('t3_aussen'+TAG);
 // zur Leiter → Aufbaumen
 await pg.q(`(()=>{const L=hsW(HSK.LADDER),k=ISLE.kanz[1];PL.x=L.x+Math.sin(k.yaw)*1.2;PL.z=L.z+Math.cos(k.yaw)*1.2;yaw=k.yaw;pitch=0;updateInteract()})()`);
 console.log('an der Leiter:',await pg.q(`actTarget&&actTarget.label`));await pg.q('doAct()');await pg.until('!PL.onFoot',20);await W(1000);
 console.log('wieder oben:',await pg.q(`ISLE.cur+' '+(cam.position.y-heightAt(PL.x,PL.z)).toFixed(2)`));
 // Feldwiese (Wellblech)
 await pg.q('ISLE.cur=2;ISLE.arrive=null;isleSetup();hsSeat();pitch=-.1');await W(3000);await pg.shot('t3_sitz_feldwiese'+TAG);
 // Türme: fertig hinstellen, aufbaumen, nach vorn schauen
 await lodge(pg,['quad']);
 await pg.q(`BAU.apply({plaene:['turm','turm_hoch'],holz:0,obj:[{id:'t1',typ:'turm',x:ISLE.lodge.x+60,z:ISLE.lodge.z+40,yaw:0,holz:24,fertig:true},{id:'t2',typ:'turm_hoch',x:ISLE.lodge.x+75,z:ISLE.lodge.z+40,yaw:0,holz:30,fertig:true}]});BAU.laden('turm');BAU.laden('turm_hoch')`);
 await pg.until(`BAU.M.turm.ready&&BAU.M.turm_hoch.ready`,60);await W(1500);
 for(const id of ['t1','t2']){await pg.q(`(()=>{const o=BAU.obj.find(x=>x.id==='${id}');BAU.aufbaumen(o)})()`);await pg.until('!!BAU.sitzObj()',20);await W(1500);
   console.log(id,await pg.q(`(()=>{const o=BAU.sitzObj();return BAU.TYP[o.typ].name+': Auge '+(cam.position.y-heightAt(o.x,o.z)).toFixed(2)+' m'})()`));
   await pg.q('pitch=-.08');await W(1200);await pg.shot('t3_'+id+TAG);await pg.q(`BAU.abbaumen(BAU.sitzObj())`);await W(1500)}
 console.log('Fehler:',(pg.err||[]).join(' | ')||'keine');
}catch(e){console.log('ABBRUCH',e.message)}await b.close()})();
