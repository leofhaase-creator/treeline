// Liste 3, Punkte 4–8: Ladung ablegen?, Knöpfe nebeneinander, Holz-Anzeige auf Fahrzeugen, Holz verbauen im Baustellen-Fenster, Salzlecke ohne Stein
const {W,spiel,lodge}=require('./l.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad','truck']);await pg.q(`document.body.classList.remove('pc')`);
 const fz=async(id,x,z,h)=>pg.q(`(()=>{const f=FZ.by['${id}'];f.x=${x};f.z=${z};f.h=${h||0};f.v=0;vehPose(1,f)})()`);
 const frage=async()=>{await pg.until(`document.getElementById('knFrage')&&document.getElementById('knFrage').style.display==='block'`,20);return pg.q(`document.getElementById('knFrage').innerText.replace(/\\n/g,' | ')`)};
 const klick=async ok=>{await pg.q(`document.querySelector('#knFrage button${ok?'.ok':':not(.ok)'}').click()`);await W(700)};
 // Platz für Baustelle + Salzlecke
 const P=await pg.q(`(async()=>{for(const t of ['hs_spitzdach','salzlecke'])BAU.laden(t);await new Promise(r=>{const i=setInterval(()=>{if(BAU.M.hs_spitzdach.ready&&BAU.M.salzlecke.ready){clearInterval(i);r()}},200)});
   for(let r=48;r<120;r+=6)for(let a=0;a<6.28;a+=.3){const x=ISLE.lodge.x+Math.cos(a)*r,z=ISLE.lodge.z+Math.sin(a)*r;if(!BAU.gueltig('hs_spitzdach',x,z,0)&&!BAU.gueltig('salzlecke',x+12,z,0))return {x,z}}return null})()`);
 await pg.q(`BAU.apply({plaene:['salzlecke','hs_spitzdach'],holz:20,obj:[{id:'b1',typ:'hs_spitzdach',x:${P.x},z:${P.z},yaw:0,holz:0,fertig:false},{id:'b2',typ:'salzlecke',x:${P.x}+12,z:${P.z},yaw:0,holz:0,fertig:false}],stapel:[{id:'h1',x:${P.x}+12,z:${P.z}+3,n:3,ry:0}],next:5})`);await W(1000);
 const pal=await pg.q('JSON.stringify(BAU.palW())').then(JSON.parse);
 // 6) leerer Truck an der Palette: blauer Rahmen + „Holz 0/16“
 await fz('truck',pal.x+1,pal.z+6,Math.PI);await pg.q(`(()=>{PL.onFoot=true;PL.x=${pal.x}+6;PL.z=${pal.z}+10;yaw=Math.atan2(5,4);pitch=-.28})()`);await W(2500);
 console.log('Truck leer an der Palette:',await pg.q(`(()=>{const g=FZ.by.truck.lg.holzInfo;return g.visible+' Teile '+g.children.length})()`));await pg.shot('t2_rahmen'+TAG);
 // 4) Truck mit Futter → Holz aufladen → Frage
 await pg.q(`KIRRUNG.ql.push({id:'fx',art:'mais',menge:1,kauf:0,bis:1e9,fz:'truck',ort:'quad'})`);
 await pg.q(`BAU.aufladen('pal',FZ.by.truck)`);console.log('Frage (Futter drauf):',await frage());await klick(true);
 console.log('  danach: Holz',await pg.q('BAU.ladung("truck")'),'· Futter am Boden',await pg.q(`KIRRUNG.ware.filter(w=>w.id==='fx').length`),'· Futter auf Truck',await pg.q(`KIRRUNG.ql.filter(i=>i.fz==='truck').length`));
 await W(1500);console.log('Schild:',await pg.q(`FZ.by.truck.lg.holzInfo.children.length`));await pg.shot('t2_truck_holz'+TAG);
 // 4) Aussteigen an der Baustelle → „Holz verbauen?“
 await pg.q(`BAU.lad.truck=10`);await pg.q(`(()=>{const f=FZ.by.truck;f.x=${P.x}+3;f.z=${P.z}+7;f.h=0;vehPose(1,f);PL.x=f.x+2;PL.z=f.z;vehMount(f)})()`);await W(800);
 await pg.q('vehDismount()');console.log('Frage beim Aussteigen:',await frage());await klick(true);await W(800);
 console.log('  Baustelle:',await pg.q(`BAU.obj[0].holz+'/16 fertig '+BAU.obj[0].fertig+' · Truck '+BAU.ladung('truck')`));
 // 7) Baustelle ansehen → Holz verbauen (Rest von der Palette per Quad)
 await pg.q(`(()=>{BAU.lad.quad=0;delete BAU.lad.quad;const f=FZ.by.quad;f.x=${P.x}-3;f.z=${P.z}+6;f.h=0;vehPose(1,f);BAU.lad.quad=4;BAU.dirty=true})()`);await W(600);
 await pg.q(`(()=>{BAU.ovObj=BAU.obj[0];BAU.frage=false;BAU.panel('site')})()`);await W(600);
 console.log('Fenster Baustelle:',await pg.q(`document.querySelector('#bauOv button[data-a=verb]').textContent+' (aktiv '+!document.querySelector('#bauOv button[data-a=verb]').disabled+')'`));await pg.shot('t2_site'+TAG);
 await pg.q(`document.querySelector('#bauOv button[data-a=verb]').click()`);await W(600);
 console.log('  nach Klick:',await pg.q(`BAU.obj[0].holz+'/16 · Quad '+BAU.ladung('quad')`));await pg.q('BAU.zu()');
 // 8) Salzlecke vom Holzstapel verbauen, fertig ohne Stein
 await pg.q(`(()=>{BAU.ovObj=BAU.obj[1];BAU.frage=false;BAU.panel('site')})()`);await W(400);
 console.log('Salzlecke Fenster:',await pg.q(`document.querySelector('#bauOv button[data-a=verb]').textContent`));
 await pg.q(`document.querySelector('#bauOv button[data-a=verb]').click()`);await W(3000);
 console.log('  nach Klick:',await pg.q(`(()=>{const o=BAU.obj[1];return o.holz+' pv '+o.pv+' fertig '+o.fertig+' paused '+paused+' ov '+BAU.ov})()`));
 await pg.q('BAU.obj[1].pv=.999');await pg.until(`KIRRUNG.stellen.some(s=>s.id==='b2')`,120);await W(500);
 console.log('  Salzlecke:',await pg.q(`(()=>{const s=KIRRUNG.stellen.find(s=>s.id==='b2');return 'fertig, Stein '+s.salz+' · Stapel übrig '+(BAU.stapel[0]?BAU.stapel[0].n:0)})()`));
 // 5) Knöpfe nebeneinander an der Wildkammer: Quad mit Wild an der Tür
 await pg.q(`(()=>{const d=wkDoorW(),f=FZ.by.quad;BAU.lad={};BAU.dirty=true;f.x=d.x+2.2;f.z=d.z+2.4;f.h=Math.PI/2;vehPose(1,f);WK.ql.push({id:'w1',kk:'rehbock',name:'Rehbock',kg:18,ort:'quad',fz:'quad',qpos:'h',t:0});wkQuadLook();PL.onFoot=true;PL.x=d.x+.4;PL.z=d.z+1.4;yaw=Math.PI*.75;pitch=-.1})()`);await W(1800);
 console.log('Reihe:',await pg.q(`[...document.querySelectorAll('#aktReihe button')].map(b=>b.textContent).join(' | ')+' · Aktion-Knopf '+getComputedStyle(document.getElementById('act')).display`));
 console.log('  Lage:',await pg.q(`[...document.querySelectorAll('#aktReihe button')].map(b=>{const r=b.getBoundingClientRect();return Math.round(r.left)+'–'+Math.round(r.right)+'@'+Math.round(r.top)}).join(' ')+' Mitte '+innerWidth/2`));
 await pg.shot('t2_reihe'+TAG);
 await pg.q(`[...document.querySelectorAll('#aktReihe button')].find(b=>/Wild abladen/.test(b.textContent)).click()`);await W(800);
 console.log('  nach „Wild abladen“: Haken belegt',await pg.q('WK.hooks.filter(Boolean).length'),'· Reihe:',await pg.q(`[...document.querySelectorAll('#aktReihe button')].map(b=>b.textContent).join(' | ')||'(keine – nur ein Knopf: '+document.getElementById('act').textContent+')'`));
 console.log('Fehler:',(pg.err||[]).join(' | ')||'keine');
}catch(e){console.log('ABBRUCH',e.message)}await b.close()})();
