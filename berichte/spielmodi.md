# Bericht: Spielmodi (Prompt 1 + 2) – Branch `feature/spielmodi`

> Prompt 2 (Jagdschein-Tutorial) steht unten im Abschnitt **„Prompt 2: Story-Start mit Jagdschein-Tutorial“**.

Test-Kanal: https://leofhaase-creator.github.io/treeline/test-modi/  (Gast, ohne Server, Schild „TEST MODI“, eigener Speicher `tlmodi:`)

## Was gebaut wurde

1. **Moduswahl** bei einem neuen Spielstand (Milchglas-Fenster im Anmelde-Tor): „Freie Jagd“ oder „Story-Modus“.
   - Wer das Spiel schon kennt (alter Spielstand, alte Browser-Schlüssel), landet ohne Frage in der **Freien Jagd** – wie bisher.
   - **Freie Jagd**: wie das Spiel jetzt, alles kaufbar, kein Tutorial (Tutorial-Schlüssel wird gesetzt).
   - **Story-Modus**: 3.000 $, .308, Glas 2–8×42. Danach startet das Jagdschein-Tutorial (Prompt 2, `js/storytut.js`; das Platzhalter-Fenster ist weg).
   - Jeder Modus hat einen **eigenen Spielstand**. Der gerade nicht gespielte liegt im Feld `modusAblage`. Wechsel in den **Einstellungen → Spielmodus** (Rückfrage, dann Neuladen). Geprüft: Geld, Level, Forschung bleiben je Modus erhalten.
2. **XP und Level** (nur Story), Level 1–20. XP gibt es beim **Bergen** (Insel: `collectAnimal`, sonst `harvest`), nie doppelt.
   - Grund-XP je Wildart: Kitz 30 · Frischling 30 · Fuchs 40 · Ricke 50 · Rehbock 60 · Überläufer 60 · Rotwildkalb 60 · Alttier 90 · Bache 90 · Keiler 120 · Rothirsch 150
   - Zuschläge: Kammer (Herz/Lunge/Blatt, erster Schuss) **+50 %**, sauber Haupt/Träger/Wirbel **+25 %**; Entfernung ab 100 m **+20 %**, ab 200 m **+40 %**, ab 300 m **+60 %**.
   - Fehlabschuss: **keine Strafe**, nur Grund-XP ohne Zuschläge. Krank geschossen und nachgesucht: Grund-XP.
   - Beispiele (geprüft): Hirsch Herz 230 m = 285 XP · Rehbock weidwund 80 m = 60 · Ricke (Fehlabschuss) = 50 · Fuchs Kopf 310 m = 74.
3. **Forschungsbaum** (nur Story) mit Ästen Waffen & Kaliber, Optik (Wärmebild spät), Ausrüstung (Taschenlampe früh, Zweitwaffe), Fahrzeuge (Quad spät), Wildverwertung (Schlachterei „kommt bald“), Können (kleine Vorteile). Jeder Knoten: Mindest-Level + Forschungspunkte (FP), Linien zeigen, worauf er aufbaut.
   - FP: **3 pro Level-Aufstieg**, +1 extra bei Level 5, 10, 15, 20 → 61 FP bei Level 20. Alle Knoten zusammen kosten 57 FP.
   - Vorteile: Ruhigere Hand I/II (Wackeln −15/−30 %), Ruhiger Puls I/II (sinkt 30/70 % schneller), Leiser gehen I/II (−15/−30 %).
   - Zweitwaffe: ohne Forschung keine Zweitwaffe im Spiel, im Laden „🔒 Zweitwaffe: erforschen ab Level 7“.
   - **Laden**: gesperrte Dinge zeigen „🔒 erforschen ab Level X“ (bzw. „kommt bald“) und sind nicht kaufbar (Waffen, Gläser, Ferngläser, Dämpfer, Munition, Zubehör, Fahrzeuge).
