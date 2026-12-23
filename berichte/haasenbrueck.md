# Revier Haasenbrück (Nachtauftrag 22.12.2026)
Alles gilt nur im Testordner: `test/` (Insel) und `test/?revier=1` (Revier). Das echte Spiel bleibt unverändert.

**Rückweg vor dem ganzen Auftrag:** `entwicklung` = `8ef0b4a`, `main` = `fc6841d`.

| Block | Stand |
|---|---|
| 1 Fehler | fertig |
| 2 Werkstoffhof, Bauen, Karte | fertig |
| 3 Modus, Tutorial, Skilltree | fertig |
| 4 Große Jagdlodge | fertig |
| 5 Alte Karte (Insel) | fertig |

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

## Block 3: Modus, Tutorial, Skilltree (`feature/haasen-3-modus`)
**Rückweg vor diesem Block:** `entwicklung` = `a9e2f53`, `main` = `a3e8dcc`.

**Gebaut**
- **Moduswahl:** Revier Haasenbrück groß mit „Empfohlen“, darunter Freie Jagd und Story. Beim ersten Start, über den neuen Knopf „Modus“ oben rechts (statt „Revier (Test)“) und in den Einstellungen. Jeder Modus behält seinen eigenen Stand.
- **Level und Forschung im Revier:** wie Story. Quad ab Level 5 (2 Punkte), „Bauen“ ab Level 5 (2 Punkte) für alle Hochsitze, Türme, Schlachthaus und Lodge, Carry ab Level 9, Truck ab Level 12. Land kostet nur Geld.
- **Pflicht-Tutorial:** 48 Schritte. Jagdschein an der Kanzel Waldlichtung, Weg zur Hütte, Schrank, Bett, Fernseher, dann neu: Wildhändler und Metzger, Fläche auf der Karte antippen, Werkstoffhof, Kirrung, Level und Forschung.
- **Jagdschein schon da?** Dann nur die 13 neuen Schritte.
- **Alte Revier-Stände:** Tutorial erledigt, Level 5 mit 13 freien Punkten, Gekauftes gilt als erforscht (kostet keine Punkte).
- **Test-Knopf:** Level −1 und +1, alles erforschen, Tutorial neu starten.

![Moduswahl, Tutorial, Test-Knopf](bilder_haasen/3_modus.jpg)

**Geprüft (Testbrowser, 844×390):** Tutorial von der Moduswahl bis zur Urkunde über die echten Knöpfe, dreimal zwischendurch neu geladen. Stand mit Jagdschein, alter Stand, Wechsel Revier → Freie Jagd (Story bleibt erhalten).

**Dabei gefunden und behoben**
- In der Hütte ist die kleine Karte weg, das Tutorial wäre dort hängen geblieben.
- Das Fernglas misst keine Blätter. Der Text zeigt jetzt auf die Wiese.
- Im Testordner kam ein Wechsel Freie Jagd ↔ Story nach dem Neuladen nicht an.

**Entscheidungen**
- Ein neuer Revier-Stand beginnt mit 3.000 $ wie die Story (vorher 100.000 $ Testgeld). Geld gibt es über den Test-Knopf.
- Futterschale und Salzlecke gehören zur Kirrung und sind von Anfang an kaufbar, nicht erst mit „Bauen“.
- Wer `test/?revier=1` direkt öffnet, landet ohne Auswahl im Revier.
- Bricht man mitten in Prüfung, Nachsuche oder Weg ab, beginnt dieser Abschnitt neu (wie in der Story).

**Neu:** `moduswahl.js`, `revier/revier_modus.js`. Entfernt: `revier/revier_knopf.js` (ersetzt). In `js/` nur `storytut.js`: die Kanzel des Tutorials steht jetzt in `STUT.kanzel` (Standard wie bisher). **Neue globale Namen:** `MODUSWAHL`. **Spielstand:** `revier.modus`.

## Block 4: Große Jagdlodge (`feature/haasen-4-lodge`)
**Rückweg vor diesem Block:** `entwicklung` = `4eb0aa8`, `main` = `c53051f`.

