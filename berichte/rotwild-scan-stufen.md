# Rotwild-Geweihe aus echten Scans – Prüfseite (16.12.2026)

**Branch:** `feature/rotwild-scan-stufen` (baut auf `feature/rehbock-scan-stufen` auf) · **PR:** nach `entwicklung`, offen, nicht gemergt
**Prüfseite:** https://leofhaase-creator.github.io/treeline/test/rotwild-scan-1216.html
**Rückweg-Commit (letzter `main`-Stand vorher):** `0af58e5` – bei einem Fehler: `git revert` des Main-Commits (siehe unten) zurück auf diesen Stand.
Nichts im Spiel geändert: nur die neue Prüfseite, die Geweih-Dateien und Werkzeuge. Kein Bast.

## Was gebaut ist
- 8 Geweih-Stufen aus 4 Modellen (Spießer, Sechser, Achter, Zehner, Zwölfer, Vierzehner, Sechzehnender, alter zurückgesetzter Hirsch), je Stange rechts und links.
- Ablauf (Werkzeuge in `werkzeuge/rotwild_scan/`): Stange aus dem Modell lösen → Volumen (Abstandsfeld, 0,25 cm) → Sprossen **entfernen** (Feld weich verschmolzen) →
  **Oberteil** (Krone/Gabel/Stangenende) eines anderen Scans ansetzen (Überblendung entlang der Stange, ≈ 7 cm) → Sprossen **ansetzen** (weich angeschweißt) → auf Ziellänge strecken → Netz, Farb- und Normalentextur.
- Prüfseite `test/rotwild-scan-1216.html` (+ `.js`): Rothirsch (September, gefegt) mit Scan-Geweih; drehen/zoomen; Knöpfe Vorn, Seite, Schräg, Von oben, Rose nah, Kopf nah;
  Vorher/Nachher (bisheriges Geweih aus `js/hirschtrophaeen.js`); „Alle Stücke“ (8 Reihen × schwach/mittel/stark, nur Kopf + Geweih, antippen → Einzelansicht); „Neue Varianz“; Lizenzen unten.
- Einstellbar über die Adresse: `?sink=` (Rose tiefer/höher, Standard 0,35 cm), `?tilt=` (Rosenachse zur Kopfhaut, Standard 0,25), `?aus= ?hoch= ?zur=` (Richtung der Stange), `?leicht=1`, `?stueck=zehner&st=1`, `?vorher=1`, `?alle=1`.

## Ziele
| Ziel | erfüllt | Bild |
|---|---|---|
| A – jede Stufe aus mehreren Scans zusammengesetzt, nichts erfunden | **ja** | `aufbau_0/2/4/6.jpg` (Äste mit Nummern), Tabelle unten |
| B – keine Lücken, Kanten, Nähte, Knicke; Sprossen weich; keine Lücke Rose ↔ Kopf | **ja** (kleine Reste siehe offene Punkte) | `nah_<stufe>.jpg` (jede Verschmelzstelle von zwei Seiten + Rose am Kopf), `nachher_rose_nah.jpg` |
| C – jede Stufe auf der Prüfseite sichtbar | **ja** | `uebersicht_0…4.jpg`, `touch_uebersicht_0/7.jpg` |
| D – jede Stufe schwach/mittel/stark, Varianz je Seed, ≈ 20 % ungerade | **ja** | `uebersicht_*.jpg`, `touch_neue_varianz.jpg` |

Bilder: `berichte/bilder_rotwild_scan_stufen/` (alle JPG unter 150 KB; 1180×820 Maus und 844×390 Touch). Konsole in allen Läufen ohne Fehler.

## Welche Stufe aus welchen Scans
Kurznamen: **cer** = Wapiti-Schädel (Uni Wyoming), **sku** = Hirschschädel (Giebel), **abw** = Abwurfstange (emm, nur rechts – links gespiegelt), **sta** = KI-Hirsch (iRahulRajput).

| Stufe | Unterteil | entfernt (verschmolzen) | angesetzt | Enden je Seite |
|---|---|---|---|---|
| Spießer | abw (gespiegelt links) | Aug- und Eisspross | Spitze = 4. Spross von cer (ab 30 % der Stange) | 1 |
| Sechser | cer | Eisspross, 4. Spross | Stangenende von abw (ab 50 %) | 3 (Aug, Mittel, Ende) |
| Achter | sku | links Eisspross | Gabel von cer (ab 48 %) | 4 |
| Zehner | abw | – | Gabel von cer (ab 50 %) | 5 (Aug, Eis, Mittel, Gabel) |
| Zwölfer | cer | – | Krone von sku (ab 50 %) | 6 |
| Vierzehner | sku | – | rechts Eisspross von cer, Krone von abw (ab 46 %) | 7 |
| Sechzehnender | cer | – | Krone von abw (ab 50 %) + ein Kronenende von sta (bei 80 %) | 8 |
| alter Hirsch | cer | – | Krone von sku (ab 48 %), alle Enden stumpf, kürzer | 5 |

Ungerade: eine Stange kommt aus der Nachbarstufe (ein Ende mehr oder weniger) und wird auf die Länge dieser Stufe gebracht (z. B. „ungerader Zwölfer 6 + 5“). Der Spießer ist nie ungerade.

## Stärken (Umformen desselben Netzes, keine eigenen Dateien)
- schwach / stark: Länge ×0,85 / ×1,15 · Masse (Dicke) ×0,85 / ×1,15 · Auslage −/+ 15 % (Biegung nach außen) · Kronenenden ×0,85 / ×1,15 · Perlung (Relief) ×0,7 / ×1,3.
- Je Seed: Länge ±5 %, Dicke ±3 %, Perlung ±8 %, Auslage ±4 %, je Seite ±1,5 %, jede Spross ±8 % → kein Stück gleicht dem anderen. Ungerade mit 20 % Wahrscheinlichkeit
  (Übersicht: erster Durchgang 7 von 21, nach „Neue Varianz“ 1 von 21 – Zufall um 20 %).

