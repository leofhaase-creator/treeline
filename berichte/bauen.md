# Update Bauen (12.12.2026)

Branch `feature/bauen` (von `entwicklung`), gemergt in `entwicklung`. Nur der Testordner `test/` ist auf `main` – **kein Release ins echte Spiel**.

**Rückweg-Commit `main` (Stand vor diesem Testordner-Update): `6883c2a`.** Bei einem Fehler im Testordner: `git revert 6bff4cb` auf `main`.

Testordner: https://leofhaase-creator.github.io/treeline/test/

## Was gebaut wurde

### Bauobjekte, Holzmengen, Preise
| Bauplan | Modell | Holz | Preis Bauplan | Forschung (Story) |
|---|---|---|---|---|
| Salzlecke (Pfahl mit Salzleckstein) | `salzlecke.glb` | 2 | 150 $ | Hochsitzbau |
| Futterschale | `schale.glb` | 4 | 250 $ | Hochsitzbau |
| Ansitz Wellblech (geschlossen, 3,4 m) | `hs_wellblech.glb` | 12 | 600 $ | Hochsitzbau |
| Hochsitz Spitzdach (geschlossen, 3,4 m) | `hs_spitzdach.glb` | 16 | 900 $ | Hochsitzbau |
| Ansitzturm (offen, 5,7 m) | `turm.glb` | 24 | 1.400 $ | Turmbau |
| Hoher Ansitzturm (offen, 6 m) | `turm_hoch.glb` | 30 | 2.000 $ | Turmbau |

- Ein Bauplan wird **einmal** gekauft und kann beliebig oft gebaut werden.
- Forschungsbaum (Ast Ausrüstung): **Hochsitzbau** (Stufe 5, 2 Punkte) und **Turmbau** (Stufe 12, 3 Punkte, braucht Hochsitzbau). In der Freien Jagd sind alle Pläne sofort kaufbar.
- Höhere Hochsitze sehen weiter: Wild-Zone vor dem Hochsitz 30 m (Wellblech), 33 m (Spitzdach), 44 m (Turm), 54 m (Hoher Turm).
- Modelle: auf 0,1–1,7 MB komprimiert (alle unter 3 MB), Ordner `models/bauen/`. Die Bauteile sind von unten nach oben sortiert, damit der Hochsitz Stück für Stück wächst.
- Futterschale, Salzleckstein und Palette kamen nicht im Chat an → genommen: Futtertrog und Pfahl aus dem Kirrung-Update, Palette selbst gebaut (wie die Futter-Palette).

### 1. Holz kaufen
Am Schuppen heißt der Knopf jetzt **„Bestellen“**. Das Fenster hat Reiter: **Futter · Holz · Baupläne**. Holz-Pakete: **5 Holz 120 $, 10 Holz 220 $, 20 Holz 400 $**. Das Holz liegt sichtbar als Bretterstapel auf einer eigenen **Holz-Palette** neben der Futter-Palette (höchstens 40 Holz).

### 2. Holz transportieren
- Holz kann man **nicht tragen** („Holz (20) – nur mit Fahrzeug“).
- Ladeplatz: **Quad 4 Holz, Carry 10 Holz, Truck 16 Holz.** Holz geht nur auf eine **leere** Ladefläche (kein Wild, kein Futter gleichzeitig).
- Mit Fahrzeug ≤ 9 m an der Palette: „Holz aufladen“. Mehrere Fuhren gehen.
- Abladen: an einer Baustelle wird verbaut; sonst auf die Palette (nah an der Lodge) oder als Holzstapel auf den Boden hinter dem Fahrzeug. Stapel kann man später wieder aufladen.

### 3. Baupläne und Knopf „Planen“
Erst mit einem Bauplan erscheint der Knopf **„Planen“** (über dem Schleichen-Knopf). Er lässt sich in **Einstellungen → Steuerung** verschieben. **PC: Taste P.**

### 4. Planen
- Plan wählen → Objekt erscheint **blau** und durchsichtig vor dem Spieler und läuft beim Gehen und Umschauen mit.
- Leiste: **⟲ Drehen · Drehen ⟳ · Näher · Weiter · Abbrechen · Bauen**. PC: **Q/E drehen, Mausrad Abstand, Enter bauen, Esc abbrechen.**
- **Rot** mit Grund, wenn ungültig: Wasser, Hof und Wege an der Lodge (es gibt sonst keine Wege), Lodge, Schlachthaus, Kanzel, Kirrung, Palette, andere Bauten/Holzstapel, zu steil, Bäume. „Bauen“ ist dann gesperrt.
- „Bauen“ → blaue Umrandung bleibt als Baustelle. Mehrere Baustellen, überall auf der Karte.
- Baustelle antippen → Fenster mit Fortschritt und **„Baustelle abbrechen“** mit Rückfrage. Das verbaute Holz liegt danach als Holzstapel am Bauplatz, der Plan bleibt.

### 5. Einbauen
Mit Holz auf dem Fahrzeug an die Baustelle → „Holz abladen: verbauen (8)“. Über der Baustelle steht **„Holz 6/20“**. Das Objekt wächst sichtbar von unten nach oben. Bei 100 % fertig; zu viel Holz bleibt auf dem Fahrzeug.

