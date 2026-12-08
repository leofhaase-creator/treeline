// Aufgabe 6: Kirrung an der Kanzel Waldwiese: einfüllen (max. 4 Säcke / Inhalt einer Bütt), Salzleckstein, Füllstand sinkt beim Fressen, Haltbarkeit, mehr und passendes Wild
const {W,spiel,draussen,sim}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{await draussen(pg);await pg.q('tdSet(18*60+30,true)');await pg.until('KIRRUNG.stelle&&typeof KIRRUNG.menge==="function"',60);await W(2000);
  // ohne Futter: Wild in 6 Spielminuten
  const zaehl=`(()=>{const st=KIRRUNG.stelle(),c={};let nah=0;for(const a of animals){if(a.state==='down')continue;const k=KIRRUNG.artOf(a.kk);c[k]=(c[k]||0)+1;if(Math.hypot(a.g.position.x-st.x,a.g.position.z-st.z)<12)nah++}return JSON.stringify({max:tdMaxWild(),c,nahAnKirrung:nah})})()`;
  await pg.q('for(const a of animals)scene.remove(a.g);animals.length=0;1');await sim(pg,240);console.log('Leer:',await pg.q(zaehl));
  // Einfüllen von Hand: Mais 3 Säcke + Trester 1 + Heu (voll) + Salz; Bütt nur wenn Platz
  console.log('Einfüllen:',await pg.q(`(()=>{const st=KIRRUNG.stelle();const out=[];const mk=a=>{KIRRUNG.bestellen(a);return KIRRUNG.ware[KIRRUNG.ware.length-1]};
    for(const a of ['mais','mais','mais','trester','heu','salz','salz']){const it=mk(a);KIRRUNG.ware.splice(KIRRUNG.ware.indexOf(it),1);KIRRUNG.carry=it;PL.onFoot=true;PL.x=st.x+1.5;PL.z=st.z+1.5;updateInteract();const lab=actTarget&&actTarget.label;doAct();out.push(lab+' → '+KIRRUNG.menge().toFixed(1)+(KIRRUNG.carry?' (bleibt in der Hand)':''));KIRRUNG.carry=null}
    out.push('Salz '+KIRRUNG.salz);return out.join(' | ')})()`));
  await pg.q('ISLE.cur=1;isleSetup();hsSeat&&hsSeat()');await W(1500);
  console.log('Voll:',await pg.q('JSON.stringify(KIRRUNG.wirkung())+" Max Wild "+tdMaxWild()'));
  await pg.q('for(const a of animals)scene.remove(a.g);animals.length=0;1');await sim(pg,240);console.log('Mit Futter:',await pg.q(zaehl));
  // Fressen: ein Rudel Sauen an der Schale, 20 Spielminuten
  console.log('Fressen:',await pg.q(`(()=>{const st=KIRRUNG.stelle(),m0=KIRRUNG.menge();const L=[];for(let i=0;i<4;i++){const a=makeAnimal('bache');a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(st.x+R(-2,2),heightAt(st.x,st.z),st.z+R(-2,2));a.state='graze';a.wait=999;a.v=0;L.push(a)}
    const gm=TD_RATE();for(let i=0;i<Math.round(20/gm/.05);i++){for(const a of L){a.state='graze'}KIRRUNG.sync&&0;updateAnimals(.05)}return 'vorher '+m0.toFixed(2)+' → nachher '+KIRRUNG.menge().toFixed(2)+' Säcke'})()`));
  // Haltbarkeit: 4 Spieltage später ist der Trester weg, Mais noch da
  console.log('Haltbarkeit:',await pg.q(`(()=>{const v=KIRRUNG.collect().trog.map(p=>p.art).join(',');SAVE.tag=(SAVE.tag||1)+4;TD.tag=SAVE.tag;updateAnimals(.05);return v+' → '+KIRRUNG.collect().trog.map(p=>p.art+' '+p.menge.toFixed(2)).join(', ')})()`));
  // Bild: von der Kanzel auf die Kirrung (Futter wieder voll)
  await pg.q(`(()=>{KIRRUNG.apply(Object.assign(KIRRUNG.collect(),{trog:[{art:'mais',menge:2.5,bis:wkNow()+5000},{art:'trester',menge:.8,bis:wkNow()+2000}]}));for(const a of animals)scene.remove(a.g);animals.length=0;
    const st=KIRRUNG.stelle();for(const [k,dx,dz] of [['ricke',-1.6,1.2],['kitz',1.2,1.4]]){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(st.x+dx,heightAt(st.x+dx,st.z+dz),st.z+dz);a.state='graze';a.wait=999;a.v=0;a.g.rotation.y=R(0,6)}
    tdSet(17*60,true);return 1})()`);
  await pg.q("optWant='glass'");await W(3000);await pg.q(`(()=>{const st=KIRRUNG.stelle(),dx=st.x-cam.position.x,dz=st.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(st.x,st.z)+.4-cam.position.y,Math.hypot(dx,dz));return 1})()`);await W(3000);
  await pg.shot('k6_kirrung');
}catch(e){console.log('FEHLER',e.message);await pg.shot('k6_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
