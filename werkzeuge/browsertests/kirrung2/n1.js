// Nachbesserung 1–7: Kirrung an Kanzel 1, Fressplätze, Ersetzen, Füchse, Reste-Stücke, Palette, Quad zwei Seiten
const {W,spiel,draussen,sim}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel();try{
 await pg.q('paused=false;if(LODGE.in&&typeof lodgeLeave==="function")lodgeLeave();ISLE.cur=0;ISLE.arrive=null;isleSetup();hsSeat&&hsSeat()');await W(3000);
 await pg.until('KIRRUNG.stelle&&typeof KIRRUNG.menge==="function"&&WK.ext',90);await W(2500);
 console.log('Lage:',await pg.q(`(()=>{const st=KIRRUNG.stelle(),k=ISLE.kanz[0];return k.name+' Abstand '+Math.hypot(st.x-k.x,st.z-k.z).toFixed(1)+' m, Trog '+JSON.stringify(KIRRUNG.trogM)+' amSitz '+KIRRUNG.amSitz()})()`));
 // 3 Ersetzen
 console.log('Ersetzen:',await pg.q(`(()=>{const st=KIRRUNG.stelle(),out=[];const fill=a=>{KIRRUNG.bestellen(a);const it=KIRRUNG.ware[KIRRUNG.ware.length-1];KIRRUNG.ware.splice(KIRRUNG.ware.indexOf(it),1);KIRRUNG.carry=it;PL.onFoot=true;PL.x=st.x+1.5;PL.z=st.z+1.5;updateInteract();const l=actTarget&&actTarget.label;doAct();KIRRUNG.carry=null;return l};
   fill('mais');fill('mais');out.push('2x Mais: '+KIRRUNG.collect().trog.map(p=>p.art+' '+p.menge).join(','));
   const t=wkNow;wkNow=()=>t()+120;fill('trester');out.push('2 Std. später Trester: '+KIRRUNG.collect().trog.map(p=>p.art+' '+p.menge+' bis+'+Math.round((p.bis-wkNow())/1440)+'T').join(','));
   wkNow=()=>t()+240;const l=fill('reste');out.push(l+' → '+KIRRUNG.collect().trog.map(p=>p.art+' '+p.menge).join(','));wkNow=t;PL.onFoot=false;return out.join(' | ')})()`));
 // 4 Füchse: Anteil bei Nacht mit Schlachtresten (auf Kanzel 1)
 console.log('Füchse:',await pg.q(`(()=>{const r=[];for(const [min,n] of [[23*60,'Nacht'],[20*60+40,'Dämmerung'],[13*60,'Tag']]){tdSet(min,true);let f=0;for(let i=0;i<400;i++){const L=pickGroup();if(L[0]==='fuchs')f++}r.push(n+' '+Math.round(f/4)+' %')}
   const o=KIRRUNG.collect();KIRRUNG.apply(Object.assign({},o,{trog:[{art:'mais',menge:4,bis:wkNow()+9000}]}));tdSet(23*60,true);let f=0;for(let i=0;i<400;i++){if(pickGroup()[0]==='fuchs')f++}KIRRUNG.apply(o);r.push('(Mais statt Reste, Nacht '+Math.round(f/4)+' %)');return r.join(' · ')})()`));
 // 2 Fressplätze: 4 Stücke neben die Schale, 25 s laufen lassen
 await pg.q(`(()=>{for(const a of animals)scene.remove(a.g);animals.length=0;const st=KIRRUNG.stelle();
   for(const [k,dx,dz] of [['ricke',-5,-3],['rehbock',4,-4],['fuchs',-3,4],['bache',5,3]]){const a=makeAnimal(k);a.g.userData.animal=a;scene.add(a.g);animals.push(a);a.g.position.set(st.x+dx,heightAt(st.x+dx,st.z+dz),st.z+dz);a.state='graze';a.wait=999;a.v=0;a.g.rotation.y=R(0,6)}return 1})()`);
 await sim(pg,25,false);
 console.log('Fressplätze:',await pg.q(`(()=>{const st=KIRRUNG.stelle(),P=KIRRUNG.plaetzeF();return animals.map(a=>{const p=a.krgP!=null?P[a.krgP]:null,H=p?KIRRUNG.kw(p[0],p[1]):null;let hd='–';if(H){const h=new THREE.Vector3();(a.glb&&a.glb.head?a.glb.head:a.hd).getWorldPosition(h);hd=Math.hypot(h.x-H.x,h.z-H.z).toFixed(2)+' m, Kopfhöhe '+(h.y-heightAt(h.x,h.z)).toFixed(2)}return a.kk+': Platz '+a.krgP+' frisst '+!!a.krgFrisst+' Kopf↔Ziel '+hd}).join(' | ')})()`));
 // 7 Quad
 console.log('Quad:',await pg.q(`(()=>{if(!VEHG.owned)VEHG.owned=true;const r=[];KIRRUNG.bestellen('mais');const it=KIRRUNG.ware[KIRRUNG.ware.length-1];KIRRUNG.aufsQuad(it,false);r.push('Futter '+KIRRUNG.qs+', Wild passt: '+wkQuadFit('rehbock')+' / Hirsch '+wkQuadFit('hirsch'));
   WK.ql.push({kk:'rehbock',kg:16,qpos:'v',name:'x'});r.push('mit Reh vorn → Wild '+wkQuadFit('ricke'));WK.ql.length=0;KIRRUNG.ql.length=0;
   WK.ql.push({kk:'keiler',kg:80,qpos:'h',name:'x'});KIRRUNG.bestellen('heu');const i2=KIRRUNG.ware[KIRRUNG.ware.length-1];const ok=KIRRUNG.aufsQuad(i2,false);r.push('Keiler hinten, Heu → '+ok+' Seite '+KIRRUNG.qs);WK.ql.length=0;KIRRUNG.ql.length=0;KIRRUNG.sync();return r.join(' | ')})()`));
 // Bild: Kirrung von Kanzel 1 aus, mit Resten (Stücke) und Wild an der Schale
 await pg.q(`(()=>{KIRRUNG.apply(Object.assign(KIRRUNG.collect(),{trog:[{art:'reste',menge:3,bis:wkNow()+2000}]}));tdSet(17*60,true);return 1})()`);
 await pg.q("optWant='glass'");await W(3000);await pg.q(`(()=>{const st=KIRRUNG.stelle(),dx=st.x-cam.position.x,dz=st.z-cam.position.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(heightAt(st.x,st.z)+.4-cam.position.y,Math.hypot(dx,dz));return 1})()`);await sim(pg,3,false);await W(3000);
 await pg.shot('n1_kirrung_glas');
 
}catch(e){console.log('FEHLER',e.message);await pg.shot('n1_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
