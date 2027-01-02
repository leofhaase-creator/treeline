'use strict';
// ===================== Anmelde-Fenster (Spielercode + PIN), Spielstand in den Einstellungen, „Was ist neu“ =====================
// Erscheint nach dem Ladebild, bevor man auf der Insel steht. „Angemeldet bleiben“ überspringt das Fenster beim nächsten Mal.

// ---------- Was ist neu (neueste Fassung oben; v muss bei jedem Update neu sein) ----------
const TL_NEWS=[
  // Update Januar 2027
  {v:'2027-01-02',titel:'Handy, Kleidung und Wildkameras',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Neu: dein Handy (Knopf „Rucksack“, Laptop: I) mit Windkarte, Wetter, Jagdzeiten, Anrufen beim Förster (im Revier auch beim Bauern) und Kamera mit Galerie und Foto-Aufgaben.',
    'Bestellen per Handy: Lieferort auf der Karte antippen, zu Beginn des nächsten Monats liegt die Ware dort.',
    'Kleiderschrank in der Jagdhütte und in der großen Lodge: Kleidung wirkt auf Tarnung, Lautstärke und Wärme.',
    'Wildkameras: im Laden unter Extras kaufen (in Story und Revier erst erforschen), an einen Baum hängen und Bilder vom Wild aus deinem Revier ansehen.',
    'Locken: Reh, Rotwild, Damwild und Fuchs, die Wirkung hängt vom Monat ab. „Rucksack“, „Haltung“ und „Locken“ sind jetzt runde Knöpfe.',
    'Jeder Monat hat sein eigenes Wetter mit Temperatur und Nebel, im Winter auch Schnee. Im Dunkeln gehen die Scheinwerfer deines Fahrzeugs von selbst an.',
    'Schwarzer Bildschirm: Geht die Grafik verloren, fängt das Spiel das jetzt ab und stellt das Bild wieder her.']},
  // Release 26.12.2026
  {v:'2026-12-26',titel:'Revier Haasenbrück',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Neu: Revier Haasenbrück – ein eigenes Revier mit sieben Flächen, Feldern, Moor und Ort. Dort fangen alle neu an, mit Tutorial. Geld, Level und Fahrzeuge zählen je Modus getrennt.',
    'Nach dem Öffnen wählst du: Revier Haasenbrück, Freie Jagd oder Story.',
    'Im Revier: Werkstoffhof mit Kasse, eigenes Schlachthaus und eine große Jagdlodge für deine Trophäen aus allen Modi.',
    'Auf der Insel: neue begehbare Jagdhütte und neues Schlachthaus, Aufbrechen in sieben Schritten.',
    'Der Wind wechselt seltener und steht auf den Sitzen meistens gut. Ein kleiner Kompass an der Karte zeigt, woher er kommt.',
    'Gib deinen Hochsitzen eigene Namen. Präparieren lassen sich jetzt alle Wildarten.',
    'Alte Anschüsse verschwinden mit der Zeit, Schnee fällt nicht mehr durch Dächer, gezählt wird in Monaten.']},
  // Release 20.12.2026
  {v:'2026-12-20',titel:'Trophäen, Lodge-Alltag, Sterne und Marken',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Trophäen hängen auf einem Eichenschild wie im Foto: der Schädel flach, das Geweih ungebogen. An der Lodge-Wand hängt dein stärkster Hirsch, das Schild „Trophäen ansehen“ zeigt alle in groß.',
    'Stücke benennen: Im Fernglas „Benennen“ (Laptop: H) – Tierart und Nummer oder ein eigener Name. Benannte Tiere verschwinden nie aus dem Revier, nur durch deinen Schuss oder sehr hohes Alter.',
    'Sterne im Fernglas zeigen das Potenzial von Hirschen und Rehböcken. Wer die schwachen erlegt und die starken schont, bekommt stärkeren Nachwuchs.',
    'Lodge-Alltag: Haupt ansehen, Schlafen (1 Monat oder 1 Jahr), Aufbrechen ist Pflicht. Der Schuss ruckelt nicht mehr, Autofahren läuft ruhiger, der Fuchs läuft sauber.',
    'Auswertung: Bei „Fell: an“ sind keine Knochen und Muskeln mehr zu sehen, Knochen und Organe bleiben im Körper.']},
  // Wild & Trophäen 18.12.2026
  {v:'2026-12-18',titel:'Wild & Trophäen',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Trophäen hängen sauber: Geweih steht gerade auf dem Brett, der Schädel sitzt mittig, das Brett liegt flach an der Wand. Auch der Damhirsch lässt sich jetzt präparieren und aufhängen.',
    'Der Damhirsch bekommt CIC-Punkte und Medaille wie der Rothirsch (Spießer: keine Wertung). Die Auslage der Rothirsche streut jetzt deutlich – eng, normal, weit, sehr weit – und zählt in der CIC-Zeile „Krone · Auslage“.',
    'Es gibt weniger alte Hirsche (die meisten sind 1 bis 4 Jahre alt) und etwa 40 % mehr Schwarzwild.',
    'Auswertung: neuer Knopf „Haupt“ fliegt nah an Kopf und Geweih. In der Muskelansicht bleiben die Muskeln jetzt im Körper.']},
  // Release Geweihe 16.12.2026 (enthält die Jahreszeiten)
  {v:'2026-12-16',titel:'Neue Geweihe, Bast und Jahreszeiten',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Rehbock und Rothirsch tragen jetzt echt aussehende Geweihe nach 3D-Scans: vom Spießer bis zum Sechzehnender, jedes Stück ein bisschen anders – und der gleiche Bock bleibt von Jahr zu Jahr derselbe.',
    'Bast: Rothirsch, Damhirsch und Rehbock werfen ab und schieben neu. Das Geweih wächst von unten nach oben, ist erst weich und samtig, dann fegen die Tiere den Bast ab. Im Bast und ohne Geweih gibt es keine Trophäe.',
    'Alle Tiere haben jetzt feuchte Augen mit Glanzpunkt. Rehbock-Spießer und -Gabler werden nicht gewertet, präparieren kostet 300 $.',
    'Jeder Spieltag ist ein Monat: Schnee im Winter, buntes Laub im Herbst, es gelten die Jagdzeiten von Schleswig-Holstein (Einstellungen → Jagdzeiten).']},
  // Fahrzeuge 09.12.2026: Carry Pick-up und Truck
  {v:'2026-12-09',titel:'Neue Fahrzeuge: Carry Pick-up und Truck',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Im Laden unter „Fahrzeuge“: Carry Pick-up (30.000 $, bis 35 km/h, 5 Ladeplätze) und Truck (40.000 $, bis 55 km/h, 3 Ladeplätze). Im Story-Modus nach dem Quad im Forschungsbaum.',
    'Auf die Ladefläche passen Wild, Futtersäcke und die Bütt gemischt: je Platz 1 Stück, 1 Bütt oder 2 Säcke.',
    'Neuer Kamera-Knopf beim Fahren (PC: Taste V): Fahrersicht mit Lenkrad oder Blick von hinten – auch beim Quad. Aussteigen am PC mit E.',
    'Nach jedem Spielstart stehen alle deine Fahrzeuge ordentlich nebeneinander vor der Lodge.']},
  // Release Kirrung 08.12.2026 (alles seit dem Release „Mehr Wild, Verkaufen ohne Quad“)
  {v:'2026-12-08',titel:'Kirrung, Schlachthaus, Schultern und neue Einstellungen',punkte:[
    'Dein Spielstand bleibt komplett erhalten.',
    'Neues Schlachthaus östlich der Lodge. An der Palette dahinter bestellst du Futter: Schlachtreste (gratis), Mais, Rüben, Apfeltrester, Heu, Salzleckstein. Die Ware liegt dann auf der Palette.',
    'Säcke und die Bütt trägst du selbst (langsamer) oder fährst sie mit dem Quad – Futter und Wild passen gleichzeitig drauf (vorne und hinten).',
    'Kirrung vor Kanzel 1: Futter einfüllen lockt mehr und passendes Wild an, es frisst mit dem Kopf in der Schale. Neues Futter ersetzt das alte, Futter wird alt. Schlachtreste locken nachts viele Füchse.',
    'Fuchs: Geld gibt es nur, wenn du ihn im Schlachthaus abziehst (bis 260 $).',
    'Aufbrechen: Knopf beim erlegten Stück – das Wildbret hält dann länger.',
    'Schweiß leuchtet in Dämmerung und Nacht leicht rot, die Fährte führt bis zum Stück. Neuer Vorteil im Forschungsbaum: „Spuren lesen“ (3 Stufen).',
    'Nachts mehr Sauen, tagsüber mehr Reh-, Rot- und Damwild. Im Fernglas steht der Zustand des Stücks als Wort.',
    'Waffe schultern (Knopf „Schultern“): schneller laufen, 2 Sekunden zum Anschlagen.',
    'Einstellungen mit Reitern (Spiel, Grafik, Steuerung, Ton): Lautstärke, Bildschärfe, „Alle Anschüsse löschen“ und „Steuerung anpassen“ – Knöpfe verschieben, größer oder kleiner machen, ausblenden.']},
  // Release 12/2026: ein gemeinsamer Eintrag für alles seit dem 06.12. (fasst die Test-Einträge 07.12., 08.12. und 09.12. zusammen)
  {v:'2026-12-07',titel:'Großes Update: Story-Modus, Wildkammer, echte Geschosswirkung, Trophäen und Gläser in 3D',punkte:[
    'Dein Spielstand bleibt komplett erhalten: Geld, Ausrüstung, Strecke und Trophäen sind da – du jagst wie bisher in der Freien Jagd weiter.',
    'Neu: der Story-Modus (Einstellungen → Spielmodus). Er hat einen eigenen Spielstand, deine Freie Jagd bleibt erhalten. Du beginnst mit dem Jagdschein: Knöpfe auf der Kanzel, Ricke und Kitz richtig ansprechen, Nachsuche, Weg zur Lodge – am Ende gibt es die Urkunde.',
    'Im Story-Modus bringt jedes geborgene Stück Erfahrung (XP), saubere Kammerschüsse und weite Schüsse mehr. Mit jedem Level bekommst du Forschungspunkte. Tippe auf dein Level an der kleinen Karte: Im Forschungsbaum schaltest du Waffen, Gläser, Taschenlampe, Quad, Wärmebild und kleine Vorteile frei. Am Schießstand darfst du trotzdem alles kostenlos ausprobieren.',
    'Jedes Stück hat jetzt Organe und ein ganzes Skelett. Die Kugel fliegt wirklich durch das Stück: Sie pilzt auf, gibt Splitter ab und wird an Knochen abgelenkt – auch schräge Schüsse und Schüsse vom Hochsitz zählen genau. Kleine Kaliber bleiben in starken Stücken eher stecken (Steckschuss), .222 Rem öfter.',
    'Röntgen-Auswertung mit Organen, Knochen, Wundkanal und Splittern sowie allen Schuss-Infos (Entfernung, Winkel, Energie, Ausschuss, Aufpilzung). Neuer Knopf „Muskeln“ zeigt die Teilstücke und was zerschossen ist.',
    'Wildbret nach Teilstücken (Rücken, Keulen, Blätter …): Der Erlös ist die Summe der Teilstücke. Ein Keulenschuss kostet viel Geld, ein sauberer Kammerschuss kaum etwas.',
    'Bergen wie in echt: Reh, Fuchs und Frischling trägst du selbst (langsamer, Puls steigt). Rotwild und Sauen ab Überläufer gehen aufs Quad – ohne Quad bringt sie der Wildhändler in die Wildkammer (25 % Abzug). Das Quad trägt hinten 1 großes oder 2 kleine Stücke und vorne 1 weiteres.',
    'Neu neben der Lodge: die Wildkammer mit 4 Haken und Kühlung. Ungekühlt verliert das Wildbret an Wert. Zerwirken braucht Zeit, zerwirkt bekommst du etwa das Doppelte. Verkaufen geht in jeder Stufe, auch gleich im Revier.',
    'Der Rothirsch trägt jetzt ein echtes Geweih in 7 Stufen. Die Auswertung zeigt Enden, CIC-Punkte und Medaille. Für 800 $ lässt du die Trophäe präparieren – sie hängt dann an der Trophäenwand in der Lodge.',
    'Zielfernrohre, Ferngläser, Wärmebild-Fernglas, Taschenlampe und Schalldämpfer im Laden als 3D-Modell. Antippen: ansehen und durchschauen. Auf der Waffe und im Anschlag sitzt genau das gewählte Glas.',
    'Auf der großen Karte gibt es „Wegpunkt hierher“ – tippe auf die Lodge oder eine Kanzel. Am Laptop: G setzt einen Wegpunkt, Z ändert die Fleck-Entfernung.']},
  {v:'2026-12-06',titel:'Tag und Nacht, Taschenlampe, Schießstand, zwei Waffen',punkte:[
    'Der Tag läuft jetzt durch: Abend, Nacht, Morgendämmerung, Tag. Oben links siehst du, welcher Tag es ist. Das Wild verteilt sich je nach Tageszeit anders.',
    'Schlafen: Am Bett stellst du die Aufwachzeit mit einem Regler ein – bis 24 Stunden später, immer 50 $.',
    'Neu im Waffenschrank unter „Zubehör“: Taschenlampe für die Nachsuche. Schweiß leuchtet im Licht auf – aber das Wild sieht dich auch früher.',
    'Schießstand: Treffer sitzen genau wie auf der Jagd. Mit „Türme“ kannst du deine Waffe selbst einschießen und festlegen. Mit „Entdecken“ probierst du jede Waffe, jedes Glas und das Wärmebild kostenlos aus.',
    'Wärmebild-Test am Schießstand: ein Fuchs auf 25 bis 400 m, Tag oder Nacht.',
    'Zwei Waffen: Im Waffenschrank unter „Ausrüsten“ eine Zweitwaffe wählen, im Spiel mit dem Knopf neben den Patronen wechseln (Laptop: 1 und 2).']},
  {v:'2026-12-05',titel:'Neue Adresse und Anmeldung mit Mail',punkte:[
    'Neu: Du meldest dich mit Mail und Passwort an. Dein Spielstand liegt dann sicher im Konto und ist auf jedem Gerät da.',
    'Das Spiel hat einen neuen festen Link – bitte nur noch diesen benutzen und als Lesezeichen speichern.',
    'Tipp fürs iPad: In Safari „Teilen → Zum Home-Bildschirm“, dann startet Treeline wie eine App.',
    'Wenn du schon angemeldet bist und kein Internet hast, speichert das Spiel auf dem Gerät und lädt später hoch.',
    'Behoben: Nach dem Anmelden saß man auf einem alten Hochsitz fest – jetzt startest du wieder vor der Lodge.']},
];
const TL_VERSION=TL_NEWS[0].v;

