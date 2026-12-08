# Update Kirrung (08.12.2026)

Branch `feature/kirrung` (von `entwicklung`), danach in `entwicklung` gemergt. Nur im **Testordner** `…/treeline/test/` – das echte Spiel ist unverändert.

**Rückweg-Commit `main` (Stand vor diesem Testordner-Update): `57bc740`.** Bei einem Fehler im Testordner: `git revert` des Testordner-Commits auf `main`.

Hinweis: `main` hatte Releases, die noch nicht in `entwicklung` waren (Damwild, Gras, Lichtung, Forschung im Laden, Test-App). Die habe ich zuerst in `feature/kirrung` gemergt (Konflikte nur in `index.html`/`shop.html`, Seite von `main` übernommen), damit der Testordner nichts davon verliert.

## Was gebaut wurde

### 1. Schweiß
- Am Anschuss: größere Lache und ein Kranz aus 15–22 Tropfen rundherum, mehr Spritzer.
- Fährte: Tropfen etwa alle 0,6–1,6 m (vorher 1,3–4,2 m), 1–3 Tropfen pro Stelle, etwas größer. Die Fährte läuft bis zum Stück bzw. Wundbett (vorher endete sie nach 60–260 m).
- Wundbett: 10–14 Tropfen (vorher 4–6), am verendeten Stück eine größere Lache mit Tropfen.
- Schweiß leuchtet leicht rot: am Tag schwach, in Dämmerung und Nacht stärker (richtet sich nach der Uhrzeit). Die Taschenlampe wirkt wie bisher zusätzlich.
- Höchstzahl Schweiß-Flecken im Revier 800 (vorher 420).

### 2. Zustand nur in Worten
- Nervositäts-Balken im Fernglas ist weg. Auf der Karte steht nur noch ein Wort (farbig von grün bis rot):
  entspannt · ziehend · neugierig · aufmerksam · **wachsam** (neu) · beunruhigt · auf der Flucht · krank.
- „wachsam“: Stück sichert (Kopf hoch), stampft aber noch nicht.

### 3. Schlachthaus-Hütte und Futter-Bestellung
- Die mitgeschickte Hütte ersetzt den alten Wildkammer-Anbau. Sie steht östlich der Lodge (Tür vorn, Schild „SCHLACHTHAUS“). „Schlachthaus betreten“ an der Tür.
- Der offene Anbau hinten ist der Extraraum: dort steht eine **Palette** mit zwei Säcken und einem Zettel „BESTELLEN“. Davor/darin: Knopf **„Futter bestellen“** (E / Knopf) öffnet das Bestellmenü (Milchglas).
- Gekaufte Ware liegt **hinter der Hütte beim Anbau** (8 Plätze). Abgelaufene Ware kann im Menü entsorgt werden.
- Alle Futtersorten nutzen dasselbe Sack-Modell mit Etikett oben (Farbe + Name). Schlachtreste kommen in einer **Bütt** (Kunststoffwanne, rot gefüllt).

| Sorte | Preis | Haltbarkeit | Wirkung |
|---|---|---|---|
| Schlachtreste (Bütt) | gratis | 2 Spieltage | Fuchs ++, Sau ++, Reh/Rot/Dam – |
| Mais | 40 $ | 10 Spieltage | Sau ++, Rot/Dam +, Reh o |
| Futterrüben | 30 $ | 7 Spieltage | Rot/Dam ++, Reh +, Sau + |
| Apfeltrester / Obst | 25 $ | 3 Spieltage | Reh/Dam ++, Sau + |
| Heu | 20 $ | 14 Spieltage | Rot/Dam +, Reh o |
| Salzleckstein | 35 $ | dauerhaft (steht fest) | Reh/Rot/Dam + |

Die Haltbarkeit läuft ab dem Kauf (auch Ware, die noch hinter der Hütte liegt, wird alt). Ein Spieltag = 3 echte Stunden auf der Insel.

### 4. Innenausbau (Wildkammer im Hauptraum)
Ein eigenes Innenausbau-Modell war nicht dabei (nur Hütte, Sack, Trog, Pfahl) – deshalb mit einfachen, leichten Formen eingerichtet:
heller Fliesenboden, Fliesenspiegel 1,5 m (unter den Fenstern niedriger), **Rohrbahn mit 4 Aufbrechhaken** und Wanne darunter, am Ende ein **Spreizhaken mit hängendem Stück**, **Kühlzelle** mit Edelstahltür (Lager & Verkauf), **Edelstahl-Zerlegetisch** mit Schneidbrett, **Wasserbecken** mit Hahn, **Messer an der Magnetleiste**, **Plattformwaage** mit Anzeige, drei Deckenleuchten.
Geprüft: alle Stellen (Ausgang, Haken 1–4, Kühlzelle, Zerlegetisch) sind von der Tür aus zu Fuß erreichbar, nichts steht in Wänden oder vor Fenstern/Tür. Hier wird auch der Fuchs abgezogen.

