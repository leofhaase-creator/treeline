# Wild & Trophäen (18.12.2026)

**Branch:** `feature/wild-trophaeen` (von `entwicklung` 206b238). **Ins echte Spiel (`main`)? Nein** – erst nach dem Merge in `entwicklung`, dem Testordner und dem OK von Leopold.

## Rückweg
- Letzter `main`-Stand vor einem Release: **`5d5ca4f838ca1dbdd038085931586d391d5dd4fd`**. Dieser Auftrag ändert `main` nicht.
- Bei einem gemeldeten Fehler nach einem späteren Release: `git revert -m 1 <Merge-Commit>` oder zurück auf `5d5ca4f`.

## Was gebaut ist (nach Auftragspunkten)
1. **Trophäen sitzen sauber** (`js/rotwildscan.js`, `js/hirschtrophaeen.js`)
   - Rothirsch: die Stangen stehen aufrecht in der Brett-Ebene (vorher kippten sie nach hinten in die Wand). Ein loses Schädel-Splitterstück im Scan ist entfernt (`ohneSplitter`). Brett liegt flach, der Schädel sitzt mit der Rückseite genau auf der Wand (`HT.wandFit`, `HT.haengen`).
   - Alle Arten: Platz-Größen an der Wand, Maßstab passt sich dem Platz an. **Nichts steckt mehr in der Wand:** Nach dem Einpassen wird über alle Eckpunkte geprüft; ragt noch etwas (z. B. die rückwärts gebogenen Schaufelenden beim Damhirsch) hinter die Wandebene, kommt das ganze Stück mit einem dunklen Abstandsklotz hinter dem Brett nach vorn (wie eine Wandhalterung). Geprüft mit 24 zufälligen Stücken (8 je Rothirsch, Damhirsch, Rehbock): kleinster Eckpunkt immer +0,3 cm vor der Wand; Abstandsklotz bis 10 cm bei einzelnen Schaufel-/Rehbock-Formen, sonst keiner.
   - Damhirsch: Schaufeln leicht nach vorn geneigt (Tilt −0,26), damit der Klotz kleiner wird.
   - **Keiler:** Im Spiel gibt es keine Keiler-Trophäe (kein Präparieren, keine Wand); das Gewaff steckt nur im alten `trophaeen.js` (nur Prüfseiten). Darum nicht geprüft/geändert – siehe „Offene Punkte“.
   - Bilder: `bilder_wild_trophaeen/wand_vorher_nachher.jpg`, `seite_vorher_nachher.jpg`, `wand_nachher_front.jpg`.
2. **Trophäenraum – nur Testordner** (`werkzeuge/testordner/trophaeenraum.js`, `TRR`): Knopf „Trophäenraum“ unten links neben „Hege“. Ein Raum mit vier Wänden, alle präparierten Trophäen (nach Wertung sortiert, beste an der ersten Wand) hängen mit Namensschild (Art, Enden, CIC, Medaille). Wischen = umsehen, zwei Finger/Mausrad = zoomen, Antippen = große Ansicht wie an der Lodge-Wand, danach zurück im Raum. „Beispiele einfügen“ legt 12 Beispiel-Trophäen an (Kennung `demo…`, nur im Test-Speicher), „Beispiele entfernen“ nimmt sie wieder weg. Das echte Spiel behält die Lodge-Wand.
3. **Damhirsch mit CIC** (`HT.damT` nutzt `DAMSPIEL.trophae`, dieselbe Formel wie `DTRO.cic`; `TRO`/`DTRO` werden bewusst **nicht** ins Spiel geladen, weil sie alt und nur für Prüfseiten sind): CIC-Wert, Medaille und Messwerte in der Auswertung (Kasten „Trophäe · Schaufeln“) und in der Trophäen-Ansicht; Spießer: „keine Wertung“. Damhirsch lässt sich jetzt präparieren (550 $), hängt an der Wand und im Betrachter. Bild: `damhirsch_cic_auswertung.jpg`.
4. **Auslage Rotwild** (`HT.auslage`, `HT.AUSL`): vier Klassen, Verteilung 20 % eng / 42 % normal / 28 % weit / 10 % sehr weit (aus dem Seed, dasselbe Stück bleibt gleich). Das 3D-Geweih zeigt es (Rosenstock-Abstand bleibt, die Stangen spreizen sich), und die CIC-Zeile heißt jetzt „Krone · Auslage“ mit Klasse, z. B. `2 · 3 (sehr weit)`. Wirkung auf die Punkte: eng 2 → sehr weit 5 (Auslage-Punkte der bestehenden CIC-Tabelle, +3 CIC). Bild: `auslagen.jpg`.
5. **Weniger alte Hirsche** (`js/wildbestand.js`): zusätzliche Sterblichkeit männlicher Stücke ab 2 Jahren (`mm` je Monat: Rot/Dam) und steilerer Altersabfall der Männchen im Startbestand (`wm`).
   Verteilung männliche Stücke ab 1 Jahr (40 Läufe der Simulation `werkzeuge/browsertests/wild_trophaeen/wb_sim.js`):

   | | 1–4 Jahre | über 8 Jahre |
   |---|---|---|
   | Rotwild, Start | 70 % | 6,8 % |
   | Rotwild nach 5 / 10 Jahren | 71 % / 71 % | 7,6 % / 8,1 % |
   | Damwild, Start | 71 % | 8,2 % |
   | Damwild nach 5 / 10 Jahren | 70 % / 71 % | 6,5 % / 8,9 % |
   | Schwarzwild, Start | 76 % | 6,0 % |
   | Schwarzwild nach 10 Jahren | 63 % | 2,3 % |

   Vorher lag der Anteil über 8 Jahren bei 19–23 %. Bestehende Spielstände: der alte Bestand bleibt, die Zusatz-Sterblichkeit lässt die ältesten Stücke nach und nach verschwinden.