(()=>{try{
  const css=document.createElement('style');css.textContent=`
#tlGate{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;padding:18px;overflow:auto;background:#0b0907;font-family:'Barlow Condensed',sans-serif;color:#fff6ea}
#tlGate::before{content:'';position:fixed;inset:-30px;background:url(img/load.jpg) center/cover;filter:blur(22px) brightness(.38)}
#tlGate.on{display:flex}
.tlBox{position:relative;width:min(460px,100%);max-height:calc(100vh - 24px);overflow:auto;padding:22px 22px 18px;border-radius:16px;background:rgba(12,14,12,.46);border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 40px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);text-align:left}
.tlBox h2{margin:0 0 4px;font-size:26px;font-weight:600;letter-spacing:.01em}
.tlBox p{margin:6px 0;font-size:16px;line-height:1.3;opacity:.86}
.tlBox .tlLogo{display:block;height:64px;margin:0 auto 10px}
.tlBig{display:flex;gap:10px;margin-top:14px}
.tlBig button{flex:1;min-height:74px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.07);color:#fff6ea;font:600 19px 'Barlow Condensed',sans-serif;cursor:pointer}
.tlBig button small{display:block;font-weight:400;font-size:13px;opacity:.7;margin-top:3px}
.tlBig button.pri{background:rgba(200,70,31,.55);border-color:rgba(255,255,255,.42)}
.tlRule{margin:10px 0;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);font-size:15px;line-height:1.35}
.tlRule b{color:#ffd9a8}.tlRule .ex{display:block;margin-top:6px;opacity:.85}.tlRule .ex code{font:600 17px ui-monospace,Menlo,monospace;letter-spacing:.06em;color:#fff}
.tlBox label{display:block;margin:12px 0 4px;font-size:14px;opacity:.75}
.tlIn{width:100%;box-sizing:border-box;height:52px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.35);color:#fff;font:600 24px ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;outline:none}
.tlIn:focus{border-color:rgba(255,217,168,.75)}
.tlIn.pin{-webkit-text-security:disc;letter-spacing:.5em}
.tlHint{min-height:20px;margin-top:6px;font-size:14px;color:#ffd9a8}.tlHint.bad{color:#ff8a6e}.tlHint.ok{color:#9fdc8c}
.tlChk{display:flex;align-items:center;gap:10px;margin:12px 0 0;font-size:15px;opacity:.9;cursor:pointer}
.tlChk input{width:22px;height:22px;accent-color:#c8461f}
.tlRow{display:flex;gap:10px;margin-top:16px}
.tlRow button{flex:1;min-height:50px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#fff6ea;font:600 18px 'Barlow Condensed',sans-serif;cursor:pointer}
.tlRow button.pri{background:rgba(200,70,31,.6);border-color:rgba(255,255,255,.42)}
.tlRow button:disabled{opacity:.45}
.tlLink{display:block;margin:14px auto 0;background:none;border:0;color:#fff6ea;opacity:.6;font:400 14px 'Barlow Condensed',sans-serif;text-decoration:underline;cursor:pointer}
.tlSug{margin-top:8px;min-height:40px;padding:0 16px;border-radius:10px;border:1px solid rgba(255,217,168,.6);background:rgba(255,217,168,.12);color:#ffd9a8;font:600 17px 'Barlow Condensed',sans-serif;cursor:pointer}
#tlNews{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(0,0,0,.35);font-family:'Barlow Condensed',sans-serif;color:#fff6ea}
#tlNews.on{display:flex}
#tlNews ul{margin:8px 0 0;padding-left:20px;font-size:16px;line-height:1.35}#tlNews li{margin:4px 0}
#tlNews h3{margin:14px 0 0;font-size:15px;font-weight:500;opacity:.6}
#svBox{margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.1)}#svBox .sRow{flex-wrap:wrap}#svState{font-size:15px;opacity:.85;margin:2px 0 8px}
`;document.head.appendChild(css);

  const gate=document.createElement('div');gate.id='tlGate';gate.innerHTML='<div class="tlBox" id="tlBox"></div>';document.body.appendChild(gate);
  const news=document.createElement('div');news.id='tlNews';news.innerHTML='<div class="tlBox" id="tlNewsBox"></div>';document.body.appendChild(news);

  // Einstellungen: Abschnitt „Spielstand“
  const sp=document.querySelector('#settings .sp');
  if(sp){const box=document.createElement('div');box.id='svBox';
    box.innerHTML='<h3>Spielstand</h3><div id="svState"></div><div class="sRow"><button class="sec" id="svNow">Jetzt speichern</button><button class="sec" id="svIn">Mit Code anmelden</button><button class="sec" id="svOut">Abmelden</button><button class="sec" id="svNews">Was ist neu</button></div>';
    const tr=document.getElementById('sTravel');sp.insertBefore(box,tr?tr.nextSibling:sp.firstChild);
    document.getElementById('svNow').addEventListener('click',()=>{saveNow('knopf',true);saveStatusRender();msg('Spielstand gespeichert',1.8)});
    document.getElementById('svOut').addEventListener('click',()=>tlConfirmLogout());
    document.getElementById('svIn').addEventListener('click',()=>{document.getElementById('settings').style.display='none';draft=null;tlGateOpen(true)});
    document.getElementById('svNews').addEventListener('click',()=>tlNewsOpen(true));
  }
}catch(e){console.warn('Anmelde-Fenster:',e&&e.message)}})();
{const _rs=renderSettings;renderSettings=function(){const r=_rs.apply(this,arguments);try{saveStatusRender()}catch(e){}return r}}

