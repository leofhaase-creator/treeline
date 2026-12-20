# Release 20.12.2026: alles von `entwicklung` ins echte Spiel

**Branch:** `feature/release-dez-2` (PR #16 → `entwicklung`).
**Ergebnis: LIVE** (siehe ganz unten).

## Rückweg
- Letzter `main`-Stand vor diesem Release: **`d24d873aafaa27b9308557316921f1f6d2d6604d`**
- Archiv-Branch: **`archiv/2026-12-20-main`** (derselbe Commit). Dateien zurückholen: `git checkout archiv/2026-12-20-main -- <pfad>`
- **Zurückdrehen nach dem Release:** `git revert -m 1 <Merge-Commit des Release-PRs>` auf `main`, pushen. Alternativ ganz zurück auf `d24d873`.
- Achtung: Wer nach dem Release gespielt hat, hat einen Stand v12 auf dem Server. Der alte Code (v9) kann ihn lesen, kennt aber die neuen Felder (Monat/Jahr, Wildbestand, Marken, benannte Stücke) nicht und lässt sie beim nächsten Speichern weg. Alles Alte (Geld, Waffen, Trophäen, Wildkammer …) bleibt. Darum Zurückdrehen nur im Notfall.

## Was drin ist
`main` stand auf `SAVE_V` 9 (letztes Release: Fahrzeuge 09.12.). Jetzt kommt alles seit dem 09.12. ins echte Spiel:
- PRs bis #15 sind alle in `entwicklung` (geprüft): #1, #2, #4, #5, #7, #8, #9, #10, #12, #13, #14, #15 gemergt; #3 ging nach `main`; **#6** (Rehbock-Scan → `main`) wurde geschlossen, ohne zu mergen (der Inhalt kam über #8 `release-geweihe`); #11 gemergt. Nichts fehlt. Offene PRs gibt es keine.
- Jahreszeiten (Monat/Jahr, Wildbestand, Geweih-Wachstum mit Bast und Fegen), Scan-Geweihe (Rothirsch, Rehbock, Damhirsch).
- Flüssig: Schuss ohne Ruckeln, Auto-Lag, Fuchs-Lauf.
- Wild & Trophäen: Damhirsch-CIC, Auslage, Altersverteilung, mehr Schwarzwild, Knopf „Haupt“, Muskeln im Körper.
- Trophäe auf Eichenschild (Schädel flach, Geweih ungebogen), Trophäenwand + Schild „Trophäen ansehen“.
- Lodge-Alltag (Haupt ansehen, Schlafen, Aufbrechen Pflicht), Sterne, Hege-Wirkung und Marken.
- **Neu in diesem Auftrag:**
  - Reparatur Auswertung: bei „Fell: an“ sind Knochen, Muskeln und Organe nicht mehr sichtbar (auch nicht bei älteren Schüssen ohne Anatomie); die drei Knöpfe sind dann blass, in der Legende steht ein Hinweis. In den Ansichten „Knochen“/„Organe“ werden Teile, die aus dem Körper ragen (z. B. Keulenknochen hinter dem Hinterteil, Schädel vor dem Kopf), einmal je Auswertung hinter die Haut gesetzt (`js/muskeln_innen.js`: `haut`/`innenHaut`, Haut-Eckpunkte mit Normale; beim Fuchs passten die alten Ellipsoide nicht zu den Rippen). Geprüft bei Rehbock, Rothirsch, Ricke, Keiler, Bache, Fuchs: 2–6 % der Eckpunkte wurden versetzt, größter Versatz 4–14 cm, ca. 100 ms einmalig (im langsamen Testbrowser). Nur die Anzeige ändert sich, keine Werte.
  - **Benennen freigeschaltet:** `BEN` in `js/marken.js` ist jetzt immer an. Benannte Tiere bleiben im Revier; sie verschwinden nur durch deinen Schuss oder Altersschwäche (Höchstalter der Art + 4 Jahre: Rotwild 22, Damwild 20, Rehwild 17, Schwarzwild 16, Fuchs 13).
  - „Was ist neu“ vom 20.12.2026 in `js/login.js`.
- **Nur im Testordner geblieben** (liegen in `werkzeuge/testordner/`, kommen nur durch `testordner.sh` hinein): Trophäenraum, Hege-Fenster mit „+ 1 Jahr“, „Bestand neu füllen“, „Gebiet leeren“, Testgeld, Test-Menü, +XP, Start ohne Anmeldung. `hegetest.js` bleibt unverändert (nur Test).

## Geänderte Dateien (dieser Auftrag)
`js/anatomie.js`, `js/review.js`, `js/muskeln_innen.js`, `js/marken.js`, `js/login.js`, `CLAUDE.md`, neu `werkzeuge/browsertests/release_dez2/` (basis, echt, fell2, fell4, inspekt, messen, wasd, auto_pc), `berichte/release-dez-2.md`, Bilder in `berichte/release-dez-2/`.

## Spielstand
`SAVE_V` **12** (in `main`: 9). Migrationen `SAVE_MIGR[9]` (v10: monat, jahr, wild), `[10]` (v11: marken), `[11]` (v12: benannt). In diesem Auftrag **keine neuen Felder**. Ein Stand von `main` (v9) läuft beim ersten Laden v9→v10→v11→v12; der Wildbestand wird dabei neu angelegt, Monat = September, Jahr 1; alles andere bleibt. Der migrierte Stand wird einmal automatisch neu hochgeladen.

## Neue globale Namen
Keine neuen in diesem Auftrag (`MUSI` bekam nur `haut`, `innenHaut`). Aus den früheren Aufträgen: `RBS, GWW, RWS, RSC, TBR, MARKE, JL/JZW …` (dort geprüft).

## Prüfungen
| Prüfung | Ergebnis |
|---|---|
| `jahreszeiten/migration_v10.js`, `migration_v11.js`, `migration_v12.js` | alle OK (18 / 29 / 40 Prüfpunkte) |
| `fahrzeuge/migration_v7.js` | bekannte Altlast: 12 „FEHLER“-Zeilen (fest eingebaute alte Versionsnummern), nicht von diesem Release |
| `release/migration_test.js` | nicht ausführbar: braucht Testmaterial (echte Spielstände), liegt nicht im Repo. **Nicht geprüft mit echten Ständen der Freunde.** |
| Echtes Spiel mit Anmeldung am Ersatz-Server (PostgreSQL + `supabase/*.sql`), `release_dez2/echt.js`, 1180×820 Tastatur/Maus und 844×390 Touch | je 21 Prüfpunkte OK: keine Testfunktionen, Startgeld 3000 $, Fernglas, Benennen (Name, Schutz und Stück nach Neuladen wieder da), Schuss, Auswertung, Fell an/halb/Muskeln/Knochen, Knopf „Haupt“, präparieren (−800 $), Schild „Trophäen ansehen“, Trophäen-Ansicht, Autofahrt, **keine Konsolenfehler** |
| PC-Besonderheiten | WASD läuft (`wasd.js`), Autofahrt mit Taste W bestätigt (v = 5,4 m/s). Mausdrehen braucht Zeigersperre: im Testbrowser nicht möglich. Im Testbrowser mit ~1 Bild/s kam die Autofahrt per echter Taste W nur schleppend voran; per Touch-Gas 60 m |
| grep im Hauptordner (`index.html`, `shop.html`, `js/`) | keine Test-Menüs, kein Testgeld, kein Start ohne Anmeldung, kein Trophäenraum, keine Hege-Abkürzungen (nur die bekannten Schalter `TL_TESTORDNER` für Pfade und Server) |
| Selbstprüfung des Diffs (code-review, hoch) | 1 wichtiger Fund (Haut-Netz könnte Augen/Geweih mitnehmen → jetzt nur das größte Netz), 6 kleine (Nachbarring, Fell „an“ spart Rechnen, Legende-Hinweis, ältere Schüsse ohne Anatomie, Hüllen-Prüfung, Doku); alle behoben |

Bilder: `berichte/release-dez-2/01_knochen_fell.jpg` (Knochen innen, Fell an, 3 Arten), `02…`, `03…` (Laptop), `04…` (iPad quer).

## Offene Punkte
- Mit echten Ständen der Freunde nicht getestet (siehe oben). Falls ein Stand beim Laden nicht ankommt: er wird als `saveKaputt` gesichert, nie gelöscht.
- Benannte Tiere sind nicht auf eine Höchstzahl begrenzt; wer sehr viele benennt, hält den Bestand einer Art über dem normalen Maß (nur Hinweis, kein Fehler).
- Ältere Spieler mit zwischengespeichertem Spiel (Cache) laden die neue Fassung beim nächsten Neuladen; bis dahin läuft die alte.
- Rehbock-Bast und Scan-Schädel: siehe `berichte/geweih_trophaee.md` (rau in der Nahaufnahme).
- Zeigersperre/Mausdrehen am PC nicht im Testbrowser prüfbar.

## „Was ist neu“ (in `js/login.js`, 20.12.2026)
Trophäen auf dem Eichenschild, Benennen (Tiere bleiben), Sterne und Hege, Lodge-Alltag, flüssiger Schuss, Auswertung mit sauberem Fell/Knochen-Bild.

## Ergebnis (20.12.2026)
- **Live:** `main` = `94d744a` (Merge PR #17 `entwicklung` → `main`). Vorher: PR #16 (Reparatur) nach `entwicklung`, PR #18 (Testordner-Dateien von `main` in `entwicklung`, nur wegen Konflikten in `test/`; `js/`, `index.html`, `shop.html` unverändert).
- **Testordner:** `test/` aus `entwicklung` gebaut und als Commit `083303b` nach `main` (nur `test/`, 5 Dateien geändert). Link: https://leofhaase-creator.github.io/treeline/test/
- **Rückweg:** `d24d873aafaa27b9308557316921f1f6d2d6604d` (Archiv `archiv/2026-12-20-main`). Zurückdrehen: `git revert -m 1 94d744a` auf `main` (dann den Testordner-Commit `083303b` bei Bedarf behalten – er ändert nur `test/`).
- **Live-Prüfung** (`release_dez2/live.js`, echte GitHub-Pages-Seite, nur three.js lokal eingespielt): Anmeldefenster erscheint, `SAVE_V` 12, `BEN` an, kein `TL_TESTORDNER`, kein Hege-Knopf, keine Konsolenfehler. Beim ersten Aufruf gab `js/gangarten.js` kurz 503 (GitHub Pages direkt nach dem Ausrollen); beim zweiten Mal und per `curl` 200, keine Fehler.
- Offene PRs: keine (PR #6 war schon vorher geschlossen).
