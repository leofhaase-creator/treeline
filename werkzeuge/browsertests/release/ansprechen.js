// Story-Tutorial „Ansprechen“: Ansprech-Leiste unten, Stück-Anzeige oben rechts, Hinweisblase – nichts darf sich überlappen.
// Aufruf: node ansprechen.js   (Testordner unter http://localhost:8000/test/)
// Größen: iPad quer 1180×664 und 1180×690 (Touch) und Laptop 1440×860 (Maus)
const {W,neu,start}=require('./h.js');
const NUR=process.argv[2];const GROESSEN0=[{n:'ipad664',w:1180,h:664,touch:true},{n:'ipad690',w:1180,h:690,touch:true},{n:'laptop',w:1440,h:860,touch:false}];const GROESSEN=NUR?GROESSEN0.filter(g=>g.n===NUR):GROESSEN0;
const IDS=['stAns','card','stBub','wpn','wpBtn','lampBtn','tlmTestBtn','tlmXpBtn','mmBox','tlmLv','glass','zoom','fire','breath','stance','call','gearBtn','msg'];
const tap=async(pg,id,touch)=>{const r=await pg.q(`(()=>{const e=document.getElementById('${id}');const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  if(touch)await pg.touchscreen.tap(r[0],r[1]);else await pg.mouse.click(r[0],r[1])};
const lookAt=(pg,who)=>pg.q(`(()=>{const a=STUT.${who};const p=new THREE.Box3().setFromObject(a.g).getCenter(new THREE.Vector3());const dx=p.x-cam.position.x,dz=p.z-cam.position.z,dy=p.y-cam.position.y;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));return Math.round(Math.hypot(dx,dz))})()`);
// sichtbare Rechtecke + Bildschirm-Rechteck der beiden Prüfungs-Stücke
const messen=pg=>pg.q(`(()=>{const out={};for(const id of ${JSON.stringify(IDS)}){const e=document.getElementById(id);if(!e)continue;const cs=getComputedStyle(e);
  if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;if(['mmBox'].some(p=>p!==id&&document.getElementById(p)&&document.getElementById(p).contains(e)))continue;out[id]=[r.left,r.top,r.right,r.bottom].map(Math.round)}
  cam.updateMatrixWorld();for(const k of ['ricke','kitz']){const a=STUT[k];if(!a)continue;const b=new THREE.Box3().setFromObject(a.g);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,vor=false;
    for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const v=new THREE.Vector3(x,y,z).project(cam);if(v.z<1)vor=true;const sx=(v.x+1)/2*innerWidth,sy=(1-v.y)/2*innerHeight;x0=Math.min(x0,sx);y0=Math.min(y0,sy);x1=Math.max(x1,sx);y1=Math.max(y1,sy)}
    if(vor&&x1>0&&x0<innerWidth&&y1>0&&y0<innerHeight)out['Stück:'+k]=[x0,y0,x1,y1].map(Math.round)}
  return out})()`);
const ueber=(R)=>{const k=Object.keys(R),l=[];for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=R[k[i]],b=R[k[j]];
  const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w>1&&h>1)l.push(k[i]+' × '+k[j]+' ('+Math.round(w)+'×'+Math.round(h)+')')}return l};
(async()=>{const b=await start();let alle=0;
for(const G of GROESSEN){const {pg}=await neu(b,{w:G.w,h:G.h,touch:G.touch});
 try{
  await pg.goto('http://localhost:8000/test/index.html');
  await pg.until('document.getElementById("tlmStory")',400);await pg.q('document.getElementById("tlmStory").click()');
  await pg.until('started&&SAVE.gateDone&&typeof STUT!=="undefined"&&STUT.on&&HS.ready',400);await W(2500);
  await pg.q('STUT_go(STUT_STEPS.findIndex(s=>s.id==="pruefung"),{setup:true})');await pg.until('STUT.ex',90);
  if(G.touch)await tap(pg,'glass',true);
  else{await pg.mouse.click(G.w/2,G.h/2);await W(800);await pg.keyboard.press('f');await W(1200);
    if(!await pg.q('glassOn()')){await pg.q('wantOptic("glass")')}
    console.log('Laptop: Mauszeiger gefangen',await pg.q('!!document.pointerLockElement'),'| pausiert',await pg.q('paused'),'| Fernglas',await pg.q('glassOn()'));
    if(await pg.q('paused'))await pg.q('paused=false')}
  await W(1500);await lookAt(pg,'ricke');
  await pg.until('STUT_STEPS[STUT.i].id==="ansprechen"',40);await lookAt(pg,'ricke');
  await pg.until('document.getElementById("card").classList.contains("show")&&getComputedStyle(document.getElementById("stAns")).display==="flex"',40);await W(2500);
  const karte=await pg.q('document.getElementById("cName").textContent+" | "+document.getElementById("cInfo").textContent');
  const R=await messen(pg);await pg.shot('ans_'+G.n);
  const ue=ueber(R);alle+=ue.length;
  console.log('\n'+G.n+' '+G.w+'×'+G.h+(G.touch?' Touch':' Maus')+' | PC-Modus:',await pg.q('document.body.classList.contains("pc")'),'| Stück-Anzeige:',karte);
  for(const k in R)console.log('  ',k.padEnd(13),R[k].join(','));
  console.log('  Überlappungen:',ue.length?ue.join(' | '):'keine');
  // Klick auf „Ricke“ in der Leiste wirkt (Ansprechen zählt)
  await pg.q('document.querySelector("#stAns [data-a=ricke]").click()');await W(1200);console.log('  Ricke angesprochen:',await pg.q('!!STUT.f.r'));
 }catch(e){console.log(G.n,'FEHLER',e.message);await pg.shot('ans_fehler_'+G.n)}
 const f=pg.fehler();if(f.length)console.log('  Fehler im Browser:',f.slice(0,5).join(' | '));await pg.context().close()}
console.log('\nÜberlappungen gesamt:',alle);await b.close()})();
