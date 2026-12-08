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
