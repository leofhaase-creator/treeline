# Gangarten der Stücke: gehend · laufend · flüchtend ohne Rutschen (09.12.2026)

Branch `feature/gangarten` (von `entwicklung`) → `entwicklung` → nur Testordner `test/` nach `main`.
**Rückweg-Commit:** `3964296` (letzter `main`-Stand vor diesem Test-Update). Merge in `entwicklung`: `64b4fbc`. Testordner auf `main`: `65e02b8` (nur `test/js`, `test/index.html`, `test/gangarten.html`, `test/gangarten.js`; `test/shop.html` unverändert, Test-App `test/app` erhalten). Das echte Spiel (Hauptordner) ist nicht verändert.
Prüfen: …/treeline/test/gangarten.html (Prüfseite) und …/treeline/test/ (Spiel im Testordner).

## 1. Bestand: Clips und Ursache

| Modell | Clips (Länge) | Was das Spiel vorher machte |
|---|---|---|
| `deer.glb` (Rotwild, Damwild, Rehwild) | nur `Deer_Idle` (22,5 s, Stehen/Atmen) | Läufe im Code gedreht (Tabelle `GAITS`), Takt = Tempo ÷ feste Schrittlänge |
| `boar.glb` (Schwarzwild) | `Boar_Breathing` (1,9 s), `Boar_Idle` (7,9 s), `Boar_WalkFast_F` (0,667 s) | Geh-Clip für **alle** Tempi, timeScale = Tempo ÷ (1,7 m/s × Größe^1,25), Flucht mit timeScale bis 5,3 |
| `fox.glb` (Fuchs) | `Animation` (8,5 s) – nur Stehen, die Füße bewegen sich nicht | wie Rotwild: Läufe im Code gedreht |

Gefundene Ursachen für das Rutschen und Ruckeln:
1. **Schrittlänge im Code passte nicht zum Weg der Beine.** Beispiel Rothirsch: Trab im Code 2,66 m pro Schrittfolge, die Beine schaffen nur 1,52 m (Körper 75 % schneller als die Füße). Schritt 0,65 statt 0,77 m, Galopp 4,94 statt 4,11 m. Sau-Clip: Annahme 1,7 m/s, gemessen 1,86 m/s beim Keiler; kleinere Sauen wurden mit Größe^1,25 statt linear gerechnet.
2. **Füße wurden nie am Boden festgehalten.** Durch das Pendeln der Läufe hob sich der Fuß mitten im Tritt um 10–45 cm (Galopp) – „Schweben“.
3. **Kirrung:** Wild mit Modell wurde zur Schale geschoben, ohne dass sich die Läufe bewegten.
4. **Schritt in falscher Reihenfolge** (Diagonalfolge statt Lateralfolge LH-LV-RH-RV).
5. **Übergänge:** Anfahren bis 29 m/s² (Flucht von 0 auf 12 m/s fast sofort), beim Stehenbleiben sprangen die Läufe in die Ruhelage, der Sau-Clip startete beim Wechsel an zufälliger Stelle.

## 2. Schrittlänge gemessen (Tabelle `GANG.schritt` in `js/gangarten.js`)

Messung (`gangMessen`, auch auf der Prüfseite unter „Messwerte“): Gangart Bild für Bild einstellen, Fußspitze (Huf/Kralle) über einen Zyklus verfolgen, Weg in der Standphase ÷ Bodenanteil = **Weg pro Schrittfolge bei Modellgröße 1**. Im Spiel: × Maßstab des Stücks.
Takt (Schrittfolgen/s) = Tempo ÷ (Weg pro Schrittfolge × Größe). Beim Sau-Clip: timeScale = Takt × 0,667 s.

| Modell | gehend | laufend | flüchtend |
|---|---|---|---|
| Hirschmodell (Rot/Dam/Reh) | Schritt 0,99 m (Boden 62 %) | Trab 1,61 m (40 %) | Galopp 4,14 m (20 %) · Reh: Fluchtsprünge 4,99 m (18 %) |
| Sau | Geh-Clip 1,49 m (50 %) → bei timeScale 1: 2,24 m/s × Größe | Trab 1,48 m (40 %) | Galopp 3,26 m (18 %) |
| Fuchs | Schritt 0,32 m (60 %) | Schnüren 0,54 m (38 %) | Galopp 2,58 m (10 %) |

Takt im Test (gleichmäßiges Tempo): Rothirsch 1,3 / 2,3 / 2,7 Schrittfolgen/s · Rehbock 1,9 / 3,0 / 3,2 · Kitz 2,5 / 4,3 / 4,8 · Keiler 0,9 (Clip-timeScale 0,59) / 2,4 / 3,6 · Fuchs 2,5 / 4,0 / 4,6.

## 3. Tempi (Tabelle `GANG.art`)

