// Test a) und b): Konten mit alten Spielständen anmelden → alles da, Freie Jagd, keine Moduswahl, Upload als v5
// Aufruf: node konten.js <testmaterial.json> [mail …]   (vorher konten_anlegen.py)
const {W,neu,start,anmelden}=require('./h.js');const fs=require('fs'),cp=require('child_process');
const T=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).staende;
const db=mail=>JSON.parse(cp.execFileSync('psql',['-X','-At','-h','/tmp','-p','5433','-U','postgres','-c',
  `select json_build_object('version',k.version,'ms',k.geaendert_ms,'s',k.spielstand) from treeline_konten k join auth.users u on u.id=k.user_id where u.email='${mail}'`]).toString());
const LISTE=process.argv.slice(3).length?process.argv.slice(3):['konto1@test.de','konto2@test.de','konto3@test.de','konto4@test.de','konto5@test.de'];
const zahl=x=>x==null?'–':x;
(async()=>{const b=await start();const erg=[];
for(const mail of LISTE){
  const vor=db(mail);const alt=vor.s;
  const {ctx,pg}=await neu(b);
  await pg.goto('http://localhost:8000/index.html?server=http://localhost:8787');
  await anmelden(pg,mail);
  // Moduswahl darf nie erscheinen
  let wahl=false;const t0=Date.now();
  while(Date.now()-t0<240000){const s=await pg.q('({w:!!document.getElementById("tlmFrei"),ok:typeof started!=="undefined"&&started&&SAVE.gateDone})');if(s.w)wahl=true;if(s.ok)break;await W(500)}
  await W(4000);
  const name=mail.split('@')[0];
  // „Was ist neu“ oder andere Fenster schließen, dann Bild
  await pg.q('(()=>{const n=document.getElementById("tlNewsOk");if(n&&document.getElementById("tlNews").classList.contains("on"))n.click()})()');await W(800);
  await pg.shot('a_'+name+'_spiel');
  const im=await pg.q(`(()=>({modus:TLMODUS.modus,neu:TLMODUS.neu,geld:SH.money,punkte:score,punkteGesamt:SAVE.ptsAlt+score,tag:SAVE.tag,
    waffen:SH.weapons.join('+'),glaeser:SH.glasses.join('+'),fernglas:SH.binos.join('+'),aktiv:SH.bino,fit:JSON.stringify(SH.fit.r308||{}),
    nullung:JSON.stringify(typeof ZERO_BY!=='undefined'?ZERO_BY:{}),quad:JSON.stringify(ls.json('treeline-quad')),wegpunkte:WP.length+'/'+wpN,
    strecke:SAVE.streckeAlt.length+report.filter(r=>!r.pend).length,uhrzeit:+dayT.toFixed(3),uhrMin:Math.round(TD.min),karte:cfg.map,schuesse:SAVE.shots,
    lv:document.getElementById('tlmLv')?getComputedStyle(document.getElementById('tlmLv')).display:'-',testKnopf:!!document.getElementById('tlmTestBtn')||!!document.getElementById('tlmXpBtn')}))()`);
  // Speichern erzwingen und auf den Upload warten
  await pg.q('saveNow("test",true)');
  try{await pg.until('!SAVE.pending&&SAVE.status==="ok"',60)}catch(e){}
  const st=await pg.q('SAVE.status');
  await W(1000);const nach=db(mail);const n=nach.s;
  const zeile={konto:name,vorher_v:alt.v,modus:im.modus,moduswahl:wahl,status:st,
    geld:[alt.geld,im.geld,n.geld],punkte:[alt.punkte,im.punkte,n.punkte],gesamt:[alt.punkteGesamt,im.punkteGesamt,n.punkteGesamt],tag:[alt.tag,im.tag,n.tag],
    strecke:[alt.strecke.length,im.strecke,n.strecke.length],fernglas:[alt.ausruestung.binos.join('+'),im.fernglas,n.ausruestung.binos.join('+')],
    aktiv:[alt.ausruestung.bino,im.aktiv,n.ausruestung.bino],waffen:[alt.ausruestung.weapons.join('+'),im.waffen,n.ausruestung.weapons.join('+')],
    nullung:[JSON.stringify(alt.nullung),im.nullung,JSON.stringify(n.nullung)],uhrMin:[alt.uhrzeitMin,im.uhrMin,n.uhrzeitMin],uhrzeit:[alt.uhrzeit,im.uhrzeit,n.uhrzeit],
    karte:[alt.modus,im.karte,n.modus],schuesse:[alt.schuesse.gesamt,im.schuesse,n.schuesse.gesamt],wp:[alt.wegpunkte.n,im.wegpunkte,n.wegpunkte.n],
    fit_alt:JSON.stringify(alt.ausruestung.fit.r308),fit_neu:JSON.stringify(n.ausruestung.fit.r308),
    negUsd:(alt.strecke.filter(r=>r.usd<0).map(r=>r.usd).join(','))+' → '+(n.strecke.filter(r=>r.usd<0).map(r=>r.usd).join(',')),
    server_v:[vor.version,nach.version],v_im_stand:n.v,spielmodus:n.spielmodus,story:n.story,ms:[vor.ms,nach.ms],testKnopf:im.testKnopf,lvAnzeige:im.lv,
    vehicles:JSON.stringify(n.ausruestung.vehicles),wildkammer:JSON.stringify(n.wildkammer).slice(0,60)};
  erg.push(zeile);console.log(JSON.stringify(zeile));
  const f=pg.fehler();if(f.length)console.log('Fehler im Browser:',f.slice(0,8).join(' | '));
  await ctx.close();
}
fs.writeFileSync('/var/tmp/tlpg/konten_ergebnis.json',JSON.stringify(erg,null,1));
await b.close()})();