4. **Anzeige**: „Lv X“ + XP-Balken in der Ecke der kleinen Karte (leuchtet, wenn etwas erforscht werden kann). Antippen öffnet den Forschungsbaum (Milchglas, Wischen mit einem Finger, Zoomen mit zwei Fingern / Mausrad / Knöpfe + −, Knoten antippen → Karte mit „Erforschen“). Kurze Meldung „+XP“ und „Level X erreicht!“ neben der Karte.
5. **Test-Menü** (Knopf „Test“ unten links) nur wenn `window.TL_TESTKANAL==='modi'`: XP +100/+1000, Level setzen, FP +5, alles erforschen / zurücksetzen, Geld +10.000 $, Moduswahl neu, Spielstand zurücksetzen (löscht nur `tlmodi:`-Schlüssel). Im echten Spiel geprüft: kein Knopf, kein Menü.

### XP-Tabelle

| Level | ab XP | XP für diesen Aufstieg | FP gesamt |
|---|---|---|---|
| 1 | 0 | – | 0 |
| 2 | 120 | 120 | 3 |
| 3 | 260 | 140 | 6 |
| 4 | 420 | 160 | 9 |
| 5 | 610 | 190 | 13 |
| 6 | 830 | 220 | 16 |
| 7 | 1.090 | 260 | 19 |
| 8 | 1.400 | 310 | 22 |
| 9 | 1.760 | 360 | 25 |
| 10 | 2.180 | 420 | 29 |
| 11 | 2.670 | 490 | 32 |
| 12 | 3.250 | 580 | 35 |
| 13 | 3.920 | 670 | 38 |
| 14 | 4.710 | 790 | 41 |
| 15 | 5.630 | 920 | 45 |
| 16 | 6.710 | 1.080 | 48 |
| 17 | 7.970 | 1.260 | 51 |
| 18 | 9.450 | 1.480 | 54 |
| 19 | 11.180 | 1.730 | 57 |
| 20 | 13.210 | 2.030 | 61 |

Annahme: im Schnitt ca. 9 Stück pro Stunde à ca. 85 XP → Level 15 (Wärmebild-Fernglas, Quad) nach etwa 7 Stunden. Die Kurve hängt an **einer Zahl** (`120` in `js/modi.js`, Zeile mit `XP_AB`). Die echte Spielzeit im Story-Modus wird mitgezählt (`story.zeit`), damit man später nachjustieren kann.

### Forschungsknoten (Level · FP)

- Waffen & Kaliber: .222 (2·1), 6,5 Creedmoor (4·2), Kipplauf (3·1), .30-06 (6·2), 9,3×62 (9·3), .300 Win Mag (13·3), Bleifrei (3·1), Kupfer-Zerlegung (7·2), Dämpfer K-45 (5·1), OB-60 (8·2), HL-93 (10·2), HL-200 (11·2)
- Optik: 1–6×24 (2·1), Rotpunkt (3·1), Fernglas 12×50 (5·1), **Wärmebild-Fernglas (15·3)**, **Wärmebild-Zielfernrohr (16·3)**, 3–12×56 (4·1), 4–16×44 (6·2), 3–18×50 (12·3), 2–12×50 (8·2), 2,5–15×56 (10·2)
- Ausrüstung: **Taschenlampe (2·1)**, Zweitwaffe (7·2) · Fahrzeuge: **Quad (15·4)** · Wildverwertung: Schlachterei (8·2, kommt bald)
- Können: Ruhigere Hand I (3·1)/II (9·2), Ruhiger Puls I (4·1)/II (11·2), Leiser gehen I (2·1)/II (8·2)

## Geänderte / neue Dateien