| Wildart | gehend | laufend | flüchtend | Flucht-Gangart |
|---|---|---|---|---|
| Rehwild | 1,2 m/s | 3 m/s | 11 m/s | Fluchtsprünge (Hinterläufe fast gleichzeitig, lange Schwebe) |
| Rotwild | 1,4 | 4 | 12 | Quergalopp mit Sprüngen |
| Damwild | 1,4 | 4 | 12 | Quergalopp, etwas höhere Sprünge |
| Schwarzwild | 1,0 | 3 | 10 | schneller, flacher Dreh-Galopp |
| Fuchs | **0,8** | **2,2** (schnürt) | 12 | Dreh-Galopp, sehr kurzer Bodenkontakt |

- Die Tempi gelten für ein ausgewachsenes Stück. Kleinere Stücke wechseln früher die Gangart (Wurzel der Größe): ein Kitz geht bis 1,1 m/s und trabt ab 2,0 m/s, ein Frischling trippelt neben der gehenden Bache schon halb im Trab.
- **Fuchs angepasst:** Das Fuchsmodell ist klein (Hüfthöhe 23 cm). Mit 1,2 / 3,5 m/s hätten die Läufe 6 bzw. 9 Schritte pro Sekunde gemacht. Flucht 12 m/s bleibt (Läufe ca. 4,6 Schrittfolgen/s, kurzer Bodenkontakt).
- Kein neues Modell: Für Trab, Galopp und Sprünge gibt es keine Clips – die Läufe werden gerechnet, dazu Heben/Senken und Nicken des Körpers aus den Füßen.

## 4. Übergänge und Füße am Boden
- **Echte Geschwindigkeit** wird aus der Bewegung gemessen (also auch Kirrung, Rudel-Nachziehen, Bremsen, Kurven). Der Takt folgt ihr laufend.
- **Gangarten weich überblendet** (Fußfolge, Bodenanteil, Schrittlänge), **eine gemeinsame Phase** für alle Läufe und den Sau-Clip – kein Bein springt beim Wechsel. Der Sau-Clip hängt fest an dieser Phase (timeScale 0, Zeit wird gesetzt) und blendet über das Gewicht (ca. 0,2–0,3 s) aus/ein.
- **Anfahren/Bremsen sanft:** gehend höchstens 1,2 m/s², Flucht-Start 7 m/s², Bremsen 6 m/s².
- **Füße fest:** In der Standphase bleibt der Huf genau auf seinem Tritt (Zwei-Gelenk-Rechnung je Lauf, Vorderlauf ab Schulterblatt). Der nächste Tritt wird so gesetzt, dass der Lauf ihn erreicht. Was nicht erreichbar ist, wird angehoben (Abrollen), nicht geschoben. Der Körper senkt sich passend (Vorder-/Hinterhand getrennt → natürliches Nicken), am Hang folgt er dem Boden.
- **Kurven:** Läufe spreizen leicht ab; dreht das Stück stark, tritt der Lauf früher um.
- **Stehenbleiben:** noch ein langsamer Zyklus, jeder Lauf tritt unter den Körper, dann Übergang ins Stehen. **Im Stand** stehen die Füße auf dem Boden (auch am Hang); nach einer Drehung (z. B. an der Kirrung) oder kleinem Versatz wird einmal nachgetreten. Angehobene Läufe (Stampfen) bleiben frei.
- Weiter als 110 m von der Kamera: nur Takt und Winkel, keine Fußrechnung (spart Rechenzeit).

Gemessenes Rutschen (Prüfseite, 60 Bilder/s, waagerecht): gehend und Trab ≤ 2 cm (meist < 1 cm), in Kurve und am Hang ≤ 3 cm, Galopp 3–6 cm (ein Huf steht dort nur 1–3 Bilder lang), Übergänge Stehen → Gehen → Laufen → Flucht → Stehen ≤ 6 cm (Reh Trab → Sprünge kurz 11 cm). Bei langsamen Bildraten wird der Galopp-Wert größer (im langsamen Testbrowser bis 16 cm).

