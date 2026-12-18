#!/bin/bash
# q.sh '<js>'  → wertet im Spiel aus;  q.sh -b name '<js>' → Bild speichern;  q.sh -w '<bedingung>' → warten;  q.sh -s name → Screenshot
case "$1" in -b) curl -s -m 600 --data-binary "$3" "localhost:9100/bild?name=$2";; -w) curl -s -m 900 --data-binary "$2" "localhost:9100/warte?t=${3:-300}";; -s) curl -s -m 60 -d x "localhost:9100/shot?name=$2";; -e) curl -s localhost:9100/fehler;; *) curl -s -m 600 --data-binary "$1" localhost:9100/q;; esac; echo
