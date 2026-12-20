# Bericht: Update „Jahreszeiten“ (12/2026)

Branch `feature/jahreszeiten` (von `entwicklung`), gemergt in `entwicklung` (`21f7f7f`), Testordner neu gebaut: `main` Commit `fd4d8b5` (nur `test/js`, `test/index.html`, `test/shop.html`; Test-App und Modelle unverändert).
**Nicht im echten Spiel.** Rückweg-Commit `main` vor dem Testordner: `66c87ff` (bei Fehlern im Testordner: `git revert` des Testordner-Commits).

## Was gebaut
1. **Zeit**: Ein Spieltag dauert ca. 1 Stunde echt (`TD_TEMPO=3` in `tageslauf.js`, Schlafen unverändert). Jede Mitternacht (auch beim Schlafen) beginnt ein neuer Monat. Kästchen neben der Uhr: „Oktober · Jahr 2“. Neue Stände starten im September, Jahr 1. Sonnenauf-/-untergang je Monat wie in Hamburg (Juni ca. 4:55–21:45, Dezember ca. 8:30–16:05); `TD_CURVE` und die Tageszeit-Phasen (Morgen/Tag/Abend/Nacht) werden zu jedem Monat verschoben.
2. **Jagdzeiten** (Schleswig-Holstein, ganze Monate) wie im Auftrag. Gilt auf der Insel (nicht in der Jagdschein-Prüfung, nicht im alten Revier „Stand“). Schonzeit-Abschuss = Fehlabschuss mit derselben Strafe wie beim führenden Muttertier (−150 XP im Story-Modus, −300 $), im Fernglas „NICHT FREI – Schonzeit – … nur Aug–Jan“, in der Auswertung Zeile „Grund: Schonzeit …“. Einstellungen: neuer Reiter **Jagdzeiten** (Tabelle 12 Monate × Wildklassen, grün/grau, aktueller Monat hervorgehoben, „Jetzt frei: …“, unten grob der Bestand). Nur im Testordner: Monat-Wähler + „Nächster Monat (wie Mitternacht)“.
3. **Fester Wildbestand** (`wildbestand.js`): jedes Stück mit id, Art, Geschlecht, Geburtsmonat, Stärke (0–99), Muttertier, Geweih-Seed, Zahl der Jungtiere. Gruppen auf der Insel werden aus dem Bestand gezogen (Kahlwild-Rudel mit Kälbern, Hirschrudel, Ricke mit Kitzen, Rotten, Keiler, Fuchs; Brunft Sep–Okt: Hirsch beim Kahlwild), sichtbare Zahl wie bisher begrenzt. Erlegte Stücke verschwinden.
4. **Geweih und Fell nach Monat** (`geweihfell.js`): Abwurf/Bast/gefegt je Art, Bast dunkel-matt, dicker, stumpf und wachsend (Rothirsch über Shader am Scan-Geweih, Damhirsch über die Stangen-Größe, Rehbock über die Gehörn-Größe). Fell über Tint/Uniforms. Ohne Geweih/im Bast: keine Trophäe zum Präparieren, Hinweis in der Auswertung.
5. **Umgebung** (`jahreslauf.js`): Shader-Werte an den vorhandenen Materialien (Boden, Gras, Laubbäume, Büsche, Teebäume) – Schnee, kahles Laub, Herbstfarben, Frühlingsgrün, trockenes Gras; weich über den Spieltag zum nächsten Monat. An etwa jedem zweiten Wintertag leichter Schneefall (Punkte im Shader, nicht in der Lodge).
6. **Spielstand v10** mit Migration.


## Entscheidungen
- Monat wechselt um Mitternacht; die Umgebung geht über den Spieltag weich zum nächsten Monat über (Tagesmitte = Wert des Monats).
- Jagdzeiten nur auf der Insel. Jagdschein-Prüfung und altes Revier „Stand“ bleiben ohne Kalender.
- Schonzeit zählt wie ein Fehlabschuss am führenden Muttertier (gleiche Strafe, gleicher Weg in `wildgruppen.js`).
- Spießer/Schmalspießer = Hirsch im 2. Lebensjahr (zählt nach Aprilen), sonst Geweih-Stufe 0.
- Geweih-Stufe wird zu Beginn des Geweih-Jahres festgelegt (Rot: April, Dam: Juni, Reh: Januar) und ändert sich innerhalb der Saison nicht. Formel: Höchststufe 3,6 + 2,6 × Stärke, Wachstum mit dem Alter, ab 12 Jahren leichter Rückgang, Seed sorgt für kleine Unterschiede.
- Bestand wird beim Monatswechsel gerechnet, nicht laufend (spart Rechenzeit auf dem iPad). Speicher ca. 6 KB.
- Schneefall an etwa jedem zweiten Tag Dez–Feb (fester Zufall je Monat/Jahr), nicht in der Lodge.

