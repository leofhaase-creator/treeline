#!/bin/sh
# Baut den Test-Kanal test-damwild/ (Damwild-Ansicht Runde 1 + Schaufel-Seite Runde 2) aus den Dateien dieses Branches.
# Danach in einem main-Checkout nur den Ordner test-damwild/ committen.
set -e
cd "$(dirname "$0")/../.."
rm -rf test-damwild && mkdir -p test-damwild/js test-damwild/daten
cp werkzeuge/damwild/seite/index.html werkzeuge/damwild/seite/ansicht.js test-damwild/
cp werkzeuge/damwild/seite/schaufeln.html werkzeuge/damwild/seite/schaufeln.js test-damwild/
cp js/trophaeen.js js/damwild_schaufel.js js/damwild.js js/damwild_trophaeen.js js/damwild_scanschaufel.js test-damwild/js/
cp models/trophaeen/damhirsch_schaufeln.bin test-damwild/daten/
echo "test-damwild/ gebaut"