- **neu** `js/modi.js` – alles zu Modi, XP, Forschung, Anzeige, Test-Menü
- **neu** `werkzeuge/testkanal.sh` – baut `test-modi/`
- **neu** `CLAUDE.md`, `berichte/spielmodi.md`, `berichte/bilder_spielmodi/*.jpg`, `werkzeuge/browsertests/spielmodi/*.js`
- `index.html` – lädt `js/modi.js` nach `js/konto.js`
- `js/save.js` – `SAVE_V` 3 → 4, Migration `SAVE_MIGR[3]`, `saveNormalize` für die neuen Felder; Server aus bei `TL_TESTKANAL`
- `js/konto.js` – Test-Kanal startet als Gast ohne Anmeldung (2 Stellen, wie beim Testordner)
- `js/ui.js` – `openShop` lädt im Test-Kanal `test-modi/shop.html`
- `shop.html` – Schloss im Laden (`TLP`, `LOCK`, `lockEl`, `buyBtnL`, CSS `.lock`), Zweitwaffe-Knopf gesperrt
- `test-modi/` – gebauter Test-Kanal

## Neue Spielstand-Felder (SAVE_V 4)

| Feld | Inhalt |
|---|---|
| `spielmodus` | `'frei'` oder `'story'` (Migration v3→v4: `'frei'`) |
| `story` | `{xp, fpExtra, erforscht:[Knoten-IDs], zeit (Sekunden Spielzeit), einstieg (alt, ungenutzt), tut (seit v5, siehe Prompt 2)}` oder `null` |
| `modusAblage` | `{frei?: Spielstand, story?: Spielstand}` – kompletter Stand des gerade nicht gespielten Modus (ohne eigene Ablage) |

Gäste (ohne Code) speichern diese drei Felder zusätzlich im Browser unter `treeline-modi`. Level und FP werden nicht gespeichert, sondern aus `xp` und `erforscht` berechnet.

## Neue globale Namen

`TLMODUS`, `TLPROG` (auch an `window` gehängt, weil der Laden im iframe darauf zugreift), Funktionen `TLMODUS_gast`, `TLMODUS_start`, `TLMODUS_nachStart`, `TLMODUS_wahl`, `TLMODUS_neuerStand`, `TLMODUS_wechsel`, `TLMODUS_wechselFrage`, `TLMODUS_xpStueck`, `TLMODUS_anzeige`, `TLMODUS_toast`, `TLMODUS_baum`, `TLMODUS_setzen`, `TLMODUS_zoom`, `TLMODUS_baumMalen`, `TLMODUS_karte`, `TLMODUS_wisch`, `TLMODUS_setRender`, `TLMODUS_testRender`, Objekt `TLMODUS_B`. Schalter `window.TL_TESTKANAL`. In `shop.html`: `TLP`, `LOCK`, `lockEl`, `buyBtnL`. Element-IDs/Klassen beginnen mit `tlm`. Vorher gesucht: keine Kollision.

Umhüllt (Wrapper) wurden: `saveCollect`, `saveApply`, `saveBegin`, `saveNow`, `tlFinish`, `collectAnimal`, `harvest`, `stanceSway`, `updatePirsch`, `swpPair`, `renderSettings`.

## Schnittstelle für spätere Teile

- `TLPROG.frei('schlachterei')` → `true`, wenn erforscht (in der Freien Jagd immer `true`; unbekannte Namen gelten als frei). Ebenso `'zweitwaffe'`, `'lampe'`, `'quad'`, `'waermebild'`, `'waermebild_zf'`.
- `TLPROG.knotenNeu({id:'tarnung', ast:'ausr', col:7, lv:6, fp:2, name:'Tarnung', text:'…', req:[…]})` hängt einen Knoten an.
- Schlachterei freigeben: im Knoten `schlachterei` `bald:true` entfernen.
- `TLPROG.vorteil('hand'|'puls'|'leise')`, `TLPROG.xpGeben(n, grund)`, `TLPROG.sperre(art, id)`, `TLPROG.level()`, `TLPROG.oeffnen()`.
- ~~`TLMODUS.storyEinstieg`~~ entfernt (Prompt 2) – Einstieg jetzt `STUT_start()`.

## Tests (Playwright + Chrome/SwiftShader, Skripte in `werkzeuge/browsertests/spielmodi/`)

