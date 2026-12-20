# Bericht: Jahreszeiten-Atlas (Prüfseite)

Branch `feature/atlas` (von `entwicklung`), in `entwicklung` gemergt, Testordner auf `main` neu gebaut (Commit `e7b1c18`, nur `test/`). **Kein Release ins echte Spiel.**
Rückweg (letzter `main`-Stand vorher): `fd4d8b5` · Adresse: https://leofhaase-creator.github.io/treeline/test/atlas.html

## Was gebaut
- **Gemeinsame Werte-Tabelle `js/jahreszeit_werte.js` (global `JZW`)**: alle Monatswerte für Boden, Gras, Laub, Büsche, Nadelbäume, Steine, Fell, Jungtier-Zeichnung und Geweih. `jahreslauf.js` und `geweihfell.js` lesen nur noch daraus. Werte 1:1 übernommen (Prüfung `werkzeuge/browsertests/atlas/vergleich_jzw.js`: alle Monate × Tageszeiten, Geweih, Fell gleich).
  - Je Pflanzenfamilie eigene Shader-Werte (z. B. `p:Tree-02` für Tree-02-1…4, `p:Bush` für Busch 01…05, `p:Teebaum`, `p:gras2:klee`), sonst gilt die Gruppe (`p:laub`, `p:busch`, `p:nadel`, `p:gras`, `p:boden`, `p:stein`). Neu je Gruppe: Helligkeit, Sättigung (Standard 1 = unverändert).
  - Fell je Wildart (`f:rot`, `f:reh`, `f:dam`, `f:sau`, `f:fuchs`), auf Wunsch je Stück (`f:kalb` …). Geweih `g:hirsch`, `g:damhirsch`, `g:rehbock` (Zustand, Wachstum, Bast-Dicke, Bast-Farbe). Kitz-Flecken / Frischling-Streifen je Lebensmonat (`j:kitz`, `j:frischling`).
- **Prüfseite `test/atlas.html`** (+ `atlas.js`, liegen in `werkzeuge/testordner/seiten/`, kommen mit `testordner.sh` nach `test/`). Lädt dieselben Spiel-Dateien aus `test/js/` (keine Kopien).
  - Links Auswahl (gruppiert), oben Monatsleiste, ◀ ▶, „Jahr abspielen“ (1 s je Monat), Hinweis „Rothirsch · Zwölfer · März · Geweih abgeworfen · Winterfell“.
  - Mitte 3D: wischen = drehen, zwei Finger / Mausrad = zoomen. Hintergrund grau (neutrales weißes Licht) oder Waldboden des Monats (Licht des Spiels um 12 Uhr, Schnee im Winter). „Kopf nah“ bei Hirsch, Damhirsch, Rehbock.
  - „12 Monate“: einmal je Monat gezeichnet, als ein Bild gezeigt (Monat antippen = dorthin).
  - Rechts Regler (sofort sichtbar), „Zurücksetzen“, „Auf Nachbarmonate übertragen“, „Werte kopieren“ (kurzer JSON-Block, nur Änderungen). Änderungen bleiben im Gerät (localStorage `tl-atlas-jzw`), bis man zurücksetzt. Damwild: Fellart normal/dunkler/schwarz.
  - Direkt aufrufbar: `test/atlas.html?art=hirsch-4&monat=3` (`&grund=wald`, `&fell=dunkler`). Gezeichnet wird nur bei Änderungen.
- **Link „Atlas“** nur im Testordner: Einstellungen → Jagdzeiten (unter „Test: Monat wählen“) und im Test-Menü.
- **`werkzeuge/atlas_einspielen.js`**: übernimmt kopierte Werte in die Tabelle.

## Wie eingefügte Werte zurück in JZW kommen
Leopold tippt „Werte kopieren“ und schickt den Block in den Chat, z. B. `{"jzw":1,"f:rot":{"winter":{"5":0.7}}}` (Schlüssel → Wert → Monat 1–12).
Dann: `node werkzeuge/atlas_einspielen.js '<Block>'` → schreibt die Zahlen in `js/jahreszeit_werte.js` (nur der Block zwischen `/*TABELLE*/` und `/*ENDE*/`), Testordner bauen, im Atlas prüfen. Neue Einträge (eine einzelne Baumart, ein einzelnes Stück) bekommen alle 12 Monate aus ihrer Gruppe.