6. **Mehr Schwarzwild** (`js/wildbestand.js`): Startbestand 60 → 84, Obergrenze 110 → 154 (+40 %); die Gruppen-Gewichte für Bache, Überläufer und Keiler × 1,4 (kein Eingriff in `tageslauf.js`). Nach 5 Jahren rund 160 statt rund 118 Sauen.
7. **Knopf „Haupt“** (`js/hauptansicht.js`, `HAUPT`): in der Auswertung zwischen „Knochen“ und „Muskeln“. Die Kamera fliegt weich an Kopf und Geweih des erlegten Stücks (Kopfknochen im Abbild, Größe aus Kopf samt Geweih), Abstand etwa das Doppelte der Kopf-Geweih-Größe (Rothirsch ca. 2,5 m statt 4,5 m, Damhirsch ca. 1,9 m statt 2,9 m); danach wie immer drehbar und zoombar; wer die Ansicht anfasst, beendet den Flug. Bild: `haupt_hirsch.jpg`.
8. **Muskeln bleiben im Körper** (`js/muskeln_innen.js`, `MUSI`): Beim Öffnen von „Muskeln“ werden Eckpunkte, die außerhalb aller Trefferzonen-Hüllen des Stücks liegen, auf die nächste Stelle der Hülle gesetzt (alle Wildarten, einmal je Auswertung, ca. 10–20 ms). Verschoben werden je Stück rund 150–210 Punkte um bis zu 5–8 cm (Fuchs rund 1.900 von 7.600). Bilder: `muskeln_hirsch.jpg`, `muskeln_keiler.jpg`, `muskeln_fuchs.jpg` (links vorher, rechts nachher).
9. **Hege-Test – nur Testordner** (`werkzeuge/testordner/hegetest.js`, `HEGE`): Der Wildbestand (`WB`) bringt nicht erlegte Stücke schon mit derselben id und demselben Geweih-Seed zurück, nur älter (stärker bis etwa 10–12 Jahre). Neu ist das Werkzeug zum Prüfen:
   - Im Fernglas/Zielfernrohr ein angesprochenes Stück: Knopf „Markieren“ unter der Karte → Nummer + Name. Am Laptop ist im Fernglas die Maus gefangen: dort öffnet die Taste **H** dasselbe Fenster. Gelbe Ohrmarke mit Nummer über dem Stück, Eintrag in der Karte („★ Nr. 1 «Der Alte»“).
   - Knopf „Hege“: Nächster Monat · Gebiet leeren · Liste der Marken mit „Herbeirufen“ · Marken löschen.
   - Taucht ein markiertes Stück wieder auf: „Wiedererkannt: Nr. 1 «Der Alte» · markiert vor 4 Monaten · damals 4 Jahre 3 Monate, jetzt 4 Jahre 7 Monate · Geweih gleich stark (Stufe 2)“.
   - Alterung am Beispiel (Rothirsch id 6): 44 Monate Stufe 2 → 59 Monate Stufe 3 (die Geweih-Stufe wechselt im April, weil ein Geweih je Jahr wächst).
   - Marken liegen in einem eigenen Schlüssel `hegemarken` (im Testordner automatisch mit `tltest:` davor), nicht im Spielstand. Stimmt id **und** Seed nicht mehr (z. B. nach „Spielstand zurücksetzen“), gilt die Marke als verwaist.

## Geänderte / neue Dateien
Neu: `js/hauptansicht.js`, `js/muskeln_innen.js`, `werkzeuge/testordner/trophaeenraum.js`, `werkzeuge/testordner/hegetest.js`, `werkzeuge/browsertests/wild_trophaeen/` (Prüfwerkzeuge: `treiber.js`, `q.sh`, `hilfe.js`, `ts_helfer.js`, `prep.sh`, `sync.sh`, `basis.js`, `wand_vorher.js`, `wb_sim.js`), `berichte/wild-trophaeen.md`, `berichte/bilder_wild_trophaeen/`.
Geändert: `js/hirschtrophaeen.js`, `js/rotwildscan.js`, `js/wildbestand.js`, `js/login.js` („Was ist neu“), `index.html` (2 Skriptzeilen), `werkzeuge/testordner.sh` (kopiert und lädt die zwei neuen Test-Dateien nur in `test/index.html`), `CLAUDE.md` (Landkarte).
`test/` wurde **nicht** neu gebaut oder committet (`testordner.sh` läuft laut Regeln erst nach dem Merge aus `entwicklung`).