- Neuer Spielstand → Moduswahl erscheint; Story → 3.000 $, .308, 2–8×42, Platzhalter-Fenster ✓
- Neu laden → Modus, XP, Forschung bleiben ✓
- XP-Berechnung (4 Fälle), echtes Bergen über `collectAnimal` (zweimal aufgerufen → nur einmal XP) ✓
- Level-Aufstieg → Meldung + FP ✓; Erforschen kostet FP, Voraussetzungen und Level werden geprüft ✓
- Laden: Schlösser in Waffen/Gläsern/Ferngläsern/Fahrzeugen ✓; Freie Jagd: keine Schlösser ✓
- Vorteile wirken (Wackeln 1,8 → 1,26 mit Hand II), Zweitwaffe gesperrt ✓
- Baum: Wischen und Mausrad-Zoom ✓
- Wechsel Story → Frei → Story: Geld und Level je Modus richtig, Ablage enthält den anderen Modus ✓
- Echtes Spiel (ohne Schalter): kein Test-Knopf ✓
- Bilder: `berichte/bilder_spielmodi/`

## Offene Punkte

- XP-Kurve ist geschätzt – nach echten Spielstunden mit `story.zeit` prüfen.
- ✓ Geklärt: Am Schießstand („Entdecken“) darf man im Story-Modus weiter alles kostenlos ausprobieren, auch Ungeforschtes. Kaufen geht erst nach dem Erforschen. (So ist es gebaut – nichts zu ändern.)
- ✓ Geklärt: Neue Zielfernrohre aus dem Hauptchat sortiert der Hauptchat beim Zusammenführen in den Ast „Optik“ ein. Hier wurde nichts geändert.
- Wenn man den Laden direkt (`shop.html` ohne Spiel) öffnet, gibt es keine Sperren.
- `werkzeuge/spielstand_test.py` (Server-Test) kennt die Moduswahl noch nicht: neue Codes bleiben dort an der Moduswahl hängen (der Test erwartet außerdem noch v2).
- Pinch-Zoom wurde mit der Maus geprüft, nicht mit echten Fingern – bitte am iPad ausprobieren.

## Mögliche Konflikte beim Zusammenführen

- `js/save.js`: `SAVE_V` und `SAVE_MIGR` – falls der Hauptchat inzwischen v4 vergeben hat, meine Migration als nächste Nummer einhängen.
- `shop.html`: die sechs `buyBtn(`-Aufrufe heißen jetzt `buyBtnL(LOCK(…),…`; Munitions-Knopf und Zweitwaffe-Knopf geändert. Neue Ladenartikel brauchen `buyBtnL` + einen Knoten, sonst sind sie im Story-Modus frei.
- Neue Waffen/Gläser aus dem Testordner (z. B. echte Zielfernrohre) haben noch keinen Forschungsknoten → im Story-Modus sofort kaufbar.
- `index.html`: zusätzliche Zeile `js/modi.js` nach `js/konto.js`.

## Vorschlag „Was ist neu“

- Neu: Zwei Spielmodi. **Freie Jagd** – alles offen wie bisher. **Story-Modus** – du startest klein mit der .308 und sammelst Erfahrung.
- Im Story-Modus bringt jedes geborgene Stück XP. Saubere Kammerschüsse und weite Schüsse bringen mehr. Mit jedem Level bekommst du Forschungspunkte.
- Tippe auf dein Level an der kleinen Karte: Im Forschungsbaum schaltest du Waffen, Gläser, Taschenlampe, Quad, Wärmebild und kleine Vorteile frei.
- Wechseln kannst du in den Einstellungen unter „Spielmodus“ – beide Spielstände bleiben erhalten.


---

# Prompt 2: Story-Start mit Jagdschein-Tutorial

## Was gebaut wurde

Wer den Story-Modus wählt, startet direkt mit dem **Jagdschein**. Das Tutorial ist Pflicht, hat keinen Überspringen-Knopf und läuft nur im Story-Modus (Freie Jagd: nie). Jeder Schritt wartet, bis man ihn wirklich gemacht hat. Eine Hinweisblase (Milchglas) mit „Schritt X von 38“ zeigt mit Pfeil auf den richtigen Knopf, dazu ein pulsierender oranger Ring um den Knopf. Am Laptop stehen in der Blase die Tasten statt „Tippe…“. Geschaffte Schritte bekommen kurz ein grünes ✓.

