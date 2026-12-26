# Geländelaster mit Kran (eigene Testseite)

Testseite: https://leofhaase-creator.github.io/treeline/test/laster/
Branch `feature/gelaendelaster` (von `entwicklung` `d11ab92`). **Nicht im Spiel eingebaut.**
**Rückweg-Commit** (`main` vor dem Hochladen der Testseite): `0a8edc0`. Es kommen nur neue Dateien dazu; zum Entfernen genügt es, den Ordner `test/laster/` zu löschen.

## Was gebaut
- **Laster:** selbst gebautes Modell, ganz im Code, keine Modelldatei. Cremeweiß oder jagdgrün, keine Marke, Ladefläche leer. Türen und Bordwände gehen auf, Licht an und aus, eigene Fernstufe.
- **Fahren:** Strecke mit Hof, Straße, Feldweg, Wiese, Hügel und Moor. Steuerung und Kameras aus `js/vehicle.js`.
- **Moor:** Der Laster sinkt beim Fahren nie ein. Nur voll beladen und im Stand kommt nach 45 s eine Warnung, ab 60 s sinkt er langsam. Der Truck lässt sich mit seinen echten Werten zum Vergleich fahren.
- **Kran:** Last antippen, er lädt selbst. Oder „Selbst steuern“ mit sechs Knöpfen und dem Haken-Knopf.
- **Ladung:** Holz (24 Pakete), Reh, Sauen, Rotwild, Futter, Quad (5 von 8 Plätzen) und Mischungen.

![Modell](gelaendelaster/modell.jpg)
![Ladung](gelaendelaster/ladung.jpg)
![Fahren und Selbst steuern](gelaendelaster/fahren.jpg)
![Handy 844×390](gelaendelaster/handy.jpg)

## Gemessen
| | Ergebnis |
|---|---|
| Größe | 5,90 m lang, 2,30 m breit (mit Spiegeln 2,68), 2,78 m hoch |
| Ladefläche innen | 3,01 × 2,10 m |
| Dreiecke | nah rund 50 800, fern 468 |
| Zeichenaufrufe Laster | 39 nah, 1 fern (dazu Schatten) |
| Dateien | rund 130 KB, kein Modell zum Nachladen |
| Tempo leer | Straße 60, Feldweg 40, Wiese 25, Moor 15 km/h |
| Tempo voll | Straße 52, Feldweg 35, Wiese 22, Moor 13 km/h |
| 0 auf 40 km/h | leer 6,5 s, voll 11,2 s |
| Bremsweg | leer aus 60: 26 m, voll aus 52: 28 m |
| Kran, eine Last | 5,5 bis 7,4 s |

Rechenzeit je Bild, Prozessor 4-fach gebremst. Der Stromsparmodus (30 Bilder) lässt 33 ms zu:

| Lage | Mitte | längstes Bild | Zeichenaufrufe |
|---|---|---|---|
| Ansehen, leer | 6,8 ms | 18 ms | 88 |
| Fahrersicht, Feldweg | 6,4 ms | 16 ms | 64 |
| Moor mit 8 Rehen | 8,9 ms | 27 ms | 134 |
| Moor mit 24 Holz | 7,7 ms | 16 ms | 142 |
| Kran arbeitet (Quad und Wild) | 9,7 ms | 22 ms | 123 |
| Selbst steuern mit Quad | 10,0 ms | 25 ms | 117 |

Beim Antippen einer Last sucht der Kran einmal seinen Weg. Das dauert gebremst 75 bis 310 ms, also ein kurzer Halt, bevor er losfährt.

## Geprüft
- Bilder von vorn, hinten, beiden Seiten, oben und aus der Fahrersicht: Ladefläche leer, keine Marke, keine Lücken. Flackern gemessen (Kamera minimal verschoben, nah und aus 25 m): am Laster keines. Nur das ferne Schilf flimmert etwas.
- Ganzer Ablauf mit echter Eingabe (Finger und Tastatur): Gas, lenken, bremsen, aussteigen, zum Kran laufen, Last antippen, wieder losfahren, Truck tauschen.
- Online geprüft (`main` `a2ae5c6`): derselbe Ablauf und eine gemischte Ladung, keine fehlenden Dateien, keine Konsolenfehler.
- Spielstände: Die Testseite schreibt nichts in den Browser-Speicher (gesperrt in `vorspiel.js` und geprüft).
- Alle acht Ladungen von beiden Seiten auf und ab: alles oben, alles wieder unten. Keine Überlappung, nichts schwebt, nichts ragt durch die Bordwand, kein Zusammenstoß von Last oder Arm.
- Selbst steuern mit Holz, Reh, Sau, Rotwild, Futter und Quad, beide Seiten: anhängen, auf die Pritsche, wieder herunter. Dazu je rund 8000 Schritte mit zufälligen Knöpfen, kein Zusammenstoß der Last.
- Moor: 5 Minuten leer (1244 m) und voll (1093 m) gefahren, kein Einsinken. Stand voll: Warnung 45 s, Sinken ab 60 s, fest nach 210 s. Leer oder nur mit Quad: auch nach 5 Minuten nichts. Nach 130 s Stand kommt er noch frei.
- Truck zum Vergleich: im Moor fahrend nach 29 s fest (Vollgas), im Stand nach 57 s. Zahlen mit `revier_moor.js` verglichen, gleich.
- Knöpfe bei 1180×820, 844×390 und 1440×900 in neun Ansichten: alle mindestens 44 Punkte, keine Überlappung. Keine Konsolenfehler.