### 5. Transport
- **Von Hand:** 1 Sack oder 1 Bütt (nicht zusammen mit Wild). Gehen ca. 30 % langsamer (Bütt 40 %). Oben steht „Du trägst: …“ mit **Ablegen**.
- **Quad:** 4 Säcke **oder** 1 volle Bütt. Aufladen per E am Quad bzw. direkt vom Boden („… aufs Quad laden“), „Vom Quad nehmen“ per E. Ladung sichtbar auf dem hinteren Gepäckträger (2 × 2 Säcke bzw. Bütt) – vorn bleibt frei, damit man beim Fahren sieht.
- Futter und Wild nicht gleichzeitig auf dem Quad (Gepäckträger sind dieselben).
- Mit Sack in der Hand am Quad: zuerst „aufs Quad laden“ statt „Aufsitzen“.

### 6. Kirrung an der Kanzel Waldwiese
- „Waldkanzel“ = **Kanzel Waldwiese** (die mit „Wald“ im Namen, Standard-Kanzel). Kirrung 40 m mittig vor der Kanzel: Futterschale (Trog-Modell) und Pfahl mit Salzleckstein (Pfahl-Modell). Eine Zahl im Code (`KIRRUNG.kanzel`), falls eine andere Kanzel gemeint war.
- An der Schale per E: „Mais einfüllen“, „Salzleckstein aufsetzen“, „Quad entladen: einfüllen“, sonst „Kirrung ansehen“ (Füllstand, Sorten mit Resttagen, Salz, „Lockt an: Sauen sehr stark …“).
- Höchstens 4 Säcke (bzw. Inhalt einer Bütt = 4). Passt nicht alles hinein, bleibt der Rest im Sack/in der Bütt.
- Füllstand ist als Futterhöhe in der Schale sichtbar (Farbe nach Sorte) und sinkt:
  - wenn Wild an der Schale äst (je Stück und Spielminute: Sau 0,012, Rot 0,01, Dam 0,008, Reh/Fuchs 0,004 Sack),
  - ohne Zuschauer nebenher 1,2 Sack pro Spieltag.
- Abgelaufene Sorten verschwinden aus der Schale (wirkungslos). Salzleckstein bleibt dauerhaft.
- Wirkung, wenn man auf der Kanzel Waldwiese sitzt:
  - mehr Wild: Höchstzahl +3 immer, +bis 8 nach Füllstand, +1 mit Salz (Test: 27 → 36),
  - passende Arten: je voller und passender, desto öfter kommt die gelockte Art (Test mit Mais/Trester/Heu: 16 Sauen statt 1),
  - Rudel ziehen beim Austreten direkt zur Schale,
  - die Lichtung bleibt kürzer leer (neues Rudel nach höchstens 12–25 s).

### 7. Fuchs
- Erlegter Fuchs: beim Auswerten **0 $**. „An Wildhändler verkaufen“ ist für den Fuchs gesperrt (0 $).
- Geld nur im Schlachthaus: am Haken „**Fuchs abziehen (10 s) · +… $**“ – das Geld kommt sofort.
- Wert: Balg **bis 260 $** (vorher 120 $; je nach Größe 208–312 $, Schäden am Balg und lange ungekühlt mindern ihn).
- Selbst hinbringen (tragen oder Quad) = voller Preis, „Wildhändler bringt es“ = −25 % (Test: 260 $ / 195 $).

## Geänderte Dateien
- `js/blood.js`, `js/nachsuche.js` – Schweiß (Aufgabe 1)
- `js/wildgruppen.js` – Zustand nur als Wort, „wachsam“ (Aufgabe 2)
- `js/wildkammer.js` – Hütte außen/innen, Laden der Modelle, Kollision, Texte „Schlachthaus“, Fuchs, Quad-Sperre bei Futter (Aufgaben 3, 4, 7)
- `js/kirrung.js` (neu) – Bestellen, Ware, Tragen, Quad-Ladung, Kirrung, Wildwirkung, Spielstand (Aufgaben 3, 5, 6)
- `js/player.js` – Fuchs 0 $ beim Auswerten; `js/anatomie.js` – Balgwert 260 $
- `js/desktop.js` – Bestellfenster gibt die Maus frei (`krgOv` in der Overlay-Liste)
- `index.html` – `js/kirrung.js` eingebunden
- `models/kirrung/` (neu): `schlachthaus.glb` 1,9 MB (vorher 13,1 MB), `futtersack.glb` 0,16 MB (4,1), `futtertrog.glb` 0,23 MB (3,5), `pfahl.glb` 0,13 MB (3,6) – Texturen verkleinert/JPEG, Glanz-Material umgewandelt
- `werkzeuge/testordner.sh` – kopiert `models/kirrung` nach `test/models/`
- Prüfungen `werkzeuge/browsertests/kirrung/` (k0–k7)

## Neue Spielstand-Felder
- `kirrung: {v:1, ware:[{art,menge,kauf,bis,x,z,ry}], carry, ql:[…], trog:[{art,menge,bis}], salz, last}` – wie gewünscht **ohne** Änderung an `SAVE_V`/`SAVE_MIGR`. Alte Stände ohne das Feld kommen leer an (geprüft). Fürs echte Spiel: Feld in `saveNormalize` aufnehmen und `SAVE_V` erhöhen (CLAUDE-Regel).