1. **Kanzel Waldwiese (Schritte 1–13):** Los geht’s · Fernglas · Entfernung messen (gelbe Zahl im Glas) · Wegpunkt setzen · Waffe in Anschlag (ZF) · Zoom · Fleck-Entfernung · Nachladen · Herzschlag · Sichtbarkeit · Wind · kleine Karte · große Karte schließen.
2. **Prüfung (14–16):** Ricke und Kitz treten 62 m vor der Kanzel breit auf die Wiese. Im Fernglas erscheint die Auswahl **Ricke / Kitz / Bock** (Laptop: Tasten 1/2/3). Beide Stücke müssen richtig angesprochen werden. Dann zeigt ein **oranger Kreis die Kammer** am Kitz (bleibt auf dem Bildschirm gleich groß).
   - Vorbei: beide flüchten, kommen nach ca. 9 s wieder.
   - Ricke getroffen, falsch angesprochen oder Kitz nur krank: kurzer Hinweis, der Abschnitt wird wiederholt (Strafe, Punkte, Anschuss und Schweiß werden zurückgenommen).
   - Während der Prüfung: kein anderes Wild, die Uhr steht auf 17:00, das Prüfungswild wird nicht vom Wind vertrieben, Abbaumen ist gesperrt.
3. **Nachsuche (17–22):** Abbaumen · zum Anschuss (Markierung „Anschuss · N m“ im Bild) · Anschuss untersuchen · Schweiß folgen (Markierung am Stück, sobald man nah ist oder nach 40 s) · Stück bergen · Schuss-Auswertung erklärt. Beim Bergen gibt es +100 XP „Jagdschein-Prüfung bestanden“ (→ Level 2).
4. **Weg zur Lodge (23–28):** große Karte öffnen · auf die Lodge tippen → **neuer Knopf „Wegpunkt hierher“** (auch bei Kanzeln, für alle Spieler) · Karte zu · zum Wegpunkt drehen · hinlaufen · Lodge betreten.
5. **Lodge (29–38):** Waffenschrank öffnen/schließen (Blase zeigt auf „Zurück zur Jagd“ im Laden) · Bett → „Doch nicht“ · Fernseher an/aus · Tür zum Schießstand (wird erklärt, hinein erst nach dem Jagdschein) · Level-Abzeichen antippen · Taschenlampe erforschen · Baum schließen.
6. **Urkunde:** Fenster „Jagdschein“ mit Datum, den geschafften Punkten, Schussentfernung, XP/Level/Forschungspunkten (+100 XP). Danach frei im Story-Modus.

**Fortschritt gespeichert:** nach jedem Schritt (`saveSoon` + Gast-Ablage). Nach dem Neuladen geht es weiter: in Abschnitt 1 und 5 am genauen Schritt; in Prüfung, Nachsuche und Weg am Anfang des Abschnitts. In der Nachsuche liegt das Kitz wieder dort, wo es lag (mit Anschuss). Ist es schon geborgen, geht es mit dem Weg zur Lodge weiter.

**Test-Hilfen (nur Test-Kanal):**
- Grüner Knopf **„+XP“** neben „Test“: Tippen = +500 XP, lange drücken (0,6 s) = Fenster zum Eintippen einer XP-Zahl.
- Im Test-Menü: **◀ Schritt / Schritt ▶**, **Tutorial neu**, **Tutorial fertig** und die Anzeige, bei welchem Schritt man ist.

## Geänderte / neue Dateien (Prompt 2)