// ---------- Fenster-Bausteine ----------
const tlEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tl$=id=>document.getElementById(id);
let TL_LATE=false;   // true = Anmeldung aus den Einstellungen (Spiel läuft schon)
function tlShow(html){tl$('tlBox').className='tlBox';tl$('tlBox').innerHTML=html;tl$('tlGate').classList.add('on');paused=true}
function tlHide(){tl$('tlGate').classList.remove('on')}
function tlBusy(btn,on,txt){if(!btn)return;btn.disabled=on;if(txt)btn.textContent=txt}
const RULE_HTML='<div class="tlRule">So baust du deinen Code:<br>'+
  '<b>1.</b> erste zwei Buchstaben vom Vornamen deiner Mutter<br><b>2.</b> Tag deines Geburtstags, zweistellig<br><b>3.</b> letzter Buchstabe deines Vornamens'+
  '<span class="ex">Beispiel: Mutter <b>Sa</b>bine, Geburtstag <b>07</b>.05., Leopol<b>d</b> → <code>SA07D</code></span></div>';
function tlCodeInput(id,val){return '<input class="tlIn" id="'+id+'" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SA07D" value="'+tlEsc(val||'')+'">'}
function tlPinInput(id){return '<input class="tlIn pin" id="'+id+'" maxlength="4" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="····">'}
const tlPinOk=p=>/^\d{4}$/.test(p);
function tlUpper(el){el.addEventListener('input',()=>{const p=el.selectionStart;el.value=codeClean(el.value).replace(/[^A-ZÄÖÜ0-9]/g,'');try{el.setSelectionRange(p,p)}catch(e){}})}
function tlDigits(el){el.addEventListener('input',()=>{el.value=el.value.replace(/\D/g,'').slice(0,4)})}

