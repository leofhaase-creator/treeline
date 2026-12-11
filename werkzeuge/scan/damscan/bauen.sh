#!/bin/bash
# Damhirsch-Schaufeln aus dem Scan neu bauen (Auftrag damwild-scan, Bericht berichte/damwild-scan.md).
# Eingabe: GLB „NSMT-M32070 Fallow Deer (Taxidermy)“ von Kent MORI (Sketchfab, CC BY-NC 4.0), Pfad als 1. Argument.
# Braucht: python3 mit numpy, scipy, scikit-image, trimesh, pillow matplotlib (pip install scipy scikit-image trimesh pillow matplotlib).
# Arbeitsordner (2. Argument, Standard /tmp/damscan) bekommt scan_in/, out/, py/. Dauer ca. 15 Minuten (Schritt 1 am längsten).
# Ergebnis: models/trophaeen/damhirsch_schaufeln.bin (TDS2) und models/damwild_scan/damhirsch_scan.glb.
# Die alten Stangen (für die Maße je Stufe) liest Schritt 4 aus models/damwild_scan/damhirsch_schaufeln_alt.bin.
set -e
REPO=$(cd "$(dirname "$0")/../../.." && pwd);GLB=$1;WD=${2:-/tmp/damscan}
[ -f "$GLB" ] || { echo "Aufruf: bauen.sh <scan.glb> [arbeitsordner]";exit 1; }
mkdir -p "$WD/scan_in" "$WD/out" "$WD/py";cp "$GLB" "$WD/scan_in/fd.glb";cp "$REPO"/werkzeuge/scan/damscan/*.py "$WD/py/";cd "$WD";export TL_REPO="$REPO"
python3 -I py/s1_feld.py scan_in/fd.glb out/feld.npz     # 1 Abstandsfeld 2,5 mm um Kopf und Schaufeln (Windungszahl für innen/außen)
python3 -I py/s1b_exakt.py                               #   … im Nahbereich exakter Abstand zu den Dreiecken
python3 -I py/s2_teile.py out/feld2.npz 1.5 out/teile.png out/teile.npz   # Kopf = Öffnen mit 3-cm-Kugel, Rest -> 2 größte Teile = Stangen
python3 -I py/s3a_pfad.py                                # Mittellinie Spitze -> Schädel, Übergang in den Kopf
python3 -I py/s3_stangen.py                              # flacher Schnitt unter der Rose, freigestellte Stangen
python3 -I py/s4a_analyse.py 0.5                         # Rahmen x außen / y oben / z vorn, an die alten Stangen angeglichen
python3 -I py/s4b_stufen.py alle .32                     # 7 Stufen × 2 Stangen, Marching Cubes, Scanfarbe, TDS2 -> out/
python3 -I py/s5_glb.py scan_in/fd.glb "$REPO/models/damwild_scan/damhirsch_scan.glb"   # Scan-Hirsch (Körper, Schaufeln, Augen, Rahmen)
cp out/damhirsch_schaufeln.bin "$REPO/models/trophaeen/damhirsch_schaufeln.bin"
python3 -I py/v_alle.py out/alle.png && echo "fertig – Übersichtsbild: $WD/out/alle.png"