## 5. Prüfseite `test/gangarten.html` (+ `test/gangarten.js`)
- Alle Wildarten und Stufen: Rehbock, Ricke, Schmalreh, Kitz · Hirsch, Alttier, Schmaltier, Kalb · Damhirsch, Damtier, Damschmaltier, Damkalb · Keiler, Bache, Überläufer, Frischling · Fuchs. Direkt mit `?art=hirsch` (dazu `&tempo=0…3`).
- Stehen / Gehend / Laufend / Flüchtend, „Übergänge zeigen“ (Stehen → Gehen → Laufen → Flucht → Stehen in Schleife).
- Boden mit 1-m-Raster, Trittsiegel bei jedem Aufsetzen (verblassen nach ca. 8 s). Anzeige: Gangart, m/s, Takt (Schrittfolgen/s und m), timeScale (Sau-Clip), Clip, **Rutschen** (größter Wert der letzten 1,5 s, grün < 1,5 cm).
- Zeit 1× / ½× / ¼× / Pause. Kamera Seite / Vorn / Oben / Mitfahren, Drehen mit einem Finger/Maus, Zoomen mit zwei Fingern/Mausrad. Extra: „Hang“ (Querneigung + Wellen) und „Kurve“ (Kreis 14 m).
- „Messwerte“: misst die Schrittlänge live und zeigt sie neben der Tabelle; dazu die Gangart-Grenzen des gewählten Stücks.
- Geprüft auf 1180×664 (iPad quer) und 844×390 (Handy): keine Knöpfe überlappen.

## 6. Im Spiel (nur Testordner)
- Alles Wild mit Modell (Revier Mittel, Insel, Fuchs am Schießstand): normales Ziehen = gehend, **beunruhigt** (ziehend mit Aufmerksamkeit ≥ 0,8) = laufend, Flucht = flüchtend, auch die Schalldämpfer-Kurzflucht.
- Spieltest (`werkzeuge/browsertests/gangarten/g1_spiel.js`): 180 s Revier mit Nachwuchs – keine Fehler, keine kaputten Positionen; Rudel Rotwild und Rotte Sauen 120 s – Folgetiere 2–6 m beim Leittier; Kurzflucht 52–66 m bis 12,7 m/s im Galopp, danach stehen und sichern; Kirrung – Bache, Frischlinge, Ricke, Kitz fressen an der Schale, Futter nimmt ab, Läufe stehen (Bild `g2_bild.js`).
- Rechenzeit (`g3_zeit.js`): 20 Stücke nah an der Kanzel +1,2 ms pro Bild im (langsamen) Testbrowser.

## Geänderte Dateien
- `js/gangarten.js` (neu): Tabelle `GANG`, Gangart-Wahl, Takt, Körperhöhe/Neigung, Fußrechnung, Messen.
- `js/glbassets.js`: `glbPose` ruft die Gangarten auf; Sau-Clip an die Phase gekoppelt.
- `js/animals.js`: `animateGait` für Wild mit Modell nur noch Kopfnicken; beunruhigt = laufend; sanftes Anfahren/Bremsen (nur Wild mit Modell).
- `index.html`: Skript `js/gangarten.js` nach `glbassets.js`.
- `test/gangarten.html`, `test/gangarten.js` (Prüfseite), `werkzeuge/browsertests/gangarten/` (g1 Spiel, g2 Bild Kirrung, g3 Rechenzeit).

## Neue Spielstand-Felder
Keine. `SAVE_V`, `SAVE_MIGR`, `TL_NEWS` unverändert.

## Neue globale Namen
`GANG`, `gangArt`, `gangTempo`, `gangMix`, `gangInit`, `gangReset`, `gangKoerper`, `gangBeine`, `gangMessen` (vorher gesucht: keine Kollision; Hilfsfunktionen gekapselt). Am Stück: `a.gang` (Zustand), optional `a.gangAus` (abschalten). Prüfseite: `GANGTEST`.

## Entscheidungen
- Hirsch-, Reh- und Fuchsmodell haben keinen Lauf-Clip → Läufe gerechnet; „timeScale“ ist dort der Takt. Die Sau behält ihren Geh-Clip für „gehend“, Trab und Galopp werden gerechnet (der Clip mit timeScale 5 sah wie Trippeln aus).
- Die alten Werte aus dem Gangart-Labor (`lab.html`, Speicher `ansitz-gait`) wirken für Wild mit Modell nicht mehr – die Werte kommen jetzt aus `GANG`.
- Nach einer Flucht läuft das Stück 1–2 s aus (statt sofort zu stehen) und verhofft daher einige Meter weiter.
- Wild ohne Modell (einfache Körper auf anderen Karten) ist unverändert.

## Offene Punkte
- Fuchs „schnürt“ im Takt des Trabs, die Tritte liegen aber nicht genau in einer Linie.
- Damwild-Prellsprünge (alle vier Läufe gleichzeitig) sind nicht gebaut.
- Bei sehr niedriger Bildrate (< 30 Bilder/s) ist im Galopp kurzes Rutschen sichtbar.
- `lab.html` (Gangart-Labor im Hauptordner) ist für Wild mit Modell überholt – könnte beim nächsten Release weg.

## Vorschlag „Was ist neu“
„Das Wild bewegt sich natürlicher: Schritt, Trab und Flucht passen jetzt zum Tempo – die Läufe rutschen nicht mehr über den Boden, auch am Hang und in Kurven. Rehe flüchten in Sprüngen, Sauen im flachen Galopp, beunruhigtes Wild trabt davon.“