## Spielstand
- **`SAVE_V` bleibt 10, `js/save.js` unverändert.** Keine neuen Pflichtfelder.
- Trophäen-Einträge (`SH.trophaeen`): neues **optionales** Feld `aw` (Auslage) bei Rothirschen; Einträge ohne `aw` behalten Aussehen und CIC wie bisher. Damhirsch-Einträge `{kk:'damhirsch',tier,seed,n,e,p,m,…}` sind neu, Alte lesen sich unverändert.
- Wildbestand `wild`: Aufbau unverändert, nur der Startbestand der Sauen ist größer (gilt nur für neue Stände).

## Neue globale Namen
`HAUPT`, `MUSI` (Spiel); `TRR`, `HEGE` (nur Testordner). In `HT` neu: `HT.auslage`, `HT.AUSL`, `HT.haengen`, `HT.wandFit`, `HT.damT`, `HT.show`, `HT.full`, `HT.sorted`. Vorher per Suche auf Kollisionen geprüft: keine.

## Entscheidungen (ohne Rückfrage getroffen)
- Damhirsch-CIC über `DAMSPIEL.trophae` statt `TRO`/`DTRO` zu laden (gleiche Formel, kein neuer globaler Code).
- Abstandsklotz statt Verbiegen der Geweihe, wenn Teile hinter die Wandebene ragen.
- Auslage als Spreizung der Stangen aus dem Seed (nicht aus der Stufe), damit dasselbe Stück immer gleich bleibt.
- Altersverteilung über Sterblichkeit der Männchen (Jagd, Kämpfe, Brunft) statt über feste Obergrenzen.
- Hege-Marken außerhalb des Spielstands (reines Testwerkzeug, nichts davon im echten Spiel).
- Keiler-Trophäe nicht angefasst (gibt es im Spiel nicht).

## Tests
| Prüfung | Ergebnis |
|---|---|
| Browser (Playwright, Testordner), 1180×820 und 844×390 | Wand vorher/nachher, Trophäenraum (4 Wände, Antippen öffnet die richtige Trophäe, auch direkt nach dem Umsehen), Damhirsch mit CIC (Auswertung, Betrachter, Raum), 3 Auslagen, Haupt-Ansicht (Rothirsch, Damhirsch), Muskeln vorher/nachher je Art (Rothirsch, Rehbock, Damhirsch, Keiler, Bache, Fuchs), Hege-Ablauf (markieren → Gebiet leeren → 4 Monate weiter → herbeirufen → „Wiedererkannt“): **keine Konsolenfehler** |
| Wand-Tiefe, 24 Stücke | kleinster Eckpunkt immer +0,3 cm vor der Wand |
| Simulation Wildbestand (40 Läufe) | Tabelle oben |
| `jahreszeiten/migration_v10.js` | alle 18 OK (`save.js` ist unverändert) |
| `release/migration_test.js` | nicht ausführbar: braucht das Testmaterial (echte Spielstände), das nicht im Repo liegt |
| `fahrzeuge/migration_v7.js` | nicht erneut gelaufen (`save.js` unverändert, im Release-Geweihe-Bericht mit 7→10-Kopie geprüft) |

## Offene Punkte
- **Keiler-Gewaff** hängt nirgends (kein Präparieren); wenn gewünscht, ein eigener Auftrag.
- Die Muskel-Korrektur nutzt die Trefferzonen-Hüllen; bei sehr ungewöhnlichen Körperhaltungen (liegend, verdreht) kann ein Muskel an der Kante noch bis ca. 2 cm herausschauen. In den Prüfbildern nicht aufgefallen.
- Beim Damhirsch brauchen einzelne Schaufel-Formen einen Abstandsklotz bis 10 cm an der Wand; wirkt wie eine Wandhalterung. Alternativ könnten die Schaufeln im Scan-Modell stärker nach vorn gedreht werden.
- Auslage zählt in der CIC-Tabelle nur +3 Punkte von eng bis sehr weit; das Geweih sieht aber deutlich breiter aus. Falls mehr Gewicht gewünscht ist, ist es eine Zahl in `rotwildscan.js`/`hirschtrophaeen.js`.
- „Älter = stärker“ läuft über die Geweih-Stufe im April; innerhalb eines Jahres ändert sich das Geweih nicht (gewollt: ein Geweih je Jahr).

## Vorschlag „Was ist neu“ (steht schon in `js/login.js`)
Wild & Trophäen: Trophäen hängen sauber (Geweih gerade, flach an der Wand), Damhirsch mit CIC und präparierbar, Auslage der Rothirsche streut deutlich, weniger alte Hirsche, etwa 40 % mehr Schwarzwild, Auswertung mit „Haupt“-Knopf, Muskeln bleiben im Körper.
