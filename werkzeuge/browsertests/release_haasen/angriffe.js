// Gezielte Angriffe auf Spielstände (aus der unabhängigen Prüfung). Aufruf: node angriffe.js konflikt kabmelden …
const H=require('./h.js'),{W}=H;
const stand=m=>{const d=H.db(m);if(!d||!d.s||!Object.keys(d.s).length)return {};const s=d.s,a=s.modusAblage||{},o={};for(const k in a)o[k]=a[k].geld;o[s.spielmodus]=s.geld;return o};
// Gerät B direkt über die Server-Schnittstelle (gleiche Aufrufe wie das Spiel), ohne zweiten Browser
const KEY='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE';
const api=async(p,body,t)=>(await fetch('http://localhost:8787'+p,{method:'POST',headers:Object.assign({apikey:KEY,'Content-Type':'application/json'},t?{Authorization:'Bearer '+t}:{}),body:JSON.stringify(body)})).json();
async function geraetB(mail,aendern){const a=await api('/auth/v1/token?grant_type=password',{email:mail,password:'geheim123'}),r=await api('/rest/v1/rpc/treeline_konto_laden',{},a.access_token);
  const s=r.spielstand,t=Math.max(Date.now(),r.geaendert_ms+1);const teile={[s.spielmodus]:s};for(const k in s.modusAblage)teile[k]=s.modusAblage[k];aendern(teile,t);s.t=s.mk=t;s.v=Math.max(13,s.v||0);
  const q=await api('/rest/v1/rpc/treeline_konto_speichern',{p_spielstand:s,p_version:s.v,p_geaendert_ms:t},a.access_token);if(!q.ok)throw Error('B '+JSON.stringify(q))}
const spielt=(e,geld,t)=>{e.geld=geld;e.mt=t;e.t=t;e.mk=t};
const stopp=pg=>pg.q('window.__raf=requestAnimationFrame;window.requestAnimationFrame=()=>0');
const G=b=>H.neu(b,{w:480,h:300,touch:true});
const neuK=async p=>{const m=p+'_'+Date.now()%1e7+'@test.de';await H.signup(m);return m};
const aus=c=>c.route('http://localhost:8787/**',r=>r.abort()),an=c=>c.unroute('http://localhost:8787/**');
const geld=async(pg,n)=>{await pg.q(`SH.money=${n};shopSave();saveNow("p",true)`);await W(3000)};
let fehler=0;const soll=(ok,text,ist)=>{console.log((ok?'OK   ':'FEHLT ')+text+(ist!==undefined?'  → '+JSON.stringify(ist):''));if(!ok)fehler++};
const T={};
// 1) Verworfener Stand darf nach dem Neuladen nicht wiederkommen
T.konflikt=async b=>{const m=await neuK('kf'),A=await G(b);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'revier');await A.pg.q('STUT.on=false');await geld(A.pg,1000);await H.sichern(A.pg);
  await aus(A.ctx);await geld(A.pg,3333);await geraetB(m,(x,t)=>spielt(x.revier,4444,t));await W(1500);await geld(A.pg,3334);await an(A.ctx);await geld(A.pg,3335);await W(6000);
  soll(stand(m).revier===4444,'online: der Server behält den Stand von Gerät B',stand(m));
  soll(await A.pg.q('!!document.getElementById("modusZu")'),'der Hinweis bleibt stehen');await A.pg.shot('modus_gesperrt');
  for(const n of [1,2]){await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'revier');await W(10000);const g=await A.pg.q('SH.money');
    soll(g===4444&&stand(m).revier===4444,'Neuladen '+n+': Stand von B, auch auf dem Server',{geraet:g,server:stand(m)})}
  await A.ctx.close()};
// 2) Konflikt im Revier: die ohne Internet gespielte Freie Jagd geht trotzdem hoch, auch wenn man sich dann abmeldet
T.kabmelden=async b=>{const m=await neuK('ka'),A=await G(b);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'revier');await H.sichern(A.pg);await H.wechsle(A.pg,'frei');await geld(A.pg,1000);await H.sichern(A.pg);
  await aus(A.ctx);await geld(A.pg,5000);await H.wechsle(A.pg,'revier');await geld(A.pg,6000);await geraetB(m,(x,t)=>spielt(x.revier,4444,t));
  await an(A.ctx);await geld(A.pg,6001);await W(8000);
  soll(stand(m).frei===5000&&stand(m).revier===4444,'online: Freie Jagd 5000 und Revier von B auf dem Server',stand(m));
  await A.pg.q('saveLogout()');await W(3000);soll(stand(m).frei===5000&&stand(m).revier===4444,'nach Abmelden unverändert',stand(m));await A.ctx.close()};
// 3) Abmelden lädt den letzten Stand hoch; ohne Internet bleibt er im Gerät
T.abmelden=async b=>{const m=await neuK('ab'),A=await G(b);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'frei');await geld(A.pg,1000);await H.sichern(A.pg);
  await A.pg.q('SH.money=7777;shopSave()');const u=await A.pg.q('saveLogout()');await W(2000);
  soll(u===false&&stand(m).frei===7777,'online abmelden: alles hochgeladen',{unsent:u,server:stand(m)});
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'frei');await aus(A.ctx);await geld(A.pg,8888);const u2=await A.pg.q('saveLogout()');await an(A.ctx);
  soll(u2===true,'offline abmelden: als nicht hochgeladen gemeldet',u2);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'frei');await W(6000);const g=await A.pg.q('SH.money');soll(g===8888&&stand(m).frei===8888,'nächste Anmeldung: Stand da und hochgeladen',{geraet:g,server:stand(m)});await A.ctx.close()};