## Ehrlich gesagt
- Der Testbrowser rechnet die Grafik ohne Grafikkarte. Die Rechenzeit ist gemessen, das Bild auf dem **echten iPad** und Handy ist noch nicht geprüft.
- 8 Stück Rotwild passen, liegen aber teils übereinander (bis 1,06 m hoch). Beim Abladen nutzt der Kran dafür auch die andere Seite.
- Die Testseite lädt Spieldateien aus `test/js/`. Ändert sich dort viel, kann sie Anpassung brauchen.
- Auf der Testseite sinkt der Truck nur ein, solange jemand darin sitzt.
- **Alter Fehler im Spiel gefunden (nicht geändert):** `vehPose` in `js/vehicle.js` Zeile 134 rechnet die Seitenneigung als links minus rechts, dadurch hebt `vehApply` (Zeile 187) die falsche Seite. Mit dem Truck nachgemessen: in 51 von 51 Lagen am Seitenhang neigt er sich verkehrt herum. Quad und Carry nutzen dieselbe Rechnung. Behebung: das Vorzeichen von `tr` umdrehen.

## Nötig beim Einbau ins Spiel
1. **Dateien:** `werte.js`, `modell.js`, `kran.js`, `fahren.js`, `ladung.js`, `arbeit.js` nach `vehicle.js`, `glbassets.js` und `haltung.js` laden. `vorspiel.js`, `gelaende.js`, `seite.js` und `index.html` bleiben Testseite. `fahren.js` braucht dann Belag und Radhöhe aus dem Revier statt aus `LASTER.G`.
2. **Laden:** Artikel in `shop.html` mit `buyBtnL(LOCK(…))` und Knoten im Forschungsbaum (`modi.js`), im Revier dazu `revier_modus.js`. Vorschlag: nach dem Truck, etwa Level 15.
3. **Preis:** über dem Truck; im Revier in `revier_preise.js`. Den Betrag bitte festlegen.
4. **Spielstand:** Besitz, Ort, Farbe, Ladung und Einsinken. Neues Feld heißt `SAVE_V` erhöhen, `SAVE_MIGR` und `saveNormalize`. Ein verladenes Quad braucht einen eigenen Zustand, damit es nie doppelt da ist oder verschwindet.
5. **Parkplatz:** größerer Stellplatz (5,9 × 2,7 m, dazu etwa 3 m Platz für den Kran) an Jagdhütte, Lodge (`revier_parkplatz.js`) und Insel.
6. **Schlachthaus:** Anfahrt und Wendeplatz, Wild vom Laster direkt an den Haken (`wildkammer.js`), auch beim Metzger. Aufgebrochenes Wild und Wildbret mitnehmen.
7. **Werkstoffhof:** Pakete je Fahrt in `CAP` (`revier_handel.js`): Vorschlag 24; Paletten mit dem Kran laden, ebenso Futter und Quad.
8. **Moor:** eigene Regel in `revier_moor.js` (nur voll und im Stand), Winde und Bauer für den Fall, dass er festsitzt.
9. **Sonst:** Karte, Knopf-Reihe (`aktionen.js`), Brücken und enge Wege prüfen, Wild hört den Motor.

## Dateien und Namen
- Neu: `werkzeuge/testordner/laster/` (Quelle und `pruefung/`), `test/laster/` (Kopie ohne Prüfungen, von Hand kopiert), dieser Bericht mit Bildern. Sonst nichts geändert.
- Neuer globaler Name: `LASTER`. Alle Werte stehen in `werte.js`. Kein Spielstand-Feld.
- Prüfungen: `pruefung/kran.js`, `selbst.js`, `fahren.js`, `knoepfe.js`, `leistung.js`, `flackern.js`, `ablauf.js` (Aufruf steht jeweils oben).
- **Vorschlag für die Landkarte** (`CLAUDE.md` war gesperrt): „**Geländelaster (Test):** `werkzeuge/testordner/laster/` – Laster mit Kran, eigene Testseite `test/laster/` (von Hand kopiert), Werte in `werte.js` – `LASTER`.“

## Vorschlag „Was ist neu“
Noch nichts, erst beim Einbau: „Neu: der Geländelaster mit Kran. Er lädt Holz, Wild und sogar das Quad und kommt fast überall durch.“
