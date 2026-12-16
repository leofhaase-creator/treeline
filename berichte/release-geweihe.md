# Release Geweihe (16.12.2026): Scan-Geweihe, Bast, Augen, Rosenstöcke

**Stand:** Branch `feature/release-geweihe` (enthält `feature/rehbock-stufen`, `feature/rehbock-scan`, `feature/rehbock-scan-stufen`, `feature/rotwild-scan-stufen`; `fell-bast` war schon in `entwicklung`).
**Ins echte Spiel (`main`)? Nein – nur Testordner.** Grund steht unten bei „Prüfungen“ (Test mit echten Spielständen nicht möglich).

## Rückweg
- Letzter `main`-Stand vor diesem Release: **`8473e01e5720dfcb19efd21ee76f3c0ec9cdefa6`**
- Archiv-Branch: `archiv/2026-12-16-main` (= derselbe Commit). Zurückholen: `git checkout archiv/2026-12-16-main -- <pfad>`
- Bei einem gemeldeten Fehler nach einem Release: `git revert -m 1 <Merge-Commit des Releases>` (oder zurück auf `8473e01`).

## Was gebaut ist
- **Rehbock-Gehörn nach Scan** (`js/rehbockscan.js`, Regeln `js/rehbockstufen.js`): Spießer, Vorder-/Hintergabler, drei Sechser-Formen, Achter, alter Bock; je schwach/mittel/stark. Alter, Stärke, Erbanlage und Seed kommen vom Wildbestand: derselbe Bock bleibt von Jahr zu Jahr derselbe.
- **Rothirsch-Scan-Geweih** (`js/rotwildscan.js`): Spießer bis Sechzehnender und alter Hirsch, je schwach/mittel/stark, rund 20 % ungerade. Stufe und CIC-Wertung kommen unverändert aus `hirschtrophaeen.js` (nur das Bild wird neu).
- **Damhirsch** bleibt (Schaufeln aus Scan), bekommt aber Bast und Fegen.
- **Bast** (`js/geweihwuchs.js`, `GWW`): Abwurf → Wachstum von unten nach oben aus dem Rosenstock (Sprossen nacheinander, Krone/Gabel/Schaufel zuletzt, ohne Skalieren) → Bast-Optik (dick, samtig matt, Kolben-Enden) → Fegen mit Bastfetzen → gefegt. Monate: Rothirsch Abwurf Feb–Mär, Bast Apr–Jul, Fegen Aug · Damhirsch Abwurf Apr–Mai, Bast Jun–Aug, Fegen Sep · Rehbock Abwurf Nov–Dez, Bast Jan–Apr, Fegen Mai. Im Bast und ohne Geweih: keine Trophäe, Hinweis „im Bast“ / „Geweih abgeworfen“.
- **Augen** (feucht, Glanzpunkt) bei allen Wildtieren, **Rosenstöcke ohne Lücke** (Hautkragen), Rotwild-Fell in den alten Farben (Sommer/Winter bleibt).
- **Überall sichtbar:** Revier, Fernglas, Zielfernrohr, Auswertung mit CIC/Medaille, Wildkammer, Trophäenwand (gefegt). Rehbock Spießer/Gabler: keine Wertung, präparieren 300 $. Nah = volle Fassung, ab etwa 22 m leichte Fassung.
- **Trophäenwand/Betrachter:** Rothirsch jetzt mit Scan-Geweih; Rehbock neu (verkleinerter Hirsch-Schädel + Rehbock-Gehörn). Die Wand sortiert Rehbock-Punkte mit +80, damit Rehböcke neben den Hirschen vorkommen.
- **Lizenzen** aller Scans stehen in der Lizenzliste auf dem Startbildschirm (`#credits`).
- **Speicher:** Stücke, die aus dem Spiel genommen werden, geben ihre Geweih-Geometrien frei (`GWW.melde/sweep`).

