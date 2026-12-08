// Aufgabe 3: Knopf „Entdecken“ neben der Überschrift im Waffenschrank (kein Reiter), nichts überlappt (iPad + Handy)
const {W,neu,start}=require('../release/h.js');
(async()=>{const b=await start();
 for(const [w,h] of [[1180,820],[844,390]]){const {pg}=await neu(b,{w,h,touch:true});try{
  await pg.goto('http://localhost:8000/test/shop.html');await pg.until('document.getElementById("entBtn")&&document.querySelector("#tabs button")',120);await W(1500);
  const r=await pg.q(`(()=>{const ids=['back','entBtn','money'],q=[...ids.map(i=>document.getElementById(i)),document.querySelector('header h1'),document.querySelector('header .sub'),document.getElementById('tabs'),[...document.body.children].find(e=>e.textContent==='TEST')||document.createElement('i')];
    const R=q.map(e=>e.getBoundingClientRect()),n=['back','entBtn','money','h1','sub','tabs','TEST-Schild'],ov=[];
    for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],c=R[j];if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)ov.push(n[i]+'/'+n[j])}
    const reiter=[...document.querySelectorAll('#tabs button')].map(b=>b.textContent);
    return JSON.stringify({ueberlapp:ov,reiterMitEntdecken:reiter.some(t=>/Entdecken/.test(t)),knopf:[Math.round(R[1].width),Math.round(R[1].height)],imBild:R[1].right<=innerWidth&&R[2].right<=innerWidth+1})})()`);
  console.log(w+'x'+h,r);
  await pg.q('document.getElementById("entBtn").click()');await W(1500);
  console.log(' nach Klick:',await pg.q(`JSON.stringify({tab:/Hier siehst du alles/.test(document.getElementById('main').textContent)?'entdecken':'laden',karten:document.querySelectorAll('#main .card').length,kaufKnoepfe:document.querySelectorAll('#main .buy,#main .qty').length,knopfAktiv:document.getElementById('entBtn').classList.contains('sel'),reiterAktiv:document.querySelectorAll('#tabs button.sel').length})`));
  if(w===844)await pg.shot('n3_entdecken_844x390');
  await pg.q('document.getElementById("entBtn").click()');await W(800);console.log(' zweiter Klick → Laden:',await pg.q("/Hier siehst du alles/.test(document.getElementById('main').textContent)?'entdecken':'laden'"));
  await pg.q('document.getElementById("entBtn").click()');await W(500);await pg.q('document.querySelector("#tabs button").click()');await W(500);console.log(' Reiter-Klick → ',await pg.q("/Hier siehst du alles/.test(document.getElementById('main').textContent)?'entdecken':'laden'"));
 }catch(e){console.log('FEHLER',e.message)}console.log(' Fehler:',pg.fehler().slice(0,6).join(' | ')||'keine')}
 await b.close()})();