**Gebaut**
- **Haus** aus `material/jagdlodge` auf dem Lodge-Grundstück der Gutsfelder, mit verlängerter Zufahrt und drei Stellplätzen.
- **Vier Baupläne** zu je 4.250 $ an der Kasse, der Reihe nach. Material 60 Pakete für 8.000 $. Zusammen 25.000 $.
- **Bauen:** Material ab dem ersten Plan gemischt und im Voraus. Jede Stufe wächst sichtbar, Überschuss liegt auf Paletten.
- **In der fertigen Lodge:** Bett und Waffenschrank auf der Galerie, Kamin und Lampen am Abend, Fußweg zur Hütte und zurück (nicht mit Wild oder Futter auf der Schulter).
- **Einrichten:** 45 Plätze mit den eigenen präparierten Stücken aus Freier Jagd, Story und Revier. Schädel und Schaufeln sind die echten Trophäen aus dem Spiel.
- **Präparieren** für alle übrigen Wildarten in der Auswertung.
- **Test-Knopf:** „Lodge-Material bringen“ gibt Plan und Material der nächsten Stufe.

![Rohbau, fertig, Halle, Einrichten](bilder_haasen/4_lodge.jpg)

**Geprüft (Testbrowser, 844×390 und 1180×820)**
- Fahrten genau 5 (Carry), 7 (Truck), 12 (Quad), Kosten genau 25.000 $. „Noch 24 von 60 Paketen, etwa 2 Fahrten mit dem Carry“.
- 48 Wegpunkte im ganzen Haus und 660 Zufallsschritte ohne Hängenbleiben. Vor der Fertigstellung kommt man nicht hinein.
- Schlafen, Schrank, Schnellreise in beide Richtungen, auch direkt nach dem Laden.
- 22 Stücke aus drei Modi, keins doppelt, kein Geld abgezogen, Insel-Stand unverändert. Einrichtung bleibt nach dem Neuladen.
- Ricke präpariert: einmal 250 $, danach gesperrt.
- Schnee: im Haus und unter dem Vordach keine Flocke, draußen schon.
- Randvoll eingerichtet (50 Stücke) in Halle, Galerie und vor der Tür höchstens 271 Zeichenaufrufe und 2,7 Mio. Dreiecke.

**Dabei gefunden und behoben**
- Wild hinter der Kamera wurde im Revier trotzdem gezeichnet, auch als Schatten. Jetzt nicht mehr, das hilft im ganzen Revier.
- Die Umbenennung „Lodge“ → „Jagdhütte“ lief beim Text „Lodge-Material“ endlos.
- Am Kaminplatz der Halle ragten große Geweihe durch den Galerieboden. Dort passen jetzt nur niedrigere Stücke.

**Entscheidungen**
- Keiler präparieren 800 $ (stand nicht im Auftrag), Damschmaltier wie Damtier 400 $, Damkalb wie Kalb 300 $.
- Überläufer nutzen das kleinere Modell der Bache, ein eigenes gab es nicht.
- Das Haus lädt ab 250 m, das Innenleben erscheint erst ab etwa 60 m, Trophäen von draußen erst ab 26 m.
- Im Spiel heißt das Haus „Jagdlodge“, damit es nicht mit der Hütte verwechselt wird.

**Offen**
- Auf einem echten iPad nicht gemessen, der Testbrowser hat keine Grafikkarte.
- Der Rancher-Zaun vor dem Haus ist nur Aussehen, man kann hindurchgehen.

**Neu:** `praeparieren.js`, `revier/revier_lodge.js`, `revier/revier_praep.js`, `revier/lodge/` (43 MB, wird nur in der Nähe geladen). **Neue globale Namen:** `PRAEPARATE`. **Spielstand:** `revier.lodge` (darf fehlen) und eigener Test-Schlüssel `treeline-praep`.

## Block 5: Alte Karte, die Insel (`feature/haasen-5-insel`)
**Gebaut**
- **Jagdhütte statt Lodge:** begehbar durch die offene Tür, ohne Ladebild. Waffenschrank, Bett, Fernseher, Trophäen und die Hintertür zum Schießstand gehen wie bisher. An der Wand hängen die drei stärksten Hirsche und drei Rehböcke, „Trophäen ansehen“ zeigt alle.
- **Neues Schlachthaus:** das Modell des eigenen Schlachthauses, ebenfalls begehbar. Haken, Kühlhaus, Zerwirken und 100 % Erlös kommen unverändert aus dem Spiel. Der Spielstand hat dafür keine neuen Felder.
- **Futter und Holz** bleiben an ihrem Platz. Statt des alten Anbaus stehen dort ein Holzschuppen und ein Dach über der Futter-Palette.
- In Texten und im Tutorial heißt die Lodge auf der Insel jetzt „Jagdhütte“.
- Wild hinter der Kamera wird auf der Insel nicht mehr gezeichnet, wie schon im Revier.
- Test-Knopf: 44 Punkte hoch und am Schießstand ausgeblendet, er lag dort auf einem anderen Knopf.

