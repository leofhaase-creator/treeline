# Bericht: Rehbock-Stufen (Spießer, Gabler, Sechser, Achter) – nur Testseite

Branch: `feature/rehbock-stufen` (gebaut auf `origin/feature/fell-bast`, weil fell-bast noch nicht in `entwicklung` ist).
**Erst nach feature/fell-bast mergen.**
Rückweg-Commit (letzter `main`-Stand vor dem Testordner-Update): `802714a`. Testordner-Update auf `main`: `d2b89f8` (nur die drei Testseiten). Bei einem Fehler: `git revert` zurück auf diesen Stand.
Ins echte Spiel (`js/`, `shop.html`) wurde **nichts** geschrieben.

## Was gebaut wurde
- Neue Datei `rehbock-stufen.js` (globaler Name `RBS`): Stufen-Regeln, Maße, CIC-Wertung und das 3D-Gehörn. Läuft auch in Node (für die Regel-Prüfung).
- Test-Seite `fell-bast-1215.html`: Der Rehbock im Jahreslauf trägt jetzt das neue Gehörn (gleicher Monatsregler, gleiche Bast-/Fege-Folge).
- Neu in derselben Ansicht: **Stufenreihe** (6 Böcke nebeneinander: Spießer, Vordergabler, Hintergabler, Sechser, Achter, zurückgesetzter Bock mit 9 Jahren). Darunter pro Bock Name, Alter, CIC bzw. „keine Wertung“. Der Monatsregler wirkt auf alle. Die Seite öffnet jetzt standardmäßig mit der Stufenreihe. Ein Tipp auf ein Schild öffnet den Bock einzeln.
- Zusätzlich in der Liste „Rehbock-Stufen einzeln“.

## Stufen-Regeln (mit Zahlen)
Alles hängt nur an Seed, Alter und Stärke – es gibt kein neues Spielstand-Feld.
- Feste Werte pro Seed (immer in gleicher Reihenfolge gezogen): Glück, Gabler-Typ, Achter-Anlage, Erbanlage, Stärke u. a. – derselbe Bock bleibt jedes Jahr derselbe.
- Punktzahl E = Alterswert + (Stärke − 0,5)·1,0 + (Erbanlage − 0,5)·0,5 + (Glück − 0,5)·0,3.
  Alterswert für 1…6+ Jahre: 0 / 0,55 / 1,0 / 1,2 / 1,3 / 1,35.
- E < 0,40 → Spießer; E < 0,80 → Gabler; sonst Sechser.
- Achter: nur wenn Sechser und die feste Achter-Anlage des Seeds < 1/60 und Alter ≤ 7. Ab 8 Jahren wird er wieder Sechser. (Gemessen: 1 Achter auf 63,9 Sechser.)
- Gabler: Typ-Wert < 0,8 → Vordergabler, sonst Hintergabler (gemessen 80,1 % / 19,9 %).
- Zurücksetzen alter Böcke (Masse): 6 Jahre −10 %, 7 → −13 %, 8 → −16 %, 9 → −18 %, ab 10 → −20 %. Länge dann ×0,93 / 0,91 / 0,89 / 0,87 / 0,86, Dicke ×0,98…0,96. Bleibt Sechser.
- Gemessen mit 40 000 Böcken (alle Stärken): 1 Jahr 92 % Spießer / 8 % Gabler; 2 Jahre 30 % Spießer / 51 % Gabler / 19 % Sechser; 3 Jahre 1 % / 23 % / 75 %; ab 4 Jahren über 90 % Sechser. Schwache Böcke bleiben länger Spießer/Gabler (3 J. schwach: 6 % / 62 % / 32 %), starke Jährlinge werden zu 28 % Gabler, 0,3 % Sechser. Die Stufe fällt nie zurück (Alter 1–7).
- Wertung: Spießer/Gabler → keine CIC-Punkte, keine Medaille, Präparieren (300 $) bleibt. Sechser/Achter wie bisher; Achter bekommt Zusatzpunkte über die Enden ((Enden − 6) · 3). Medaillen wie bisher (Bronze 105, Silber 115, Gold 130, Diamant 150 – laut TRO).
- Prüfung: `werkzeuge/browsertests/rehbock_stufen_regeln.js` (ALLES OK).

