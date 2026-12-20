// Aufgaben 4 und 5: Fahrzeuge mit Holz auf der Palette in der Nähe (früher blauer Rahmen) und Bauplatz ohne Holz-Anzeige; Laden geht weiter
const {W,spiel,lodge}=require('../fahrzeuge/f.js');
(async()=>{const {b,pg}=await spiel(JSON.parse(process.env.VP||'{}'));try{await lodge(pg);
 await pg.q(`(()=>{paused=false;BAU.holz=20;BAU.dirty=true;BAU.sync&&BAU.sync();
   const p=BAU.palW();const ids=['quad','carry','truck'];window.__p=p;
   ids.forEach((id,i)=>{const f=FZ.by[id];f.x=p.x+3.5+i*4.2;f.z=p.z+6;f.h=0;f.y=heightAt(f.x,f.z);vehPose(1,f)});
   PL.x=p.x+8;PL.z=p.z+13;yaw=0;pitch=-.2;document.getElementById("pcHint")&&(document.getElementById("pcHint").style.display="none")})()`);
 await W(3000);await pg.shot('boxen_mit_holz_nah'+(process.env.TAG||''));
 console.log(await pg.q(`(()=>{const o=[];for(const f of FZ.list){const g=f.lg&&f.lg.holzInfo;o.push(f.id+': Info-Gruppe sichtbar '+(g?g.visible+' Kinder '+g.children.length:'-'))}return o.join(' · ')})()`));
 // Holz aufladen (Funktion) und Wild laden (Funktion)
 console.log(await pg.q(`(()=>{const f=FZ.by.carry;BAU.aufladen('pal',f);const r1='Holz auf Carry: '+(BAU.lad.carry||0)+' · Palette '+BAU.holz;
   const it={kk:'rehbock',name:'Rehbock',kg:15,fz:'carry',ort:'quad'};const n0=WK.ql.length;wkToQuad(it);
   const bel=fzBelegung(wkFz?wkFz():f);return r1+' · Wild geladen: WK.ql '+n0+'→'+WK.ql.length+' · Plätze belegt '+bel.used+'/'+f.t.plaetze+' (fz '+it.fz+')'})()`));
 await W(2500);
 await pg.q(`(()=>{const f=FZ.by.carry;PL.x=f.x+Math.sin(f.h)*5;PL.z=f.z+Math.cos(f.h)*5;yaw=f.h;pitch=-.28})()`);await W(2500);await pg.shot('boxen_carry_holz_geladen'+(process.env.TAG||''));
 // Bauplatz
 console.log(await pg.q(`(()=>{const x=PL.x+25,z=PL.z-20,o={id:'btest',typ:'hs_spitzdach',x,z,yaw:0,holz:6,fertig:false};BAU.obj.push(o);BAU.dirty=true;BAU.sync();
   PL.x=x-4;PL.z=z+9;yaw=Math.atan2(-(x-PL.x),-(z-PL.z));pitch=-.2;return 'Baustelle bei '+x.toFixed(0)+','+z.toFixed(0)})()`));
 await W(3500);await pg.shot('bauplatz_ohne_anzeige'+(process.env.TAG||''));
 console.log(await pg.q(`(()=>{const v=BAU.S.obj.get('btest');return 'Baustelle gezeichnet: '+!!v+' · Etikett-Sprite: '+(v&&v.G.children.filter(c=>c.isSprite).length)})()`));
}catch(e){console.log('FEHLER',e.message);await pg.shot('boxen_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
