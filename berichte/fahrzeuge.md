# Neue Fahrzeuge: Carry Pick-up und Truck (09.12.2026)

Branch `feature/fahrzeuge` (von `entwicklung`) → `entwicklung` → `main` (echtes Spiel, ohne Testrunde, wie von Leopold gewünscht).
**Rückweg-Commit:** `1a9d7f6` (letzter `main`-Stand vor diesem Release). Release-Merge auf `main`: `c296e20` (aus `entwicklung` `17ce1bd`). Testordner `test/` aus `entwicklung` neu gebaut, Test-App `test/app/` ist da. Bei einem Fehler: `git revert` des Release-Merges zurück auf diesen Stand.

## Was gebaut wurde

Alles baut auf dem Quad-Code auf: **eine gemeinsame Fahrzeug-Logik** in `js/vehicle.js` für Quad, Carry und Truck (Steuerung, Physik, Kamera, Ein-/Aussteigen, Parken, Ladung, Motorgeräusch, Tacho). Keine Kopien.
`VEHG` (wird von Wildkammer und Kirrung benutzt) zeigt jetzt immer auf das „aktuelle“ Fahrzeug: das gefahrene, sonst das nächste gekaufte.

| | Quad (wie bisher) | **Carry Pick-up** | **Truck** |
|---|---|---|---|
| Preis | 20.000 $ | 30.000 $ | 50.000 $ |
| Höchstgeschwindigkeit | 40 km/h | 35 km/h | 55 km/h |
| 0 → 20 km/h (leer) | 1,7 s | 2,5 s | 2,1 s |
| Ladeplatz | hinten + vorne | 5 Plätze | 3 Plätze |
| Maße (B × H × L) | – | 1,84 × 1,68 × 3,45 m | 1,74 × 2,09 × 4,81 m |
| Forschungsbaum (Story) | Level 15 | Level 17, braucht Quad | Level 19, braucht Carry |

### 1. Modelle
- Aus den beiden hochgeladenen GLB-Dateien. **Hinweis:** Einen Ordner `eingang/fahrzeuge/` gab es auf `main` nicht – es wurden die beiden Dateien aus dem Chat verwendet; `eingang/` musste deshalb auch nicht gelöscht werden.
- In Meter umgerechnet, vorne = Fahrtrichtung, Räder als eigene Teile (drehen beim Fahren, vorne lenken sie mit), Lenkrad als eigenes Teil (dreht sichtbar mit), Scheiben durchsichtig.
- Komprimiert: Carry 1,4 MB, Truck 0,56 MB (Ziel < 3 MB). Beim Truck sind Innenspiegel und Antenne weggelassen (Spiegel lag mitten im Blickfeld).
- Der Carry hatte kein Innenleben: Armaturenbrett mit Tacho, Lenksäule, Lenkrad und Sitzbank sind im Spiel dazugebaut.
- Räder 0–1 mm über dem Boden, Werkzeuge zum Umwandeln in `werkzeuge/fahrzeug_modelle/` (mit LIESMICH).

### 2. Fahren
- Wie das Quad (Gas/Bremse/Lenkrad am iPad, W/S/A/D am PC), jedes Fahrzeug mit eigener Höchstgeschwindigkeit und trägerer Beschleunigung. Ladung macht etwas langsamer und träger.
- Überall fahrbar: Testfahrt mit jedem Fahrzeug von der Lodge zu **allen** Kanzeln durch Wald, Wiese und Wege – alle angekommen. Bäume, Gebäude und andere Fahrzeuge halten auf (kein Durchfahren).

### 3. Kamera
- Ein Knopf **„Kamera“** (über dem Gaspedal), am PC Taste **V**: wechselt zwischen **Fahrersicht** (Sitz, Lenkrad, Armaturenbrett, Scheiben; Lenkrad dreht mit) und **Blick von hinten**.
- Sicht nach vorn frei (nachgemessen: nur die linke Dachsäule bei 20–25° links, die Mitte ist frei).

### 4. Laden
- Reiter „Fahrzeuge“: drei Karten mit Bild, Preis, Tempo, Ladeplatz und Beschreibung. Story-Modus: gesperrt bis zum Forschungsknoten.

