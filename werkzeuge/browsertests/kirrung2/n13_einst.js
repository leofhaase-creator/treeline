// Nachbesserung 10, 12, 13, 15: Reiter, Anschüsse löschen, Schultern, Doppeltipp (iPad 1180×820 und Handy 844×390)
const {W,spiel,draussen,sim}=require('../update/u.js');
(async()=>{for(const [w,h,nm] of [[1180,820,'ipad'],[844,390,'handy']]){const {b,pg}=await spiel({w,h,touch:true});try{await draussen(pg);
  await pg.q('openSettings()');await W(1200);
  for(const t of ['spiel','grafik','steuerung','ton']){await pg.q(`document.querySelector('#stTabs button[data-t=${t}]').click()`);await W(500);
    console.log(nm,t+':',await pg.q(`[...document.querySelectorAll('#settings .sp>*')].filter(e=>e.getBoundingClientRect().height>0&&!['sLogo','stTabs','sFoot'].includes(e.id)&&e.tagName!=='H2').map(e=>e.tagName==='H3'?'«'+e.textContent+'»':(e.id||e.tagName)).join(' ')`));
    if(nm==='ipad'&&t==='steuerung'||nm==='handy'&&t==='spiel')await pg.shot('n13_'+nm+'_'+t)}
  if(nm==='ipad'){
    // 10 Anschüsse löschen
    console.log('Anschuss:',await pg.q(`(()=>{const a=makeAnimal('rehbock');a.g.userData.animal=a;scene.add(a.g);animals.push(a);const p=cam.position.clone();p.x+=30;p.y=heightAt(p.x,p.z);a.g.position.copy(p);
      a.state='stand';a.wait=999;const f=new THREE.Vector3(1,0,0);anschuss(a,p.clone().add(new THREE.Vector3(0,.8,0)),f,'body');addAnschuss(a,a.anschuss.x,a.anschuss.z,'body');hpHit(a,'body',0);a.wounded=true;a.state='flee';a.target=exitFor(a,true);
      if(typeof NSU!=='undefined')NSU.liste.push({a,name:'Rehbock',age:'',dist:'30 m',ax:p.x,az:p.z,t0:0,an:false,bettOK:false,bett:null,fertig:false});
      const vor='Anschüsse '+ANSCHUSS.length+', Nachsuchen '+NSU.liste.length+', Flecken '+decals.length+', Geld '+SH.money;
      document.querySelector('#stTabs button[data-t=spiel]').click();document.querySelector('#stAnsR button').click();const frage=document.getElementById('stAnsR').textContent;document.querySelector('#stAnsR button.main').click();
      nsuPruefen(0,true);return vor+' → Rückfrage „'+frage.slice(0,50)+'“ → Anschüsse '+ANSCHUSS.length+', Nachsuchen '+NSU.liste.length+', Flecken '+decals.length+', krankes Stück da: '+animals.includes(a)+', Geld '+SH.money})()`));
    await pg.q('document.getElementById("sOk").click()');await W(800);
    // 12 Schultern
    await pg.q('actTarget={k:"door"};doAct()');await W(2500);
    console.log('Schultern:',await pg.q(`(()=>{const r=[];const lauf=()=>{joy.x=0;joy.y=-1;const x0=PL.x,z0=PL.z;for(let i=0;i<20;i++)updatePirsch(.05);joy.y=0;return Math.hypot(PL.x-x0,PL.z-z0)/1};
      r.push('Anschlag '+lauf().toFixed(2)+' m/s');STEU.schWechsel();updateViewmodel(.016,{x:0,y:0});r.push('geschultert: Waffe sichtbar '+rifle.visible+', Knopf „'+document.getElementById('schBtn').textContent+'“');r.push('geschultert '+lauf().toFixed(2)+' m/s');
      const m0=mag;fire();r.push('Schuss gesperrt '+(mag===m0)+', Knopf „'+document.getElementById('schBtn').textContent+'“');let t=0;while(STEU.SCH.an&&t<5){updateViewmodel(.05,{x:0,y:0});t+=.05}r.push('im Anschlag nach '+t.toFixed(2)+' s, Waffe sichtbar '+rifle.visible);
      cfg.autoSch=true;joy.y=-1;for(let i=0;i<20;i++){updatePirsch(.05);updateViewmodel(.05,{x:0,y:0})}joy.y=0;r.push('auto beim Laufen: geschultert '+STEU.SCH.an);return r.join(' | ')})()`));
    await pg.q('STEU.anschlag()');await W(700);await pg.shot('n12_anschlag');
    // 15 Doppeltipp
    console.log('Doppeltipp:',await pg.q(`(()=>{const ev=new MouseEvent('dblclick',{bubbles:true,cancelable:true});document.getElementById('game').dispatchEvent(ev);const g=new Event('gesturestart',{cancelable:true});document.dispatchEvent(g);
      return 'viewport „'+document.querySelector('meta[name=viewport]').content+'“, dblclick abgefangen '+ev.defaultPrevented+', gesturestart abgefangen '+g.defaultPrevented+', touch-action body '+getComputedStyle(document.body).touchAction+', Spielfeld '+getComputedStyle(document.getElementById('game')).touchAction+', Panel '+getComputedStyle(document.getElementById('wpn')).touchAction+', Auswahl '+getComputedStyle(document.getElementById('wpn')).webkitUserSelect})()`));
  }
}catch(e){console.log('FEHLER',e.message);await pg.shot('n13_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()}})();
