#!/bin/sh
# Baut den Test-Kanal test-damwild-code/ (Damhirsch-Schaufeln, Claude-Code-Fassung) aus den Dateien dieses Branches.
# Danach in einem main-Checkout nur den Ordner test-damwild-code/ committen.
set -e
cd "$(dirname "$0")/../.."
rm -rf test-damwild-code && mkdir -p test-damwild-code/js test-damwild-code/daten
cp werkzeuge/damwild_code/seite/index.html werkzeuge/damwild_code/seite/seite.js test-damwild-code/
cp js/trophaeen.js js/damwild_schaufel.js js/damwild_trophaeen.js js/damwild_scan.js test-damwild-code/js/
cp models/damwild/schaufeln.json models/damwild/schaufel_*.bin models/damwild/schaufel_streifen.jpg test-damwild-code/daten/
echo "test-damwild-code/ gebaut"
