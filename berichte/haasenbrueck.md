# Revier Haasenbrück (Nachtauftrag 22.12.2026)
Alles gilt nur im Testordner: `test/` (Insel) und `test/?revier=1` (Revier). Das echte Spiel bleibt unverändert.

**Rückweg vor dem ganzen Auftrag:** `entwicklung` = `8ef0b4a`, `main` = `fc6841d`.

| Block | Stand |
|---|---|
| 1 Fehler | fertig |
| 2 Werkstoffhof, Bauen, Karte | offen |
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