## Aussehen
- Grundform wie das bisherige Rehbock-Gehörn aus `js/trophaeen.js` (Stange mit Krümmung, Vorderspross, Hinterspross), Variation pro Seed bleibt.
- Textur: Rotwild-Geweihbild `models/trophaeen/hirsch_geweih.jpg`.
- Mehr Detail: stärkere Perlung (unten am stärksten), ausgefranste Rose als Ring mit Perlen. Übergänge rund (Sprossen wachsen flach aus der Stange), Spitzen elfenbeinfarben und spitz ausgezogen.
- Bast-Wachstum je Stufe: zuerst die Stange, danach die Sprossen, beim Achter zuletzt die Gabel; Bast-Enden als runde Kolben. Fegen mit Bastfetzen funktioniert wie bei Hirsch und Dam.
- Das Gehörn wird beim Wachstum neu aus Parametern gebaut (nicht über das Graph-Wachstum der Hirsche).

## Geänderte Dateien
- Neu: `werkzeuge/testordner/seiten/rehbock-stufen.js`, `werkzeuge/browsertests/rehbock_stufen_regeln.js`, `werkzeuge/browsertests/rehbock_stufen/probe.html`, `…/pruefen.js`, Bilder in `berichte/bilder_rehbock_stufen/`.
- Geändert: `werkzeuge/testordner/seiten/fell-bast-1215.html` und `.js`.
- Testordner (nur Testseiten, wie Commit 9d8678f): `test/fell-bast-1215.html`, `test/fell-bast-1215.js`, `test/rehbock-stufen.js`.
- Nicht geändert: alles in `js/`, `shop.html`, Hirsch/Dam-Teile der Seite (neu geprüft mit `werkzeuge/browsertests/fell_bast/pruefen.js`).

## Neue Spielstand-Felder
Keine (`SAVE_V` bleibt 10).

## Neue globale Namen
`RBS` (in `rehbock-stufen.js`, nur Testseite). In der Seite selbst nur lokale Namen; `FB` hat neue Einträge `REIHE, REIH, rehInfo, nah`.

## Tests (1180×820 und 844×390, Touch)
Pro Auflösung Bilder: Stufenreihe gefegt (Mai), Stufenreihe im Bast (März), Achter-Gabel nah (gefegt und im Bast), Rose nah. Dazu Fegen 40 % und Vorher/Nachher. Keine Konsolenfehler. Zusätzlich gegen die `test/js` von `origin/main` geprüft (frischer Ordner mit den 3 neuen Dateien): ebenfalls ohne Fehler. Bilder: `berichte/bilder_rehbock_stufen/`.

## Selbst behobene Fehler
- Röhren waren von innen nach außen gedreht (Sprossen-Ansätze sahen wie flache Stümpfe aus) → Dreiecksreihenfolge korrigiert.
- Sprossen-Ansatz dicker als die Stange → Sprossen starten innerhalb der Stange, flacher Winkel.
- Gehörn steckte im Kopf, Rose verdeckt → Montage etwas weiter nach vorn gesetzt.
- Kamera der Stufenreihe falsch eingepasst (feste Liste hat in Chrome kein `offsetParent`) → eigene Hilfsfunktion.
- Reste der Halterscheiben nach Wechsel aus der Reihe → werden jetzt mit entfernt.
- Der Testordner auf dem Branch war veraltet (fehlende Skripte) → mit `werkzeuge/testordner.sh` neu erzeugt.
- Schild „Präparieren 300 $“ brach um → eine Zeile.

## Offene Punkte
- Die Form folgt dem Gehörn aus `trophaeen.js`; das alte Modell-Gehörn (`roeAnt`) ist dicker und größer („Vorher“ bleibt zum Vergleich).
- Auf 844×390 ist die Reihe klein (Köpfe ca. 70 px breit); Einzelansicht und Nahsicht sind groß genug.
- Achter wird ab 8 Jahren wieder zum Sechser (Entscheidung von mir).
- Der Testbrowser rendert langsam; Wachstum abspielen wurde nur per Zwischenstufen geprüft.

## Vorschlag für den Einbau ins Spiel (später, nach OK)
1. `RBS` nach `js/trophaeen.js` (Stufe/Maße/CIC) und das Gehörn nach `js/geweihfell.js` verschieben; Montage wie `TRO.mountOnHead`.
2. Seed und Alter vom Tier nehmen (Stärke aus dem Tier), CIC über `RBS.cic`; Spießer/Gabler im Trophäen-Dialog ohne Medaille, mit Präparieren 300 $.
3. Ladenartikel/Forschung unverändert; kein neues Spielstand-Feld nötig.

## Vorschlag „Was ist neu“
„Rehböcke tragen jetzt nach Alter und Stärke ein Spießer-, Gabler-, Sechser- oder (selten) Achter-Gehörn. Jungböcke zählen nicht für die Medaillen. Alte Böcke setzen zurück. Neues Gehörn mit Perlung und Rose.“
