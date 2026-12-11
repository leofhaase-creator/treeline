# Damhirsch-Schaufeln aus dem Scan (11.12.2026)

Branch `feature/damwild-scan` (von `origin/entwicklung` 2e9e6bc) → nur Testordner `test/` nach `main`.
**Rückweg-Commit:** `65e02b8` (letzter `main`-Stand vor diesem Test-Update). Branch-Commit: `0123f4b`. Testordner auf `main`: `ad5ce35` (nur die 8 Dateien unter `test/` aus diesem Auftrag). Das echte Spiel (Hauptordner auf `main`) ist nicht verändert.
Prüfen: …/treeline/test/damhirsch_scan.html (Scan-Hirsch), …/treeline/test/damwild_stufen.html (Stufen, mit `?alt=1` die alte Fassung) und …/treeline/test/ (Spiel im Testordner).

## Lizenz – wichtig
Vorlage: **„NSMT-M32070 Fallow Deer (Taxidermy)“ von Kent MORI (@rojohaku), Sketchfab, Lizenz CC BY-NC 4.0**
(https://sketchfab.com/3d-models/nsmt-m32070-fallow-deer--taxidermy-5c7cb0e415b1430fa4f5afcfba58db7e). Bearbeitet (zerlegt, neu vernetzt, umgeformt).
- **BY = Namensnennung:** Steht jetzt auf beiden Prüfseiten, in der GLB-Datei (Feld `asset.extras`) und in der Danke-Zeile des Spiels (`#credits`, wird beim Laden der Scan-Schaufeln angehängt – wie beim Rothirsch-Schädel).
- **NC = nicht kommerziell:** Mit diesen Schaufeln darf das Spiel kein Geld verdienen (kein Verkauf, keine Werbung, keine Bezahl-Inhalte). Das gilt schon für das Sau-Modell genauso.

## 1. Was gebaut wurde

**Schritt 1 – Stangen aus dem Scan lösen** (Python, `werkzeuge/scan/damscan/`)
- Der Scan ist ein einziges Netz (Körper + Schaufeln, 7500 Dreiecke, echte Größe). Um Kopf und Schaufeln wurde ein Abstandsfeld mit 2,5 mm Rasterweite gerechnet (innen/außen über Windungszahl, nah an der Oberfläche exakter Abstand).
- Kopf = was nach „Öffnen“ mit einer 3-cm-Kugel übrig bleibt, der Rest zerfällt in Teile → die 2 größten sind die Stangen (rechts 788 cm³, links 728 cm³; Lauscher sind kleiner).
- Je Stange: Mittellinie von der Spitze zum Schädel, flacher Schnitt knapp unter der Rose.
- Rahmen: x nach außen, y nach oben, z nach vorn, in cm. Gedreht so, dass die Stange zu den alten Stangen passt (Schwerpunkt-Richtung, Augspross nach vorn, Schaufelfläche) – rechts 18°, links 26° Drehung.

**Schritt 2 – 7 Stufen × 2 Stangen** (rechte und linke Stange des Scans)
| Stufe | Bau | Maßstab | Schaufelbreite | Raster |
|---|---|---|---|---|
| 0 Spießer | Rohr entlang der Scan-Mittellinie, dicke Rose | – | – | 1,9 mm |
| 1 Knieper | Scan klein, schmal und kurz | 0,52 | 0,37–0,45 | 1,7 mm |
| 2 geringer Schaufler | Scan | 0,72 | 0,40 | 2,3 mm |
| 3 mittlerer Schaufler | Scan | 0,805 | 0,55 | 2,6 mm |
| 4 guter Schaufler | Scan | 0,89 | 0,70 | 2,9 mm |
| 5 starker Schaufler | Scan | 0,975 | 0,85 | 3,1 mm |
| 6 kapitaler Schaufler | Scan | 1,06 | 1,00 | 3,4 mm |
- „Schaufelbreite“: die Schaufel wird in ihrer eigenen Fläche schmaler gemacht (Stange und Sprossen bleiben). Beim Knieper so, dass Länge und Breite der Schaufel den alten Knieper-Mittelwerten entsprechen.
- Rose: Wulst mit 16 Perlen, weich an die Stange angesetzt. Kleine Stufen bekommen ein feineres Raster, damit der Augspross nicht abreißt (geprüft: Spitze in jeder Stufe vorhanden, Abweichung ≤ 0,6 cm).
- Jede Stange ist **geschlossen** (jede Kante gehört zu genau 2 Dreiecken) und **ein einziges Teil**. Abgefallene Krümel (≤ 0,02 cm³) werden entfernt. Größe: 8 100 (Spießer) bis 20 600 Ecken (kapital).

**Schritt 3 – Farbe und Datei**
- Je Ecke die Farbe aus der Scan-Textur (auf dem nächsten Punkt der Original-Schaufel).
- Neues Format **TDS2** = TDS1 + je Ecke RGB (3 Byte) nach „hell“. Maße und CIC-Werte im Kopf jeder Stange = Mittelwert der alten Stangen dieser Stufe (Länge, Augspross, Mittelspross, Umfänge, Rose, Schaufellänge/-breite …).
- `models/trophaeen/damhirsch_schaufeln.bin` ersetzt (14 Stangen, 3,5 MB statt 2,5 MB). Die alte Datei liegt als `models/damwild_scan/damhirsch_schaufeln_alt.bin` daneben (für `?alt=1` und als Quelle der Mittelwerte).

**Schritt 4 – Spiel-Code** `js/damwild_scanschaufel.js`
- Liest TDS2 (TDS1 geht weiter).
- Material = Scanfarbe × Ton (**Natur**, **Hell**, **Dunkel-braun**) + Rindenstruktur wie bisher. Bei sRGB-Ausgabe (Prüfseite Scan) wird die Scanfarbe vorher umgerechnet, im Spiel nicht nötig.
- Scan-Stangen stehen schon in natürlicher Stellung: Zufall für Auslage/Neigung/Drehung nur noch ±0,05.
- Lizenztext wird an `#credits` angehängt (nur wenn TDS2 geladen ist).

**Schritt 5 – Scan-Hirsch** `models/damwild_scan/damhirsch_scan.glb` (3,8 MB)
- Teile: Körper, Schaufel links, Schaufel rechts, Augen (getrennt). Originaltexturen. Die Rahmen der Stangen (Ursprung, Achsen, Matrix) stehen in `scenes[0].extras.stangen`.
- Prüfseite `test/damhirsch_scan.html`: Sockel per Schnittebene weg (Knopf „Sockel“ holt ihn zurück), Schaufeln umschaltbar **Original / Stufe 0–6**, Ton, Kamera „Kopf nah“, Ganz, Vorne, Seite, Oben, Drehen; Finger: drehen/zoomen. Milchglas-Leiste.

**Schritt 6 – Stufen-Seite** `test/damwild_stufen.html`
- Kopie der Ansicht `test-damwild` von `main`, lädt aus `test/models/…`. Mit `?alt=1` die alte Fassung (TDS1) zum Vergleich.
- `werkzeuge/testordner.sh` kopiert jetzt `models/damwild_scan/` und die Seiten aus `werkzeuge/testordner/seiten/` nach `test/`.

## 2. Bilder (`berichte/bilder_damwild_scan/`)
1. `1_stufen_uebersicht.jpg` – alle 7 Stufen, beide Stangen
2.–5. Scan-Hirsch: Original, Stufe 6, Stufe 2, Stufe 0 (Kopf nah)
6.–7. von vorn: Original / Stufe 6
8.–10. Stufen-Seite: neu kapital, alt kapital, nur Schaufel
11. `11_im_spiel.jpg` – Spiel im Testordner, alle Stufen am Hirsch

## 3. Tests
- Python: alle 14 Stangen geschlossen, 1 Teil, Augspross-Spitze erhalten, Kopf-Maße = alte Mittelwerte (Abweichung 0).
- **Nachbau-Kontrolle:** Die Skripte aus `werkzeuge/scan/damscan/` in einem frischen Ordner noch einmal laufen lassen (ab Schritt 3, Abstandsfeld und Teile waren gleich) → Scan-Hirsch byte-gleich, Schaufel-Datei inhaltsgleich (nur der Zeitstempel im gzip-Kopf ist anders).
- `werkzeuge/browsertests/damwild_scan/d1_scanseite.js`: Scan-Seite, alle Stufen und Original, Sockel an/aus – keine Fehler, Stufen sitzen am Rosenstock des Scans, keine Reste in der Luft.
- `d2_stufenseite.js`: neue Fassung (Format 2) und `?alt=1` (Format 1) laden ohne Fehler; CIC kapital z. B. 191,7 (neu) / 193,1 (alt) – beide Gold.
- `d3_spiel.js`: Spiel im Testordner – Format 2, 14 Stangen, alle 7 Damhirsch-Stufen „mit Schaufeln“, Danke-Zeile nennt den Scan, keine Fehler.

## Geänderte Dateien
- `js/damwild_scanschaufel.js` – TDS2 lesen, Scanfarbe × Ton, natürliche Stellung, Lizenz in `#credits`
- `models/trophaeen/damhirsch_schaufeln.bin` – neue Schaufeln (TDS2)
- `models/damwild_scan/` (neu): `damhirsch_scan.glb`, `damhirsch_schaufeln_alt.bin`
- `werkzeuge/testordner/seiten/` (neu): `damhirsch_scan.html/.js`, `damwild_stufen.html/.js`
- `werkzeuge/testordner.sh` – kopiert Scan und Prüfseiten
- `werkzeuge/scan/damscan/` (neu): Bau-Skripte + `bauen.sh`
- `werkzeuge/browsertests/damwild_scan/` (neu): d1–d3
- `test/` neu gebaut (`testordner.sh`)

## Neue Spielstand-Felder
Keine. `SAVE_V` bleibt 7. Gespeicherte Damhirsch-Trophäen tragen Stufe und Zufallszahl – sie werden mit den neuen Schaufeln neu gebaut (Maße/CIC bleiben je Stufe gleich).

## Neue globale Namen
Keine im Spiel. `DSS` gab es schon; neu daran nur `DSS.TOENE` (und `DSS.FARBEN` liefert bei TDS2 die Töne). Prüfseiten: `window.DS` (Scan-Seite), `DW` (Stufen-Seite, wie im Original).

## Offene Punkte
- **Stange dünner als die CIC-Werte:** Im Scan hat die Stange ca. 7 cm Umfang, die (alten) CIC-Werte sagen 8–13 cm. Die Punkte stimmen, das Aussehen ist etwas schlanker.
- **Kleiner als vorher:** Der kapitale Schaufler ist ca. 55 cm hoch, im alten Modell 75 cm (die Länge im Kopf ist weiter 75 cm). Wer größere Schaufeln will: Maßstab in `s4b_stufen.py` (Liste `STUFEN`) erhöhen und `bauen.sh` laufen lassen.
- Der Scan ist grob (7500 Dreiecke): Kanten an der Schaufel sind teils facettig.
- Schaufelfläche: Kompromiss zwischen Scan-Stellung und alter Stellung (schräg nach außen).
- Knieper ist deutlich kürzer als der alte (20 statt 31 cm Höhe) – so gewünscht („schmal und kurz“).
- Datei 1 MB größer (3,5 statt 2,5 MB, gepackt).
- Lizenz NC: vor dem Release ins echte Spiel klären, dass das Spiel kostenlos bleibt.

## Vorschlag „Was ist neu“
„Neue Damhirsch-Schaufeln: nach dem Scan eines echten Präparats gebaut – mit Perlrose, echter Farbe und natürlicher Stellung, vom Spießer bis zum kapitalen Schaufler.“
