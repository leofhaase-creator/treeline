# Januar-Update „Handy, Kleidung und Wildkameras“

Zusammengeführt auf `feature/update-januar`. **Nicht veröffentlicht, keine Mail verschickt.**
Rückweg vor dem Release: `main` = `c2676ec` (heutiges Spiel mit neuem Testordner; das Spiel selbst ist gleich wie `fcf6878`).

## Gebaut
- `origin/entwicklung` + `origin/main` zusammengeführt (Umzug, Google-Seiten, neue Update-Mails, Leopold OS). `CLAUDE.md` bleibt kurz, Einzelheiten stehen in `doku/module.md`.
- „Was ist neu“ 2027-01-02, 8 Punkte.
- Umzugs-Hinweis größer, Knopf „Neuen Link kopieren“, auf kurzen Bildschirmen zweispaltig. Ende 01.04.2027.
- Nach dem Ja zu Update-Mails: Hinweis auf Spam-Ordner und Kontakt.
- **Fehler behoben (gibt es schon im heutigen Spiel):** Wer direkt nach der Anmeldung den anderen Insel-Modus wählte, verlor im vorherigen Modus die heutigen Punkte, die heutigen Strecken-Einträge und die Uhrzeit. Behoben in `js/modi.js`. Schon verlorene Werte kommen dadurch nicht zurück.
- Alte Adresse: stand nur noch in `CLAUDE.md`, ist ersetzt. Alte Berichte bleiben, wie sie sind.

Geändert (eigene Arbeit): `js/login.js`, `js/konto.js`, `js/updatemail.js`, `js/modi.js`, `CLAUDE.md`, `doku/module.md`, `werkzeuge/browsertests/release_haasen/h.js` (Test beantwortet jetzt die Mail-Frage).
Spielstand: `SAVE_V` 14 (heute im Spiel 13), neue Felder `wetter`, `kleidung`, `wkam`, `bestell`, `handy`. Keine neuen globalen Namen durch diese Zusammenführung.

## In main/test/, aber nicht in diesem Branch
Nichts: Der neu gebaute Testordner löscht gegenüber `main/test/` keine Datei.

## Getestet (Testbrowser, Ersatz-Server mit lokaler Datenbank)
- Migration v1–v13 → v14 und volle alte Stände in allen drei Modi: nichts verloren. Alte Fassung noch offen und speichert später: neue Felder und die anderen Modi bleiben.
- `konto.js`, `zwei.js`, `angriffe.js` (Prüfungen mit „alter Fassung“ sind für die Zeit vor Haasenbrück geschrieben und wurden durch eigene Prüfungen ersetzt).
- Handy, Kleiderschrank, Wildkamera (auch Forschung, Galerie, Bestellung, Monatswechsel, Palette), Locken, Fahrzeuglicht in Revier, Freier Jagd und Story.
- Ein eigener Prüfer, der nicht mitgebaut hat, hat die Spielstand-Prüfungen wiederholt (Note 8/10) und den Modus-Fehler gefunden.
- Größen 1180×820, 844×390 und PC (1600×900): keine Konsolenfehler, keine fehlenden Dateien. Keine Test-Hilfen im Hauptordner. Start nicht langsamer.
- Nach der Fehlerbehebung noch einmal: Moduswahl in alle vier Richtungen, Änderungszeit je Modus auch mit altem Stand v13, `konto.js b c`; der Prüfer hat die Korrektur und die Prüfung mit der alten Fassung nachgeprüft (Note 9/10).
- Wie heute schon: Beim Wechsel wird die kurze Schussliste geleert; eine nicht erforschte Zweitwaffe wird im Story-Modus abgelegt (sie bleibt gekauft).
- Update-Mails: `test.py` und `test_spiel.js` ohne Fehler, SQL über den alten Stand und zweimal hintereinander. Mail-Bilder: `berichte/update-januar/`.

## Nicht geprüft / offen
- Kein echtes iPad mit Safari, kein echtes Supabase und Brevo.
- Laut `berichte/mails-einfach.md` (Nachtrag 2): `supabase/treeline_mails.sql` und die zwei Mail-Vorlagen noch in Supabase neu einsetzen, falls nicht schon passiert. Der Ablauf läuft schon, es ändert nur das Aussehen (Dankes-Mail, Supabase-Mails).
- Auf der Seite im Testbrowser hingen zwei Ladevorgänge, wenn zwei Fenster gleichzeitig zeichneten (Grafik ohne Grafikkarte). Auf echten Geräten nicht zu erwarten, aber nicht nachgewiesen.
- Nicht dabei: Unimog (PR #46), Testseiten (PR #54, #55).

## Reihenfolge für später
1. Update ins echte Spiel (erst nach „Update fertig, ins echte Spiel“).
2. Testmail nur an Leopold.
3. Erst nach Leopolds OK „An alle“.

## Testordner
Gebaut aus `feature/update-januar` und nach `main` gebracht (`c2676ec`, nur `test/`, nichts gelöscht). Online geprüft: https://treeline-jagd.de/test/ lädt ohne Fehler, geänderte Dateien gleich.
Im Testordner startet man ohne Anmeldung: Umzugs-Hinweis, Mail-Frage und „Moduswahl nach der Anmeldung“ lassen sich dort nicht prüfen (nur im Testbrowser geprüft).