## Neue globale Namen
`KIRRUNG`, `WK_HAUS`, `WK_BASIS`, `WK_GLB`, `wkGlb`, `blutGlowSet`; Uniform `LAMPU.uBlutGlow`; Element-IDs `krgOv`, `krgCarry`, `krgCarryT`, `krgDropB`; Tierfeld `krgFrisst`; `VEHG.loadKirr`. `WK_FOOT` hat jetzt eine Liste `rects`. Entfernt: Element `cNerv`. Vorher gesucht: keine Kollisionen.
Neu gehängt an: `tdMaxWild`, `pickGroup`, `wgOffen`, `updateInteract`, `doAct`, `updatePirsch`, `vehMount`, `updateAnimals`, `saveCollect`, `saveApply`.

## Tests (Headless-Chrome, SwiftShader, Testordner `test/`)
| Test | Ergebnis |
|---|---|
| k1 Schweiß (Dämmerung 20:50) | Anschuss 19 Tropfen, Fährte + Wundbett 179 Flecken auf 118 m, Wundbett ✓, Leuchten 0,55 ✓ (Bild) |
| k2 Zustand (iPad + Handy) | alle 8 Wörter ✓, kein Balken ✓ |
| k34 Hütte | Hauptraum gesperrt, Anbau begehbar, Tür frei; alle 7 Stellen innen erreichbar ✓ (Bilder außen/innen) |
| k3 Bestellen (iPad + Handy) | Knopf „Futter bestellen“ ✓, 6 Sorten bestellt, 150 $ bezahlt, Ware 1–2 m vom Platz hinter der Hütte ✓; Fenster im Bild (Handy scrollt), Knöpfe ≥ 34 px ✓ (Bilder) |
| k5 Transport | tragen 0,94 statt 1,35 m/s ✓, zweites Aufnehmen gesperrt ✓, Quad 4 Säcke dann voll ✓, Bütt nur aufs leere Quad, nichts dazu ✓, Wild gesperrt ✓ (Bild) |
| k6 Kirrung | Einfüllen 1→4, 5. Sack bleibt in der Hand ✓, Salz einmal ✓; Max Wild 27 → 36, Sauen 1 → 16 ✓; 4 Bachen 20 Spielmin.: 4,0 → 3,0 Säcke ✓; nach 4 Tagen Trester weg, Mais da ✓ (Bild) |
| k7 Fuchs | Auswerten 0 $ ✓, Verkauf im Revier gesperrt ✓, abgezogen selbst 260 $ ✓, gebracht 195 $ (75 %) ✓ (Bild) |
| k0 Rauchtest | alter Stand ohne `kirrung` ✓, Speichern/Laden ✓, 30 s echte Spielschleife, echter Schuss (Rehbock liegt) ✓, Story-Start ✓, keine Fehler |

Bilder: `berichte/bilder_kirrung/`.

## Offene Punkte / Entscheidungen
- Innenausbau-Modell fehlte → schlichte Formen (siehe 4). Das hängende Stück ist bewusst einfach (roter Körper am Spreizhaken).
- Schlachtreste ohne Mengengrenze (nur 8 Lagerplätze hinter der Hütte).
- Im Story-Modus ist die Bestellung sofort offen (kein Forschungsknoten) – auf Wunsch kann sie hinter „Schlachterei“ im Forschungsbaum.
- Fuchs-Balg im Haken-Fenster: Frische zählt wie beim Wildbret (lange ungekühlt = weniger Geld).
- Die Kirrung wirkt nur auf das Wild, wenn man auf der Kanzel Waldwiese sitzt; sonst frisst das Wild „nebenher“.
- Fürs echte Spiel: `saveNormalize`/`SAVE_V` (siehe oben), `TL_NEWS`.

## Vorschlag „Was ist neu“
- Neues Schlachthaus östlich der Lodge mit eingerichteter Wildkammer.
- Futter bestellen an der Palette hinter dem Schlachthaus: Schlachtreste, Mais, Rüben, Apfeltrester, Heu, Salzleckstein.
- Säcke und Bütt tragen oder mit dem Quad fahren.
- Kirrung vor der Kanzel Waldwiese: Futter lockt mehr und passendes Wild an – aber es hält nicht ewig.
- Fuchs bringt nur Geld, wenn du ihn im Schlachthaus abziehst.
- Mehr Schweiß bei der Nachsuche – leuchtet auch in der Dämmerung.
- Im Fernglas steht der Zustand jetzt als Wort.

---

# Nachbesserung 08.12. abends

Branch `feature/kirrung`, danach in `entwicklung` gemergt. Nur im **Testordner** `…/treeline/test/` – das echte Spiel ist unverändert (SAVE_V, SAVE_MIGR, TL_NEWS nicht angefasst).

**Rückweg-Commit `main` (Stand vor diesem Testordner-Update): `26543f3`.** Bei einem Fehler im Testordner: `git revert` des Testordner-Commits auf `main`.

## Was gebaut wurde