// ---------- 1) Auswahl ----------
function tlGateOpen(late){
  TL_LATE=!!late;
  tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Spielstand</h2><p>Mit deinem Spielercode spielst du auf jedem Gerät weiter.</p>'+
    '<div class="tlBig"><button id="tlHave">Ich habe einen Code<small>Code + PIN eingeben</small></button><button class="pri" id="tlNew">Code erstellen<small>dauert 1 Minute</small></button></div>'+
    '<button class="tlLink" id="tlGuest"'+(late?'':' style="display:none"')+'>Zurück zum Spiel</button>');
  tl$('tlHave').onclick=()=>tlHaveCode();tl$('tlNew').onclick=()=>tlCreate1();
  // Spielen ohne Anmeldung gibt es im echten Spiel nicht mehr (nur im Testordner, werkzeuge/testordner/testhilfen.js)
  tl$('tlGuest').onclick=()=>{if(late){tlHide();paused=false}};
}

// ---------- 2) Ich habe einen Code ----------
function tlHaveCode(pre){
  const last=pre||ls.get('treeline-zuletzt')||'';
  tlShow('<h2>Ich habe einen Code</h2><label>Spielercode</label>'+tlCodeInput('tlC',last)+'<label>PIN (4 Ziffern)</label>'+tlPinInput('tlP')+
    '<label class="tlChk"><input type="checkbox" id="tlRem" checked>Auf diesem Gerät angemeldet bleiben</label><div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button id="tlBack">Zurück</button><button class="pri" id="tlGo">Spielstand laden</button></div>');
  const c=tl$('tlC'),p=tl$('tlP'),h=tl$('tlH');tlUpper(c);tlDigits(p);(last?p:c).focus();
  const go=async()=>{
    const code=codeClean(c.value),pin=p.value,prob=codeProblem(code);
    if(prob){h.className='tlHint bad';h.textContent=prob;c.focus();return}
    if(!tlPinOk(pin)){h.className='tlHint bad';h.textContent='Die PIN hat 4 Ziffern';p.focus();return}
    tlBusy(tl$('tlGo'),true,'Lade…');h.className='tlHint';h.textContent='';
    let r;try{r=await saveLoginWithPin(code,pin)}catch(e){r={ok:false,fehler:svOffline(e)?'offline':'fehler'}}
    tlBusy(tl$('tlGo'),false,'Spielstand laden');
    if(r.ok){SAVE.remember=tl$('tlRem').checked;saveRememberLogin();tlFinish(r.from==='geraet'?'Willkommen zurück, '+SAVE.code+' – neuerer Stand von diesem Gerät wird hochgeladen':'Willkommen zurück, '+SAVE.code);return}
    h.className='tlHint bad';p.value='';p.focus();
    const f=r.fehler;
    h.textContent=f==='pin'?'PIN falsch – noch '+r.rest+(r.rest===1?' Versuch':' Versuche')+', dann 10 Minuten Pause':
      f==='gesperrt'?'Zu oft falsch – Code für '+Math.ceil((r.sekunden||600)/60)+' Minuten gesperrt':
      f==='unbekannt'?'Diesen Code gibt es nicht. Tippfehler? Sonst „Code erstellen“.':
      f==='offline'?'Keine Verbindung zum Server. Zum Anmelden braucht es einmal Internet.':'Das hat nicht geklappt ('+(f||'Fehler')+'). Bitte nochmal versuchen.';
  };
  tl$('tlGo').onclick=go;p.addEventListener('keydown',e=>{if(e.key==='Enter')go()});c.addEventListener('keydown',e=>{if(e.key==='Enter')p.focus()});
  tl$('tlBack').onclick=()=>tlGateOpen(TL_LATE);
}

