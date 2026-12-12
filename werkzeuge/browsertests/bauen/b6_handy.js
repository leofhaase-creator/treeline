// Handy 844×390 (und iPad): Bestellfenster-Reiter, Planen-Leiste, Knopf Planen, Baustellen-Fenster im Bild; Knopf in „Steuerung anpassen“
const {W,spiel,lodge}=require('./b.js');
const VP=JSON.parse(process.env.VP||'{"touch":true,"w":844,"h":390}'),TAG=process.env.TAG||'_handy';
const P=JSON.parse(require('fs').readFileSync('/var/tmp/tlpg/platz.json','utf8'));
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad']);
 await pg.q(`(()=>{BAU.apply({plaene:['hs_spitzdach','turm'],holz:20,obj:[{id:'t1',typ:'turm',x:${P.x}+14,z:${P.z},yaw:0,holz:9}]});document.body.classList.remove('pc');PL.onFoot=true;document.body.classList.add('walk')})()`);await W(800);
 const imBild=sel=>pg.q(`(()=>{const L=[...document.querySelectorAll('${sel}')].filter(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0);return L.length?L.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}):'nicht sichtbar'})()`);
 const knopfFrei=()=>pg.q(`(()=>{const a=document.getElementById('bauBtn').getBoundingClientRect();const L=[...document.querySelectorAll('button.btn,#mmBox,#wpn')].filter(e=>e.id!=='bauBtn'&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0);
   const hit=L.filter(e=>{const r=e.getBoundingClientRect();return r.left<a.right&&a.left<r.right&&r.top<a.bottom&&a.top<r.bottom});return hit.length?'überlappt '+hit.map(e=>e.id).join(','):'frei'})()`);
 const out={};
 out.knopf=await imBild('#bauBtn')+' / '+await knopfFrei();
 await pg.q('KIRRUNG.panel("order");KIRRUNG.tab="plaene";KIRRUNG.sync()');await pg.q(`[...document.querySelectorAll('#krgOv button')].find(x=>x.dataset.k==='plaene').click()`);await W(300);
 out.bestellen=await pg.q(`(()=>{const o=document.getElementById('krgOv');return (o.scrollHeight>o.clientHeight?'scrollt':'passt')+', Knöpfe min '+Math.min(...[...o.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)).toFixed(0)+' px'})()`)+' / '+await imBild('#krgOv');
 await pg.shot('b6_bestellen'+TAG);await pg.q('KIRRUNG.zu()');
 await pg.q(`(()=>{PL.x=${P.x};PL.z=${P.z}+9;yaw=0;pitch=-.15;BAU.planStart('hs_spitzdach')})()`);await pg.until('BAU.plan&&BAU.plan.G',60);await W(1500);
 out.leiste=await imBild('#bauBar')+' · Höhe '+await pg.q('document.getElementById("bauBar").getBoundingClientRect().height.toFixed(0)');
 await pg.shot('b6_planen'+TAG);await pg.q('BAU.planEnde()');
 await pg.q(`(()=>{BAU.panel('site');})()`);await pg.q(`(()=>{BAU.ovObj=BAU.obj[0];BAU.frage=true;BAU.panel('site')})()`);await W(300);out.baustelle=await imBild('#bauOv');await pg.q('BAU.zu()');
 out.steuerung=await pg.q(`STEU.KN.some(x=>x[0]==='bauBtn')?'Planen in der Liste':'fehlt'`);
 await pg.q('STEU.editorAuf()');await W(600);out.editor=await pg.q(`[...document.querySelectorAll('#layEd .px')].some(d=>d.textContent==='Planen')?'Platzhalter da':'fehlt'`);await pg.q('STEU.editorZu(false)');
 console.log(JSON.stringify(out,null,1));
}catch(e){console.log('FEHLER',e.message);await pg.shot('b6_fehler')}console.log('Fehler:',pg.fehler().slice(0,8).join(' | ')||'keine');await b.close()})();
