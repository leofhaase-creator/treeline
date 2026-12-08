# Mehr Wild, Verkaufen ohne Quad, Knöpfe – und Release ins echte Spiel (08.12.2026)

**Rückweg:** `main` vor diesem Release war **0928070**. Bei einem Fehler: `git revert <Release-Commit>` (steht unten) → zurück auf 0928070.

## Was gebaut wurde
1. **Mehr Wild auf den Lichtungen** (`js/wildlichtung.js`, neu)
   - Sitzt man auf der Kanzel, erscheinen Rudel im Wald dicht um die Lichtung (nicht mehr weit weg) und ziehen hinaus.
   - Wild über 320 m weit weg, nicht im Blick, gesund und nicht beschossen wird aufgeräumt → Platz für neues Wild nahe der Kanzel.
   - Steht 25 s lang kein Wild auf oder an der Lichtung, kommt sofort das nächste Rudel (notfalls macht das entfernteste Rudel Platz).
   - Tagsüber zieht Wild öfter auf die Lichtung (62 % statt 30 %), tagsüber bis 16 statt 12 Stück.
   - Rotwild etwa 1,7–1,9× häufiger, Damwild etwa 1,5–1,6× häufiger.
   - Test: nach rund 70 s standen 8 Stück an der Lichtung (Damwild, Rotwild, Sauen), später 19.
2. **Leichte Stücke ohne Quad verkaufen** (`js/wildkammer.js`)
   - Gab es zum Stück keine Schuss-Auswertung (z. B. nach der Nachsuche gefunden), hat der Knopf das Stück sofort aufgenommen – ohne Wahl. Jetzt öffnet sich ein Auswahlfenster (Milchglas): Aufnehmen · Wildhändler bringt es (−25 %) · An Wildhändler verkaufen.
   - Kleine Stücke bekommen jetzt auch „Wildhändler bringt es“, wenn kein Quad da ist.
   - Trägt man ein Stück, steht oben neben „Ablegen“ der Knopf **„Verkaufen +… $“**.
3. **Anschuss-Knopf über „Stück einsammeln“**: Liegt das Stück direkt am Anschuss, rutscht „Anschuss untersuchen“ jetzt über den Bergen-Knopf (vorher lagen beide aufeinander).

## Release
- Ins echte Spiel (Hauptordner von `main`) kamen: `js/`, `index.html`, `shop.html`, `models/gras2.bin`, `models/gras2/`, `models/trophaeen/damhirsch_schaufeln.bin`; `test/` auf denselben Stand.
- Damit kommen auch alle bisher nur im Testordner laufenden Neuerungen ins echte Spiel: neues Gras, Damwild, Wildgruppen/Fernglas-Zustände, Nachsuche-Frist, Magazine.
- Geprüft: echtes Spiel startet mit Anmeldung, keine Test-Abkürzungen, keine Skriptfehler, Gras und Damwild laden aus dem Hauptordner.

## Geänderte Dateien
`js/wildlichtung.js` (neu), `js/wildkammer.js`, `index.html`, `test/…`

## Spielstand
Keine neuen Felder, `js/save.js` unverändert (SAVE_V 5).

## Neue globale Namen
`WLICHT`, `wkOptionen`, `wkWahl`, `wkSellCarry` (vorher gesucht, keine Kollision). CSS-Klasse `hvAn` am body.

## Tests
Testbrowser: Wild an der Lichtung gezählt; Rehbock ohne Quad → Auswahlfenster, Tragen, Verkaufen (Bilder in `bilder_lichtung/`); Knopf-Lage gemessen (Anschuss 420–472 px, Bergen 484–536 px); echtes Spiel Start-Check.

## Offene Punkte
- Wenn das Wild jetzt zu viel ist: Zahlen oben in `js/wildlichtung.js` (25 s, 320 m, Faktoren) lassen sich leicht verkleinern.

## Vorschlag „Was ist neu“
- Mehr Wild auf den Lichtungen vor den Kanzeln, mehr Rot- und Damwild
- Neues Gras und Damwild im Revier
- Leichte Stücke auch ohne Quad gleich verkaufen
- Anschuss-Knopf überdeckt nicht mehr „Stück einsammeln“