// ---------- 3) Code erstellen: Regel + Code ----------
function tlCreate1(val){
  tlShow('<h2>Code erstellen</h2>'+RULE_HTML+'<p style="font-size:14px">Tippe nur den fertigen Code ein. Den Namen deiner Mutter fragt das Spiel nie ab.</p>'+
    '<label>Dein Spielercode</label>'+tlCodeInput('tlC',val)+'<div class="tlHint" id="tlH"></div>'+
    '<div class="tlRow"><button id="tlBack">Zurück</button><button class="pri" id="tlGo">Weiter</button></div>');
  const c=tl$('tlC'),h=tl$('tlH');tlUpper(c);c.focus();
  const live=()=>{const v=codeClean(c.value);if(v.length<5){h.className='tlHint';h.textContent=v?'':'';return}const p=codeProblem(v);h.className='tlHint '+(p?'bad':'ok');h.textContent=p||'Passt: '+v};
  c.addEventListener('input',live);live();
  const go=()=>{const v=codeClean(c.value),p=codeProblem(v);if(p){h.className='tlHint bad';h.textContent=p;return}tlCreate2(v)};
  tl$('tlGo').onclick=go;c.addEventListener('keydown',e=>{if(e.key==='Enter')go()});tl$('tlBack').onclick=()=>tlGateOpen(TL_LATE);
}
// ---------- 4) Code erstellen: PIN zweimal ----------
function tlCreate2(code){
  const old=saveHasLegacy();
  tlShow('<h2>PIN für '+tlEsc(code)+'</h2><p>Denk dir 4 Ziffern aus und merk sie dir gut.</p><label>PIN</label>'+tlPinInput('tlP1')+'<label>PIN wiederholen</label>'+tlPinInput('tlP2')+
    (old?'<label class="tlChk"><input type="checkbox" id="tlTake" checked>Bisherigen Spielstand von diesem Gerät übernehmen</label>':'')+
    '<label class="tlChk"><input type="checkbox" id="tlRem" checked>Auf diesem Gerät angemeldet bleiben</label><div class="tlHint" id="tlH"></div><div id="tlSugBox"></div>'+
    '<div class="tlRow"><button id="tlBack">Zurück</button><button class="pri" id="tlGo">Code erstellen</button></div>');
  const p1=tl$('tlP1'),p2=tl$('tlP2'),h=tl$('tlH');tlDigits(p1);tlDigits(p2);p1.focus();
  p1.addEventListener('input',()=>{if(p1.value.length===4)p2.focus()});
  const go=async()=>{
    if(!tlPinOk(p1.value)){h.className='tlHint bad';h.textContent='Die PIN hat genau 4 Ziffern';p1.focus();return}
    if(p1.value!==p2.value){h.className='tlHint bad';h.textContent='Die beiden PINs sind verschieden';p2.value='';p2.focus();return}
    tlBusy(tl$('tlGo'),true,'Erstelle…');h.className='tlHint';h.textContent='';tl$('tlSugBox').textContent='';
    let r;try{r=await saveCreate(code,p1.value,!!(tl$('tlTake')&&tl$('tlTake').checked))}catch(e){r={ok:false,fehler:svOffline(e)?'offline':'fehler'}}
    tlBusy(tl$('tlGo'),false,'Code erstellen');
    if(r.ok){SAVE.remember=tl$('tlRem').checked;saveRememberLogin();tlDone(code,p1.value.length);return}
    h.className='tlHint bad';
    if(r.fehler==='vergeben'){
      h.textContent='Den Code '+code+' hat schon jemand. Hänge eine Zahl an'+(r.vorschlag?', z. B. '+r.vorschlag:'')+'.';
      if(r.vorschlag){const b=document.createElement('button');b.className='tlSug';b.textContent=r.vorschlag+' nehmen';b.onclick=()=>{code=r.vorschlag;tl$('tlBox').querySelector('h2').textContent='PIN für '+code;tl$('tlSugBox').textContent='';h.className='tlHint ok';h.textContent='Neuer Code: '+code+' – merk ihn dir!'};tl$('tlSugBox').appendChild(b)}
    }else h.textContent=r.fehler==='offline'?'Keine Verbindung zum Server. Zum Erstellen braucht es Internet – oder erst mal ohne Code spielen.':
      r.fehler==='format'?'Der Code passt nicht zur Regel.':'Das hat nicht geklappt ('+(r.fehler||'Fehler')+').';
  };
  tl$('tlGo').onclick=go;p2.addEventListener('keydown',e=>{if(e.key==='Enter')go()});tl$('tlBack').onclick=()=>tlCreate1(code);
}
function tlDone(code){
  tlShow('<h2>Fertig!</h2><p>Dein Spielercode:</p><div class="tlRule" style="text-align:center"><code style="font:700 34px ui-monospace,Menlo,monospace;letter-spacing:.12em">'+tlEsc(code)+'</code></div>'+
    '<p>Merk dir Code und PIN. Damit spielst du auf jedem Gerät weiter. Die PIN kann niemand nachschauen – auch nicht Leopold.</p><div class="tlRow"><button class="pri" id="tlGo">Los geht’s</button></div>');
  tl$('tlGo').onclick=()=>tlFinish('Spielercode '+code+' angelegt – Waidmannsheil!');
}

