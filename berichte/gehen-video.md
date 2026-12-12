# Gehbewegung aus dem Video auf den Rothirsch (nur Prüfseite) – 11.12.2026

Branch `feature/gehen-video` (von `origin/entwicklung`). Das Spiel ist **nicht** geändert – nur die Prüfseite `test/gehen_video.html` (+ `.js`).
**Rückweg-Commit (letzter `main`-Stand vorher):** `ad5ce35`. Testordner auf `main`: `8eff7ce` (nur `test/gehen_video.html`, `test/gehen_video.js`). Bei Fehlern: `git revert` der Testordner-Commits auf `main` zurück auf `ad5ce35`.
Prüfen: …/treeline/test/gehen_video.html

![Vergleich gerade](bilder_gehen_video/vergleich_gerade.jpg)
*Links Video (Reh), rechts Rothirsch – 8 Schritte über einen Zyklus, gleiche Phase. Weitere Bilder: `vergleich_kreis.jpg`, `spuren_kreis_acht.jpg`, `video_markierung.jpg`, `seite_ipad.jpg`.*

## 1. Video ausgewertet
- Das Video ist eine Bildschirmaufnahme (1,49 s, 60 Bilder/s, 2360×1640) eines **3D-Rehs**, das auf der Stelle geht (Kamera steht, kein Boden im Bild). Bezug für die Fortbewegung: die Hufe in der Standphase – sie wandern gleichmäßig nach hinten (13,8 px/Bild vorn, 12,1 px/Bild hinten; Unterschied durch die leicht schräge Sicht).
- Bilder 0–15 Stehen, 16–86 Gehen, ab 88 Liegen. **Ein sauberer Zyklus: Bild 16 bis 86 (70 Bilder = 1,17 s)**, alle 4 Beine einmal. Jedes Bild ist doppelt (Animation mit 30 Bildern/s).
- Ein Tier-Posenmodell (SuperAnimal) war hier nicht ladbar (kein Zugang zum Modell-Server). Die Gelenke sind darum **selbst markiert**: 16 Bilder je Bein (alle 6 Bilder, im Schwung alle 3), Vorderlauf: Ellbogen, Vorderfußwurzel, Fessel, Kronrand, Hufspitze; Hinterlauf: Sprunggelenk, Fessel, Kronrand, Hufspitze. Jede Markierung wurde als Linie aufs Bild gelegt und geprüft (`video_markierung.jpg`).
- Rücken und Kopf automatisch aus allen 70 Bildern: Rückenlinie (Widerrist, Kruppe) gegen das leere Hintergrundbild, Kopf per Bildvergleich.
- Kurven geglättet (Fourier, 4 Oberwellen; Abweichung zu den Markierungen 2–3,5°).
- Gemessen: Fußfolge **links hinten → links vorn → rechts hinten → rechts vorn** (Lateralfolge), Bodenanteil vorn 64 %, hinten 73 %; Vorderlauf setzt 0,25 Zyklus nach dem Hinterlauf derselben Seite auf. Rücken nickt ±5° (zweimal je Zyklus), hebt/senkt sich ±1,3 cm, Kopf nickt zusätzlich ±2,5 Modell-Einheiten.

## 2. Winkel statt Positionen
- Knochen des Rotwild-Skeletts geklärt (Seitenansicht, x vorn, y oben): Vorderlauf `Collarbone` = Schulterblatt, `LegF1` = Oberarm, `LegF2` = Unterarm, `LegF3` = Röhre, `Ankle` = Fessel, `Digit` = Huf. Hinterlauf `LegB1` = Oberschenkel, `LegB2` = Unterschenkel, `LegB3` = Röhre, `Ankle`, `Digit`.
  Ursache des alten Fehlers (feature/gangarten): dort wurde vorn zwischen Schulterblatt und **Röhre** (`LegF3`) gebeugt – also an der Vorderfußwurzel statt am Ellbogen.
