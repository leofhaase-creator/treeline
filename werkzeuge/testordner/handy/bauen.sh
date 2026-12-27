#!/bin/sh
# Kopiert die Testseite nach test/handy/ (dorthin zeigt GitHub Pages). Quelle ist immer dieser Ordner.
cd "$(dirname "$0")/../../.." && mkdir -p test/handy && cp werkzeuge/testordner/handy/*.js werkzeuge/testordner/handy/index.html werkzeuge/testordner/handy/handy.css test/handy/