## Wildbestand – Zahlen
- Start: Rotwild 40, Damwild 40, Rehwild 50, Schwarzwild 60, Fuchs 10 (gemischt alt/jung, Muttertiere mit Jungen). Beispiel-Klassen: 16 Rothirsche, 11 Alttiere, 4 Schmaltiere, 9 Kälber; 17 Ricken, 10 Böcke, 9 Schmalrehe, 14 Kitze; 14 Bachen, 7 Keiler, 14 Überläufer, 25 Frischlinge.
- Obergrenzen (Lebensraum): Rot 70, Dam 70, Reh 90, Sau 110, Fuchs 20. Ab 75 % der Grenze steigen die Verluste, über 110 % keine Jungen mehr.
- Verluste je Monat: Jungtier 1,8 % (erster Monat 3 %, im Winter ×1,7), erwachsen 0,6 %, alt (ab Rot 13 / Dam 12 / Reh 9 / Sau 8 / Fuchs 6 Jahren) deutlich mehr.
- Junge: Rot 75 %, Dam 80 %, Reh 85 % (55 % Zwillinge), Sau März/April 45 % mit 3–6 Frischlingen (sonst selten), Fuchs 70 % mit 3–5 Welpen.
- Simulation 10 Jahre ohne Jagd: Rot 40→ca. 60, Dam 40→60–70, Reh 50→80–90, Sau 60→110–125, Fuchs 10→17–25. Mit 4 Abschüssen pro Monat (zufällig) gehen alle Arten zurück, Rot-, Dam- und Fuchs stark.

## Neue Spielstand-Felder (v10)
`monat` (1–12, Standard 9), `jahr` (ab 1, Standard 1), `wild` (`{n, l:[[id, Art/Geschlecht, Geburt, Stärke, Mutter, Seed, Junge, letzte Geburt]]}` oder `null` = neuer Startbestand). `SAVE_V` 9 → 10, `SAVE_MIGR[9]` setzt September/Jahr 1/neuer Bestand, auch für geparkte Stände in `modusAblage`. Strecke, Trophäen, Geld bleiben.

## Neue globale Namen
`JL`, `JL_U`, `jlName` (jahreslauf.js), `WB`, `DAM_STUECK` (wildbestand.js), `GWF` (geweihfell.js), `JZ` (jagdzeiten.js), `TD_TEMPO` (tageslauf.js), `jzTestRender` (nur Testordner). Vorher gesucht, keine Überschneidung.

## Geänderte Dateien
Neu: `js/jahreslauf.js`, `js/wildbestand.js`, `js/geweihfell.js`, `js/jagdzeiten.js`, `werkzeuge/browsertests/jahreszeiten/migration_v10.js`.
Klein geändert: `index.html` (4 Skripte), `js/tageslauf.js` (Tempo), `js/save.js` (v10), `js/island.js` (Schlaf-Meldung mit Monat), `js/wildgruppen.js` (Schonzeit = Fehlabschuss), `js/steuerung.js` (Reiter-Liste nach außen), `js/glbassets.js` (Reh-/Frischling-Uniforms erreichbar), `js/damwild_spiel.js` (nächste Stufe vorgeben), `werkzeuge/testordner/testhilfen.js` (Monat-Wähler), `CLAUDE.md` (SAVE_V 10).

## Tests (Testbrowser, iPad 1180×820, Handy 844×390)
- Start: September · Jahr 1, 200 Stücke, keine Fehler in der Konsole.
- Schlafen über Mitternacht: November → Dezember, gespeichert als v10 (Monat 12, 200 Stücke, 6 KB).
- Bilder Januar (Schnee), April, Juli, Oktober geprüft. Bildzeit Januar 3 ms, Juli 6 ms, Oktober 7 ms → Schnee kostet nichts Spürbares.
- Hirsch id 4: März ohne Geweih, Juni im Bast, September gefegt (Achter), ein Jahr später Zehner.
- Alttier im März: nicht frei, Fehlabschuss, Grund „Schonzeit – Alttiere (Rotwild) nur Aug–Jan“, 0 Punkte, −300 $. Keiler im März und Alttier im September frei.
- Reiter Jagdzeiten (iPad und Handy), Test-Monat März → „Jetzt frei: Schwarzwild · Fuchs“.
- Neustart: Monat und dieselben Stück-ids bleiben.
- Alter Stand v9 → September Jahr 1, neuer Bestand, Geld, Strecke und Tag bleiben. `migration_v10.js`: alles OK (v1–v10, modusAblage, kaputte Werte).

## Offene Punkte
- Rotwild-Kälber haben kein Fleckenmuster (kein Flecken-Shader am Modell); Kitze und Damkälber schon.
- Wildkammer-Reifezeit und Kirrung-Verbrauch laufen in Spielminuten → in echter Zeit jetzt 3× schneller.
- Waisen-Jungtiere erscheinen erst ab einem Jahr wieder in Gruppen.
- Rosenstöcke im Abwurf bekommen die Fellfarbe nicht mit.
- Der alte Test `fahrzeuge/migration_v7.js` erwartet v7 und schlägt jetzt fehl (ersetzt durch `migration_v10.js`).
- Herbstlaub nah an der Kamera wirkt recht dunkel-braun.

## Vorschlag „Was ist neu“
Jahreszeiten: Jeder Spieltag ist ein Monat – Schnee im Winter, buntes Laub im Herbst, Hirsche werfen ab und schieben im Bast. Es gelten die Jagdzeiten von Schleswig-Holstein (Einstellungen → Jagdzeiten), und jedes Stück lebt im Revier weiter und wird älter und stärker.