## Geänderte / neue Dateien
Neu: `js/rehbockstufen.js`, `js/geweihwuchs.js`, `js/rotwildscan.js`, `js/rehbockscan.js`, Modelle `models/trophaeen/rotwild_stufen/`, `models/trophaeen/rehbock_stufen/`, Prüfskripte `werkzeuge/browsertests/geweihe/`, Bilder `berichte/bilder_release_geweihe/`.
Geändert: `index.html` (4 Skripte), `js/hirschtrophaeen.js`, `js/geweihfell.js`, `js/jahreszeit_werte.js`, `js/wildbestand.js`, `js/login.js` („Was ist neu“), `js/glbassets.js`, `js/animals.js`, `js/boar3d.js`, `js/damwild.js`, `js/trophaeen.js`, `js/damwild_trophaeen.js` (Augen, Rosenstock, Farben aus den Teil-Branches), `CLAUDE.md` (Landkarte).

## Spielstand
- **Keine neuen Felder, `SAVE_V` bleibt 10, `js/save.js` unverändert.** Alte Trophäen/Wildkammer-Einträge funktionieren: die Stufe kommt aus den gespeicherten Werten (`st`, `seed`, `kg`). Neu sind nur optionale Zusatzwerte in Einträgen: `alt` (alter Hirsch), bei Rehbock `kk:'rehbock'`, `jahre`, `staerke`, `en`; in Wildkammer-Einträgen `ht`/`rb`.
- Wichtig: `main` steht auf `SAVE_V` 9. Dieses Release bringt mit `entwicklung` auch die **Jahreszeiten (v10)** ins echte Spiel – die Migration v9 → v10 läuft dort zum ersten Mal.

## Neue globale Namen
`RBS`, `GWW`, `RWS`, `RSC` (vorher per Suche auf Kollisionen geprüft: keine). In `HT` neu: `HT.rwsFertig`, `HT.bereit`, `HT.sofort`; `RSC.next`.

## Prüfungen
| Prüfung | Ergebnis |
|---|---|
| `jahreszeiten/migration_v10.js` | alle OK |
| `fahrzeuge/migration_v7.js` | in der Datei steht fest „v7“; mit 7→10 angepasster Kopie (nur Prüfwert geändert): alle OK |
| `release/migration_test.js` | **nicht ausführbar:** braucht das Testmaterial (echte Spielstände), das nicht im Repo liegt |
| Browser, 1180×820 und 844×390, Anmeldung per Ersatz-Server | Revier, Fernglas, Zielfernrohr-Schuss, Auswertung, präparieren, Wildkammer, Wand, Betrachter: keine Konsolenfehler. Linkes Auswertungs-Fenster scrollt bei 844×390 (wie bisher), Knopf erreichbar |
| Bast/Fegen je Art, mehrere Monate | Rothirsch Mär–Sep, Damhirsch Apr–Okt, Rehbock Nov–Mai: richtige Zustände, keine Löcher gesehen |
| Alte Trophäen (ohne `alt`/`kk`) + neue gemischt | Wand und Betrachter OK, Speichern + Neuladen: alle 4 Einträge da |
| Echtes Spiel ohne Test-Abkürzungen | keine Treffer für testhilfen/testladen/Testgeld/Test-Menü in `index.html`, `shop.html`, `js/` (nur bestehende Kommentare in `jagdzeiten.js`, `login.js`) |
| Selbst-Review des Diffs | Speicherleck gefunden und behoben (Geweih-Geometrien wurden nie freigegeben) |

## Offene Punkte
- **Ins echte Spiel erst nach dem Test mit echten Spielständen** (`release/migration_test.js` + Testmaterial vom Hauptchat) – dazu v9 → v10 für die Jahreszeiten.
- Rehbock-Bast: Parameter (`GWW.PREP_O.rehbock`) nur nach Augenmaß eingestellt; Nahaufnahmen im Bast sehen gut aus, Feinschliff möglich.
- Rehbock-Wandbild nutzt einen verkleinerten Hirsch-Schädel (kein eigener Rehbock-Schädel).
- Bei einem Schuss durch den Bast-Hirsch im Wildkammer-Fenster am Haken wurde nur ein Rehbock geprüft; ein Hirsch am Haken (Quad nötig) ist über `wkMakeItem`/`wkModel` geprüft (`t6_wk.js`).
- Rothirsch-Scan „sku“ steht unter CC BY-SA 4.0 – die Geweih-Dateien daraus ebenfalls.

## Vorschlag „Was ist neu“ (schon in `js/login.js`, Datum 16.12.2026)
Neue Geweihe nach 3D-Scans (Rehbock und Rothirsch), Bast mit Wachstum und Fegen für Rot-, Dam- und Rehwild, feuchte Augen, Jahreszeiten.
