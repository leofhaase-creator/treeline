# Damhirsch-Schaufeln aus den Rotwild-Scan-Stangen (Claude-Code-Fassung)

Ergebnis: `models/damwild/` (Daten) + `js/damwild_scan.js` (Anzeige, globaler Name `DSK`) + Prüfseite `test-damwild-code/`.

## Ablauf (Python 3 mit numpy, scipy, scikit-image, Pillow)
```
cd werkzeuge/damwild_code/py
python3 vorbereiten.py   # Rotwild-Stangen (Spießer, Sechser) → Abstandsfeld sdf0/1.npz + Mittellinie linie0/1.npz
python3 streifen.py      # Stange abrollen → schaufel_streifen.jpg (Textur für die Schaufel, kachelbar)
python3 export.py aus    # alle Stufen bauen → aus/schaufel_<stufe>.bin + aus/schaufeln.json
cp aus/* schaufel_streifen.jpg ../../../models/damwild/
sh ../bauen.sh           # Test-Kanal test-damwild-code/ zusammenstellen
```

## Wie eine Stange entsteht (bau.py)
1. **Unterteil = Scan.** Die rechte Rotwild-Stange (Stufe Sechser, für den Spießer Stufe Spießer) wird als geschlossene Form
   (Abstandsfeld, morphologisch geschlossen → keine Fransen/Splitter) eingelesen und mit Faktor `k` skaliert.
   Augspross und Mittelspross bleiben die echten Scan-Sprossen; ihre Länge wird mit einer weichen Verzerrung entlang der
   Sprossen-Richtung gekürzt (`f_aug`, `f_mit`), Dicke bleibt.
2. **Stange → Schaufel.** Über dem Mittelspross (`s_cut`) wird die Scan-Stange nicht abgeschnitten, sondern über ~4 cm
   in eine glatte Röhre gleichen Querschnitts überblendet. Die Röhre läuft als verdickter Vorderrand in die Schaufel.
3. **Schaufel.** 2D-Umriss (Breite wächst von der Stange aus, oben rund) mit Daumen hinten unten (eigene Kerbe),
   Schaufelenden als runde Zähne am Hinterrand und oben, dazwischen tiefe U-Kerben mit rundem Grund.
   In 3D: gewölbt (quer `cup_v`, längs `cup_u`), Ränder voll gerundet, zur Stange hin dicker.
4. **Rose** als Ring mit Perlen; beim Spießer zusätzlich eine kräftige Knolle.
5. Alles weich vereinigt → Marching Cubes → glätten → Netz verkleinern (Fehlerquadriken) → Textur-Koordinaten.

## Textur
- Scan-Teil: Original-Textur `models/trophaeen/hirsch_geweih.jpg` (UV über das nächste Scan-Dreieck; an Atlas-Nähten
  bekommen Dreiecke eigene Punkte, damit nichts verschmiert).
- Schaufel/Röhre/Rose: `schaufel_streifen.jpg` = abgerollte echte Rotwild-Stange aus derselben Textur, dreiseitig projiziert.
- Übergang über ein Gewicht je Punkt (`we.x`), helle Enden über `we.y`. Farbe per Schema (3 Vorschläge) im Shader.

## Datenformat `schaufel_<stufe>.bin` (je Fassung ab `off`)
`uint32 nV, nT` · `int16 pos[nV*3]` (× `skal` = cm) · `uint16 uv[nV*2]` (/65535) · `uint8 we[nV*2]` (/255) ·
Auffüllen auf gerade Länge · `uint16 index[nT*3]` · Auffüllen auf 4 Byte.
`schaufeln.json`: je Stufe Name, Datei, Fassungen mit `mess` (L, aug, mit, Lp, Bp, E, thumb, rose, uU, oU),
`frame` (Schaufel-Raum), **`ansatz` {pos, dir}** (Ansatzpunkt Mitte unter der Rose, Richtung in den Schädel), Bauplan.

Raum: cm, Ursprung = Ansatzpunkt, rechte Stange (x < 0 = außen), Ausrichtung wie der Rotwild-Scan
(zum Aufrichten um x um −30° drehen). Linke Stange = gespiegelt (x → −x).

Lizenz der Grundlage: „Deer skull“ von Giebel (Sketchfab), CC BY-SA 4.0 – bearbeitet, gleiche Lizenz.
