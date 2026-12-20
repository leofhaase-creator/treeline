#!/bin/bash
# Prüfordner /tmp/play bauen: Repo-Kopie (ohne .git), Testordner dort frisch aus den Quellen bauen (testordner.sh), three.js lokal.
# Danach: cd /tmp/play && python3 -m http.server 8000 &   → http://localhost:8000/test/index.html
set -e
D=$(cd "$(dirname "$0")/../../.." && pwd)
rm -rf /tmp/play && mkdir -p /tmp/play
tar -C "$D" --exclude=.git --exclude=berichte --exclude=./test -cf - . | tar -C /tmp/play -xf -
mkdir -p /tmp/play/test && cp -r "$D/test/." /tmp/play/test/ 2>/dev/null || true
(cd /tmp/play && bash werkzeuge/testordner.sh >/dev/null)
cp "$D/werkzeuge/vendor/"*.js /tmp/play/
for f in index.html shop.html test/index.html test/shop.html; do
sed -i -e 's#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#three.min.js#' \
       -e 's#https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js#GLTFLoader.js#' \
       -e 's#https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js#SkeletonUtils.js#' /tmp/play/$f; done
echo "/tmp/play bereit"
