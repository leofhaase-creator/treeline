# Aufbrechen und Organe (nur Testseite)

Seite: https://leofhaase-creator.github.io/treeline/test/aufbrechen/ · Branch `feature/aufbrechen`
Rückweg: `entwicklung` vorher `57a2805`, `main` vorher `24b37aa` (letzter Stand vor der Seite; hat sich `main` bis dahin bewegt, steht der Stand im Pull Request).
**Im Spiel ist nichts geändert.** Es gibt nur neue Dateien.

## Was gebaut
- **Organe und Knochen neu:** Pansen mit Haube, Gescheide, Leber, Milz, Nieren mit Fett, Zwerchfell, Herz, Lunge, Drossel mit Schlund, Gehirn; Schädel mit Zähnen (Keiler mit Waffen), Wirbel mit Fortsätzen, geschwungene Rippen, Brustbein, Schulterblatt, Laufknochen mit Gelenkköpfen, Becken. Sauen haben einen einfachen Magen.
- **Gleiche Stelle:** Die neuen Formen werden aus den alten Formen in `js/anatomie.js` abgeleitet. Die Trefferberechnung nutzt weiter nur die alten; deren Prüfsumme ist vorher und nachher gleich. Der Schädel ist absichtlich schmaler als die alte grobe Form.
- **Texturen:** im Gerät erzeugt, 0 Byte Download (alle Skripte zusammen ca. 130 KB). Höchstens 59.672 Dreiecke je Stück.
- **Aufbrechen in sieben Schritten** aus der Sicht des Jägers, mit den Handschuhen vom Gewehr und einem Jagdmesser. Der Aufbruch liegt danach neben dem Stück, an den Boden angepasst.
- **Drei Abläufe, eine Grundlage:** A Antippen (knapp 20 s bei sofortigem Weitertippen), B von allein (10 s), C mit dem Finger (Dauer nach Tempo). „Schnell“ macht den Rest in 3 s, „Abbrechen“ stellt alles zurück.

## Bilder
| | |
|---|---|
| Alt (blaues Netz) und neu übereinander | ![](bilder_aufbrechen/alt_neu_uebereinander.jpg) |
| Alt neben neu | ![](bilder_aufbrechen/alt_neben_neu.jpg) |
| Jetzige Fassung („Vorher“) | ![](bilder_aufbrechen/vorher.jpg) |
| Handy, Ablauf C am Abend, Hang 15° | ![](bilder_aufbrechen/handy_finger.jpg) |

Jeder Schritt (Zahl = Schritt 0 bis 6 : Anteil):

Rehbock ![](bilder_aufbrechen/rehbock_1.jpg) ![](bilder_aufbrechen/rehbock_2.jpg)
Rothirsch ![](bilder_aufbrechen/hirsch_1.jpg) ![](bilder_aufbrechen/hirsch_2.jpg)
Keiler ![](bilder_aufbrechen/keiler_1.jpg) ![](bilder_aufbrechen/keiler_2.jpg)
Kitz ![](bilder_aufbrechen/kitz_1.jpg) ![](bilder_aufbrechen/kitz_2.jpg)

## Neue Dateien
`werkzeuge/testordner/aufbrechen/` (Reihenfolge beim Laden): `aufbruch_teile.js` (Grundlagen, Material) · `aufbruch_organe.js` · `aufbruch_knochen.js` · `aufbruch_haende.js` (Hände, Messer) · `aufbruch_bauch.js` (Rückenlage, Schnitt, Höhle) · `aufbruch.js` (Ablauf, Knöpfe). Nur für die Seite: `index.html`, `seite.js`, `vorher.js`. Prüfung: `pruefung/pruefen.js`.
Globale Namen: `AUFBRUCH`; nur auf der Seite `SEITE`, `VORHER`. Geänderte Dateien: keine. Neue Spielstand-Felder: keine.

## Schnittstelle
```
AUFBRUCH.start(tier, {ablauf:'tippen'|'allein'|'finger', fertig(tier, gelungen)})   // auch 'A' 'B' 'C'; dazu möglich: kamera, szene, boden(x,z), dom
AUFBRUCH.tick(dt)        // einmal je Bild, dt in Sekunden
AUFBRUCH.schnell()       // Rest in 3 Sekunden
AUFBRUCH.abbrechen()     // Stück liegt wieder wie vorher, fertig(tier,false)
AUFBRUCH.haufen(tier,{boden})   // liegender Aufbruch als Gruppe; fehlt er, entsteht er sofort (für geladene Stände)
AUFBRUCH.organe(art) / knochen(art)   // [{key, side, bone, geo, mat, dreiecke}], geo im Knochen-Raum wie in ANA
AUFBRUCH.laeuft · AUFBRUCH.vorbauen(art) · AUFBRUCH.hell(0..1) für Abend und Nacht
```
`start` und `haufen` geben beim Fuchs `false` bzw. `null` zurück. Am Ende gilt `tier.aufgebrochen=true`, `tier.haltZustand='auf'`, `tier.aufbruchHaufen`.

