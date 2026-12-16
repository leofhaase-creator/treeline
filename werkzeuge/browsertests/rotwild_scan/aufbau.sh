#!/bin/bash
# Entwicklungs-Kopie /tmp/dev: Spiel + Testordner so gebaut wie auf main (werkzeuge/testordner.sh), mit lokalen three.js-Dateien.
# Dann: cd /tmp/dev && python3 -m http.server 8801   →   http://localhost:8801/test/rotwild-scan-1216.html
set -e
D=$(cd "$(dirname "$0")/../../.." && pwd)
rm -rf /tmp/dev && mkdir -p /tmp/dev/werkzeuge
cd "$D"
tar cf - --exclude=.git --exclude=werkzeuge --exclude=berichte --exclude=test . | (cd /tmp/dev && tar xf -)
cp -r werkzeuge/testordner werkzeuge/testordner.sh /tmp/dev/werkzeuge/
mkdir -p /tmp/dev/test && cp -r test/. /tmp/dev/test/
cd /tmp/dev && bash werkzeuge/testordner.sh