- Übertragen je Bild: **Unterarm, Röhre (vorn), Röhre (hinten), Fessel und Huf als Winkel** zur Senkrechten aus dem Video. Fessel und Huf als Abweichung von der Standhaltung (der markierte Kronrand liegt nicht genau auf dem Hufgelenk des Modells).
- Schulterblatt/Oberarm und Oberschenkel/Unterschenkel sind im Video vom Fell verdeckt: sie werden mit einer Zwei-Knochen-Rechnung so gestellt, dass der Huf auf seinem Tritt steht. Die Beugerichtung ist dabei fest vorgegeben (Schultergelenk und Knie zeigen nach vorn) und kein Gelenk wird ganz gestreckt (mind. 15°).
- Jeder Knochen wird in der Welt auf seinen Zielpunkt ausgerichtet (kleinste Drehung), nichts wird verschoben – das Modell behält seine Längen.

## 3. Anatomie-Regeln im Code
Geprüft wird jedes Bild, jedes Bein (`REGELN` in `test/gehen_video.js`, Anzeige unten links, `GV.pruefung`):
| Gelenk | Regel |
|---|---|
| Schultergelenk | Spitze nach vorn |
| Ellbogen | beugt nach hinten |
| Vorderfußwurzel | beugt nach vorn, nie über gestreckt (2,5° Messgenauigkeit) |
| Knie | beugt nach vorn |
| Sprunggelenk | beugt nach hinten |
| Fessel | zwischen −110° (gebeugt) und +65° (durchgetreten) |

- **Video selbst:** Vorderfußwurzel in allen 16 markierten Bildern richtig (stärkste Abweichung +1,1°, also gestreckt im Rahmen der Messgenauigkeit).
- **Rothirsch:** 0 Verstöße in 19 212 Prüfungen (gerade 30 s, Kreis 30 s, Acht 62 s). Hätte ein Bild verstoßen, wäre ich hier stehen geblieben.
- Sichtprüfung der Knie in den Vergleichsbildern: Vorderfußwurzel klappt im Schwung nach vorn, Sprunggelenk zeigt immer nach hinten, Ellbogen hinten – wie im Video.

## 4. Füße, Schrittlänge, Tempo
- Maßstab Reh → Rothirsch über die Widerristhöhe (Video 758 px, Kruppe 727 px ↔ Modell 110,3 / 105,4 Einheiten; beide Werte passen auf 0,4 %).
- Schritt (eine ganze Schrittfolge) = **1,20 × Widerrist** wie im Video → Rothirsch (Widerrist 1,21 m) **1,45 m**.
- Tempo nach gleicher Froude-Zahl (Reh mit 0,70 m Widerrist angenommen): Reh 1,17 s je Schrittfolge, 0,72 m/s → **Rothirsch 1,54 s, 0,95 m/s (3,4 km/h)**.
- Huf in der Standphase fest auf seinem Tritt: **Rutschen gerade 0,0 mm, Kreis 1,5 mm, Acht 1,2 mm; Einsinken 0,0 mm**.
- Damit die Hufe den Boden im Video-Takt erreichen, steht der Rumpf 10 Einheiten (11 cm) tiefer als in der Ruhehaltung des Modells (das Reh im Video hat im Verhältnis kürzere Oberarme/Oberschenkel).
- Rücken nickt und hebt sich wie im Video, Kopf nickt mit (Hals dreht, Kopf bleibt waagrecht).

## 5. Kurven
- Trittpunkte werden im Bodenrahmen gesetzt: jeder Huf landet dort, wo sein Bein zur Mitte der Standphase stehen soll – auf dem Weg des Körpers. Dadurch macht das innere Bein von selbst kürzere Schritte: Kreis 4,5 m Halbmesser: **innen 1,42 m, außen 1,50 m** (gerade 1,45 m).
- Körper dreht sich mit dem Weg. Acht = zwei Kreise (links, dann rechts herum).

