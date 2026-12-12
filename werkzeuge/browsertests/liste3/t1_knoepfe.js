// Liste 3, Punkte 1–3: Start-Layout (nur Schuss, ZF, Glas, Atem, Ducken), Tutorial-Hinweis, Frage beim Kauf
const {W,spiel,lodge,sichtbar}=require('./l.js');
const VP=JSON.parse(process.env.VP||'{"touch":true}'),TAG=process.env.TAG||'';
const IDS=['fire','zoom','glass','breath','stance','call','prone','stick','schBtn','lampBtn','bauBtn'];
(async()=>{const {b,pg}=await spiel(VP);try{
 await lodge(pg,['quad']);await pg.q(`document.body.classList.remove('pc')`);await W(500);
 const zeig=async t=>{const o={};for(const id of IDS)o[id]=await pg.q(sichtbar(id));console.log(t,JSON.stringify(o))};
 await zeig('alter Spieler (kein knAus):');
 // neuer Spieler
 await pg.q(`(()=>{const m=TLMODUS.modus;saveBegin(null,'neu');TLMODUS.modus=m||'frei';TLMODUS.neu=false})()`);await W(800);
 console.log('knAus:',await pg.q('JSON.stringify(cfg.knAus)'),'knHatte:',await pg.q('JSON.stringify(cfg.knHatte)'));
 await zeig('neuer Spieler:');
 await W(1500);console.log('Tipp Freie Jagd:',await pg.q('cfg.knTipp'));
 await pg.shot('t1_start'+TAG);
 // Lampe kaufen → Frage
 await pg.q(`(()=>{shopLoad();SH.extras=(SH.extras||[]).concat('lampe');shopSave();try{applyShop()}catch(e){}})()`);
 await pg.until(`document.getElementById('knFrage')&&document.getElementById('knFrage').style.display==='block'`,30);
 console.log('Frage:',await pg.q(`document.getElementById('knFrage').innerText.replace(/\\n/g,' | ')`));
 await pg.shot('t1_frage'+TAG);
 await pg.q(`document.querySelector('#knFrage button.ok').click()`);await W(800);
 console.log('Lampe nach Einblenden:',await pg.q(sichtbar('lampBtn')),'knAus:',await pg.q('JSON.stringify(cfg.knAus)'));
 // Bauplan kaufen → Frage → Nein
 await pg.q(`BAU.apply({plaene:['schale'],holz:0})`);
 await pg.until(`document.getElementById('knFrage').style.display==='block'`,30);
 console.log('Frage 2:',await pg.q(`document.getElementById('knFrage').innerText.replace(/\\n/g,' | ')`));
 await pg.q(`document.querySelector('#knFrage button:not(.ok)').click()`);await W(2500);
 console.log('Planen nach Nein:',await pg.q(sichtbar('bauBtn')),'nochmal gefragt:',await pg.q(`document.getElementById('knFrage').style.display`),'knHatte:',await pg.q('JSON.stringify(cfg.knHatte)'));
 // Editor zeigt ausgeblendete Knöpfe als „aus“
 await pg.q('STEU.editorAuf()');await W(800);
 console.log('Editor aus:',await pg.q(`STEU.ED.list.filter(k=>!k.v).map(k=>k.id).join(',')`));await pg.shot('t1_editor'+TAG);
 await pg.q('STEU.editorZu(false)');await W(500);
 // Einstellung reist im Spielstand mit
 console.log('Spielstand:',await pg.q(`(()=>{const s=saveCollect();return s.v+' knAus '+JSON.stringify(s.einstellungen.knAus)+' knHatte '+JSON.stringify(s.einstellungen.knHatte)})()`));
 // Tutorial-Schritt
 console.log('Tutorial:',await pg.q(`(()=>{const i=STUT_STEPS.findIndex(s=>s.id==='knoepfe');return i+' von '+STUT_STEPS.length+', danach '+STUT_STEPS[i+1].id+' · '+STUT_STEPS[i].t})()`));
 console.log('Fehler:',(pg.err||[]).join(' | ')||'keine');
}catch(e){console.log('ABBRUCH',e.message)}await b.close()})();