// ---------- Ende: Spiel starten ----------
function tlFinish(note){
  tlHide();SAVE.gateDone=true;
  if(TL_LATE){TL_LATE=false;paused=false;try{saveApplyAfterStart()}catch(e){console.warn(e)}saveNow('anmelden',true);if(note)msg(note,3.5);saveStatusRender();return}
  const a=SAVE.gateArgs&&SAVE.gateArgs[0]?SAVE.gateArgs:['insel'];SAVE.gateArgs=null;paused=false;
  startHunt.apply(null,a);
  if(note)setTimeout(()=>msg(note,3.5),300);
  setTimeout(()=>tlNewsOpen(false),900);
}

// ---------- Tor vor dem Spielstart ----------
{const _sh=startHunt;startHunt=function(){
  if(!SAVE.gateDone){SAVE.gateArgs=Array.from(arguments);tlGateStart();return}
  // saveApply schreibt cfg.map='insel', ohne die Welt neu zu bauen. Steht noch die alte Karte (z. B. „mittel“ = Ansitz ohne Abstieg),
  // würde startHunt nichts umbauen → man säße fest auf dem Hochsitz (Fehler 05.12.). Deshalb hier die gewünschte Karte wirklich laden.
  try{const want=arguments[0]||cfg.map;if(want&&MAPS[want]&&MP!==MAPS[want]){cfg.map=want;buildWorld(want);setupMode()}}catch(e){console.warn('Karte laden:',e&&e.message)}
  const r=_sh.apply(this,arguments);
  try{saveApplyAfterStart()}catch(e){console.warn('Spielstand nach Start:',e&&e.message)}
  setTimeout(()=>{saveNow('start',true)},1500);return r}}