## Größen und Dreiecke
| Stufe | Länge mittel (cm, Seed 1) | Ziel | Datei (KB, Form + 2 Texturen) |
|---|---|---|---|
| Spießer | 41 / 40 | 30–45 | 462 |
| Sechser | 65 / 65 | 55–70 | 501 |
| Achter | 79 / 78 | 70–80 | 514 |
| Zehner | 89 / 89 | 80–90 | 518 |
| Zwölfer | 99 / 98 | 90–100 | 542 |
| Vierzehner | 105 / 104 | 95–105 | 553 |
| Sechzehnender | 111 / 111 | 100–115 | 562 |
| alter Hirsch | 84 / 84 | kürzer als Zwölfer | 520 |

- Je Stufe **24.000 Dreiecke nah** (12.000 je Stange) und **4.800 leicht** (Wechsel ab 22 m wie beim alten Geweih). Alle Geweih-Dateien zusammen **4,1 MB** (Ziel unter 6 MB).
- Farbe aus dem Wapiti-Scan gemessen: Stange dunkelbraun, Enden hell gefegt.

## Lizenzen (Details: `werkzeuge/rotwild_scan/QUELLEN.md`)
cer CC-BY-4.0 · sku **CC-BY-SA-4.0** · abw CC-BY-4.0 · sta CC-BY-4.0. Weil vier Stufen Teile von sku enthalten (Achter, Zwölfer, Vierzehner, alter Hirsch, ungerade Seiten daraus),
stehen die Geweih-Dateien unter CC-BY-SA-4.0. Die GLB-Quellen liegen nicht im Repo (`.gitignore`). Die „5. Quelle“ (bisheriges Giebel-Scan-Geweih) ist dasselbe Modell wie sku.

## Geänderte / neue Dateien
- neu: `test/rotwild-scan-1216.html/.js` (Vorlage in `werkzeuge/testordner/seiten/`), `models/trophaeen/rotwild_stufen/` und `test/models/trophaeen/rotwild_stufen/` (je 8 × `.bin` + `_farbe.jpg` + `_normal.jpg`),
  `werkzeuge/rotwild_scan/` (Werkzeuge, QUELLEN.md), `werkzeuge/browsertests/rotwild_scan/` (aufbau.sh, bilder.sh, pruefen.js, alle.js, nah.js, blatt.py, klein.py, naehte.json), dieser Bericht + Bilder.
- geändert: `werkzeuge/testordner.sh` (eine Zeile: kopiert `rotwild_stufen` nach `test/models/trophaeen/`).
- **nicht** geändert: `js/`, `shop.html`, `index.html`, `SAVE_V`, `SAVE_MIGR`, `TL_NEWS`.
- Neue Spielstand-Felder: keine. Neue globale Namen: nur auf der Prüfseite `RWS` und `vmLights` (vorher gesucht, keine Kollision im Spiel).
- Auf `main`: eigener Commit **`8473e01`** nur mit `test/rotwild-scan-1216.*`, `test/models/trophaeen/rotwild_stufen/`, `models/trophaeen/rotwild_stufen/`.

## Tests
- `werkzeuge/browsertests/rotwild_scan/bilder.sh` (Server aus `aufbau.sh`): Einzelansicht alle Knöpfe, Ziehen + Mausrad, Vorher/Nachher, Touch 844×390, Übersicht ganz (24 Bilder), „Neue Varianz“, Zelle antippen,
  Nahbilder aller Verschmelzstellen und der Rose je Stufe. Zusätzlich gegen den aktuellen `main`-Stand (dortiges `test/js/`) geprüft: lädt, keine Konsolenfehler.
- **Live geprüft:** GitHub Pages hat `8473e01` veröffentlicht; die Adresse oben lädt im Testbrowser alle 8 Stufen, zeigt den neuen Stand, Konsole ohne Fehler (`live_pages.jpg`).
- Geladen werden nur Hirschmodell, die 8 Geweih-Dateien und das alte Geweih (für Vorher) – kein Schwarzwild, Fuchs, Pflanzen, Wald.

## Offene Punkte
- Die sehr feine Perlung der Abwurfstange geht bei 0,25 cm Auflösung und Glättung zum Teil verloren; Relief kommt jetzt vor allem aus der Normalentextur.
- Die Rose des Wapiti-Schädels ist schlicht (kaum Perlen) – sichtbar bei Sechser, Zwölfer, Sechzehnender, altem Hirsch.
- Die Stangen werden über die Richtung Rose → Stangenende auf den Kopf gesetzt; die Augsprossen stehen dadurch recht flach nach vorn. Feinjustierbar mit `?aus/?hoch/?zur/?tilt`.
- Im Hautkragen ist das Fell an steilen Stellen leicht verzogen; die feine senkrechte Linie im Kopffell gehört zum Hirschmodell selbst (auch „Vorher“).
- cer ist ein Wapiti (enger Verwandter, keine Becherkrone) – die Kronen kommen deshalb von sku/abw. sta ist ein KI-Modell, daraus nur ein Kronenende.
- `berichte/hirschtrophaeen.md` gab es auf keinem Branch; als „Vorher“ dient `js/hirschtrophaeen.js`.
- Einbau ins Spiel (statt `HT.onHead`, CIC aus den neuen Netzen) wäre ein eigener Auftrag.

## Vorschlag „Was ist neu“
Neue Rothirsch-Geweihe aus echten 3D-Scans: vom Spießer bis zum Sechzehnender, jedes Stück etwas anders – erst einmal zum Anschauen im Testordner.
