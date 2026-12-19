# Sterne, Hege-Wirkung und Marken (19.12.2026)

**Branch:** `feature/sterne-marken` (von `entwicklung` dd8381d). **Ins echte Spiel (`main`)? Nein** – nur ein Pull Request nach `entwicklung`, nicht gemergt.

## Rückweg
- Letzter `main`-Stand vor einem Release: **`e71ab0f97b96b2e00e723278ba74c5e630a383a0`**. Dieser Auftrag ändert `main` nicht.
- Bei einem gemeldeten Fehler nach einem späteren Release: `git revert -m 1 <Merge-Commit>` oder zurück auf `e71ab0f`.

## Was gebaut ist
1. **Sterne im Fernglas** (`js/wildbestand.js`, `WB.sterne`)
   - Nur männlicher Rothirsch, Damhirsch, Rehbock (ab Jährling). Weibliche Stücke, Kälber/Kitze, Keiler und Fuchs bekommen keine Sterne.
   - 1–5 ganze Sterne = geschätztes Potenzial. 15 Stärkepunkte (`x.s`) = 1 Stern, 50 = 3 Sterne.
   - Junge Stücke werden nur nach dem Geweih im Verhältnis zum Alter (`WB.stufe` gegen die erwartete Stufe) geschätzt, plus eine feste Abweichung. Das Vertrauen in die echte Stärke wächst mit dem Alter: Jährling 30 %, ab 9 Jahren 100 %. Ein Stück mit 3 Sternen kann später 2 oder 4 haben.
   - Die Abweichung kommt aus dem Seed und dem Geweih-Jahr: dasselbe Stück zeigt im selben Geweih-Jahr immer dieselben Sterne (geprüft: 1152 Werte, 0 Abweichungen). Im nächsten Geweih-Jahr ändern sich bei 38 % der erwachsenen Stücke die Sterne.
   - Prüfung der Schätzung: im Mittel kein Fehler (Bias ≈ 0). Trefferquote steigt von ca. 33 % (1 Jahr) auf 100 % (ab 9 Jahren). Verteilung erwachsener Stücke ca. 15 / 22 / 26 / 22 / 15 % auf 1–5 Sterne.
   - Angezeigt als goldene Sterne mit „geschätzt“ auf der Fernglas-Karte (auch im Wärmebild-Fernglas, nie im Zielfernrohr).
2. **Hege-Wirkung** (`js/wildbestand.js`)
   - Junge erben nicht mehr nur vom Muttertier: Stärke = 50 % Muttertier + 50 % ein überlebendes Männchen (Rot/Dam/Reh, ab 2 Jahren) + Zufall (±25). Ohne passendes Männchen wie bisher vom Muttertier.
   - Kein neues Spielstand-Feld dafür (Stärke und Mutter standen schon im Bestand).
   - Beweis: `node werkzeuge/browsertests/wild_trophaeen/wb_sim.js hege 300` (300 Läufe; jeden Oktober werden 25 % der Männchen ab 2 Jahren erlegt: die schwächsten, die stärksten oder keine):

     | Mittlere Stärke der Jungmännchen (1–3 J.) nach | keine Jagd | schwache erlegt | starke erlegt | Abstand |
     |---|---|---|---|---|
     | 2 Jahren | 49,8 | 53,4 | 46,8 | 6,6 |
     | 3 Jahren | 49,8 | 55,7 | 45,0 | **10,7** |
     | 5 Jahren | 49,9 | 58,2 | 42,1 | **16,1** |
     | 10 Jahren | 50,2 | 62,9 | 37,3 | 25,6 |

     Nur der Nachwuchs (nach dem Start geboren): 3 Jahre 49,7 / 53,8 / 46,8; 5 Jahre 49,8 / 59,3 / 41,0; 10 Jahre 50,0 / 66,0 / 34,2.
     Nach 3 Jahren je Art (keine / schwache / starke erlegt): Rothirsch 50,1 / 56,9 / 44,9, Damhirsch 49,0 / 55,8 / 45,0, Reh 50,3 / 54,4 / 45,1.
   - Altersverteilung (300 Läufe, vorher/nachher): Anteil über 8 Jahre Rotwild 8,1 → 7,8 %, Damwild 6,6 → 6,6 % nach 10 Jahren – unverändert. Mit starker Jagd sinkt er auf 2–4 % (der Spieler erlegt die Alten, das ist gewollt).
   - Stärke bleibt immer zwischen 1 und 99 (Mindest-/Höchstwert in der Simulation geprüft).