### 6. Fertige Objekte
- **Hochsitze**: an der Leiter „Aufbaumen“, oben Sicht und Schießen wie auf der Kanzel; Wild kommt in die Zone vor dem Hochsitz. „Abbaumen“: nach unten oder nach hinten schauen. Bei geschlossenen Hochsitzen sieht das Wild den Jäger von hinten nicht.
- **Futterschale** = eigene Kirrung: Futter (Mais, Heu, Rüben …) wie an der Kirrung einfüllen, kein Salzleckstein.
- **Salzlecke** (eigene Wirkung): lockt **Reh, Rotwild und Damwild** mittelstark (kein Schwarzwild, kein Fuchs). Das Wild bleibt länger am Stein (1 bis knapp 3 Minuten). Der Stein hält **30 Spieltage**, danach neuen Salzleckstein aus der Futter-Bestellung nachlegen.
- Futterstellen wirken, wenn man in höchstens 200 m auf einem Hochsitz oder der Kanzel sitzt; es zählt die nächste aktive Futterstelle.

### 7. Speichern
Pläne, Holz auf der Palette, Holz auf den Fahrzeugen, Holzstapel, Baustellen mit Fortschritt, fertige Objekte und die neuen Futterstellen werden gespeichert. `SAVE_V` 7 → **8**.

## Entscheidungen
- Keine Wege auf der Karte vorhanden → gesperrt ist der Lodge-Hof (26 m um die Lodge).
- Der Planen-Knopf ist am PC ausgeblendet (dort Taste P), wie andere Touch-Knöpfe.
- Nach einem Neustart steht man unten am Hochsitz, nicht oben.
- Lizenzen der Modelle: „Hoher Ansitzturm“ CC-BY Peter Primini (Planetrix23), „Ansitzturm“ CC-BY Lodgelus – beide müssen im Spiel/Impressum genannt werden. Wellblech/Spitzdach (A_W) und Bretter (Luka Feric) unter Sketchfab Standard.

## Geänderte Dateien
- neu: `js/bauen.js`, `models/bauen/*.glb` (7), `werkzeuge/bau_modelle/bau.mjs`, `holz.mjs`, `werkzeuge/browsertests/bauen/*` (9)
- geändert: `js/kirrung.js` (mehrere Futterstellen, Bestell-Reiter), `js/save.js` (v8), `js/desktop.js`, `index.html`, `werkzeuge/testordner.sh` (kopiert `models/bauen`)
- mitgekommen: Testordner-Fix aus `feature/gehen-video` (`js/gehen.js`, `js/gangarten.js`), damit er beim Neubau des Testordners nicht verloren geht

## Neue Spielstand-Felder (SAVE_V 8, Migration 7 → 8)
- `bauen: {v, plaene[], holz, lad{quad,carry,truck}, stapel[{id,x,z,n,ry}], obj[{id,typ,x,z,yaw,holz,fertig}], next}` – fehlt/kaputt → leer
- `kirrung.stellen: [{id,trog,salz,salzBis,last}]` – Inhalt der gebauten Futterstellen

## Neue globale Namen
`BAU`; IDs `bauBtn`, `bauOv`, `bauBar`; Klassen `bauHat`, `bauPlan`; in `KIRRUNG`: `stellen`, `stellenDaten`, `stelleNeu`, `mit`, `paletteMesh`, `orderTabs`, `orderExtra`, `orderKlick`, `tab`, `salzTage`, `zielSt`, `ovSt`; Wild-Feld `krgSt`.

## Tests (Headless-Chrome, SwiftShader, Testordner `test/`)
- `b1_kaufen`: Holz 15 und 2 Pläne gekauft, Geld stimmt, Knopf erst mit Plan ✓
- `b2_planen`: Auswahl, blau, drehen/verschieben, rot an der Lodge (Bauen gesperrt), 2 Baustellen (Knopf und Tasten Q/Enter) ✓
- `b3_transport`: ohne Fahrzeug nicht tragbar, Quad 2 Fuhren, Truck mit Futter abgewiesen, verbauen bis fertig, Rest als Stapel, aufbaumen, schießen, abbaumen ✓ (auch nach dem Neubau auf `main` nochmal ✓)
- `b4_kirrung_speichern`: Mais in die Futterschale, Salzlecke wirkt, Baustelle abbrechen mit Rückfrage, Neustart → alles da ✓
- `b6_handy`: Handy 844×390 und iPad 1180×820: Knöpfe frei und im Bild, Fenster scrollen ✓
- `b7_alt_v7`: alter v7-Stand im Browser → v8, Geld, Fahrzeuge, Quad-Ladung, Kirrung bleiben ✓; Wild kommt an einen gebauten Turm (11 Tiere in der Zone) ✓
- `migration_v8.js`: 20 Prüfungen v1–v8, kaputte Daten, unlesbarer Stand gesichert ✓
- nicht gelaufen: `release/migration_test.js` (Testmaterial liegt nicht im Repo)
- Bilder: `berichte/bilder_bauen/`

## Offene Punkte
- Gebaute Hochsitze haben noch kein Symbol auf der Karte.
- Die PC-Taste P ist fest (die Steuerung kann nur Touch-Knöpfe verschieben).
- Eigene Modelle für Futterschale, Salzleckstein und Palette können noch nachgeliefert werden.
- Lizenz-Hinweise (CC-BY) vor dem Release ins Impressum.

## Vorschlag „Was ist neu“
**Bauen!** Kauf am Schuppen Holz und Baupläne. Bring das Holz mit Quad, Carry oder Truck an deinen Wunschplatz, plane deinen Hochsitz mit „Planen“ und sieh zu, wie er Brett für Brett wächst. Neu: vier Hochsitze, Futterschale und Salzlecke für Reh, Rot- und Damwild.
