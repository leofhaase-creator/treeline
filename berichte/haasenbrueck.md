# Revier Haasenbrück (Nachtauftrag 22.12.2026)
Alles gilt nur im Testordner: `test/` (Insel) und `test/?revier=1` (Revier). Das echte Spiel bleibt unverändert.

**Rückweg vor dem ganzen Auftrag:** `entwicklung` = `8ef0b4a`, `main` = `fc6841d`.

| Block | Stand |
|---|---|
| 1 Fehler | fertig |
| 2 Werkstoffhof, Bauen, Karte | fertig |
| 3 Modus, Tutorial, Skilltree | offen |
| 4 Große Jagdlodge | offen |
| 5 Alte Karte (Insel) | offen |

Wird die Sitzung unterbrochen: beim ersten offenen Block weitermachen.

## Block 1: Fehler (`feature/haasen-1-fehler`)
**Gebaut**
- **Liegendes Wild:** Alle vier Läufe liegen locker auf. Der untere liegt am Boden, der obere sinkt auf ihn oder davor auf den Boden.
- **Kein Schneefall im Haus:** Von jedem Dach gibt es eine kleine Höhenkarte. Flocken darunter verschwinden sofort, draußen schneit es weiter. Gilt für Hütte, Veranda, Schuppen, Metzger, Halle des Handels, fertige eigene Schlachthäuser und Kanzeln mit Dach.
- **Neue Haltung im Spiel,** Insel und Revier: Umfallen, Liegen, Ladung auf allen Fahrzeugen, alle Haken. Aufgebrochenes Wild zeigt den Schnitt.

![Läufe](bilder_haasen/1_laeufe.jpg)
![Haken und Ladung](bilder_haasen/1_haken_ladung.jpg)

**Geprüft**
- Läufe: 12 Arten × 5 Haltungen × 4 Stücke, eben und bei 15 Grad in beide Richtungen. Schale höchstens 3,0 cm über Boden oder Lauf, tiefster Punkt 1,8 cm im Boden, Schalen zeigen nie nach oben (höchstens 22 Grad beim Fuchs, sonst 18), Gelenke seitlich höchstens 18 Grad.
- Schnee: an rund 1.800 Punkten in Hütte, Schuppen und Metzger keine Flocke, draußen frei. Beim Handel ist nur die Halle überdacht, der Hof nicht.
- Ablauf im Testbrowser auf Insel und Revier: Schuss, Umfallen, Aufbrechen, Röntgen, „Haupt ansehen“, Aufnehmen, Ablegen, Haken. Keine Konsolenfehler. Ein abgelegtes Stück liegt nach dem erneuten Aufstellen gleich.
- Rechenzeit: Die Endlage wird beim Umfallen auf mehrere Bilder verteilt, bei flüssigem Bild höchstens etwa 8 ms je Bild. Der allererste Rehbock kostete einmal 30 ms (Testbrowser).

**Entscheidungen**
- Im eigenen Schlachthaus (Haken 2,2 m hoch) hängen Stücke, die zu lang sind, etwas kleiner. Das ist nur die Anzeige.
- Beim Umfallen gilt eine neue Zufallshaltung. Nach dem Aufnehmen und Ablegen kann das Stück anders liegen, danach bleibt es so.
- Vor- und Nachteil: Auf sehr langsamen Geräten knickt das Stück kurz ein, bevor es umkippt.

**Dateien:** neu `werkzeuge/testordner/haltung/haltung_spiel.js`, `werkzeuge/testordner/schneefrei.js`, `werkzeuge/browsertests/haasen/`. Geändert `haltung.js`, `pruefen.js`, `revier_haus.js`, `revier_handel.js`, `testordner.sh`. Anschlüsse in `js/` (ohne Haltung ohne Wirkung): `animals.js`, `glbassets.js`, `wildkammer.js`, `blood.js`, `jahreslauf.js` (nur `JL.fall`).
**Neue globale Namen:** `SCHNEEFREI`, im Spiel jetzt auch `HALTUNG` (nur Testordner). **Neue Spielstand-Felder:** keine.

## Block 2: Werkstoffhof, Bauen, Karte (`feature/haasen-2-hof`)
**Rückweg vor diesem Block:** `entwicklung` = `1c0e867`, `main` = `feb9fab`.

**Gebaut**
- **Namen:** Revier Haasenbrück, Stadt Haasenbrück, Werkstoffhof Haasenbrück, Wildschlachterei Haasenbrück (Texte, Karte, Schilder).
- **Kasse** im Büro des Werkstoffhofs: Einkaufsliste mit „Alles Fehlende kaufen“, Holz, Baumaterial, Futter und Salz, Baupläne. Draußen auf dem Hof heißt es nur noch „Ware verladen“.
- **Futter** nur noch dort. Alte Säcke an der Hütte bleiben liegen und abholbar.
- **Schlachtreste** kostenlos an Metzger, eigenen Schlachthäusern und auf der Insel, immer eine Bütt.
- **Neuer Spielstand:** zwei Säcke Mais im Trog der ersten Kirrung, Salzleckstein auf dem Pfahl daneben.
- **Monate** statt Tage in allen Fenstern und Meldungen (Insel und Revier).
- **Holz** der Hochsitze, Futterschalen und Salzlecken wie an der Hütte. Blech bleibt Blech.
- **Große Karte:** Fläche irgendwo antippen, dann Größe, Wild, Preis und „Kaufen“ mit Rückfrage.

![Kasse, Hochsitze, Karte](bilder_haasen/2_werkstoffhof.jpg)

**Geprüft (Testbrowser):** alle 7 Bauarten mit allen 3 Fahrzeugen:

| Bau | Carry | Truck | Quad | Material |
|---|---|---|---|---|
| Kleiner Sitz (beide) | 1 | 1 | 2 | 225 $ |
| Großer Sitz (beide) | 2 | 2 | 4 | 450 $ |
| Schlachthaus | 3 | 4 | 6 | 4.000 $ |

Alter Stand mit angefangenen Baustellen: 11 von 16 Holz ergibt einen fertigen Hochsitz (9) und 2 Holz auf dem Hof, 20 Steine ergeben 10 verbaut und 10 auf dem Hof, zu volle Fahrzeuge geben den Rest an den Hof. Ein zweites Laden ändert nichts mehr. Sack von Hand, Futter aufs Quad, zwei Bütten nacheinander, Kauf auf der Karte: in Ordnung. Keine Knöpfe unter 44 Punkten in den Fenstern (844×390).

**Entscheidungen**
- Beim Einfüllen ersetzt neues Futter das alte im Trog. Das war schon immer so und bleibt.
- Holz auf dem Hof: höchstens 120 beim Kaufen. Zurückgegebenes Material darf darüber liegen.
- Fahrzeuge, die nach alter Regel zu voll waren, werden beim ersten Laden auf die neue Menge gebracht, der Rest liegt auf dem Hof.

**Neu:** `monate.js`, `revier/revier_kasse.js`, `revier/revier_bauholz.js`. **Neue globale Namen:** `MONATE`. **Spielstand:** nur im Feld `revier` (`h`), keine neuen Felder außerhalb.