3. **Markieren im Fernglas** (`js/marken.js`, neu)
   - Knopf „Markieren“ unter der Karte, sobald ein Stück angesprochen ist (Laptop: Taste H, der Knopf zeigt „(H)“). In jedem Fernglas außer dem Wärmebild-Fernglas; nie im Zielfernrohr. Alle Arten inklusive Fuchs und Kitz, unbegrenzt viele.
   - Dialog im Milchglas-Stil: Name bis 24 Zeichen, leerer Name → „Bitte einen Namen eingeben.“. Die laufende Nummer wird automatisch vergeben. Das Spiel pausiert, solange der Dialog offen ist.
   - Wird ein markiertes Stück gescannt, erscheint auf der Karte nur der Name (kursiv). Keine Nummer, keine Ohrmarke, kein Leuchten, kein Kartenzeichen. Dann heißt der Knopf „Umbenennen“.
   - Wiedererkennung über Stück-id und Seed des Wildbestands (wie in der alten Hege-Vorlage). Es wird nie `WB.stueck` abgefragt, das Spiel verrät also nicht, ob das Stück noch lebt.
   - Wird das Stück erlegt: Der Name steht in der Auswertung („ROTHIRSCH «DER ALTE»“), im Eintrag des Streckenberichts (`report`, Namensfeld geprüft, die Anzeige selbst nicht gesondert) und auf der Trophäe (Trophäen-Liste, Betrachter, Auswertungs-Kasten). Die Marke bleibt in der Liste.
   - Auf dem Laptop gehört H nur dann dem Markieren, wenn der Knopf zu sehen ist; sonst bleibt H beim Schultern.
4. **Liste „Meine Marken“** (Einstellungen → Zahnrad, Reiter Spiel, Knopf „Meine Marken (N)“)
   - Je Marke: Nummer, Name, Art, „Zuletzt gesehen“ (Monat · Jahr, Spieltag, grober Ort: bei einer Kanzel oder ca. N m Himmelsrichtung der Lodge), „Beim Markieren“ und „Beim letzten Scannen“ (Alter, Monat, Sterne), „Von dir erlegt: Monat · Jahr“ nur wenn du es selbst erlegt hast.
   - Das Spiel verrät nicht, ob das Stück noch lebt (auch nicht verdeckt: kein „verschwunden“, kein „tot“).
   - Umbenennen (gleicher Dialog) und Löschen mit Rückfrage „wirklich löschen?“ – „Ja, löschen“ / „Abbrechen“.
   - Bedienbar auf dem iPad quer (844×390) und am Laptop, Milchglas-Stil, `display` überall ausdrücklich gesetzt. Esc schließt Dialog und Liste (nur mit simulierten Tasten geprüft).
5. **Spielstand** (`js/save.js`): `SAVE_V` 10 → **11**. Neues Feld `marken`: `{n, l}` – `n` = nächste Nummer, `l` = Liste kurzer Arrays `[id, seed, nr, name, kk, t, m0, s0, erlegt, g]` (g = zuletzt gesehen: `[t, spieltag, ort, alterMonate, sterne, kk]`). Dazu `SAVE_MIGR[10]` (setzt `marken:null`, auch in jedem abgelegten Stand des anderen Modus), `saveMarken()` in `saveNormalize` (Name auf 24, Ort auf 60 Zeichen, ungültige und doppelte Einträge fliegen raus, `n` mindestens größte Nummer + 1) und `saveCollect`/`saveApply` im Spielstand-Hook von `marken.js`. Die Marken gehören zum jeweiligen Modus (Freie Jagd / Story) wie `wild`.
   - Optional neu in `ausruestung.trophaeen[]`: `mk` (Name der Marke zum Zeitpunkt des Präparierens). Alte Einträge ohne `mk` bleiben gültig.
   - **Supabase:** `supabase/*.sql` geprüft und mit einer echten PostgreSQL-16 gegen `werkzeuge/ersatz_server.py` durchgespielt: Speichern von v11 mit 5 Marken → `ok`, Laden liefert Version 11 und alle 5 Marken. Die Tabelle `treeline_konten.spielstand` ist `jsonb` ohne Feldliste, **die SQL-Dateien brauchen keine Änderung**. Grenze: die Funktionen lehnen Stände über 300 000 Bytes ab (`zu_gross`). Eine Marke braucht ca. 112 Bytes; mit 1000 Marken (113 KB) und 2000 Marken (229 KB) klappte das Speichern, mit 2500 Marken (287 KB inklusive Rest des Stands) kam `zu_gross`. Praktisch sind also ca. 2000 Marken möglich; das ist weit mehr, als man jagen kann (siehe offene Punkte).