## Bestand (Aufgabe 1)
**Wild (KINDS/GLB_VAR, damwild_spiel.js, wildgruppen.js) und was JZW je Monat setzt:**
- Rotwild: Kalb, Schmaltier, Alttier, Hirsch (Stufen Spießer, Sechser, Achter, Zehner, Zwölfer, Vierzehner, Sechzehnender – hirschtrophaeen.js). Fell: Winterfell-Anteil (Jan–Apr 1, Mai 0,5, Jun–Sep 0, Okt 0,5, Nov–Dez 1), Helligkeit, Sättigung. Geweih: Abwurf Feb–Mär, Bast Apr–Jul (Wachstum 35/60/85/100 %, Dicke 0,22, Farbe), gefegt ab Aug.
- Damwild: Kalb, Schmaltier, Alttier (Damtier), Damhirsch (Spießer, Knieper, geringer/mittlerer/guter/starker/kapitaler Schaufler), Fellarten normal/dunkler/schwarz. Fell: Winter (Jan–Mär 1 … Jun–Aug 0), Flecken (0,35 Winter … 1,1 Sommer). Schaufeln: Abwurf Apr–Mai, Bast Jun–Aug, gefegt ab Sep.
- Rehwild: Kitz, Schmalreh, Ricke, Rehbock (Atlas: Jährling, 2-, 4-, 6-, 9-jährig; Gehörn-Größe aus dem Alter wie im Spiel). Fell: Winter (Jan–Mär 1, Apr 0,6, Mai 0,2, Jun–Aug 0, Sep 0,3, Okt 0,7). Gehörn: Bast Jan–Apr, gefegt Mai–Okt, Abwurf Nov–Dez. Kitz-Flecken bis 5. Lebensmonat.
- Schwarzwild: Frischling (Streifen bis 4. Lebensmonat, im 5. verblassend), Überläufer, Bache, Keiler. Fuchs. Fell: nur Helligkeit/Sättigung (bisher ohne Jahreszeit).
**Pflanzen (glbassets.js PLANT, islandforest.js, gras2.js, forest.js):**
- Laubbäume Tree-01-1…4, Tree-02-1…4, Tree-03-1…4 (Gruppe laub: kahl, Herbstfarbe, Frühlingsgrün). Nadelbäume Teebaum A/M/Y (nadel: Frühling, Schnee). Büsche Bush-01…05, Hedge-01, Feldbusch „Busch“ (busch: kahl, Herbst, Frühling, Schnee).
- Pflanzen Flowers-01…04, Clover-01…05, Gras Grass-01…03 und 12 Grasarten aus gras2.bin (wiese_gross, buschel, gras, gras_klein, gras_duo, trocken, trocken_hoch, klee, klee_rot, margeriten, loewenzahn, kraut) (gras: Schnee/Raureif, trocken, Frühlingsgrün).
- Boden: Wiese + Waldboden (forest.json, Textur ground_col) (boden: Schnee, trocken, Frühling). Steine/Holz: rock, stones, stump1/2, branch1/2, Kiesel (stein: Schnee – neu).
- Alte Ersatz-Teile (nur Karten ohne echte Modelle): Kegel-Nadelbaum (`treeMat` → nadel), altes Gras (`grassMat` → gras), Kugelbusch (`bushMat` → busch); nicht im Atlas.

