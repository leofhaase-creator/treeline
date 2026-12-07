# Release 12/2026 – Testordner + Spielmodi ins echte Spiel

Stand: 07.12.2026 · Branch `entwicklung` → `main`

## Rückweg

| | Commit | Bedeutung |
|---|---|---|
| **Rückweg-Commit (main vor dem Release)** | **`0d8d569`** | letzter `main`-Stand vor dem Merge (Spiel = alter Stand, Testordner schon neu) |
| main vor dem ersten Testordner-Upload | `06b5068` | Spiel und Testordner ganz alt |
| Release-Merge | `27c66cf` | `entwicklung` → `main` |
| test-modi/ entfernt | `7214456` | |

Bei einem gemeldeten Fehler auf `main`: `git revert --no-edit 7214456 && git revert -m 1 --no-edit 27c66cf` (in dieser Reihenfolge; bringt den Stand von `0d8d569` zurück, ohne Geschichte zu löschen). Spätere Bericht-Commits ändern nur `berichte/`.

## Was ins echte Spiel kam

- **Spielmodi**: Moduswahl nur bei ganz neuen Konten. **Freie Jagd** wie bisher (alles kaufbar). **Story-Modus**: Start mit 3.000 $, .308 und einfachem Glas, Jagdschein-Tutorial (38 Schritte), XP und Level, Forschungsbaum (Ast „Optik“ nach Preis und Leistung: Rotpunkt Lv 2, 1–6×24 Lv 3, Wärmebild-Fernglas Lv 15, Wärmebild-ZF Lv 16). „Entdecken“ am Schießstand bleibt frei.
- **Moduswechsel** in Einstellungen → Spielmodus: Story-Stand zusätzlich beginnen, der freie Stand bleibt in der Ablage erhalten (und umgekehrt).
- **Wildkammer**, **echte Geschosswirkung** mit Organen und Muskeln, **Hirsch-Trophäen**, **Gläser in 3D** (alles aus `entwicklung`).
- **Keine Abkürzungen im echten Spiel**: kein Test-Menü, kein +XP, keine Forschung-freischalten-Funktion in der Konsole, kein Testgeld (auch nicht mit `?test=1`), kein Start ohne Anmeldung. Diese Hilfen liegen nur in `werkzeuge/testordner/` und werden nur von `testordner.sh` in `test/` eingebaut.
- **Ein gemeinsamer „Was ist neu“-Eintrag** (07.12.) statt der drei Einzel-Einträge 07.–09.12.

### Nachträglich im Testordner gefundene und behobene Fehler
1. **Moduswechsel**: Der neue Story-Stand bekam Punkte und Strecke des laufenden Spiels mit → behoben (`js/modi.js`).
2. **Tag/Punkte beim Ortswechsel** (auch im alten echten Spiel): Rückkehr vom Schießstand zählte Tag und Punkte doppelt (Konto 5: Tag 2→3, gesamt 80→120) → behoben (`js/save.js`). „Nochmal“-Knopf behält Strecke.
3. **Kein Wild nach dem Jagdschein**: Das Tutorial hielt die Uhr auf 17:00 (Tageslauf „Tag“: wenig Wild, meist im Wald); in der Lodge wird Wild über 440 m entfernt. Jetzt: Uhr auf 18:00 (Abend), beim Verlassen der Lodge sofort Rudel auf den Kanzel-Lichtungen in Reichweite (`STUT_wildAn`, `STUT_rudel`).
4. **Ansprechen**: Knöpfe als schmale Leiste unten über der Waffen-Anzeige, Stück-Anzeige oben rechts bleibt sichtbar, Hinweisblase oben mittig.
5. **Bergen im Tutorial** an die Wildkammer angepasst: „Stück ansehen“ → Auswertung → „Aufnehmen (tragen)“ oder „An Wildhändler verkaufen“.
6. **Wind-Pfeil antippen** im Tutorial: Herzschlag/Sicht/Wind sind jetzt echte Tipp-Ziele (vorher lenkte der Browser den Tipp im Testordner auf die Punkte-Zeile um).
7. **Testordner-Laden**: Startgeld und Testgeld-Trick gingen nicht („S is not defined“) → Hilfe wird ins gekapselte Laden-Skript eingebaut.

## Spielstand: SAVE_V 5 und Migration