6. **Testordner** (`werkzeuge/testordner/hegetest.js`): Test-Markieren (Knopf, Dialog, eigene Marken, Taste H, Schlüssel `hegemarken`) entfernt. Geblieben: Knopf „Hege“ mit „Nächster Monat“, „Gebiet leeren“ und der Liste der **echten** Marken (`MARKE.alle()`) mit „Herbeirufen“. Diese Abkürzungen stehen nur in `werkzeuge/testordner/`, nicht in `js/` oder `shop.html` (per `grep` geprüft). `werkzeuge/testordner.sh`: nur Kommentar angepasst.

## Geänderte Dateien
- `js/wildbestand.js` – Sterne, Hege-Vererbung, `WB.stufe/sterne/sternWahr` exportiert (`stufe()` selbst unverändert: 20 000 Zufallsvergleiche mit dem alten Stand, 0 Abweichungen)
- `js/marken.js` – **neu**
- `js/save.js` – SAVE_V 11, Migration, `saveMarken`
- `js/review.js` – Name in der Auswertungs-Überschrift
- `js/hirschtrophaeen.js` – Name auf der Trophäe (`mk`), Anzeige in Liste, Betrachter, Auswertung
- `index.html` – `<script src="js/marken.js">` nach `jagdzeiten.js`
- `werkzeuge/testordner/hegetest.js`, `werkzeuge/testordner.sh`
- `werkzeuge/browsertests/jahreszeiten/migration_v11.js` – **neu**; `migration_v10.js` angepasst (prüft bis v10, `SAVE_V` darf höher sein)
- `werkzeuge/browsertests/wild_trophaeen/wb_sim.js` (Modus `hege`), `treiber.js` (Touch-Option)
- `CLAUDE.md` – SAVE_V 11, Landkarte (`marken.js`, `wildbestand.js`, `hegetest.js`, Migrationstests)
- `berichte/sterne-marken.md`, `berichte/bilder_sterne_marken/`

## Neue Spielstand-Felder
`marken` (oberste Ebene, je Modus) und optional `ausruestung.trophaeen[].mk`. Sonst nichts.

## Neue globale Namen
`MARKE` (in `js/marken.js`). Vorher gesucht: `MK` ist in `jagdzeiten.js` schon vergeben und `MARKE` kam im Code nicht vor. In `wildbestand.js` nur lokale Namen im Modul. Im Testordner kein neuer Name (`HEGE` gab es schon).