// 4) Zweites Konto auf demselben Gerät sieht nichts vom ersten (Abmelden aus dem Revier)
T.konten=async b=>{const m1=await neuK('k1'),m2=await neuK('k2'),A=await G(b);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m1);await H.waehle(A.pg,'frei');await A.pg.q('SH.money=55555;SH.vehicles=["truck"];shopSave()');await H.sichern(A.pg);
  await H.wechsle(A.pg,'revier');await H.sichern(A.pg);await A.pg.q('saveLogout()');
  const k=await A.pg.q('Object.keys(localStorage).filter(k=>/shop1|treeline-wp|treeline-zero|treeline-save:/.test(k))');soll(k.length===0,'keine Geräte-Schlüssel mit Spielstand mehr',k);
  await H.oeffne(A.pg);await A.pg.until('document.getElementById("kM")',600);await H.anmelden(A.pg,m2);
  await A.pg.until('document.getElementById("kNeu")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',600);
  soll(!(await A.pg.q('!!document.getElementById("kGer")')),'Konto 2 bekommt keinen Stand zum Übernehmen angeboten');await A.ctx.close()};
// 5) Zwei Tabs: nur der neueste spielt
T.tabs=async b=>{const m=await neuK('tb'),A=await G(b);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'story');await A.pg.q('STUT.on=false');await geld(A.pg,500);await H.sichern(A.pg);
  await stopp(A.pg);const P=await A.ctx.newPage();P.setDefaultNavigationTimeout(600000);P.q=e=>P.evaluate(e);P.until=async(e,t=300)=>{const t0=Date.now();while(Date.now()-t0<t*1000){try{if(await P.evaluate(`(()=>{try{return !!(${e})}catch(x){return false}})()`))return}catch(x){}await W(500)}throw Error('Zeit abgelaufen: '+e)};
  await H.oeffne(P);await H.bisWahl(P,m);await H.waehle(P,'frei');await P.q('SH.money=88888;SH.vehicles=["truck"];shopSave()');await H.sichern(P);await stopp(P);
  soll(await A.pg.q('!!document.getElementById("tabZu")'),'alter Tab zeigt den Hinweis');
  await A.pg.q('earn(100);saveNow("p",true)');await W(5000);soll(stand(m).story===500&&stand(m).frei===88888,'alter Tab speichert nichts, nichts vermischt',stand(m));
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'story');const z=await A.pg.q('({g:SH.money,v:SH.vehicles})');soll(z.g===500&&!z.v.length,'neu geladen: Story wie vorher',z);
  soll(await P.q('!!document.getElementById("tabZu")'),'jetzt ist der andere Tab der alte');await A.ctx.close()};
// 6) Noch offene alte Fassung speichert nach dem Update (Server mit supabase/treeline_release_v5.sql)
T.alt=async b=>{const m=await neuK('al'),X=await G(b);
  await X.pg.goto((process.env.ALT||'http://localhost:8000/alt/')+'index.html?server=http://localhost:8787');await H.anmelden(X.pg,m);await X.pg.until('document.getElementById("kNeu")&&/leer|erstellt/.test(document.getElementById("tlBox").innerText)',600);
  await X.pg.q('document.getElementById("kNeu").click()');await X.pg.until('document.getElementById("tlmFrei")',300);await X.pg.q('document.getElementById("tlmFrei").click()');await X.pg.until(H.BEREIT,900);await W(8000);await stopp(X.pg);
  await geraetB(m,(x,t)=>{const r=JSON.parse(JSON.stringify(x.frei));delete r.modusAblage;spielt(r,15000,t);r.spielmodus='story';x.frei.modusAblage=Object.assign(x.frei.modusAblage||{},{revier:r})});
  await geld(X.pg,24000);await W(6000);soll(stand(m).revier===15000,'alte Fassung überschreibt das Revier nicht',stand(m));await X.ctx.close()};
// 7) Weglegen kurz nach dem Abgleich: kein anderer Modus wird überschrieben
T.weglegen=async b=>{const m=await neuK('wl'),A=await G(b);
  await H.oeffne(A.pg);await H.bisWahl(A.pg,m);await H.waehle(A.pg,'frei');await geld(A.pg,1000);await H.sichern(A.pg);
  await H.wechsle(A.pg,'story');await A.pg.q('STUT.on=false');await geld(A.pg,2000);await H.sichern(A.pg);
  await geraetB(m,(x,t)=>spielt(x.frei,9999,t));
  await A.pg.q('SH.money=2002;shopSave();Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>"hidden"});document.dispatchEvent(new Event("visibilitychange"))');for(let i=0;i<60&&stand(m).story!==2002;i++)await W(1000);
  console.log('     Zustand:',await A.pg.q('JSON.stringify({p:SAVE.pending,u:SAVE.uploading,st:SAVE.status,g:SH.money,cur:SAVE.cur&&SAVE.cur.geld})'));
  soll(stand(m).story===2002&&stand(m).frei===9999,'Story hochgeladen, Freie Jagd vom anderen Gerät bleibt',stand(m));await A.ctx.close()};
(async()=>{const b=await H.start();for(const k of (process.argv.length>2?process.argv.slice(2):Object.keys(T))){console.log('== '+k);try{await T[k](b)}catch(e){console.log('FEHLT Abbruch: '+e.message.split('\n')[0]);fehler++}}await b.close();console.log(fehler?fehler+' Fehler':'alles OK')})();