- **neu** `js/storytut.js` – das ganze Tutorial (Schritte, Blase, Ring, Ziel-Markierung, Ansprech-Auswahl, Prüfungswild, Kammer-Kreis, Urkunde, Knopf „Wegpunkt hierher“).
- `index.html` – Zeile `<script src="js/storytut.js"></script>` **nach** `js/modi.js` (muss die letzte sein, weil sie `doAct` als äußerste Hülle umschließt).
- `js/modi.js` – Platzhalter `TLMODUS.storyEinstieg` entfernt, `TLMODUS_nachStart` startet `STUT_start`; neue Story-Stände bekommen `tut:{i:0,fertig:0}`; Moduswahl-Text erwähnt den Jagdschein; Test-Menü: +XP-Knopf und Tutorial-Knöpfe.
- `js/save.js` – `SAVE_V` 4 → **5**, Migration 4→5, `saveNormalize` prüft `story.tut`.
- `test-modi/` neu gebaut. `js/tutorial.js` selbst wurde **nicht** geändert (Idee übernommen: Schrittliste mit `done()`-Prüfung und Takt; am Ende wird `TUT_KEY` gesetzt, damit das alte Tutorial nie dazwischenkommt).
- Tests: `werkzeuge/browsertests/spielmodi/s1–s6.js`, `full.js` (ganzer Durchlauf). Bilder: `berichte/bilder_spielmodi/p2_*.jpg`.

## Neue Spielstand-Felder (SAVE_V 5)

| Feld | Inhalt |
|---|---|
| `story.tut` | `{i: Schritt (0–38), fertig: 0/1, uhr, geborgen: 0/1, dist: Schussentfernung, kitz:{x,z}, anschuss:{x,z}}` |

Migration 4→5: alte Story-Stände (auch in `modusAblage.story`) bekommen `tut:{i:0,fertig:1}` – wer schon im Story-Modus spielt, muss das Tutorial nicht nachholen. Neue Story-Stände starten mit `fertig:0`.

## Neue globale Namen (vorher gesucht, frei)

`STUT`, `STUT_STEPS`, `STUT_TOUCH_ID`, `stEl`, `stVis`, `stOv`, `stTut`, `STUT_K`, `STUT_examSpot`, `STUT_dist`, `STUT_ans`, `STUT_lodgeTuer`, `STUT_start`, `STUT_resume`, `STUT_go`, `STUT_next`, `STUT_setup`, `STUT_aufKanzel`, `STUT_zuFuss`, `STUT_inLodge`, `STUT_wildWeg`, `STUT_examWeg`, `STUT_examNeu`, `STUT_kitzLiegt`, `STUT_markAn`, `STUT_markAus`, `STUT_nachSchuss`, `STUT_fehler`, `STUT_antwort`, `STUT_lodgeWp`, `STUT_wpEl`, `STUT_inFrame`, `STUT_lodgePin`, `STUT_target`, `STUT_render`, `STUT_urkunde`, `STUT_fertig`.
DOM-IDs: `#stBub` (`#stN`, `#stT`, `#stD`, `#stBtn`), `#stRing`, `#stZiel`, `#stAns`, `#mpWp`, `#tlmXpBtn`, `#tlmXpIn` (`#tlmXpN`, `#tlmXpOk`, `#tlmXpX`), `#tlmTestTut`. Body-Klassen: `stOn`, `stAnspr`, `stBergen`, `stLv`. CSS-Klassen der Urkunde: `.stUrk…`.

**Umhüllte Funktionen** (Muster `{const _x=fn;fn=function(){…}}`): `resolveShot`, `senseUpdate`, `spawnGroup` (nur in Abschnitt 1–3 gesperrt), `tdTick` (Uhr steht), `wpMark`, `zeroStep`, `reload`, `openShop`, `openSleep`, `openReview`, `collectAnimal`, `doAct`, `mapPopShow`. Außerhalb des Tutorials (`STUT.on=false`) reichen alle Hüllen nur durch.
Neue Tasten für alle (Laptop): **G** = Wegpunkt setzen (im Fernglas), **Z** = Fleck-Entfernung ändern.

## Tests (Playwright + Chrome/SwiftShader, iPad-Querformat mit echten Fingertipps)

