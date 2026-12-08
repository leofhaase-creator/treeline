// Abschluss 1b: Steuerung anpassen über echten Zahnrad-Klick, Knopf mit der Maus ziehen, Fertig, gespeichert, Überlappungen
const {W,spiel,draussen}=require('../update/u.js');
const UEB=`(()=>{const ids=['fire','zoom','glass','breath','call','stance','prone','stick','schBtn','lampBtn','wpBtn','harvest','mmBox','wpn','gearBtn'];const W=innerWidth,H=innerHeight;
  const r=ids.map(i=>[i,document.getElementById(i)]).filter(([i,e])=>e&&e.getBoundingClientRect().width>0).map(([i,e])=>[i,e.getBoundingClientRect()]);let ue=[],aus=[];
  for(let a=0;a<r.length;a++){const A=r[a][1];if(A.left<0||A.top<0||A.right>W||A.bottom>H)aus.push(r[a][0]);for(let b=a+1;b<r.length;b++){const B=r[b][1];if(A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1)ue.push(r[a][0]+'/'+r[b][0])}}
  return r.length+' Knöpfe sichtbar, Überlappungen: '+(ue.join(',')||'keine')+', außerhalb: '+(aus.join(',')||'keine')})()`;
(async()=>{for(const [w,h,nm] of [[1180,820,'ipad'],[844,390,'handy']]){const {b,pg}=await spiel({w,h,touch:true});try{await draussen(pg);
  console.log(nm,'vorher:',await pg.q(UEB));
  await pg.q(`document.getElementById('gearBtn').click()`);await W(800);await pg.q(`document.querySelector('#stTabs button[data-t=steuerung]').click();document.getElementById('stLay').click()`);await W(800);
  const pz=await pg.q(`[...document.querySelectorAll('#layEd .px[data-id]')].map(d=>d.dataset.id).join(',')`);console.log('  Platzhalter:',pz);
  const f=await pg.q(`(()=>{const r=document.querySelector('#layEd .px[data-id=fire]').getBoundingClientRect(),z=document.querySelector('#layEd .px[data-id=zoom]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,z.x+z.width/2,z.y+z.height/2]})()`);
  await pg.mouse.move(f[0],f[1]);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(f[0]+(f[2]-f[0])*i/8,f[1]+(f[3]-f[1])*i/8);await W(60)}await pg.mouse.up();await W(500);
  // an den Rand ziehen
  const g=await pg.q(`(()=>{const r=document.querySelector('#layEd .px[data-id=glass]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  await pg.mouse.move(g[0],g[1]);await pg.mouse.down();for(let i=1;i<=8;i++){await pg.mouse.move(g[0]+(w+50-g[0])*i/8,g[1]+(h+50-g[1])*i/8);await W(60)}await pg.mouse.up();await W(500);
  if(nm==='handy')await pg.shot('e1b_handy_editor');
  await pg.q(`[...document.querySelectorAll('#layBar button')].find(b=>b.textContent==='Fertig').click()`);await W(800);
  await pg.q(`(()=>{const s=document.getElementById('settings');if(s&&getComputedStyle(s).display!=='none')document.getElementById('sOk').click()})()`);await W(600);
  await pg.q('pcOn(false)');await W(400);console.log('  nachher:',await pg.q(UEB),'| gespeichert:',await pg.q(`Object.keys((cfg.lay||{})[STEU.klasse?STEU.klasse():'${nm==='handy'?'klein':'gross'}']||{}).length+' Knöpfe, localStorage '+(localStorage.getItem('ansitz-cfg5')||'').includes('lay')`));
  await pg.q(`document.getElementById('gearBtn').click()`);await W(600);await pg.q(`document.querySelector('#stTabs button[data-t=steuerung]').click();document.getElementById('stLayR').click()`);await W(500);
  await pg.q('pcOn(false)');await W(400);console.log('  zurückgesetzt:',await pg.q(`document.getElementById('stLayN').textContent`),await pg.q(UEB));
}catch(e){console.log('FEHLER',e.message);await pg.shot('e1b_fehler_'+nm)}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()}})();
