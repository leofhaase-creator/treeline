// h) 1180×820, 844×390, PC: keine Konsolenfehler, keine 404. Startlast der Insel alt (/alt/) gegen neu. Aufruf: node groessen.js
const H=require('./h.js'),{W}=H;
const ok=(c,t)=>{console.log((c?'OK     ':'FEHLT  ')+t);if(!c)process.exitCode=1};
const horch=(g,L)=>{g.pg.on('response',r=>{if(r.status()>=400)L.f.push(r.status()+' '+r.url());r.body().then(b=>{L.n++;L.b+=b.length;L.u.push(r.url().replace(/^https?:\/\/[^/]+\/(alt\/)?/,''))}).catch(()=>{})})};
(async()=>{const b=await H.start();const mail='h_'+Date.now()%1e6+'@test.de';await H.signup(mail);
  const nurLast=process.argv[2]==='last';
  if(nurLast){const g=await H.neu(b,{w:844,h:390,touch:true});await H.oeffne(g.pg);await H.bisWahl(g.pg,mail);await H.waehle(g.pg,'frei');await H.sichern(g.pg);await g.ctx.close()}
  if(!nurLast)for(const [n,o] of [['ipad',{w:1180,h:820,touch:true}],['handy',{w:844,h:390,touch:true}],['pc',{w:1600,h:900}]]){
    const g=await H.neu(b,o),L={f:[],n:0,b:0,u:[]};horch(g,L);const pg=g.pg;
    try{
      await H.oeffne(pg);await H.bisWahl(pg,mail);await pg.shot('h_'+n+'_wahl');await H.waehle(pg,'frei');await H.sichern(pg);await pg.shot('h_'+n+'_frei');
      await pg.q('toggleMap(true)');await W(2500);await pg.shot('h_'+n+'_karte');ok(await pg.q('(()=>{const e=document.getElementById("wdBig");return !!e&&e.offsetParent!==null})()'),n+': Kompass an der großen Karte');await pg.q('toggleMap(false)');
      await H.wechsle(pg,'revier');await W(5000);await pg.shot('h_'+n+'_revier');await pg.q('STUT.on=false;document.body.classList.remove("stOn");toggleMap(true)');await W(3000);await pg.shot('h_'+n+'_revierkarte');await pg.q('toggleMap(false)');
      await pg.q('TUT.on=false;paused=false');ok(await pg.q('(()=>{const e=document.getElementById("wdMini");return !!e&&e.offsetParent!==null})()'),n+': Kompass an der kleinen Karte (Revier)');
    }catch(e){ok(false,n+': '+e.message.split('\n')[0])}
    ok(!L.f.length,n+': keine 404 '+L.f.slice(0,5).join(' | '));ok(!pg.fehler().length,n+': keine Konsolenfehler '+pg.fehler().slice(0,4).join(' | '));await g.ctx.close()}
  // Startlast der Insel: alt gegen neu, frischer Browser
  const last={};for(const [n,pfad] of [['alt','alt/index.html'],['neu','index.html']]){
    const g=await H.neu(b,{w:1180,h:820,touch:true}),L={f:[],n:0,b:0,u:[]};horch(g,L);
    try{await H.oeffne(g.pg,pfad);
      if(n==='neu'){await H.bisWahl(g.pg,mail);await H.waehle(g.pg,'frei')}else{await g.pg.until('document.getElementById("kM")',600);await H.anmelden(g.pg,mail);await g.pg.until(H.BEREIT,900)}
      await W(15000);last[n]=L;console.log('       Insel '+n+': '+L.n+' Anfragen, '+(L.b/1e6).toFixed(1)+' MB')}catch(e){ok(false,n+': '+e.message.split('\n')[0])}await g.ctx.close()}
  if(last.alt&&last.neu){const neu=last.neu.u.filter(u=>!last.alt.u.includes(u));console.log('       nur neu geladen:',neu.join(' '));ok(!neu.some(u=>/models\/lodge/.test(u)),'Insel lädt nichts von der Lodge');ok(last.neu.b<last.alt.b+6e6,'Insel: höchstens 6 MB mehr als vorher ('+((last.neu.b-last.alt.b)/1e6).toFixed(1)+' MB)')}
  // Testordner aus diesem Stand (Kopie unter /tb/)
  const g=await H.neu(b,{w:1180,h:820,touch:true}),L={f:[],n:0,b:0,u:[]};horch(g,L);
  try{for(const [q,m] of [['','Insel'],['?revier=1','Revier']]){await g.pg.goto('http://localhost:8000/tb/test/index.html'+q);
      await g.pg.until('document.getElementById("tlmFrei")||(started&&SAVE.gateDone&&HS.ready)',900);await g.pg.q('(()=>{const e=document.getElementById(window.TL_REVIER?"tlmStory":"tlmFrei");e&&e.click()})()');
      await g.pg.until('started&&SAVE.gateDone'+(q?'&&REVIER.WELTB.fertig':'&&HS.ready&&GLBA.ready'),900);await W(5000);await g.pg.shot('h_test_'+m);ok(await g.pg.q('[...document.querySelectorAll("button")].some(b=>b.textContent.trim()==="Test")'),'Testordner '+m+': läuft, Knopf „Test“ da, Geld '+await g.pg.q('SH.money'))}
  }catch(e){ok(false,'Testordner: '+e.message.split('\n')[0])}
  ok(!L.f.length,'Testordner: keine 404 '+L.f.slice(0,5).join(' | '));ok(!g.pg.fehler().length,'Testordner: keine Konsolenfehler '+g.pg.fehler().slice(0,4).join(' | '));
  await b.close()})();