1. **Kirrung vor Kanzel 1** (Kanzel Dickung, „nah“): Futterschale, Salzleckstein am Pfahl und neu eine **Ablage für Säcke** (kleine Palette links neben der Schale, 4 Plätze: 2 unten, 2 obendrauf). Abstand **34 m** mittig vor der Kanzel – bei 22–30 m verdeckt die Brüstung die Schale, bei 34 m liegt sie gut sichtbar im Fenster (Bild). Ringsum wächst kein hohes Gras. Mehr Wild: Höchstzahl +4 immer, bis +10 nach Füllstand, +2 mit Salz (vorher +3/+8/+1); passendes Wild zieht öfter direkt zur Schale (50–100 % statt 35–95 %). Mit Sack in der Hand heißt der Knopf an der Ablage „Auf die Ablage“.
2. **Fressen aus der Schale:** an der Schale gibt es 6 Fressplätze (zuerst an den beiden Enden – breit zur Kanzel –, dann hinten, dann vorn). Wild in der Nähe geht hin, stellt sich quer an die Schale und hat den **Kopf in der Schale** (Test: Kopf 0–11 cm vom Ziel). Nur dort frisst es (Füllstand sinkt). Folgetiere im Rudel bekommen ihren Platz an der Schale. **Schlachtreste** werden aus der Bütt in die Schale **gekippt** (kurze Animation), danach ist die leere Bütt weg.
3. **Einfüllen ersetzt:** neues Futter ersetzt den alten Inhalt komplett (alte Sorte und Haltbarkeit weg). Was auf demselben Gang schon eingefüllt wurde (letzte 30 Spielminuten, z. B. 4 Säcke vom Quad), bleibt zusammen. Meldung „– alter Inhalt ersetzt“. Salzleckstein bleibt (steht am Pfahl).
4. **Füchse:** mit Schlachtresten in der Schale (und wenn man auf Kanzel 1 sitzt) kommt ein Fuchs mit Anteil nachts 50 %, Dämmerung 40–45 %, tagsüber 12 % (× Füllstand); bis 5 Füchse gleichzeitig. Test (volle Reste): nachts ca. 60–70 % aller neuen Stücke Füchse, tagsüber ca. 30 %; mit Mais nur 1 %.
5. **Schlachtreste-Optik:** einzelne Stücke – Fleischfetzen (rot), Knochen (hell, länglich), Fettstücke (gelblich) – als 3 InstancedMeshes (leicht). In der Schale 8–30 Stücke nach Menge auf dunklem Grund, in der Bütt 16 Stücke.
6. **Palette am Schlachthaus:** gekaufte Ware liegt jetzt **offen auf einer großen Palette hinter dem Schlachthaus** (8 Plätze, Schild „WARE“, kein hohes Gras drumherum). Alte Ware von den früheren Plätzen zieht beim Laden auf die Palette um. Ablegen in der Nähe der Palette legt auf die Palette.
   **Ursache des Fehlers:** Im Testordner (Start ohne Anmeldung) hat das Spiel nur die alten Einzel-Schlüssel gespeichert (Geld, Ausrüstung, Einstellungen). Kirrung, Futter-Ware, Schlachthaus und Quad-Ladung gingen beim Neuladen verloren – die gekaufte Ware war danach „unsichtbar“ (weg). Dazu lag sie flach im hohen Gras hinter der Rückwand. Behoben: Der Testordner speichert jetzt den ganzen Spielstand im Gerät (`werkzeuge/testordner/testhilfen.js`, Schlüssel `tltest:treeline-gast`) und lädt ihn beim Start wie einen Konto-Stand. Im echten Spiel (mit Anmeldung) wurde schon immer alles gespeichert.
7. **Quad zwei Ladeflächen:** Futter (4 Säcke oder 1 Bütt) liegt auf **einer** Seite – hinten, oder vorne, wenn hinten schon Wild liegt. Die andere Seite bleibt frei für Wild (vorne 1 Stück, hinten 2 kleine bzw. 1 großes). Test: Futter hinten → Reh/Hirsch passt vorne; Keiler hinten → Heu kommt vorne drauf.
8. **Aufbrechen:** neuer Knopf „Aufbrechen“ beim liegenden Stück (Auswertung bzw. Auswahlfenster, nicht beim Fuchs). Nacheinander kommen Gescheide/Pansen (beim Schwarzwild Magen), Gedärme, Leber, Herz, Lunge, Nieren als einfache 3D-Formen heraus und werden in einer Reihe neben das Stück gelegt (je ca. 0,5 s, zusammen ca. 4 s), dazu nur eine kleine Lache. Die letzten 4 Aufbrüche bleiben im Revier liegen. Aufgebrochen verliert das Wildbret bis zum Kühlen 40 % langsamer an Wert (vorher gab es kein Aufbrechen – nur die rote Lache am Stück).
9. **Weniger Schweiß** (etwa die Hälfte): Abstände der Fährten-Tropfen doppelt (z. B. Kammer 1,15 m statt 0,6 m), halb so viele Spritzer, Anschuss-Kranz 10–11 statt 20–22 Tropfen, 1 Tropfen je Stelle (Kammer 1–2), Wundbett 5–7 statt 10–14, an der Lache 2–4 statt 5–8. Leuchten und Fährte bis zum Stück bleiben. Test: Anschuss 10 Tropfen (vorher 19), Fährte+Wundbett 0,74 Flecken/m (vorher 1,5/m) – gut zu sehen (Bild).
10. **Alle Anschüsse löschen:** Einstellungen → Spiel → „Alle Anschüsse löschen“ → Rückfrage „Wirklich …?“ → „Ja, alle löschen“. Entfernt Anschuss-Markierungen (Karte), offene Nachsuchen, Wundbetten und Schweiß; angeschossene und noch nicht geborgene Stücke verschwinden. Keine Strafe (Test: Geld unverändert, auch nach Prüfung „Jagd beenden“).
11. **Tag/Nacht** (Anteile neuer Stücke, gemessen mit 4000 Ziehungen; in Klammern vorher, gerechnet):

