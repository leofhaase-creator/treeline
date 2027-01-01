# Bericht: Leopold OS

**Was gebaut:** eigene Seite unter `leopold-os/` mit 3D-Wissenskarte (2.026 erfundene Einträge, 2.629 Verbindungen), Liste, Suche, „Frag mich“ (Suche in Beispieldaten), Orbit mit Ring-Ansicht, Tafel, Aufgaben, Ideen, Einstellungen, vier Hintergründe. Das Spiel selbst ist unverändert.

**Dateien:** `leopold-os/`, `werkzeuge/leopold-os/`, `werkzeuge/browsertests/leopold_os/`, `CLAUDE.md` (Landkarte).

**Spielstand:** keine Änderung. **Neue globale Namen:** nur `window.leopold` auf der neuen Seite (für die Prüfung). Geräte-Schlüssel: `leopold-os:hintergrund`, `leopold-os:drehen`, `leopold-os:tafel`.

**Getestet (Testbrowser, 1180×820, 820×1180, 390×844):** Ziehen, Zwei-Finger-Zoom, Insel und Punkt antippen, Suche, Liste, „Frag mich“, Tafel ziehen und neu laden, Orbit und Ring, vier Hintergründe, reduzierte Bewegung, Anhalten im Hintergrund, Verlust der Grafik, Knöpfe mindestens 44 px, keine Konsolenfehler.

**Offen:**
- Die Bilder aus dem Anhang sind nicht angekommen; gebaut und geprüft wurde nach dem Text.
- Hintergründe sind selbst gemalte Platzhalter (`leopold-os/BILDER.md`).
- 60 Bilder je Sekunde auf dem iPad sind **nicht gemessen** (Testbrowser ohne Grafikkarte).
- Online erst nach dem Zusammenführen mit `main`.

**Rückweg:** letzter `main`-Stand davor ist `8607fc6`.

**Was ist neu (Vorschlag):** entfällt, das Spiel ist nicht betroffen.

![Karte quer](leopold-os/karte-quer.jpg)
![Orbit quer](leopold-os/orbit-quer.jpg)
![Karte Handy](leopold-os/karte-handy.jpg)