async function tlGateStart(){
  if(tl$('tlGate').classList.contains('on'))return;
  const st=saveStoredLogin();
  if(st&&st.token){
    tlShow('<img class="tlLogo" src="img/logo.png" alt="Treeline"><h2>Spielstand '+tlEsc(st.code)+'</h2><p>Wird geladen…</p>');
    let r;try{r=await saveLoginWithToken(st)}catch(e){r={ok:false}}
    if(r.ok){tlFinish(r.from==='offline'?'Ohne Internet – du spielst mit dem Stand auf diesem Gerät weiter':'Willkommen zurück, '+SAVE.code);return}
    ls.del('treeline-login');ss.del('treeline-login');
    tlHaveCode(st.code);const h=tl$('tlH');if(h){h.className='tlHint bad';h.textContent='Bitte neu anmelden.'}
    return;
  }
  tlGateOpen(false);
}

// ---------- Abmelden ----------
function tlConfirmLogout(){
  document.getElementById('settings').style.display='none';draft=null;
  tlShow('<h2>Abmelden?</h2><p>Dein Spielstand wird vorher gespeichert. Danach startet das Spiel neu und fragt nach einem Code.</p>'+
    '<div class="tlRow"><button id="tlBack">Abbrechen</button><button class="pri" id="tlGo">Abmelden</button></div>');
  tl$('tlBack').onclick=()=>{tlHide();paused=false};
  tl$('tlGo').onclick=async()=>{tlBusy(tl$('tlGo'),true,'Speichere…');const unsent=await saveLogout();
    tlShow('<h2>Abgemeldet</h2><p>'+(unsent?'Ohne Internet konnte der letzte Stand nicht hochgeladen werden. Er bleibt auf diesem Gerät und wird beim nächsten Anmelden mit deinem Code hochgeladen.':'Alles gespeichert.')+'</p><p>Das Spiel startet neu…</p>');
    setTimeout(()=>{try{location.reload()}catch(e){}},unsent?3500:1200)};
}