| Zeit | Reh | Rot | Dam | Sauen | Fuchs | Höchstzahl |
|---|---|---|---|---|---|---|
| Tag | 45 % (51) | 27 % (24) | 25 % (16) | **2 %** (5) | 2 % (4) | 16 |
| Morgen | 36 % (40) | 28 % (22) | 26 % (17) | 6 % (14) | 4 % (7) | 26 |
| Abend | 37 % (30) | 26 % (22) | 24 % (17) | 9 % (24) | 5 % (8) | 29 |
| Nacht | **6 %** (13) | **8 %** (21) | **6 %** (15) | **72 %** (42) | 9 % (10) | 24 |

   Faktoren auf die Grundgewichte (Reh/Rot/Dam/Sau/Fuchs): Tag 1,4/1/1/0,06/0,25 · Morgen 1,6/1,4/1,4/0,35/0,7 · Abend 1,6/1,4/1,4/0,5/0,9 · Nacht 0,2/0,3/0,25/3,2 (Keiler 3)/1,3 (am Ende von `js/wildlichtung.js`). Die Kirrung kommt weiter obendrauf.
12. **Waffe schultern:** Knopf „Schultern“ (zu Fuß, neben „Liegen“; PC: Taste H). Geschultert ist die Waffe nicht im Bild, man läuft **30 % schneller** (Test 3,80 → 4,94 m/s). Knopf heißt dann „Anschlag“; Antippen (oder Schuss-Knopf/ZF) nimmt die Waffe in **2 s** in Anschlag (sie hebt sich von unten ins Bild, Knopf „…“), so lange kein Schuss. Einstellungen → Steuerung: „Beim Laufen automatisch schultern“ (nach 0,6 s Laufen).
13. **Einstellungen mit Reitern:** Leiste oben wie im Waffenschrank: **Spiel** (Spielstand, Spielmodus, Ausrüstung, Wann fällt das Stück, Uhrzeit/Reisen falls da, Anschüsse), **Grafik** (Fernglas, neu: Bildschärfe Schonend/Normal/Scharf), **Steuerung** (Blickempfindlichkeit, automatisch schultern, Steuerung anpassen), **Ton** (neu: Lautstärke 0–100 %). „Übernehmen“ bleibt unten.
14. **Steuerung anpassen:** Einstellungen → Steuerung → „Steuerung anpassen“. Alle Knöpfe erscheinen als Platzhalter: mit dem Finger verschieben, antippen → „− Kleiner“/„+ Größer“ (60–160 %), „Ausblenden“/„Einblenden“; „Auf Start-Layout zurücksetzen“, „Abbrechen“, „Fertig“. Verschiebbar: Schuss, ZF, Glas, Atem, Locken, Ducken, Liegen, Stock, Schultern, Lampe, Wegpunkt, Aktion (E), Bergen, Karte, Waffe/Patronen. Landet ein Knopf auf einem anderen oder am Rand, rutscht er auf den nächsten freien Platz (Einstellungen-Knopf zählt mit); passt er nirgends hin, springt er zurück. Gespeichert getrennt für großen Bildschirm und Handy, bleibt nach Neuladen. Start-Layout = das bisherige.
15. **Doppeltipp:** Viewport war schon `user-scalable=no, maximum-scale=1`. Neu: `touch-action: manipulation` auf Body und allen Flächen (Spielfeld und Ziehflächen behalten `none`), Textauswahl und Lupe aus (außer in Eingabefeldern), `dblclick` und `gesturestart/-change/-end` abgefangen, Zwei-Finger-Zoom abgefangen. **Eigener Auslöser gefunden:** Safari schickt nach einem Fingertipp nachgemachte Maus-Klicks – die schalteten das Spiel in den **PC-Modus / Maus-Fang** („Klicken zum Weiterjagen“, Touch-Knöpfe weg). `desktop.js` ignoriert jetzt Maus-Klicks bis 1,2 s nach einer Berührung. Das Verschieben der Knöpfe (Pointer-Ereignisse) ist davon nicht betroffen (geprüft).