## Stellen für den Einbau (später, eigener Auftrag)
1. `haltung.js` und die sechs `aufbruch*.js` nach `js/anatomie.js`, `arms.js` und `wildkammer.js` laden. Voraussetzung: `HALTUNG` ist dort auch da.
2. `js/wildkammer.js:110` `wkAufbrechen`: statt der Formen aus `WK_ORG` (Zeile 99) `AUFBRUCH.start(a,{ablauf,fertig})`; die bisherigen Folgen (Meldung, `dann`) in `fertig`, wenn gelungen. `aufgebrochen` setzt `AUFBRUCH` selbst; `a.wkItem.aufg`, `WK.aufbrLauf`/`WK.aufbrA` und `saveSoon` bleiben Sache von `wkAufbrechen`. Achtung: `aufgebrochen` darf vor `start` noch nicht gesetzt sein, sonst startet nichts.
3. `js/ui.js` `loop()`: `AUFBRUCH.tick(dt)`. Solange `AUFBRUCH.laeuft`, müssen Laufen, Umsehen, Waffe und Knopf-Reihe ruhen und das Gewehr mit seinen Armen aus sein.
4. Vor dem ersten Mal `AUFBRUCH.vorbauen(art)` in einer ruhigen Sekunde (einmal je Wildart rund 0,2 bis 0,35 s).
5. Röntgen-Ansicht: `js/anatomie.js:470` `attach` und `:557` `review` – beim Zeichnen `geo` und `mat` aus `AUFBRUCH.organe/knochen` nehmen (gleiche `key`, `side`, `bone`). `kindData` und `shot` nicht anfassen. Getroffene Teile brauchen dort noch eine Farbe zum Hervorheben.
6. Aufbruch entfernen, wenn das Stück geborgen oder entfernt wird: `tier.aufbruchHaufen` aus der Szene nehmen.

**Für die Landkarte in CLAUDE.md:** „**Aufbrechen (Test):** `werkzeuge/testordner/aufbrechen/` – neue Organe und Knochen (Anzeige, aus den Formen in `ANA` abgeleitet), Aufbrechen in sieben Schritten mit drei Abläufen, `AUFBRUCH`; Testseite `index.html`/`seite.js` → `test/aufbrechen/` (von Hand kopiert); Prüfung `pruefung/pruefen.js`. Noch nicht im Spiel.“

## Geprüft
- Alle 11 Wildarten: drei Abläufe, „Schnell“ (3,0 s), Abbrechen in jedem der sieben Schritte, `haufen()`; Hang 0° bis 20°, Tag und Abend, 1180×820 und 844×390. Keine Konsolenfehler.
- Rechenzeit je Bild: höchstens 11,3 ms (allein gemessen, fünf Arten). Laufen mehrere Prüfungen gleichzeitig, gibt es einzelne Spitzen beim allerersten Stück. **Die Zeichenzeit auf dem iPad ist nicht gemessen**, der Testbrowser hat keine Grafikkarte.
- Knöpfe mindestens 44 Punkte, Schnitt und Herausziehen mit der Maus nachgezogen.
- Nachgebessert in mehreren Runden: offene Ärmel, abstehender Schnittrand, Arme in der Bauchwand, Haufen im Stück am Hang, springende Hände, Strich vor dem ersten Schnitt.

## Entscheidungen und offene Punkte
- Die Läufe liegen am Ende etwas weiter auseinander als vorher, damit der Haufen frei vor dem Bauch liegt.
- Bei Kitz und Frischling verdecken die Hände viel, weil sie im Verhältnis groß sind.
- Beim Zwerchfell und bei der Lunge greifen die Arme tief hinein; in einzelnen Bildern berührt ein Ärmel den Schnittrand.
- Das Gescheide zeigt in der Mitte helles Fett.
- Bei sehr unebenem Boden (nicht nur schräg) ist noch nichts geprüft.

**Vorschlag „Was ist neu“ (erst nach dem Einbau):** „Aufbrechen ist jetzt ein richtiger Arbeitsgang mit Händen und Messer, der Aufbruch bleibt neben dem Stück liegen. Organe und Knochen sehen in der Schussanalyse echter aus.“