## Tests
- `node werkzeuge/browsertests/jahreszeiten/migration_v11.js js/save.js`: 29 Prüfungen, **alle OK** (v1–v10 → v11, `marken:null`, abgelegter Stand des anderen Modus, vorhandene Marken bleiben, Name gekürzt, kaputte Marken bereinigt, Nicht-Objekt → null, unbekannte Felder aus v12 bleiben, unlesbarer Text → gesichert, nicht gelöscht).
- `migration_v10.js`: alle OK.
- **Nicht gelaufen / vorher schon kaputt:** `fahrzeuge/migration_v7.js` bricht ab (feste Prüfung „SAVE_V ist 7“, war schon vor diesem Auftrag so). `release/migration_test.js` braucht Testmaterial, das nicht im Repo liegt.
- Wild-Simulation: siehe Tabelle oben (`wb_sim.js hege 300`); Basislauf ohne Hege unverändert (Altersverteilung, Stärke 1–99).
- Browser (Testordner aus `/tmp/play`, Playwright + Chrome SwiftShader), 1180×820 (Laptop) und 844×390 (iPad quer mit Touch): Sterne und Knopf auf der Karte, Dialog (leer → Fehlertext, Leerzeichen werden entfernt), Name auf der Karte, Knopf „Umbenennen“, Liste über Zahnrad, Umbenennen, Löschen mit Rückfrage (inklusive „Abbrechen“), Taste H öffnet den Dialog und schultert nicht, H ohne Fernglas schultert weiter, Zielfernrohr zeigt weder Knopf noch Sterne noch Namen, Wärmebild-Fernglas zeigt Sterne aber weder Knopf noch Namen, Abschuss eines markierten Rothirschs: Auswertung und Trophäe zeigen den Namen, Marke bleibt mit „Von dir erlegt“. **Konsolenfehler: keine** (ein Fehler beim Löschen-Rückfragen-Knopf wurde dabei gefunden und behoben, danach erneut geprüft).
- Bilder (JPG) in `berichte/bilder_sterne_marken/`: `pc_01` Fernglas mit Sternen und Knopf, `pc_02` Dialog, `pc_03` Name im Fernglas, `pc_04` Liste, `pc_05` Wärmebild ohne Knopf, `pc_06` Auswertung mit Name, `pc_07` Trophäe mit Name, `ipad_01`–`ipad_05` (Karte, Dialog, Einstellungen, Löschen-Rückfrage, Liste mit „Von dir erlegt“ – dort künstlich gesetzter Monat).

## Entscheidungen, die du kennen solltest
- **„Tag“ in „Zuletzt gesehen“:** Ein Spieltag ist im Spiel ein Monat. Darum steht dort Monat · Jahr und der Spieltag in Klammern.
- **Sterne auch im Wärmebild-Fernglas**, aber Knopf und Name nicht (so war der Auftrag gelesen: nur das Markieren fehlt dort). Sag Bescheid, wenn auch die Sterne dort weg sollen.
- **Trophäen-Name** wird beim Präparieren fest gespeichert. Wird die Marke später umbenannt, bleibt der alte Name auf der Trophäe.
- Der Ort ist grob: bei Kanzeln unter 45 m „bei der …“, unter 130 m „in der Nähe der …“, sonst „ca. N m <Richtung> der Lodge“.
- `CLAUDE.md` nannte SAVE_V schon als 10 (nicht 7); jetzt auf 11 korrigiert.

## Offene Punkte
- Bei sehr vielen Marken (ca. 2000) würde der ganze Spielstand die Server-Grenze von 300 000 Bytes überschreiten; es gibt absichtlich keine Obergrenze (Auftrag: unbegrenzt). Wenn das ein Thema wird: Grenze von z. B. 1000 Marken oder „älteste erlegte Marken zuerst weg“.
- Beim Test im Headless-Browser tauchte einmal das Pausenmenü über den Einstellungen auf, kurz nach dem Schließen des Dialogs (Wettlauf mit dem Wieder-Einfangen der Maus). Auf dem Basisstand nicht nachstellbar; bitte am echten Laptop einmal Dialog → Einstellungen probieren.
- Der Laptop-Ablauf (Maus einfangen/freigeben beim Dialog) wurde nur mit simulierten Tasten geprüft, nicht mit echter Maus.

## Vorschlag „Was ist neu“ (`login.js`, `TL_NEWS`)
- **Sterne:** Im Fernglas zeigen Hirsche und Rehböcke jetzt 1–5 Sterne für das geschätzte Potenzial. Bei jungen Tieren ist die Schätzung noch ungenau – je älter, desto sicherer.
- **Hege wirkt:** Wer viele schwache Böcke und Hirsche erlegt und die starken schont, bekommt nach 2–3 Jahren spürbar stärkeren Nachwuchs. Umgekehrt wird das Wild schwächer.
- **Marken:** Im Fernglas ein Stück ansprechen und „Markieren“ tippen (Laptop: H). Du gibst ihm einen Namen und erkennst es später wieder. Alle Marken stehen in den Einstellungen unter „Meine Marken“.