// ---------- Was ist neu ----------
function tlNewsOpen(force){
  const seen=ls.get('treeline-neu');
  if(!force){if(seen===TL_VERSION)return;
    // ganz neue Spieler bekommen kein „Was ist neu“, nur wer das Spiel schon kannte
    if(!seen&&!SAVE.knewGame){ls.set('treeline-neu',TL_VERSION);return}}
  const list=force?TL_NEWS.slice(0,3):TL_NEWS.filter(n=>!seen||n.v>seen);if(!list.length)return;
  let h='<h2>Was ist neu</h2>';
  for(const n of list){h+='<h3>'+tlEsc(n.v.split('-').reverse().join('.'))+' · '+tlEsc(n.titel)+'</h3><ul>'+n.punkte.map(p=>'<li>'+tlEsc(p)+'</li>').join('')+'</ul>'}
  h+='<div class="tlRow"><button class="pri" id="tlNewsOk">Weiter</button></div>';
  tl$('tlNewsBox').innerHTML=h;tl$('tlNews').classList.add('on');paused=true;
  if(force)document.getElementById('settings').style.display='none';
  tl$('tlNewsOk').onclick=()=>{tl$('tlNews').classList.remove('on');ls.set('treeline-neu',TL_VERSION);paused=false}
}
// Wer hatte das Spiel schon vor diesem Update? (alte Schlüssel oder schon ein Spielstand)
// (wird ganz am Anfang von index.html ermittelt, bevor das Spiel selbst etwas speichert)
SAVE.knewGame=!!window.TL_KNEW;
