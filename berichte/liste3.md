# Update Liste 3 (12.12.2026)

Branch `feature/liste3` (von `entwicklung`), gemergt in `entwicklung` (`9e58991`).
**Release ins echte Spiel:** `main` Commit `ca6388f`.

**Rückweg-Commit `main` (letzter Stand vor diesem Release): `ad50101`.**
Bei einem gemeldeten Fehler: `git revert -m 1 ca6388f` auf `main` → Spiel ist wieder auf dem Stand `ad50101`.

- Echtes Spiel: https://leofhaase-creator.github.io/treeline/
- Testordner (gleicher Stand, mit Test-Hilfen): https://leofhaase-creator.github.io/treeline/test/

**Wichtig:** Mit diesem Release kommt auch alles ins echte Spiel, was bisher nur im Testordner war:
das **Bauen-Update** (Holz, Baupläne, Hochsitze bauen, `berichte/bauen.md`) und die kleinen Änderungen an
`js/gehen.js`, `js/gangarten.js`, `js/desktop.js` aus dem Gehen-/Gangarten-Auftrag. Die Gang-Evolution
(`test/gang-evolution…`) bleibt eine Prüfseite im Testordner.

Die im Auftrag genannten Dateien `claude/abendansitz-uebergabe.md` und `claude/treeline-teamarbeit.md`
gibt es in keinem Branch – sie konnten nicht gelesen werden.

## Was gebaut wurde

### 1. Start-Knöpfe beim ersten Start
Wer **neu** anfängt (oder „Neues Spiel“ wählt), sieht nur: **Schießen, Fernglas, Zielfernrohr (Zielen), Atmen, Ducken**.
Ausgeblendet sind am Anfang: Locken, Liegen, Zielstock, Schultern, Lampe, Planen.
Knöpfe, die nur in bestimmten Momenten kommen (Aktion, Bergen, Karte, Waffe, Wegpunkt), bleiben wie bisher.
**Alte Spieler:** ihre Knöpfe bleiben genau so, wie sie waren (alles sichtbar bzw. ihr eigenes Layout).
„Zurücksetzen“ im Knopf-Editor geht auf das Start-Layout; Knöpfe für Dinge, die man schon besitzt, bleiben dabei sichtbar.
Bild: `bilder_liste3/t1_start.jpg`

### 2. Tutorial
Neuer Schritt im Jagdschein-Tutorial direkt vor der Urkunde: **„Knöpfe einstellen“** – zeigt auf das Zahnrad
und erklärt, dass man Knöpfe selbst ein- und ausblenden und verschieben kann.
In der Freien Jagd kommt einmal ein kurzer Hinweis dazu.
Bild: `bilder_liste3/t1_editor.jpg`

### 3. Frage beim Kauf
Kauft man etwas, dessen Knopf ausgeblendet ist (Taschenlampe → Lampe, Bauplan → Planen), kommt die Frage
**„Knopf hinzufügen?“** mit „Nein“ / „Einblenden“. Bei „Nein“ wird nicht noch einmal gefragt.
Am Laptop (Tastatur) wird nicht gefragt, dort gibt es Tasten.
Bild: `bilder_liste3/t1_frage.jpg`

### 4. „Ladung ablegen?“ – entschieden so
Die Frage kommt genau dann, wenn man sonst nicht weiterkommt oder es offensichtlich passt:
- **Beim Aussteigen** an einem passenden Ort:
  Wild an Bord nahe der Schlachtkammer → „Wild abladen?“ · Holz nahe einer Baustelle → „Holz verbauen?“ ·
  Holz nahe der Holz-Palette → „Holz abladen?“ · Futter nahe einer Kirrung/Futterstelle → „Futter einfüllen?“
- **Wenn die Ladefläche blockiert ist:** Holz aufladen, aber Futter liegt drauf → „Futter ablegen, Holz laden“
  (Futter wird hinter dem Fahrzeug abgelegt und kann wieder aufgenommen werden). Futter laden, aber Holz liegt drauf
  → „Holz abladen, Futter laden“. Wild laden, aber Holz/Futter liegt drauf → passende Frage.
- Am Laptop: **Enter** = Ja, **Esc** = Nein.

### 5. Knöpfe nebeneinander
Wenn an einer Stelle mehrere Dinge gehen (**Einsteigen/Aufsitzen, Wild abladen, Schlachthaus betreten**), erscheinen sie
als Reihe: 1 Knopf in der Mitte, 2 links/rechts, 3 in einer Reihe. Auf dem Handy rutscht die Reihe zur Seite,
damit sie nichts verdeckt. Am Laptop: **E** = erster, **1/2/3** = jeweiliger Knopf.
Bilder: `bilder_liste3/t2_reihe.jpg`, `bilder_liste3/t6_reihe_handy.jpg`

