# Wandpräparate und Ruckler (Auftrag vom 24.12.2026)
Alles gilt nur im Testordner. Der Hauptordner von `main` (echtes Spiel) bleibt unverändert, kein Release. `SAVE_V` und `SAVE_MIGR` sind unverändert.

**Rückweg:** `entwicklung` = `fb4be50`, `main` = `8729136`.

## Schritt 1: Kopf-Schulter-Präparate
- **Lose Teile weg:** Schalenreste bei Rehbock, Hirsch, Damhirsch und die losen Teile beim Fuchs sind entfernt (vorher 16 Stück, jetzt 0). Augen, Nase, Zähne, Gewaff und Geweih sind geblieben.
- **Sitz:** Die Ansatzfläche sitzt mittig auf einem eigenen Brett, passend zu Art und Größe, Messingschild frei darunter. Das eingebaute Schild des Hauses wird an diesem Platz ausgeblendet.
- **Abschluss:** Hals und Brust laufen glatt und rund zum Brett aus.
- **Geradeaus:** Kopf gerade in den Raum, leicht gesenkt (bei den Sauen 17° angehoben, damit sie nicht zu Boden schauen).
- **Markierung:** Beim Einrichten ein schmaler goldener Rahmen um das Brett. Das Fell bleibt unverfärbt. Im Rack (ohne eigenes Brett) und bei ganzen Stücken ein schwacher goldener Rand.
- **Alter Stand:** Eine eingerichtete Lodge lädt mit denselben Plätzen und Stücken.

Schwein, Fuchs und Hirsch in allen Haltungen, vorher und nachher: `bilder_wandpraeparate/vor1.jpg`, `vor2.jpg` (vorher), `n1.jpg` bis `n4.jpg` (nachher).

![Lodge](bilder_wandpraeparate/lodge_vorher_nachher.jpg)
![Handy](bilder_wandpraeparate/lodge_handy.jpg)

## Schritt 2: Ruckler
### Grafik „Automatisch“ (neuer Standard, `js/grafikauto.js`)
- Acht Stufen: Bildschärfe (2 bis 1), Schatten (jedes bis jedes 12. Bild), Gras und Sichtweite, Bodenbewuchs der Insel. Schrift und Knöpfe bleiben scharf.
- Herunter nach etwa 1 Sekunde, hinauf erst nach 30 ruhigen Sekunden. Nach einem Fehlversuch wird die Stufe gesperrt (5 Minuten, dann länger). Umschalten möglichst beim Blickwechsel, nie beim Zielen.
- Schafft das Gerät keine 50 Bilder, läuft das Spiel fest mit 30. Bei 30 geht es höchstens bis Stufe 5, damit Reserve bleibt.
- Start auf Stufe 3 (mittel). Die letzte gute Stufe merkt sich das Gerät (`treeline-gauto`).
- Alle Spieler stehen einmal auf „Automatisch“ (neues Feld `gfx2`, das alte `gfx` wird nicht mehr gelesen). Feste Stufen: Sparsam, Schonend, Normal, Scharf.
- Der frühere Bildraten-Wächter im Revier ist darin aufgegangen.
- Hinter Karte, Einstellungen und Laden wird die 3D-Welt nur jedes 15. Bild gezeichnet.

### Rechenzeit und Ruckler
- Wild weit weg oder nicht im Bild wird seltener bewegt, hinter der Kamera gar nicht gezeichnet. Solange eine Kugel fliegt, rechnet alles wie bisher.
- Geweihe werden viel schneller angepasst, die Karte wird im Hintergrund in kleineren Häppchen gemalt.
- Jede Wildart wird einmal hinter dem Startbild vorgeladen, die Trefferzonen werden gleich beim Start gebaut.
- Kleines Leck behoben (Staubwolke bei Fehlschüssen).

### Test-Menü
- „Ruckler aufzeichnen“ (an/aus) und „Ergebnis kopieren“.
- „Leistung messen“ misst jetzt auch „Automatisch“, zeigt die Stufe je Stelle und den Hinweis zum Stromsparmodus.

## Messwerte
MESSWERTE

## Was nur ein echtes iPad zeigen kann
- Der Testbrowser hat keine Grafikkarte. Die Rechenzeit oben ist ohne das Zeichnen gemessen.
- Ob die 30 Bilder im Stromsparmodus wirklich ruhig laufen, wie warm das Gerät wird, wie lange Shader in Safari laden und wie scharf Stufe 3 wirkt.
- Bitte messen: Stromsparmodus an, Test → „Leistung messen“ und „Ruckler aufzeichnen“, Ergebnis kopieren und schicken.

## Neue globale Namen und Speicher
`GAUTO` (`js/grafikauto.js`), `RUCKLER` (Test), `glbRuhe`, `glbSicht`, `glbImBlick`, `glbWeg`, `glbBild`, `glbImBild` (`js/glbassets.js`). Neues Einstellungsfeld `gfx2`; Geräte-Schlüssel `treeline-gauto`, `treeline-ruckler`. Keine neuen Spielstand-Felder.

## Hinweis für ein späteres Release
Die Änderungen in `js/` (Automatisch, Wild, Geweihe, Karte, Vorladen) liegen jetzt auf `entwicklung`. Ins echte Spiel kommen sie erst beim nächsten Release.

## Geänderte Dateien
DATEIEN

## Offene Punkte
OFFEN

## Vorschlag „Was ist neu“
- Die Präparate an der Wand sitzen jetzt sauber auf ihrem Brett.
- Die Grafik stellt sich von selbst ein und läuft ruhiger, auch im Stromsparmodus.