## Geänderte Dateien
- `js/kirrung.js` – Aufgaben 1–7 (Lage, Ablage, Fressplätze, Kippen, Ersetzen, Füchse, Reste-Stücke, Palette, Quad-Seite, Gras)
- `js/wildkammer.js` – Quad zwei Ladeflächen (`wkQuadFit`), Aufbrechen (`wkAufbrechen`), Frische aufgebrochen
- `js/blood.js`, `js/nachsuche.js` – weniger Schweiß
- `js/wildlichtung.js` – Tag/Nacht-Werte
- `js/steuerung.js` (neu) – Reiter, Bildschärfe, Lautstärke, Anschüsse löschen, Schultern, Steuerung anpassen, Doppeltipp
- `js/desktop.js` – keine Maus-Klicks direkt nach Fingertipp
- `index.html` – `js/steuerung.js` eingebunden
- `werkzeuge/testordner/testhilfen.js` – ganzer Spielstand im Testordner ohne Anmeldung
- Tests `werkzeuge/browsertests/kirrung2/` (n1, n1b, n8, n9, n11, n13, n14), Bilder `berichte/bilder_kirrung2/`

## Neue Spielstand-Felder (ohne SAVE_V-Änderung, alte Stände laden wie bisher)
- `kirrung.ware[].h` (Höhe auf Palette/Ablage), `kirrung.trog[].ein` (Einfüllzeit), `kirrung.qs` (Quad-Seite `h`/`v`)
- `wildkammer.items[].aufg` (aufgebrochen)
- Einstellungen (`einstellungen` = cfg): `autoSch`, `lay` (`{gross|klein:{Knopf:{x,y,w,h,s,v}}}`), `gfx`, `vol` – fehlen sie, gilt der Standard
- nur Testordner: `tltest:treeline-gast` (ganzer Stand)

## Neue globale Namen
`STEU` (steuerung.js), `wkAufbrechen`, `WK_ORG`, `WK.aufbr`, `WK.aufbrLauf`, `tGastLaden` (nur Testordner). Tierfelder `krgP`, `krgAm`, `krgHd`, `aufgebrochen`. KIRRUNG neu: `kw`, `plaetzeF`, `resteMenge`, `kippen`, `quadSeite`, `ablagePlatz`, `lagerPlatz`, `qs`, `ablage`, `lager`, `trogM`, `altPlaetze`. Element-IDs `schBtn`, `stTabs`, `stAnsch`, `stAnsR`, `stGfx`, `stGfxO`, `stSteu`, `stAuto`, `stLay`, `stLayR`, `stLayN`, `stTon`, `stVol`, `stVolV`, `layEd`, `layBar`, `layStyle`; Klasse `layEigen`. Vorher gesucht – dabei Kollision `stAns` (Story-Tutorial) gefunden und umbenannt in `stAnsch`.
Neu gehängt an: `openSettings`, `initAudio`, `fire`, `updateViewmodel`, `updatePirsch`, `saveApply`, `grassFilter`, `saveNow` (Testordner).

## Tests (Headless-Chrome, SwiftShader, Testordner `test/`, iPad 1180×820 und Handy 844×390)
| Test | Ergebnis |
|---|---|
| n1 Kirrung | Kanzel Dickung 34 m ✓; 2× Mais → Trester ersetzt (nur Trester, 3 Tage) ✓; Bütt gekippt → nur Reste ✓; Füchse nachts 71 % / Tag 31 % (Mais 1 %) ✓; 4 Stücke an der Schale, Kopf 0–0,11 m vom Ziel, alle fressen ✓; Quad Futter hinten → Wild vorne ✓, Keiler hinten → Heu vorne ✓ (Bild) |
| n6 Palette | 5 Waren auf der Palette (Höhe 0,145 m) ✓, nach Neuladen 5 Waren + Schale da ✓ (Bild) |
| n8 Aufbrechen | Knopf da, 6 Organe nacheinander, Knopf danach weg ✓ (Bild) |
| n9 Schweiß | Anschuss 10, Fährte+Wundbett 58 Flecken auf 78 m, Wundbett ✓, Leuchten 0,55 ✓ (Bild) |
| n11 Tag/Nacht | Tabelle oben ✓ |
| n13 Einstellungen | Reiter iPad + Handy ✓; Anschüsse löschen mit Rückfrage, 0 übrig, keine Strafe ✓; Schultern 3,80 → 4,94 m/s, Schuss gesperrt, nach 2,00 s im Anschlag, automatisch ✓; Doppeltipp: dblclick/gesturestart abgefangen, touch-action ✓ (Bilder) |
| n14 Steuerung anpassen | iPad + Handy: Start-Überlappungen gelöst, auf anderen Knopf gezogen → nächster freier Platz, an den Rand → bleibt im Bild, Größe 130 %, Ausblenden, gespeichert, nach Neuladen da, zurücksetzen ✓; im Spiel 0 Überlappungen ✓ (Bilder) |
| k0 Rauchtest | alter Stand ohne Kirrung ✓, Speichern/Laden ✓, 30 s Spielschleife, echter Schuss ✓, Story-Start ✓, keine Fehler |

