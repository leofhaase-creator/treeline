# Verbesserungen 29.12. (Testordner)

Stand auf dem Branch `feature/einbau-handy-kleidung` (Pull Request #56). Nur der Testordner geht auf die Seite, das echte Spiel bleibt unverändert.
**Rückweg:** `main` = `20ed32e` (Stand direkt vor diesem Testordner).

## 1. Schwarzer Bildschirm
Das Foto aus dem Auftrag war in dieser Sitzung nicht zu sehen.

Im Testbrowser nachgestellt, beide Verdachtsstellen erzeugen genau das Bild „3D weg, Uhr, Karte und Knöpfe laufen“:
- **Fehler beim Aufnehmen der Wildkamera** (auch beim Monatswechsel): `zeichne()` stellte das Zeichenziel nicht zurück. Ein einziger Fehler lenkte alle weiteren Bilder dauerhaft ins falsche Ziel. Jetzt mit `try/finally`, ebenso an den anderen Stellen (Ferne, Welt, Schilf).
- **Das Gerät nimmt die Grafik weg** (`WEBGL_lose_context`): Ohne Behandlung blieb das Bild schwarz, und die selbst gezeichneten Bilder (ferne Bäume, Gras, Schilf) waren danach leer.

Bewiesen ist damit, **dass** beide Wege zu diesem Bild führen. **Welcher** auf deinem iPad passiert, zeigt erst der Fehlerbericht vom Gerät.

Lösung: Hinweis „Bild wird wiederhergestellt“, Stand sichern, alles neu aufbauen. Kommt die Grafik 3 Sekunden nicht zurück, lädt die Seite einmal selbst neu und spielt am selben Ort weiter. Nach der Rückkehr aus einer anderen App wird geprüft, ob ein Bild da ist. Laden, Optik und Kleiderschrank teilen sich höchstens einen zweiten Grafik-Speicher. Im Testmenü: „Fehlerbericht kopieren“.

![schwarz und normal](bilder_1229/schwarz_und_normal.jpg)

## 2. und 3. Testmenü und Baupläne
Bereiche: Zeit und Wetter, Wild herbeiholen, Teleportieren, Bauen, Geld und Level, Leistung und Fehler. Baupläne sind im Test gratis (Schalter unter „Bauen“), im Spielstand steht nichts davon als gekauft.
- Die Jagdlodge braucht weiter die Gutsfelder, das Schlachthaus eigenes Land (Besitz, kein Plan).
- Fertig gebaute Lodge-Stufen bleiben im Test-Stand als gebaut.

![Testmenü](bilder_1229/testmenue.jpg)

## 4. Lieferort im Handy
Farbige Karte des Spiels über das ganze Handy, Pfeil in Blickrichtung, „Zu mir“, Schieben, Zoomen, Tippen.

![vorher / nachher](bilder_1229/lieferort.jpg)

## 5. Kleiderschrank
Ursache: Er hatte keine Höhe und steckte 0,45 m im Boden der Jagdhütte, außerdem in der Eckbank. Jetzt Höhe aus dem Boden des Hauses, neuer Holzschrank aus dem Möbelholz (832 Dreiecke).

![vorher / nachher](bilder_1229/schrank.jpg)

## 6. Wildkamera ohne Gurt
Die Rückseite wird an der Hängestelle in Blickrichtung an die Rinde gemessen und wie der Stamm geneigt. Schon hängende Kameras setzen sich neu an, sobald man in der Nähe ist (Name und Bilder bleiben).

**Dabei gefunden (gab es schon vorher):** Auf der Insel wird der Wald bei jedem Laden neu gewürfelt. Eine dort hängende Kamera hing danach in der Luft. Sie hängt sich jetzt an den nächsten Stamm; der gespeicherte Ort bleibt, der Blick kann dadurch um einige Meter verschoben sein. Die Bilder bleiben.

![vorher / nachher](bilder_1229/wildkamera.jpg)

## 7. Fahrzeuglicht
Nur das gefahrene Fahrzeug: im Dunkeln (nach Sonnenauf- und -untergang des Monats) von selbst an, beim Aussteigen aus, weich. Ein Licht ohne Schatten, ab dem Ladebild vorbereitet. Aus der Fahrersicht kein Blenden.

![Licht](bilder_1229/licht.jpg)

## Geänderte Dateien
`js/`: bildschutz (neu), wildkamera, vehicle, kleidung, island, wetter, jahreslauf, ui, shopobj, shop3d, optik, handy/app_feld, handy/handy.css, revier/revier_ferne, _karte, _schilf, _welt · `index.html`, `shop.html` · `werkzeuge/testordner/`: testhilfen, testende, ruckler, leistung_messen, lodge_material · `CLAUDE.md` (Landkarte).

**Neue Spielstand-Felder:** keine (`SAVE_V` bleibt 14). Im Testordner neu: Geräte-Schlüssel `treeline-testmenue` (letzter Bereich, Gratis-Schalter).
**Neue globale Namen:** `BILDSCHUTZ`, `FARBKARTE`, `FZLICHT`, nur im Test `tMerk`, `tEcht`, `tFreiAn`, `tFreiEinbau`, `tTeleport`, `tHol`, `tWild` und weitere `t…`-Hilfen.

## Geprüft (Testbrowser)
- Grafikverlust 10-mal (Wald, Fahren, Handy, Schrank, Monatswechsel, mit und ohne Rückkehr): jedes Mal wieder ein vollständiges Bild (`werkzeuge/browsertests/verbesserungen1229/`).
- Testmenü: Knöpfe durchgeklickt. „Leistung messen“ lief schon vorher nie (ein Kommentar verschluckte Code), jetzt behoben. Teleport zu Fuß und mit Quad, Carry, Truck samt Ladung an 20 Orte; Ziele in Wasser oder Moor werden 14–36 m verschoben.
- Pläne gesetzt, ein Hochsitz mit gekauftem Holz fertig gebaut (Revier).
- Lieferort: Pfeil an 10 Orten wie auf der kleinen Karte (auf der Insel geprüft), Ansicht in Revier und Insel.
- Schrank in Hütte (Revier, Insel) und Lodge; Licht nachts, Dämmerung, mittags.
- Wildkamera: 10 Bäume und ein Pfosten im Revier, 3 Bäume auf der Insel samt Neuladen. Bei einem sehr dünnen Baum sieht die Kamera in tiefhängendes Laub (nicht in den Stamm); beim Aufhängen zeigt die Vorschau das, dann hilft ein anderer Baum.
- Grafikverlust und Spielstand: Mit und ohne Verlust ändern sich nur Uhrzeit, Wind und Standorte des Wilds.
- Moduswechsel Frei → Story → Revier → Frei: Stand bleibt.
- Rechenzeit je Bild (ms) bei 4-fach gebremstem Prozessor, je drei Läufe mit etwa 27 Bildern: nachts mit Licht 91 / 35 / 35, ohne 34 / 31 / 38; mittags mit 30 / 33 / 33, ohne 34 / 34 / 34. Die 91 war vermutlich das Anlaufen. Es ist kein Mehraufwand zu erkennen, für einen sicheren Nachweis der 5-%-Grenze sind die Läufe aber zu kurz.
- 1180×820, 844×390, PC; alter Stand in allen drei Modi kommt vollständig an; `migration_v14.js` OK.

## Nur auf dem iPad prüfbar
- Ob der schwarze Bildschirm wirklich weg ist (bitte bei Auffälligkeiten „Fehlerbericht kopieren“ schicken).
- Flüssigkeit mit Fahrzeuglicht: Der Testbrowser misst die Grafikleistung des iPads nicht. Wer ein Fahrzeug besitzt, hat ein Licht mehr in der Szene.
- Safari: Verhalten beim App-Wechsel, Kopieren in die Zwischenablage, Bedienung der Karte mit zwei Fingern.

## Offen
- Der Insel-Wald wechselt bei jedem Laden. Ein fester Wald wäre ein eigener Auftrag (betrifft auch gebaute Sitze und Kirrungen dort).

## Vorschlag „Was ist neu“
Bild bleibt nicht mehr schwarz · Lieferort auf der farbigen Karte · neuer Kleiderschrank · Wildkamera ohne Gurt · Fahrzeuge mit Licht.
