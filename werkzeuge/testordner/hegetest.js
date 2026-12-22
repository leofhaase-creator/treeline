'use strict';
// ===================== Hege-Test – NUR im Testordner test/ =====================
// Diese Datei liegt bewusst NICHT in js/. werkzeuge/testordner.sh kopiert sie nach test/js/ und lädt sie nur in test/index.html.
// Seit dem Sterne-Update gibt es das Markieren im echten Spiel (js/marken.js, MARKE: Knopf im Fernglas, „Meine Marken“ in den Einstellungen).
// Hier bleiben nur die Abkürzungen zum Prüfen – sie arbeiten mit den echten Marken:
//   • Keine Oberfläche mehr (Knopf „Hege“ entfernt am 22.12.2026), nur Funktionen für automatische Prüfungen: HEGE.naechsterMonat, jahr, leeren, neuFuellen, rufen, liste.
//   • „Herbeirufen“ holt das markierte Stück aus dem Bestand (id und seed) in die Nähe – es sei denn, es ist erlegt oder gestorben. Das verrät das echte Spiel nicht; hier im Test schon.
// Kein eigenes Markieren mehr (kein Knopf, kein Dialog, keine eigenen Marken, keine Ohrmarken, kein Taste-H-Test).
// Einziger globaler Name: HEGE.
if(!window.TL_TESTORDNER)throw new Error('hegetest.js gehört nur in den Testordner');

const HEGE=(()=>{
const jetzt=()=>typeof JL!=='undefined'?JL.abs():0;
const NAME=k=>(typeof KINDS!=='undefined'&&KINDS[k]&&KINDS[k].name)||k;

// ---------- Funktionen ----------
function naechsterMonat(){if(typeof JL==='undefined')return;JL.weiter();msg('Nächster Monat: '+JL.MON[JL.monat-1]+(JL.monat===1?' · Jahr '+JL.jahr:'')+' · Bestand: '+WB.anzahl+' Stücke',3.2)}
function leeren(){let n=0;for(let i=animals.length-1;i>=0;i--){const a=animals[i];if(a.state==='down'||a.wounded)continue;scene.remove(a.g);a.removed=true;animals.splice(i,1);n++}msg('Gebiet leer ('+n+' Stücke weg) – das Wild kommt neu aus dem Bestand',3)}
// Ein Jahr vorspulen (12 Monatswechsel: Altern, Verluste, Setzen) – benannte Stücke bleiben, bis sie über dem Höchstalter + WB.BENANNT_PLUS Jahre sind
function jahr(){if(typeof JL==='undefined')return;for(let i=0;i<12;i++)JL.weiter();msg('+ 1 Jahr: '+JL.MON[JL.monat-1]+' · Jahr '+JL.jahr+' · Bestand: '+WB.anzahl+' Stücke',3.2)}
// Neuer Bestand wie beim Start eines neuen Spiels (WB.start): alle Stücke werden neu gewürfelt – benannte Stücke legt marken.js danach wieder hinein
function neuFuellen(){const x=WB.anzahl;WB.start();leeren();msg('Bestand neu gefüllt ('+x+' → '+WB.anzahl+' Stücke) – benannte Stücke bleiben',3.4)}
// Markiertes Stück herbeirufen: wie eine Gruppe aus dem Bestand, nur mit diesem einen Stück (geht nur, wenn es lebt und nicht schon da ist)
function rufen(id,seed){const x=WB.stueck(id);if(!x||x.seed!==seed){msg('Dieses Stück gibt es nicht mehr (erlegt oder gestorben)',3);return}
  if(WB.imSpiel().has(x.id)){msg('Das Stück ist schon im Gebiet',2.4);return}
  if(typeof isIsle==='function'&&!isIsle()){msg('Nur auf der Insel',2.4);return}
  const L=[WB.kk(x,jetzt())];L.wbI=[x];let r=null;try{r=spawnGroup(L)}catch(e){console.warn('Hege',e)}
  if(!r){msg('Kein freier Platz zum Herbeirufen gefunden – nochmal versuchen',3);return}
  msg('Stück herbeigerufen',3)}
// Alle echten Marken mit ihrem Stand im Bestand (für Prüfungen)
function liste(){const M=typeof MARKE!=='undefined'?MARKE.alle():[],t=jetzt();return M.map(mk=>{const x=WB.stueck(mk.id),ok=!!x&&x.seed===mk.seed;return {nr:mk.nr,name:mk.name,id:mk.id,seed:mk.seed,da:ok,art:ok?NAME(WB.kk(x,t)):null,monate:ok?WB.alterM(x,t):null,imGebiet:ok&&WB.imSpiel().has(x.id)}})}

return {rufen,liste,leeren,naechsterMonat,jahr,neuFuellen};
})();