## Offene Punkte / Entscheidungen
- Kirrung 34 m statt näher: näher verdeckt die Brüstung der Kanzel die Schale.
- Aufbrechen ist freiwillig (Knopf), beim Fuchs nicht. Vorteil: hält länger frisch.
- Anschüsse löschen nimmt auch angeschossene und tot liegende, noch nicht geborgene Stücke weg (steht so in der Rückfrage-Erklärung).
- Steuerung anpassen: das Gehen-Feld (Joystick links) ist kein Knopf und bleibt, wo es ist. Der Knopf „Aktion (E)“ ist je nach Text unterschiedlich breit – er wächst nach rechts.
- Handy-Start-Layout: „Ducken“ berührt schon bisher die Waffen-Anzeige um ein paar Pixel; im Editor wird das beim ersten Öffnen aufgelöst.
- Lautstärke wirkt auf Schuss, Wild, Wind, Vögel – nicht auf den Quad-Motor (eigener Ton).
- Fürs echte Spiel später: `SAVE_V`/`saveNormalize` für die neuen Felder (CLAUDE-Regel), `TL_NEWS`.

## Vorschlag „Was ist neu“
- Kirrung jetzt vor Kanzel 1 – mit Ablage für Säcke. Das Wild frisst mit dem Kopf in der Schale.
- Neues Futter ersetzt den alten Inhalt. Schlachtreste kippst du aus der Bütt in die Schale – das lockt nachts viele Füchse.
- Gekaufte Ware liegt offen auf der Palette hinter dem Schlachthaus.
- Quad: Futter und Wild passen gleichzeitig drauf (vorne und hinten).
- Aufbrechen: Organe nacheinander herausnehmen – das Wildbret hält länger.
- Weniger Schweiß, die Fährte bleibt gut zu sehen.
- Nachts mehr Sauen, tagsüber mehr Reh-, Rot- und Damwild.
- Waffe schultern: schneller laufen, 2 Sekunden zum Anschlagen.
- Einstellungen mit Reitern, Lautstärke, Bildschärfe, „Alle Anschüsse löschen“.
- Steuerung anpassen: Knöpfe verschieben, größer/kleiner machen, ausblenden.

---

# Abschluss + Release (08.12.2026, spät)

Branch `feature/kirrung` → `entwicklung` → `main`. **Jetzt im echten Spiel.**

**Rückweg-Commit `main` (Stand vor dem Release): `ffd86ff`.** Bei einem Fehler: `git revert -m 1 2d2fc21` (Release-Merge) → zurück auf `ffd86ff`.

## 1. Einstellungen – warum sie nicht im Spiel waren
- **Ursache:** gebaut, gemergt und im Testordner waren sie (`js/steuerung.js`). Aber `js/ui.js` hatte die Zahnrad-Knöpfe (oben rechts, Startbildschirm, Bericht) schon beim Laden fest mit der **alten** Funktion `openSettings` verbunden. `steuerung.js` hängt sich später an `openSettings` an – das kam beim Tippen aufs Zahnrad nie an. Die Prüfungen damals haben `openSettings()` direkt aufgerufen und den Fehler deshalb nicht gesehen.
- **Behoben:** Die drei Knöpfe rufen die Funktion jetzt erst beim Tippen auf (`()=>openSettings()`). Geprüft mit **echtem Klick aufs Zahnrad** (iPad 1180×820 und Handy 844×390):
  - a) Reiter **Spiel · Grafik · Steuerung · Ton**; Spiel: Spielstand, Spielmodus, Ausrüstung, Wann fällt das Stück, Anschüsse · Grafik: Fernglas, Bildschärfe · Steuerung: Blickempfindlichkeit, Waffe, Knöpfe · Ton: Lautstärke.
  - b) „Steuerung anpassen“: 15 Knöpfe als Platzhalter; mit der Maus gezogen (Schuss auf ZF, Glas über den Rand) → kein Knopf überlappt, keiner außerhalb, 15 Knöpfe gespeichert; „Auf Start-Layout zurücksetzen“ → Start-Layout ✓ (Bilder `e1_ipad_steuerung`, `e1b_handy_editor`).
  - c) „Beim Laufen automatisch schultern“ und Knopf „Schultern“ (zu Fuß) sind da (Werte siehe Nachbesserung: 30 % schneller, 2 s Anschlag).
  - d) „Alle Anschüsse löschen“ mit Rückfrage ist da.
- Gleiches Muster gibt es noch bei Laden-/Bericht-Knöpfen (`openShop`, `openReview`); dort ändert es heute nichts Sichtbares, deshalb habe ich es nicht angefasst.