## 6. Prüfseite `test/gehen_video.html`
- Nur der Rothirsch beim Gehen. Wege: Gerade / Kreis / Acht. Boden mit 1-m-Raster und Hufabdrücken.
- Zeit: 1× / 0,5× / 0,25× / Pause. Drehen mit einem Finger, Zoomen mit zwei Fingern (am Laptop Maus und Mausrad), Knopf „Seitenansicht“.
- Anzeige: Tempo, Schrittfolge und Weg, Schritt innen/außen, Rutschen, Einsinken, Ergebnis der Gelenk-Prüfung.
- Geprüft auf 1180×664 (iPad quer): keine Überlappungen, keine Fehler in der Konsole.

## Geänderte / neue Dateien
- `test/gehen_video.html`, `test/gehen_video.js` (neu, Prüfseite; braucht nur `lib/three.min.js`, `lib/GLTFLoader.js`, `models/deer.glb.b64.txt`, `img/icon*.png` – alles schon auf `main`).
- `werkzeuge/gehen_video/` (neu): Markierungen `pts.py`, Auswertung `body.py`, `analyse.py`, `ik.py` (Prüfrechnung, Regeln), `export.py`.
- `werkzeuge/browsertests/gehen_video/` (neu): `p1_pruefung.js` (alle Wege, Regeln, Rutschen, Bild), `p2_vergleich.js` (8 Seitenansichten gerade und Kreis, Spuren von oben).
- `berichte/gehen-video.md`, `berichte/bilder_gehen_video/`.
- Spiel (`js/`, `index.html`, `shop.html`): **nicht geändert**.

## Neue Spielstand-Felder
Keine.

## Neue globale Namen
Nur auf der Prüfseite: `window.GV` (Testzugriff). Alles andere steckt in einer Funktion.

## Tests
- `p1_pruefung.js`: gerade / Kreis / Acht → 0 Regelverstöße, Rutschen 0,0 / 1,5 / 1,2 mm, Einsinken 0,0 mm, keine Konsolenfehler.
- `p2_vergleich.js`: Vergleichsbilder (oben), Spuren Kreis/Acht.
- Video-Prüfung: Vorderfußwurzel in allen markierten Bildern anatomisch richtig.

## Offene Punkte
- Markierungen von Hand (kein Posenmodell verfügbar): Genauigkeit ca. ±10 px (±3–5°). Ellbogen und Knie liegen im Video unter dem Fell und sind darum gerechnet, nicht gemessen.
- Das Video zeigt ein 3D-Reh auf der Stelle, leicht schräg von vorn. Die Schrägsicht ist für den Boden ausgeglichen; vorn/hinten erscheinen etwa 14 % unterschiedlich groß – ich habe den Mittelwert genommen.
- Reh-Größe im Video ist unbekannt (0,70 m Widerrist angenommen); davon hängt nur das Tempo ab (bei 0,65 m: 0,99 m/s, bei 0,75 m: 0,92 m/s).
- Rumpf 11 cm tiefer als in der Ruhehaltung – im Spiel müsste das beim Übergang Stehen ↔ Gehen weich überblendet werden.
- Der Rücken nickt im Video ±5°; wenn das zu stark wirkt, lässt es sich halbieren (`DAT.rumpf.nicken`).
- Nur Gehen. Trab/Galopp bräuchten eigene Videos.
- Noch nicht im Spiel: Übernahme in `js/gangarten.js` erst nach OK.

## Vorschlag „Was ist neu“ (nur Testordner)
„Testseite Gehen aus Video: Der Rothirsch geht jetzt mit der echten Gehbewegung aus einem Reh-Video – gerade, im Kreis und in der Acht, mit Zeitlupe und Hufspuren.“

---

# Nachtrag 12.12.2026: Kein Einsacken mehr beim Losgehen

## Ursache
Beim Gehen wurde der Rumpf fest um 10 Modell-Einheiten (**11 cm beim Hirsch**) tiefer gestellt (`DAT.tief = -10`), damit die Beine mit den Video-Winkeln den Boden erreichen.
- **Spiel:** Diese Absenkung wurde mit dem Gehen-Anteil eingeblendet – beim Losgehen sackte der Rumpf in ca. 0,5 s um 11–12 cm ab, die Beine knickten ein („in die Knie“). Beim Anhalten blieb er nach dem letzten Schritt noch ca. 2 s unten und kam dann wieder hoch.
- **Prüfseite:** Der Hirsch lief von Anfang an 11 cm tiefer als im Stand (ohne Stand-Pose, ohne Einblenden).
- Ein Überblenden der Clips war nicht die Ursache.