### 5. Parken an der Lodge
- Gekaufte Fahrzeuge stehen nach dem Kauf und nach **jedem** Neustart nebeneinander vor der Lodge (Quad, Carry, Truck), Nase von der Lodge weg, ohne Überlappung. Die Ladung bleibt dabei auf ihrem Fahrzeug.

### 6. Ein-/Aussteigen, Auf-/Abladen
- Knopf „Einsteigen (Carry)“ / „Einsteigen (Truck)“ bzw. Taste E; Aussteigen per Knopf oder E.
- Ladung gemischt wie beim Quad. **Platz-Regel auf der Ladefläche:** 1 Stück Wild = 1 Platz, 1 Bütt = 1 Platz, **2 Futtersäcke = 1 Platz**. Ist sie voll, heißt es „Der Carry ist voll (5 Plätze)“.
- Ladung sichtbar: Wild liegt quer auf der Ladefläche, Säcke und Bütt stehen auf ihrem Platz.
- Am Schlachthaus „Carry abladen (n Stücke)“ – es wird das Fahrzeug abgeladen, auf dem Wild liegt (auch wenn ein leeres näher steht). An der Kirrung „Carry entladen: einfüllen“.

## Entscheidungen (selbst getroffen)
- Platz-Umrechnung wie oben (Säcke paarweise). Das Quad behält seine bisherige Regel (hinten/vorne).
- Parkplätze fest vor der Lodge statt „wo zuletzt abgestellt“ – so wie im Auftrag verlangt („nach einem Neustart … ordentlich nebeneinander an der Lodge“).
- Forschungsbaum: Carry Level 17 (4 FP, braucht Quad), Truck Level 19 (5 FP, braucht Carry).
- Beim Fahren sind die Knöpfe „Stock“ und „Lampe“ ausgeblendet (der Stock-Knopf schaute vorher – auch beim Quad – hinter dem Gaspedal hervor).

## Geänderte Dateien
- `js/vehicle.js` (gemeinsame Fahrzeug-Logik, neu aufgebaut), `js/wildkammer.js` (Wild aufs/vom Fahrzeug, Ladefläche), `js/kirrung.js` (Futter aufs/vom Fahrzeug), `js/save.js` (v7), `js/modi.js` (2 Forschungsknoten), `js/login.js` (Was ist neu), `shop.html` (2 Ladenartikel, Karte zeigt Ladeplatz)
- Neu: `models/carry.b64.txt`, `models/truck.b64.txt`, `img/carry.jpg`, `img/truck.jpg`, `werkzeuge/fahrzeug_modelle/`, `werkzeuge/browsertests/fahrzeuge/`, `berichte/bilder_fahrzeuge/`
- `test/` neu gebaut, `CLAUDE.md` (SAVE_V jetzt 7)

## Neue Spielstand-Felder (SAVE_V 6 → 7)
- `wildkammer.items[].fz` und `kirrung.ql[].fz`: auf welchem Fahrzeug die Ladung liegt (`'quad'|'carry'|'truck'`).
- `SAVE_MIGR[6]`: alte Ladung bekommt `fz:'quad'` (bisher gab es nur das Quad), auch in den abgelegten Ständen des anderen Spielmodus (`modusAblage`). `saveNormalize` füllt fehlende `fz` ebenso auf.
- `ausruestung.vehicles` kann jetzt auch `'carry'` und `'truck'` enthalten (gleiches Feld wie bisher).
- Server: nimmt v7 ohne Änderung an (abgelehnt werden nur ältere Versionen).

## Neue globale Namen
`FZT`, `FZ`, `FZQ`, `FZ_PARK`, `fzMake`, `fzDist`, `fzCur`, `fzParkSpot`, `fzParkAll`, `fzPrepCar`, `fzInnenBauen`, `fzCircles`, `fzOther`, `fzLoadKg`, `fzLadung`, `fzButt`, `fzBelegung`, `fzPlatz`, `fzSlotPos`, `fzLadeGruppe`, `fzKamera` (vehicle.js); `wkFz`, `wkAuf`, `wkSeite`, `wkAufQ`, `wkFzLook`, `wkUnloadFz` (wildkammer.js). Vorher gesucht, keine Kollision. Weggefallen: `QV` (wurde nirgends sonst benutzt).