## 2. Skill „Spuren lesen“ (Forschungsbaum → Können, neue Spalte)
| Stufe | Level / Kosten | Leuchten (Faktor) | Tropfen in 50 m | Fährte erkennbar |
|---|---|---|---|---|
| ohne | – | 1× | 1× | 3 Spielstunden |
| I | Lv 3 · 1 FP | 1,35× | 1,5× so groß | 4,5 Std. |
| II | Lv 8 · 2 FP (nach I) | 1,7× | 2× | 6 Std. |
| III | Lv 13 · 3 FP (nach II) | 2,1× | 2,55× | 8 Std. |
- Kosten wie bei den anderen Können-Skills (1/2 FP) bzw. dreistufig wie bei den Waffen (1/2/3 FP).
- „Weiter zu sehen“: Schweißtropfen werden mit der Entfernung größer (ab 8 m, voll ab 55 m), nah sieht alles aus wie bisher.
- **Neu auch ohne Skill:** Schweiß versickert jetzt mit der Zeit (vorher blieb er, bis 800 Flecken voll waren): ab 60 % der Zeit schrumpft er, danach ist er weg. 3 Spielstunden ≈ 22 echte Minuten – für eine normale Nachsuche reicht das; wer über Nacht schläft, findet keine Fährte mehr.
- Wirkt wie alle Können-Skills nur im Story-Modus. Test: Stufe 0–3 mit allen Werten wie oben, Baum zeigt I–III (Bild `e2_baum`).

## 3. Palette
- An der Kirrung steht **keine Palette** mehr. Säcke stellt man links neben der Schale auf den Boden (4 Plätze, Knopf „Neben die Schale“). Säcke, die im Testordner noch auf der alten Ablage lagen, werden beim Laden auf den Boden gestellt.
- Die Palette mit der Ware bleibt am Schlachthaus hinter der Schlachtkammer. Test: 0 Paletten im Umkreis von 6 m um die Kirrung, alte Ablage-Säcke Höhe 0, Lager-Palette am Schlachthaus wie bisher (Bild `e3_kirrung`).

## Release
- `feature/kirrung` gepusht, in `entwicklung` (e9c58d8) und von dort nach `main` gemergt (Merge `2d2fc21`). Konflikte nur in `test/` und im Bericht – Stand von `entwicklung` übernommen, danach ist das Spiel in `main` gleich `entwicklung`.
- **Spielstand v6** (`SAVE_V` 6, `SAVE_MIGR[5]`): neues Feld `kirrung` (fehlt es → leer). `saveNormalize` prüft `kirrung` und `einstellungen`. Die neuen Einstellungen (`autoSch`, `lay`, `gfx`, `vol`) und `wildkammer.items[].aufg` sind optional, ohne sie gilt der Standard. Stand ohne Versionsnummer mit `kirrung` wird als v5 erkannt. Server: `treeline_konto_speichern` nimmt v6 an (nur ältere Versionen werden abgelehnt).
- **TL_NEWS** `2026-12-08` „Kirrung, Schlachthaus, Schultern und neue Einstellungen“ (10 kurze Punkte). Ganz neue Spieler sehen es wie immer nicht.
- **Testordner** `test/` aus `entwicklung` neu gebaut (`werkzeuge/testordner.sh`), Test-App `test/app/` ist da.
- `CLAUDE.md`: „SAVE_V jetzt 6“.

## Tests
| Test | Ergebnis |
|---|---|
| e1 Einstellungen (echter Zahnrad-Klick, iPad + Handy) | 4 Reiter, alle Abschnitte einsortiert, Editor, Schultern-Option, Anschüsse löschen ✓ |
| e1b Steuerung anpassen (iPad + Handy) | ziehen, Rand, Fertig: 0 Überlappungen, 0 außerhalb, gespeichert, zurücksetzen ✓ |
| e2 Spuren lesen | Stufen 0–3 wie Tabelle, Baum ✓ |
| e3 Palette | keine Palette an der Kirrung, alte Säcke auf den Boden ✓ |
| migration_v6 (ohne Browser) | v1, v2, v3, v4, v5 (Story, Wildkammer, Ablage), v5 mit Kirrung + neuen Einstellungen, kaputte Kirrung, ohne Version, unlesbar → alle 10 OK |
| r1 **echtes Spiel** (Hauptordner, Ersatz-Server mit PostgreSQL + Supabase-SQL) | Start ✓, keine Testordner-Hilfen ✓, Anmeldung mit Mail ✓, alter v5-Stand (12.345 $, 2 Waffen, Strecke, Nullung) → v6, alles da ✓, „Was ist neu“ 08.12. ✓, Einstellungen über Zahnrad mit Reitern ✓, Kirrung vor Kanzel 1 in 34 m ✓, Speichern → Server Version 6 ✓, keine Fehler (Bild `r1_echt_kanzel1`) |

Bilder: `berichte/bilder_kirrung3/`. Prüfungen: `werkzeuge/browsertests/kirrung3/`.

## Geänderte Dateien
`js/ui.js` (Zahnrad), `js/modi.js` + `js/blood.js` (Spuren lesen), `js/kirrung.js` (keine Palette), `js/save.js` (v6), `js/login.js` (TL_NEWS), `CLAUDE.md`, `werkzeuge/browsertests/release/migration_test.js` (prüft jetzt auf `SAVE_V`), `test/`.

## Neue globale Namen
`SPUR`, `spurStufe`, `spurMin`, `spurAltern` (blood.js), Uniform `LAMPU.uSpurW`; `KIRRUNG.bodenOk`, Funktion `bodenAblage` (in kirrung.js gekapselt). Vorher gesucht: keine Kollisionen.