![Insel](bilder_haasen/5_insel.jpg)

**Entscheidungen**
- Insel und Revier teilen sich denselben Code für begehbare Häuser: `haus_basis.js`. Im Revier ändert sich dadurch nichts Sichtbares.
- Steht ein alter Hochsitz auf dem Platz des Schlachthauses, rückt das Schlachthaus 9 m nach hinten oder vorn. Seit es das Bauen gibt, darf man dort aber gar nicht bauen (26 m um die Hütte).
- Vor der Veranda bleibt der Knopf „Jagdhütte betreten“ als Abkürzung.

**Geprüft**
- Laufen in Hütte und Schlachthaus, alle Stellen mit ihren Knöpfen, Laden, Schlaffenster, Trophäen-Ansicht, Fernseher mit einem Schuss, Schießstand hin und zurück.
- Reh von Hand und Wild vom Carry aufhängen, auch über die Frage beim Aussteigen. Zerwirken bis zum leeren Haken, 16 Teile im Kühlhaus.
- Alter Stand mit drei Stücken am Haken, Ladung auf dem Carry, Mais, Salz, Holz und vier Trophäen: nach dem Neuladen alles gleich.
- Story-Tutorial von Anfang bis Urkunde. **Dabei gefunden und behoben:** Die Tür zum Schießstand reiste mitten im Tutorial wirklich dorthin, und in der Hütte fehlte die kleine Karte für den Schritt „Dein Level“.
- Schnee: in Hütte, Schlachthaus und Schuppen der Insel, in Hütte, Schuppen, Metzger und eigenem Schlachthaus des Reviers fällt nichts, davor schon.
- Zeichenaufrufe höchstens 256, Dreiecke höchstens 2,8 Mio. (vier Stücke am Haken). Keine Konsolenfehler.

**Offen**
- Nicht auf einem echten iPad gespielt.

**Dateien:** neu `werkzeuge/testordner/haus_basis.js`, `insel_haus.js`; geändert `revier/revier_haus.js`, `revier/revier_lodge.js`, `testhilfen.js`, `testordner.sh`. In `js/` nichts. Neue globale Namen: `HAUSBASIS`, `INSELHAUS`.

**Rückweg vor Block 5:** `entwicklung` = `5c60056`, `main` = `4a58afc`.

## Abschlussprüfung (alles zusammen, Stand nach Block 5)
- **Neuer Spieler im Revier:** Moduswahl, Pflicht-Tutorial mit Neuladen mittendrin bis zur Urkunde. Danach Level über den Test-Knopf auf 5 gesetzt, „Bauen“ und Quad erforscht und Hochsitze gebaut. Der Weg von Level 2 bis 5 wurde nicht erspielt.
- **Fahrten:** jede Bauart mit Carry, Truck und Quad genau wie in der Tabelle. Lodge 5, 7 und 12 Fahrten, zusammen 25.000 $.
- **Alter Stand mit angefangenen Baustellen:** Übriges liegt auf dem Hof, zweimal geladen bleibt es gleich.
- **Lodge:** Neuladen mitten im Bau, Hirsch aus der Freien Jagd aufgehängt, nach dem Neuladen noch da, Geld unverändert.
- **Schnee, Insel und Story:** siehe Block 5.
- **Online:** alle neuen Dateien des Testordners sind erreichbar. Der Hauptordner von `main` ist gegenüber `fc6841d` unverändert.

**Offen über alle Blöcke**
- Nichts davon lief auf einem echten iPad. Ob das Bild in der eingerichteten Lodge flüssig bleibt, zeigt erst dein Gerät.
- Das Revier-Tutorial ist nur auf 844×390 durchgespielt, nicht auf 1180×820. Die Insel ist auf beiden Größen angesehen.
- Der Testordner ist um 43 MB gewachsen. Die Lodge lädt erst ab etwa 250 m Entfernung.

**Vorschlag „Was ist neu“:** Neues Revier Haasenbrück mit Tutorial, Werkstoffhof, eigenem Schlachthaus und großer Jagdlodge für deine Trophäen. Auf der Insel stehen eine neue begehbare Jagdhütte und ein neues Schlachthaus.