## Selbst behobene Fehler (Aufgabe 4)
1. **Laubbaum 01 (Tree-01-1…4) verhielt sich wie ein Busch**: teilt das Blatt-Material mit Busch 01, das zuerst als „Busch“ erkannt wurde → im Winter nie richtig kahl, Busch-Herbstfarbe. Jetzt eigene Kopie des Materials (jahreslauf.js `pflanzenMat`), Baum = Laubbaum, Busch = Busch.
2. **Grüne Blätter im Winter**: das Restlaub (kahl 90 %) blieb grün. Jetzt welk/braun, sobald das Laub fällt (nicht im Frühling).
3. **Rehwild-Winterfell kaum sichtbar**: der Reh-Shader rechnet mit Gamma 2,2, dadurch wirkte die Wintertönung nur halb. Werte angepasst (`JZW.FELL.reh`), Winterfell jetzt grau wie beschrieben.
4. **Steine, Stümpfe, Äste ohne Schnee** auf verschneitem Boden: bekommen jetzt Schnee auf den Oberseiten (Gruppe `p:stein`).

## Geänderte / neue Dateien
Neu: `js/jahreszeit_werte.js`, `werkzeuge/testordner/seiten/atlas.html`, `atlas.js`, `werkzeuge/atlas_einspielen.js`, `werkzeuge/browsertests/atlas/vergleich_jzw.js`, `berichte/atlas.md`.
Geändert: `js/jahreslauf.js`, `js/geweihfell.js`, `index.html` (Skript `jahreszeit_werte.js` vor `jahreslauf.js`), `werkzeuge/testordner/testhilfen.js` (Link Atlas).
Neue Spielstand-Felder: keine. `SAVE_V`, `SAVE_MIGR`, `TL_NEWS` unverändert. Neue globale Namen: `JZW` (Spiel), `ATLAS` (nur Atlas-Seite).
`GWF` gibt `PLAN`/`WINTER` nicht mehr heraus (wurden nirgends benutzt); `JL.SW` entfällt, dafür `JL.satz`, `JL.SAETZE`, `JL.pflanzenMat`.

## Tests
- `node werkzeuge/browsertests/atlas/vergleich_jzw.js <alte jahreslauf.js> <alte geweihfell.js>`: Werte gleich (vor den Fehlerbehebungen).
- Testbrowser (SwiftShader), iPad 1180×820 und Handy 844×390: „12 Monate“ für Rothirsch, Damhirsch, Rehbock, Keiler, Fuchs, Laubbaum, Nadelbaum (Teebaum) – Geweih/Fell im richtigen Monat. Regler Winterfell → Farbe ändert sich sofort, „Werte kopieren“ liefert `{"jzw":1,"f:rot":{"winter":{"5":1}}}`, nach Neuladen noch da, „alle löschen“ leert. Touch: wischen dreht, zwei Finger zoomen. Keine Überlappung von Leiste und Feldern, keine Konsolenfehler.
- Spiel im Testordner: Insel lädt, Januar/Oktober umgeschaltet, Tree-01 mit eigenem Laub (`p:Tree-01`), Busch 01 als `p:Bush`, Schnee im Januar, keine Fehler.

## Offene Punkte / Entscheidungen
- Grau-Ansicht nutzt neutrales weißes Licht (Farben ohne Tageszeit), Waldboden-Ansicht das Spiel-Licht um 12 Uhr. Farben zuerst auf Waldboden prüfen.
- Fell-Regler gelten standardmäßig für die ganze Wildart (Umschalter „nur dieses Stück“). Pflanzen-Regler standardmäßig nur für die gewählte Familie (Tree-02-1…4 teilen ihre Blätter und ändern sich gemeinsam, das steht beim Regler). Schlüssel je Familie statt je Modell, damit sie nicht von der Ladereihenfolge abhängen.
- Teebaum wirkt fast kahl (sehr feine Nadeln, im Modell so) – nicht geändert.
- Atlas-Änderungen wirken nur im Atlas, nicht im Test-Spiel, bis sie mit `atlas_einspielen.js` in die Tabelle kommen.
- Schnee am Boden springt zwischen Februar (0,8) und März (0,15); im Spiel weich über den Tag, im Atlas als harte Stufe sichtbar – Werte bei Bedarf im Atlas anpassen.

## Vorschlag „Was ist neu“
Bäume, Büsche und Wild wechseln jetzt noch stimmiger mit den Jahreszeiten: welkes Restlaub im Winter, Schnee auch auf Steinen und Stümpfen, deutlicheres Winterfell beim Rehwild.
