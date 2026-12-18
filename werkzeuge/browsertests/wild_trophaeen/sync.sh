#!/bin/bash
# Schnell: js/ und Testhilfen nach /tmp/play/test/js kopieren (nach prep.sh), ohne alles neu zu bauen
D=$(cd "$(dirname "$0")/../../.." && pwd)
cp "$D"/js/*.js /tmp/play/test/js/ && cp "$D"/werkzeuge/testordner/*.js /tmp/play/test/js/ 2>/dev/null
cp "$D"/index.html /tmp/play/index.html; echo synchron
