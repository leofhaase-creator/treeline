#!/bin/sh
# Testordner /tmp/play anlegen: Spiel + three.js lokal (statt aus dem Internet). Nach JEDER Änderung neu ausführen.
set -e
D=$(cd "$(dirname "$0")/.." && pwd)
rm -rf /tmp/play && mkdir -p /tmp/play
cp -r "$D/index.html" "$D/shop.html" "$D/netz.html" "$D/datenschutz.html" "$D/mails.html" "$D/ueber.html" "$D/img" "$D/js" "$D/models" /tmp/play/
cp -r "$D/lib" /tmp/play/ && cp "$D/werkzeuge/vendor/"*.js /tmp/play/
sed -i -e 's#https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js#three.min.js#' \
       -e 's#https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js#GLTFLoader.js#' \
       -e 's#https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js#SkeletonUtils.js#' /tmp/play/index.html /tmp/play/shop.html
grep -c 'cdn' /tmp/play/index.html || true
echo "Testordner /tmp/play bereit"