- `full.js`: der ganze Jagdschein am Stück – alle 38 Schritte mit Tipps auf die echten Knöpfe; einmal falsch angesprochen (→ Wiederholung), einmal vorbei (→ beide flüchten, kommen wieder), dann Kitz in der Kammer; Nachsuche, Bergen (+80 $, 45 + 100 XP), Neuladen mitten im Weg zur Lodge (geht beim Weg weiter), Lodge, Forschen, Urkunde (245 XP, Level 2, 2 FP übrig, Taschenlampe erforscht). Nach Neuladen: Tutorial bleibt fertig, normales Wild kommt (13 Stück) ✓
- `s2.js`: Ricke geschossen → Hinweis, Geld/Punkte zurück, Abschnitt neu ✓; Neuladen in der Nachsuche → Kitz liegt wieder da, Anschuss vorhanden ✓
- `s1.js`: Neuladen in der Prüfung → Prüfung beginnt neu ✓
- `s5.js`: Freie Jagd → kein Tutorial, +XP wirkt nicht ✓; +XP (+500), lange drücken → Eingabe 250 ✓; Schritt vor/zurück, Sprung zu Weg/Lodge, Tutorial fertig/neu ✓
- `s6.js`: Laptop: Texte mit Tasten, Enter = „Los geht’s“/Anzeigen, F, G ✓
- Gefundene und behobene Fehler beim Testen: Kammer-Kreis brachte das Treffer-Rechnen zum Absturz (Kreis jetzt „nicht treffbar“); Kreis auf 60 m zu klein (jetzt feste Bildschirmgröße); „Anschuss nochmal ansehen“ lag über „Stück bergen“ (im Schritt Bergen ausgeblendet); Blase verdeckte Fernglas-/Anschuss-Karte/Forschungs-Karte (Blase jetzt daneben bzw. oben); Prüfungswild kam nach Fehlschuss manchmal nicht wieder (eigene Platzierung statt Spawn-Suche); Uhr sprang nach Neuladen (Uhr wird beim Start auf 17:00 gesetzt).

## Offene Punkte (Prompt 2)

- Am echten iPad prüfen: Größe der Blase, ob der Kammer-Kreis gut passt, Lesbarkeit beim Schweiß-Folgen.
- Das Laufen wurde im Test per Versetzen geprüft, nicht mit dem Stick über 200 m.
- Beim Herzschlag/Sichtbarkeit/Wind „merkt“ das Tutorial das Antippen; die Anzeigen selbst haben (wie bisher) keine eigene Funktion beim Tippen.
- Nach der Urkunde steht man in der Lodge vor der Schießstand-Tür (Blick auf die Wand) – evtl. beim Hauptchat einen schöneren Endpunkt wählen.
- Die Test-Knöpfe unten links verdecken im Test-Kanal den grauen Lauf-Hinweis („links ziehen…“). Nur im Test-Kanal.

## Mögliche Konflikte (Prompt 2)

- `index.html`: `js/storytut.js` muss **nach** `modi.js` und nach allen Dateien kommen, die `doAct`, `resolveShot`, `collectAnimal` umhüllen.
- `js/save.js`: v5 ist jetzt vergeben – falls der Hauptchat v5 schon nutzt, meine Migration als nächste Nummer einhängen.
- Knopf „Wegpunkt hierher“ wird per Code in `#mapPop .mpR` eingefügt – ändert der Hauptchat das Karten-Popup, dort prüfen.
- Neue Tasten **G** und **Z** am Laptop – vorher prüfen, ob sie im Hauptchat schon belegt sind.

## Vorschlag „Was ist neu“ (Prompt 2)

- Neu im Story-Modus: **Dein Jagdschein!** Du startest auf der Kanzel Waldwiese und lernst Schritt für Schritt alle Knöpfe kennen.
- Die Prüfung: Ricke und Kitz richtig ansprechen und das Kitz sauber erlegen. Danach Anschuss, Nachsuche, Bergen, Weg zur Lodge – und am Ende gibt’s die Urkunde.
- Auf der großen Karte gibt es jetzt **„Wegpunkt hierher“** – tippe auf die Lodge oder eine Kanzel.
- Am Laptop: **G** setzt einen Wegpunkt, **Z** ändert die Fleck-Entfernung.