## Was gebaut wurde
- **Rumpf bleibt auf Stand-Höhe** (`DAT.tief = 0`). Nur das ruhige Heben/Nicken (20 % im Spiel) bleibt.
- **Beine erreichen den Boden über ihre Gelenke** (neu `reichen` in `js/gehen.js` und auf der Prüfseite): reicht ein Lauf mit den Video-Winkeln nicht, werden die unteren Abschnitte etwas gestreckt (höchstens 60 % zur Linie Hüfte/Schulter–Huf hin, Gelenke dann weniger gebeugt als vorher, nie mehr). Reicht das am Ende der Standphase hinten immer noch nicht, hebt der Huf etwas früher senkrecht ab (vorn setzt er entsprechend etwas später auf). Grund: Die Hinterläufe des Modells sind bei Stand-Höhe für die volle Video-Schrittlänge bis zu 6 cm zu kurz – auch ganz gestreckt.
- Die Gelenk-Regeln werden bei dieser Rechnung mit geprüft (0,5° Rand); verletzt eine Lösung eine Regel, wird etwas mehr gestreckt bzw. früher abgehoben.
- **Spiel (`js/gangarten.js`):** Gehen aus Video blendet weich ein und aus (0,65 s, sanfter Anfang und sanftes Ende, `GANG.einblend`); Schritte wachsen mit dem Tempo (erst klein, dann voll). Bei Gehen aus Video wird der Rumpf nie abgesenkt (kein Nachführen über `short`), Standläufe bleiben beim Überblenden fest auf ihrem Tritt, ein Standlauf hebt ab, sobald er gleich nicht mehr reicht (ein paar Bilder Vorausschau), und ein Huf setzt erst auf, wenn er den Tritt erreicht (Tritt wird dafür festgehalten).
- **Prüfseite `test/gehen_video.html` (auch `gehen_20.html`, `gehen_ruhig.html`):** Start aus dem Stand, Gehbewegung blendet in 0,7 s ein (Tempo, Schritte, Schritthöhe, Ausschläge, Rumpf-/Kopfbewegung). Neuer Knopf **„■ Anhalten / ▶ Losgehen“** (blendet genauso aus und wieder ein). Wegwechsel startet wieder aus dem Stand, Pause hält die Zeit an.
- Trab, Galopp, Fluchtsprünge, Beinbewegung im Schwung und der ruhige Oberkörper sind sonst unverändert.

## Messung: Rumpfhöhe in den ersten 2 s (Spiel, Hirsch, Stehen → Gehen)
![Rumpfhöhe](bilder_gehen_video/losgehen_rumpfhoehe.png)

Mitte Hüft-/Schultergelenk, Unterschied zum Stand (cm):

| Zeit (s) | 0,2 | 0,4 | 0,6 | 0,8 | 1,0 | 1,2 | 1,4 | 1,6 | 1,8 | 2,0 |
|---|---|---|---|---|---|---|---|---|---|---|
| vorher | −3,5 | −8,4 | −10,1 | −11,0 | −11,6 | −11,7 | −11,4 | −11,7 | −12,0 | −11,9 |
| nachher | +0,1 | +0,1 | +0,2 | +0,1 | −0,4 | −0,5 | 0,0 | +0,3 | −0,1 | −0,4 |

- Spiel nachher: −0,5 bis +0,3 cm beim Losgehen, Gehen und Anhalten (vorher bis −12,1 cm).
- Prüfseite `gehen_video.html`: 0,0 mm in den ersten 2 s; `gehen_20.html` (20 % Heben): höchstens 1,9 mm.

## Bilder Seitenansicht 0 / 0,3 / 0,6 / 1,0 s
Spiel (Hirsch, `test/gangarten.html`, gleiche Kamerahöhe, grüne Linie = Rumpfhöhe im Stand):
![Spiel vorher/nachher](bilder_gehen_video/losgehen_spiel_vorher_nachher.png)