### 6. Holz auf Fahrzeugen sichtbar
Über der Ladefläche steht **„Holz n/max“**. Ist das Fahrzeug leer und steht es nahe an Holz-Palette oder
Holz-Stapel, zeigt ein **blauer Rahmen** den Ladeplatz mit „Holz 0/max“. Im Fahrersitz und aus großer Entfernung
ist die Anzeige aus.
Bilder: `bilder_liste3/t2_rahmen.jpg`, `bilder_liste3/t2_truck_holz.jpg`

### 7. „Holz verbauen“ im Fenster „Baustelle ansehen“
Neuer Knopf **„Holz verbauen (n)“** – nimmt Holz aus Fahrzeugen und Stapeln in der Nähe. Ist kein Holz da,
ist er grau mit Hinweis.
Bild: `bilder_liste3/t2_site.jpg`

### 8. Salzlecke ohne Stein
Die Salzlecke wird als Pfahl **ohne** Salzleckstein gebaut. Danach kommt die Meldung, dass man einen Salzleckstein
(Futter-Bestellung am Schuppen) aufsetzen soll. Schon gebaute Salzlecken mit Stein bleiben so.

### 9. Sitzhöhe in den Türmen
- Hoher Ansitzturm: Augenhöhe **6,70 m** (vorher 7,20 m – zu hoch)
- Ansitzturm: Augenhöhe **7,15 m** (vorher 6,95 m – zu tief)
Bild: `bilder_liste3/h_vergleich.jpg`

### 10. Neue Kanzeln statt der alten
Die alte gescannte Kanzel wird nicht mehr geladen. Stattdessen stehen an den 3 festen Plätzen die kleinsten neuen Modelle:
**Dickung und Waldwiese: Hochsitz Spitzdach**, **Feldwiese: Ansitz Wellblech**.
Augenhöhe 4,75 m, Wild-Zonen wie vorher, nichts blockiert den Schuss. Absteigen („Abbaumen“) geht durch Blick nach
unten oder nach hinten zur Leiter; die Tutorial-Texte sagen das jetzt so.
Bilder: `bilder_liste3/t3_aussen.jpg`, `bilder_liste3/t3_sitz_waldwiese.jpg`, `bilder_liste3/t3_sitz_feldwiese.jpg`, `bilder_liste3/r1_echt_kanzel.jpg`

### 11. Mehr Level, mehr Forschungspunkte
- Höchstes Level jetzt **50** (vorher 20).
- XP bis Level 20 unverändert. Danach wird jeder Schritt etwas größer (+4 % pro Level): Level 21 braucht 2.110 XP mehr, Level 50 liegt bei 131.610 XP.
- Forschungspunkte: weiter pro Level wie bisher, dazu **alle 5 Level Bonuspunkte**. Level 20 = 61 Punkte, Level 50 = 157 Punkte.
- Der Forschungsbaum zeigt mehr Zeilen; ganz unten: „weiter bis Level 50 – übrige Forschungspunkte bleiben dir für spätere Updates“.
Bild: `bilder_liste3/t5_baum.jpg`

## Geänderte Dateien
- `js/steuerung.js` – Start-Layout, Kauf-Frage, allgemeine Frage-Box (`STEU.frage`)
- `js/storytut.js` – Tutorial-Schritt „Knöpfe einstellen“, Abbaumen-Text
- `js/aktionen.js` **(neu)** – Knopf-Reihe, „Ladung ablegen?“ beim Aussteigen, Frage beim Wild-Laden
- `js/bauen.js` – Holz-Anzeige auf Fahrzeugen, „Holz verbauen“, Salzlecke ohne Stein, Futter-Frage, Turm-Höhen
- `js/kirrung.js` – Salzlecke ohne Stein, Futter ablegen/einfüllen, Holz-Frage
- `js/hochsitzscan.js`, `js/island.js`, `js/world.js` – neue Kanzeln
- `js/modi.js` – Level 50, Forschungspunkte
- `js/save.js` – `SAVE_V` 9
- `index.html` – lädt `js/aktionen.js`
- `test/` – neu gebaut mit `werkzeuge/testordner.sh`
- Tests: `werkzeuge/browsertests/liste3/`

## Neue Spielstand-Felder
- `SAVE_V` **9**, Migration `SAVE_MIGR[8]` (v8 → v9, ändert nichts am Inhalt).
- In `einstellungen`: `knAus` (Liste ausgeblendeter Knöpfe), `knHatte` (schon gefragte Käufe), `knTipp` (0/1).
  `saveNormalize` prüft sie; fehlen sie (alte Stände), bleibt alles sichtbar.