- `SAVE_V = 5`, Migration `SAVE_MIGR` für **v1, v2, v3 (echtes Spiel), v4 aus dem Testordner und v4 aus test-modi**.
- Alte Spieler landen **ohne Frage in der Freien Jagd** (`spielmodus:'frei'`), behalten alles: Geld, Punkte, Ausrüstung, Waffen, Gläser inkl. Wärmebild-Fernglas, Nullung, Quad, Wegpunkte, Strecke, Trophäen, Uhrzeit, Tag.
- Sonderfälle: fehlendes `vehicles` → `[]`; Spieler am Schießstand (`modus:'stand'`) – hochgeladen wird die eigene Ausrüstung, nicht die Leih-Ausrüstung; alte Felder `zh/zv/ch/cv` in `fit` bleiben; negatives `usd` in der Strecke bleibt; negative `uhrzeit` bleibt.
- **Unlesbarer Stand** wird nie gelöscht: `saveKaputt` sichert ihn im Browser unter `treeline-sicherung:<code|gast>:<zeit>` und im neuen Stand unter `sicherung`.
- **Älterer Stand überschreibt nie einen neueren**: neuester Zeitstempel gewinnt; ein migrierter Server-Stand bekommt `t+1`, damit der Upload nicht als „aelter“ abgelehnt wird. Optional `supabase/treeline_release_v5.sql`: Server lehnt zusätzlich kleinere Versionsnummern ab.

### Neue Spielstand-Felder (v5)
`spielmodus` ('frei'|'story'), `story` ({xp, fpExtra, erforscht, zeit, einstieg, tut:{i, fertig, xa, uhr, dist, kitz, anschuss, geborgen}}), `modusAblage` ({frei|story: kompletter Stand}), `wildkammer` (Haken, Lager, Quad), `sicherung` (gesicherte unlesbare Stände).

## Neue globale Namen
`saveKaputt`, `SHOP_DIR`, `TLMODUS*`, `TLPROG` (mit `stueckXp`, `jagdscheinXp`; `xpGeben` nur intern), `STUT*` (u. a. `STUT_wildAn`, `STUT_rudel`, `STUT.wildNach`), Wildkammer `WK*`/`wk*`. Nur im Testordner: `tXp`, `tLevel`, `TLMODUS_testRender`.

## Geänderte Dateien (Spiel)
`index.html`, `shop.html`, `js/save.js`, `js/konto.js`, `js/login.js`, `js/modi.js` (neu), `js/storytut.js` (neu), `js/wildkammer.js` (neu), `js/anatomie.js` (neu), `js/trophaeen.js` (neu), `js/hirschtrophaeen.js` (neu), `js/optik.js` (neu), `js/zielfernrohr.js` (neu), `js/shopobj.js`, `js/shop3d.js`, `js/review.js`, `js/player.js`, `js/range.js`, `js/shopgame.js`, `js/ui.js`, `js/island.js`, `js/desktop.js`, `js/vehicle.js`, `js/world.js`. Werkzeuge: `werkzeuge/testordner.sh`, `werkzeuge/testordner/testhilfen.js`, `werkzeuge/testordner/testladen.js`; `werkzeuge/testkanal.sh` gelöscht; `supabase/treeline_release_v5.sql` (neu, optional); `test-modi/` gelöscht.

## Tests (Testbrowser mit Ersatz-Server, Anmeldung per Mail)
Skripte in `werkzeuge/browsertests/release/`. Das Testmaterial (echte Spielstände ohne Kontodaten) liegt bewusst **nicht** im Repo.

- `migration_test.js` (ohne Browser): alle Stände inkl. Text, unlesbar, kaputte Felder, ohne Version → **alles OK**.
- `konten.js` – alle 5 Konten + v4 Testordner + v4 test-modi, Werte vorher → im Spiel → nach dem Upload:

| Konto | alt v | Geld | Punkte | Punkte gesamt | Tag | Strecke | Gläser | Nullung | Server v | Modus | Moduswahl |
|---|---|---|---|---|---|---|---|---|---|---|---|
| konto1 | 3 | 1500 → 1500 → 1500 | 0 → 0 → 0 | 0 → 0 → 0 | 1 → 1 → 1 | 0 → 0 → 0 | g8+th (alle) | – | 3 → 5 | frei | nein |
| konto2 | 3 | 9674 → 9674 → 9674 | 161 → 161 → 161 | 404 → 404 → 404 | 2 → 2 → 2 | 25 → 25 → 25 | g8 | r308:200 | 3 → 5 | frei | nein |
| konto3 | 3 | 3000 → 3000 → 3000 | 0 → 0 → 0 | 0 → 0 → 0 | 1 → 1 → 1 | 0 → 0 → 0 | g8 | – | 3 → 5 | frei | nein |
| konto4 | 3 | 2790 → 2790 → 2790 | 63 → 63 → 63 | 133 → 133 → 133 | 3 → 3 → 3 | 3 → 3 → 3 | g8+th | – | 3 → 5 | frei | nein |
| konto5 (Schießstand) | 3 | 3870 → 3870 → 3870 | 40 → 40 → 40 | 80 → 80 → 80 | 2 → 2 → 2 | 1 → 1 → 1 | g8 (im Spiel Leih-Gläser) | – | 3 → 5 | frei | nein |
| v4 Testordner | 4 | 9674 → 9674 → 9674 | 161 → 161 → 161 | 404 → 404 → 404 | 2 → 2 → 2 | 25 → 25 → 25 | g8 | r308:200 | 4 → 5 | frei | nein |
| v4 test-modi | 4 | 4321 → 4321 → 4321 | 63 → 63 → 63 | 133 → 133 → 133 | 3 → 3 → 3 | 3 → 3 → 3 | g8+th | – | 4 → 5 | story (XP 1500) | nein |

  Uhrzeit: wie vorher plus Laufzeit (z. B. 575,6 → 575,7 Min.); negative `uhrzeit` (−1,3541), `fit` mit zh/zv/ch/cv, negatives `usd` (−300) bleiben; `vehicles` wird ergänzt. Kein Test-Knopf, Level-Anzeige nur im Story-Modus.
- `neukonto.js`: neues Konto → Moduswahl → Story → Tutorial Schritt 1, Server v5; Freie Jagd → kein Tutorial. `xpGeben`, `levelSetzen`, `tXp`, `tLevel` im echten Spiel `undefined`; `?test=1` + 5× Tippen → kein Geld; `TL_TESTORDNER=true` in der Konsole → kein Startgeld.
- `spiel.js` (Durchspielen): Kanzel, Schuss (Rehbock 70 m, Lunge), Bergen, Wildkammer (Haken, ganz verkaufen +199 $), Laden über die Lodge (`?test=1` → kein Geld), Schlafen (−100 $, Tag 3→4), Neuladen → alles gleich.
- `moduswechsel.js`: Freie Jagd (9.674 $, 404 Punkte, Strecke 25) → Story (3.000 $, 0 Punkte) → zurück: **freier Stand vollständig erhalten**.
- `testordner.js`: Testordner ohne Anmeldung, eigener Speicher `tltest:`, Test-Menü, +XP, Level setzen, Testgeld im Spiel und im Laden (100.000 $ / +100.000 $). Echter Laden mit `?test=1`: bleibt bei 3.000 $.
- `ansprechen.js`: Überlappung bei 1180×664, 1180×690 (Touch) und 1440×860 (Laptop) → **keine Überlappung** der Bedienelemente (Bilder `bilder_release/ans_*.png`).
- `tutorial.js`: komplettes Jagdschein-Tutorial (alle 38 Schritte, mit Neuladen) → nach der Urkunde 18:00, vor der Lodge sofort 12–13 Stück auf den Lichtungen; nach Neuladen 15 Stück (Bilder `bilder_release/W1_kanzel_lichtung.png`, `W2_fernglas.png`, `J26_auswertung.png`).

## Offene Punkte
- **Punkte heute nach dem Schlafen**: Beim Tageswechsel bleiben manchmal alte Rest-Punkte in „Punkte heute“ stehen; die Gesamtpunkte stimmen. War schon im alten Spiel so.
- **Testordner**: Nach dem Neuladen springt die Uhr auf 19:30 (Gast-Speicher). Mit echtem Konto bleibt die Uhrzeit erhalten.
- **Stück-Anzeige beim Ansprechen** (gewünscht sichtbar) zeigt Wildart und „NICHT FREI – Kitz vor Ricke!“ – die Prüfung ist damit leichter.
- Munitionskauf im Laden: Testskript angepasst, aber nicht erneut automatisch bestätigt.
- Lampen-Knopf erscheint nur zu Fuß, beim Ansprechen (Kanzel) nicht sichtbar – darum dort nicht geprüft.
- `supabase/treeline_release_v5.sql` ist optional und muss bei Bedarf einmal im Supabase-SQL-Editor ausgeführt werden.
- GitHub Pages selbst (github.io) ist aus der Testumgebung nicht erreichbar; geprüft wurde der Inhalt von `main` über GitHub (SAVE_V 5, Story-Modus geladen, test-modi/ weg).

## Vorschlag „Was ist neu“
Der Eintrag vom 07.12. („Großes Update: Story-Modus, Wildkammer, echte Geschosswirkung, Trophäen und Gläser in 3D“) ist im Spiel. Zusätzlicher Punkt möglich: „Nach dem Jagdschein zieht sofort Wild auf die Lichtungen; beim Ansprechen liegen die Knöpfe jetzt unten.“