Prüfseite (grüne Linie = Widerrist im Stand):
![Prüfseite vorher/nachher](bilder_gehen_video/losgehen_pruefseite_vorher_nachher.png)

## Tests
- `p1_pruefung.js` (Prüfseite): gerade / Kreis / Acht → 0 Regelverstöße, Rutschen 0,01 / 0,03 / 0,02 mm, Einsinken 0,0 mm, keine Konsolenfehler. Huf in der Luft statt am Boden (früher ab / später auf): ca. 10 % der Standphase.
- `p3_losgehen.js` (neu): Start, Anhalten → Losgehen, Wegwechsel, Pause → Weiter auf allen drei Prüfseiten: Rutschen 0,02 mm, Einsinken 0,0 mm, 0 Regelverstöße, keine Fehler.
- `s1_pruefung.js` (Spiel, 12 Stücke, gerade/Kreis/weit weg/Hang/Übergänge): 0 Regelverstöße (vorher: 0). Rutschen beim Gehen 0,0 mm bei allen Stücken außer Damkalb 2,1 mm (beim Aufsetzen im Übergang Schritt/Trab); vorher 0,1–15,7 mm. Übergänge: 0,4 / 0,2 mm (vorher 28,8 / 26,7 mm).
- Gelenke (Prüfseite, ein Zyklus): Knie höchstens 88,5° (vorher 112°), Sprunggelenk 88,2° (vorher 107°), Ellbogen 90,3° (vorher 115°), Vorderfußwurzel 91,4° (vorher 107°) – nirgends stärker gebeugt als vorher.
- `s3_spiel_bild.js` (Test-Spiel `test/index.html`): Rot-, Dam- und Rehwild ziehen, 0 Verstöße bei 7772 Prüfungen, keine Konsolenfehler.
- `s5_rumpfhoehe.js` (neu, Kurve oben), `s6_losgehen_bilder.js` und `p4_losgehen_bilder.js` (neu, Bilder oben).

## Geänderte Dateien
`js/gehen.js`, `js/gangarten.js`, `test/gehen_video.js`, `test/gehen_video.html`, `test/gehen_20.html`, `test/gehen_ruhig.html`, `test/js/gehen.js`, `test/js/gangarten.js` (Testordner), neue Prüfskripte in `werkzeuge/browsertests/gehen_video/` und `werkzeuge/browsertests/gehen_spiel/`, Bericht und Bilder.

## Neue Spielstand-Felder
Keine.

## Neue globale Namen
Keine. Neu nur in Funktionen/Objekten: `GANG.einblend`, Felder am Gang-Objekt (`N.wl`, `N.dt`, je Lauf `l.hubS`, `l.tdF`), `GEHV.PR.hub`; auf der Prüfseite `GV.gehen`, `GV.ein`, `GV.wegBis`, `GV.t`, `GV.rumpfY`, `GV.bildY`, `GV.beine`.

- Neue Adresse ohne alten Zwischenspeicher: `test/gehen_neu.html` (gleicher Inhalt wie `test/gehen_video.html`).

## Rückweg
Letzter `main`-Stand vorher: **6476d10**. Bei einem Fehler: `git revert` des Testordner-Commits auf `main`.

## Offene Punkte
- Echtes Spiel unverändert – Übernahme von `js/gehen.js` und `js/gangarten.js` erst nach OK.
- Die Hinterhufe heben ca. 10 % der Standphase früher ab als im Video (bis ca. 9 cm am Ende der vollen Schrittlänge), weil die Läufe des Modells bei Stand-Höhe sonst nicht reichen. Alternative wäre eine etwas kürzere Schrittlänge.

## Vorschlag „Was ist neu“
„Rot-, Reh- und Damwild sacken beim Losgehen nicht mehr ein: Der Körper bleibt auf Stand-Höhe, die Gehbewegung blendet weich ein und beim Anhalten weich aus.“