## Neue globale Namen
Keine neuen globalen Variablen (vorher gesucht). Neu sind nur:
- Datei `js/aktionen.js` (läuft gekapselt, keine globalen Namen)
- HTML-IDs `knFrage`, `aktReihe`; Klasse `aktReihe` am `body`
- Neue Funktionen an bestehenden Objekten: `STEU.START_AUS/KAUF/knAus/knSichtbar/knEin/knFrage/frage/frageOffen`;
  `KIRRUNG.stelleNah/fzFutter/fzPasst/fzEinfuellen/fzAblegen`; `BAU.baustelleBei/ladung/verbauenAlles/TYP/LAD`; `HS.kg`
- Konstante `HS_NEU` innerhalb von `hochsitzscan.js`

## Tests (alle ohne Fehler)
Testbrowser (Playwright + SwiftShader), jeder Schritt mit Bildern geprüft:
- `t1_knoepfe.js` – alter Spieler alles sichtbar; neuer Spieler Start-Layout; Freie-Jagd-Hinweis; Lampe kaufen → Frage → Einblenden; Bauplan → Nein → bleibt aus, keine zweite Frage; Editor zeigt ausgeblendete Knöpfe; Tutorial-Schritt 38/40.
- `t2_bauen_ladung.js` – blauer Rahmen + „Holz 0/16“; Futter auf dem Truck → Frage → Futter abgelegt, 16 Holz geladen; Aussteigen an der Baustelle → „Holz verbauen?“; Baustellen-Fenster „Holz verbauen (4)“; Salzlecke fertig ohne Stein; Knopf-Reihe mit 3 und dann 2 Knöpfen.
- `t3_kanzeln.js` – 3 neue Kanzeln, Augenhöhe, Zone, Schuss frei, Ab-/Aufbaumen.
- `t5_level.js` – XP-/Punkte-Tabelle, Forschungsbaum.
- `t6_handy.js` – Handy (844×390) und iPad: Reihe im Bild, nichts verdeckt, Frage-Box groß genug.
- `t7_alt_v8.js` – alter v8-Stand → v9, Bauen bleibt, alle Knöpfe sichtbar, keine Frage; Rauchtest 26 Wild.
- `migration_v9.js` – 23 Prüfungen v1–v8 → v9.
- `r1_echt.js` – **echtes Spiel** über den Ersatz-Server (PostgreSQL + `supabase/*.sql`): keine Test-Knöpfe, Start-Layout, Kanzeln, Level 50, Server speichert v9; alter v8-Stand in der Datenbank → nach Neustart v9, Geld und Bauen erhalten, alle Knöpfe sichtbar.
- Alte Tests `fahrzeuge/migration_v7.js` und `bauen/migration_v8.js`: mit Zielversion 9 alles OK.

## Offene Punkte
- `fahrzeuge/migration_v7.js` und `bauen/migration_v8.js` erwarten noch die alte Versionsnummer (7 bzw. 8) als Ziel – müssten auf `SAVE_V` umgestellt werden.
- `release/migration_test.js` nicht gelaufen (das Testmaterial liegt nicht im Repo).
- Das alte Kanzel-Modell (`models/hochsitz…`, `hochsitz.json`) wird nicht mehr geladen, liegt aber noch im Ordner.
- Die neuen Kanzeln haben keine Fenster mehr; das alte `js/tutorial.js` (alte Karte, wird nicht benutzt) erwähnt noch Fenster.
- `test/models/bauen` ist jetzt doppelt (auch im Hauptordner) – schadet nicht, kann bei Gelegenheit raus.

## Vorschlag „Was ist neu“
> **Neu in Treeline**
> - Aufgeräumter Start: am Anfang nur die wichtigsten Knöpfe. Weitere Knöpfe kannst du über das Zahnrad selbst ein- und ausblenden – und wenn du etwas Neues kaufst, fragt das Spiel, ob der Knopf dazukommen soll.
> - Bauen: Holz kaufen, transportieren und eigene Hochsitze, Futterschalen und Salzlecken bauen.
> - Fahrzeuge zeigen jetzt, wie viel Holz geladen ist. Beim Aussteigen fragt das Spiel, ob du die Ladung gleich abladen oder verbauen willst.
> - Mehrere Möglichkeiten an einer Stelle (Einsteigen, Wild abladen, Schlachthaus) stehen als Knöpfe nebeneinander.
> - Neue Kanzeln an Dickung, Waldwiese und Feldwiese.
> - Bessere Sitzhöhe in den Ansitztürmen.
> - Level bis 50 mit mehr Forschungspunkten.
