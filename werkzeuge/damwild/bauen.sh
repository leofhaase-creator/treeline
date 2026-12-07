#!/bin/sh
# Baut den Test-Kanal test-damwild/ (Damwild-Ansicht) aus den Dateien dieses Branches.
# Danach in einem main-Checkout nur den Ordner test-damwild/ committen.
set -e
cd "$(dirname "$0")/../.."
rm -rf test-damwild && mkdir -p test-damwild/js
cp werkzeuge/damwild/seite/index.html werkzeuge/damwild/seite/ansicht.js test-damwild/
cp js/trophaeen.js js/damwild_schaufel.js js/damwild.js js/damwild_trophaeen.js test-damwild/js/
echo "test-damwild/ gebaut"
