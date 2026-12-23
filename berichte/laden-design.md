# Laden-Design: vier Vorschläge zum Auswählen

Testseite: https://leofhaase-creator.github.io/treeline/test/laden/
Noch **nicht** ins Spiel eingebaut. Die Seite rechnet nur mit Spielgeld, sie speichert nichts.
Rückweg: `main` vor diesem Stand = `efac2c2` (auf `main` kommt nur der neue Ordner `test/laden/`).

## Was an den heutigen Fenstern unübersichtlich ist
- **Waffenladen:** Neun Reiter in einer Zeile, rechts abgeschnitten. Jede Karte hat so viel Text und Balken, dass nur vier Waffen (am Handy keine ganze) zu sehen sind. Was zu teuer oder gesperrt ist, erkennt man erst beim genauen Lesen.
- **Kasse (Werkstoffhof):** Eine lange Textliste ohne ein einziges Bild, Bauplan, Holz und Lodge sehen gleich aus. Preise stehen nur in kleinen Knöpfen. Gesperrtes, Gekauftes und Kaufbares unterscheiden sich kaum.
- **Metzger:** Ein kleines Kästchen mit sehr kleiner Schrift, das Wild sieht man nicht. Zwei Preise stehen dicht übereinander. Die Summe steckt nur im Knopftext.
- **Land kaufen:** Die Karte ist klein und ihre Schrift kaum lesbar. Größe und Wild sieht man erst nach dem Aufklappen. Zu teure und noch nicht kaufbare Flächen sind nur blass, ohne Grund.

## Die vier Designs
Bild je Design: oben Waffen am iPad, unten Land und Baustoffe am Handy.

### 1 Theke
![Theke](laden-design/theke.jpg)
- Vorteile: am meisten Stimmung, die Ware steht sichtbar im Regal, antippen und kaufen.
- Nachteile: wenig Text auf einen Blick (Daten erst nach dem Antippen), am Handy muss man viel wischen.

### 2 Katalog
![Katalog](laden-design/katalog.jpg)
- Vorteile: ruhig und edel, sehr große Abbildung, gut lesbar.
- Nachteile: man sieht immer nur eine Ware im Detail; zum Vergleichen blättert man.

### 3 Kacheln (Empfehlung)
![Kacheln](laden-design/kacheln.jpg)
- Vorteile: am übersichtlichsten; Preis, gekauft, gesperrt und „fehlt …“ stehen auf jeder Kachel; mehrere Sachen auf einmal bezahlen (gut im Werkstoffhof).
- Nachteile: sieht am ehesten nach „Internet-Laden“ aus; der Warenkorb nimmt am Handy Platz weg.

### 4 Werkbank
![Werkbank](laden-design/werkbank.jpg)
- Vorteile: großes drehbares Modell, Vergleich mit der eigenen Ausrüstung als Balken.
- Nachteile: die Liste links ist klein; beim Metzger und beim Holz bringt der Aufbau wenig.

## Empfehlung
**3 Kacheln**, weil man in allen vier Läden sofort sieht, was geht und was nicht. Wenn dir beim Waffenkauf das Vergleichen wichtig ist: Kacheln als Grundform und die Balken-Ansicht aus der Werkbank im „Ansehen“-Fenster.

## Gut zu wissen
- Waren und Preise sind aus `shop.html`, `revier_preise.js`, `magazine.js` und dem laufenden Revier ausgelesen (105 Waren). Ändert sich ein Preis, muss `waren.js` neu erzeugt werden.
- Die Bilder sind aus den Spielmodellen vorab gerendert, „Drehen“ sind 20 Ansichten je Stück. Für Kipplaufbüchse, Munition, Magazine, Seilwinde, Heu und Salz gibt es kein Spielmodell, sie sind einfach nachgebaut.
- **Ohne echte Marken:** Die Waffen und Fahrzeuge haben auf der Testseite neutrale Namen (z. B. „Leichte Büchse .222 Rem“ statt Remington). Im Spiel stehen die Marken noch.
- Bei „Jetzt im Spiel“ zeigt „Land“ die Reviertafel; das kleine Kauf-Fenster auf der großen Karte ist nicht als Bild dabei.
- Das Bild der Jagdlodge ist ein Foto des fertigen Hauses aus dem Spiel.
- Beispiele, keine echten Stände: die sechs Wildstücke beim Metzger (Werte vom Spiel gerechnet) und die zwei Baustellen der Einkaufsliste.
- „Alles gesperrt“ sperrt zum Ansehen auch Dinge, die im Spiel immer frei sind.

## Was gebaut wurde
- Nur neue Dateien: `werkzeuge/testordner/laden/` (Kern `laden.js`, vier Designs, `seite.js`, `waren.js`, Bilder, Schriften, Werkzeuge in `bau/`) und dieser Bericht.
- Neue globale Namen: `LADEN`, `WAREN`, `TESTSEITE` (nur auf der Testseite).
- Neue Spielstand-Felder: keine.

## Geprüft (Testbrowser, 1180×820 und 844×390)
- `bau/pruefen.js`: 760 Ansichten (4 Designs × 4 Läden × alle Fächer, viel/wenig/kein Geld, gesperrt): 0 Funde bei Knopfgröße, Schriftgröße, Abschneiden, doppeltem Scrollen und Konsolenfehlern; längstes Öffnen unter 30 ms.
- `bau/pruefen.js … alle`: jede der 105 Waren einzeln in jedem Design am Handy (1968 Ansichten): kein gekürzter oder abgeschnittener Text.
- `bau/bedienen.js`: auf beiden Größen Kaufen mit zwei Tipps in allen Designs und Läden, Ausrüsten, Esc (erst Einzelansicht zu, dann Laden zu); dazu Pfeiltasten, voller Warenkorb (Hof nimmt nicht mehr als 60 Pakete). Der echte Spielstand bleibt unberührt.
- Nicht geprüft: echtes iPad (Wischen und Drehen nur im Testbrowser).

## Für den Einbau (späterer Auftrag)
| Laden | Stelle heute | dann |
|---|---|---|
| Waffenschrank | `shop.html`: `render()`, `view…()` | `LADEN.oeffnen('waffen', …)` im Rahmen |
| Werkstoffhof | `revier_kasse.js`: `C.fenster` | `LADEN.oeffnen('hof', …)` |
| Metzger | `revier_handel.js`: `metzgerFenster` | `LADEN.oeffnen('metzger', …)` |
| Land | `revier_spiel.js`: `tafelAuf`, Knopf „Kaufen“ auf der großen Karte | `LADEN.oeffnen('land', …)` |

Beim Einbau noch nötig:
- Gesperrt wird im Spiel über den **Forschungsbaum** (`TLPROG.sperre`), die Testseite rechnet vereinfacht nur mit dem Level. `status()` in `laden.js` braucht diese Abfrage.
- Aus dem heutigen Laden fehlen in den Designs noch: **Durchschauen** durchs Zielfernrohr/Fernglas, **Entdecken**, „Neu anfangen“.
- Beim Metzger fehlen noch „Behalten“ und „Schlachtreste mitnehmen“.
- Landkarte in `CLAUDE.md` (durfte in diesem Auftrag nicht geändert werden), Vorschlag: „`werkzeuge/testordner/laden/` (Testseite `test/laden/`): vier Laden-Designs, `LADEN`“.

## Was ist neu (Vorschlag)
Noch nichts fürs Spiel – erst nach deiner Wahl.