## Tests (Headless-Chrome mit SwiftShader; iPad 1180×820 und Handy 844×390)
| Test | Ergebnis |
|---|---|
| t1 Modelle | Größe, Räder auf dem Boden (0–1 mm), Fahrtrichtung = Nase, Räder drehen/lenken ✓ (Bild `a1_modelle`) |
| t2 Fahren | Quad 40, Carry 35, Truck 55 km/h; Beschleunigung wie Tabelle; Lenkrad dreht (1,4 rad) ✓ |
| t2b Wald | alle 3 Fahrzeuge erreichen alle Kanzeln ✓ |
| t3 Kamera (iPad + Handy) | innen/außen, Sicht nach vorn frei ✓ (Bild `a3_kamera`) |
| t4 Laden (iPad + Handy) | Karten mit Preis/Tempo/Ladeplatz, Kauf → 40.000 $ übrig, steht vor der Lodge, Story-Sperre ✓ (Bilder `a4_laden`, `a46_handy`) |
| t5 Neustart | alle 3 an der Lodge, keine Überlappung, Futter bleibt auf dem Truck ✓ (Bild `a5_neustart`) |
| t6 Ladung (iPad + Handy) | Ein-/Aussteigen per Knopf und E; Carry 4 Wild + 2 Säcke = 5 Plätze, Bütt abgelehnt; Truck 3 Stücke, 4. „voll“; Schlachthaus 4 Stücke an die Haken; Kirrung aus dem Carry gefüllt ✓ (Bild `a6_ladung`) |
| migration_v7 (ohne Browser) | v1–v7, Quad-Ladung → fz quad (auch abgelegter Modus), kaputt, ohne Version, unlesbar → alle 14 OK |
| r2 **echtes Spiel** (Hauptordner, Ersatz-Server mit PostgreSQL + Supabase-SQL) | keine Testordner-Hilfen ✓, Anmeldung mit Mail ✓, alter v6-Stand (Quad + Futtersack drauf) → v7, Futter bleibt auf dem Quad ✓, „Was ist neu“ 09.12. ✓, Carry im Laden gekauft ✓, Fahrt innen + außen ✓ (Bild `r2_echt_fahrt`), Rehbock auf den Carry ✓, Speichern → Server Version 7 mit `fz` ✓ |
| r2b echtes Spiel neu geöffnet | neu angemeldet, Stand v7 vom Server: Quad und Carry an der Lodge, keine Überlappung, Rehbock noch auf dem Carry, Futtersack noch auf dem Quad, keine Fehler ✓ (Bild `r2_echt_lodge`) |

Bilder: `berichte/bilder_fahrzeuge/`. Prüfungen: `werkzeuge/browsertests/fahrzeuge/`.
`release/migration_test.js` braucht das Testmaterial, das nicht im Repository liegt – an seiner Stelle lief `fahrzeuge/migration_v7.js`.

## Offene Punkte
- Der Testbrowser ist sehr langsam: Tempo und Beschleunigung wurden direkt über die Fahrphysik gemessen, nicht in Echtzeit. Bitte auf dem iPad einmal das Fahrgefühl prüfen (Lenkung, Bremsen, Gelände).
- Der Carry hat sein Innenleben aus einfachen Formen (das Modell hatte keins) – sieht schlicht aus, verdeckt aber nichts.
- Der Laden heißt weiter „Waffenladen“, obwohl es dort jetzt drei Fahrzeuge gibt.

## Vorschlag „Was ist neu“ (so im Spiel, Eintrag `2026-12-09` in `TL_NEWS`)
**Neue Fahrzeuge: Carry Pick-up und Truck**
- Dein Spielstand bleibt komplett erhalten.
- Im Laden unter „Fahrzeuge“: Carry Pick-up (30.000 $, bis 35 km/h, 5 Ladeplätze) und Truck (50.000 $, bis 55 km/h, 3 Ladeplätze). Im Story-Modus nach dem Quad im Forschungsbaum.
- Auf die Ladefläche passen Wild, Futtersäcke und die Bütt gemischt: je Platz 1 Stück, 1 Bütt oder 2 Säcke.
- Neuer Kamera-Knopf beim Fahren (PC: Taste V): Fahrersicht mit Lenkrad oder Blick von hinten – auch beim Quad. Aussteigen am PC mit E.
- Nach jedem Spielstart stehen alle deine Fahrzeuge ordentlich nebeneinander vor der Lodge.
