// Abschluss 2: Skill „Spuren lesen“ I–III (Forschungsbaum → Können): Leuchten, Sichtweite (Tropfen wachsen mit der Entfernung), Haltbarkeit der Fährte
const {W,spiel,draussen}=require('../update/u.js');
(async()=>{const {b,pg}=await spiel({w:1180,h:820,touch:true});try{await draussen(pg);
  // Story-Modus mit genug Level simulieren (nur im Test): XP hoch, Knoten nacheinander erforschen wie im Baum
  await pg.q(`(()=>{TLMODUS.modus='story';TLMODUS.story={xp:99999,fpExtra:0,erforscht:[],zeit:0,einstieg:0,tut:{i:0,fertig:1}};return 1})()`);
  for(const st of [0,1,2,3]){
    if(st>0)console.log('erforschen k_spur'+st+':',await pg.q(`TLPROG.warumNicht(TLPROG.tabelle?{id:'k_spur${st}'}:null)||''`).catch(()=>''),await pg.q(`TLPROG.erforschen('k_spur${st}')`));
    console.log('Stufe',st,await pg.q(`(()=>{TD.min=21*60;blutGlowSet();const r=[];r.push('spurStufe '+spurStufe()+', Leuchten nachts '+LAMPU.uBlutGlow.value.toFixed(2)+', Wachsen '+LAMPU.uSpurW.value);
      TD.min=12*60;blutGlowSet();r.push('Leuchten tags '+LAMPU.uBlutGlow.value.toFixed(2));
      // Tropfen 50 m entfernt: Faktor im Shader = 1+uSpurW*smoothstep(8,55,50)
      const s=x=>{const t=Math.min(1,Math.max(0,(x-8)/47));return t*t*(3-2*t)};r.push('Tropfen in 50 m '+(1+LAMPU.uSpurW.value*s(50)).toFixed(2)+'× so groß');
      // Fährte altern lassen: 1 Tropfen, Uhr vorstellen
      const d=bloodDrop(cam.position.x+3,cam.position.z+3,.12,'vital');let h=0;const t0=TD.min;
      while(decals.includes(d)&&h<12){h+=.25;TD.min=t0+h*60;spurAltern()}TD.min=t0;r.push('Fährte weg nach '+h+' Spielstunden');return r.join(' | ')})()`));
  }
  await pg.q(`(()=>{TD.min=21*60;for(let i=0;i<14;i++)bloodDrop(cam.position.x+R(-2,2),cam.position.z-25-i*2.2,R(.08,.16),'vital');return 1})()`);
  // Baum öffnen und Spalte Können zeigen
  await pg.q(`TLMODUS_baum(true)`);await W(1200);
  console.log('Baum:',await pg.q(`(()=>{const t=document.body.innerText;return ['Spuren lesen I','Spuren lesen II','Spuren lesen III'].map(n=>n+(t.includes(n)?' ✓':' fehlt')).join(', ')})()`));
  await pg.q(`(()=>{const e=[...document.querySelectorAll('*')].find(x=>x.children.length===0&&x.textContent==='Spuren lesen III');if(e)e.scrollIntoView({inline:'center',block:'center'});return 1})()`);await W(600);
  await pg.shot('e2_baum');
}catch(e){console.log('FEHLER',e.message);await pg.shot('e2_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
