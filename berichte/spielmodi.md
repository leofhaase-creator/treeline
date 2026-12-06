# Bericht: Spielmodi (Prompt 1) – Branch `feature/spielmodi`

Test-Kanal: https://leofhaase-creator.github.io/treeline/test-modi/  (Gast, ohne Server, Schild „TEST MODI“, eigener Speicher `tlmodi:`)

## Was gebaut wurde

1. **Moduswahl** bei einem neuen Spielstand (Milchglas-Fenster im Anmelde-Tor): „Freie Jagd“ oder „Story-Modus“.
   - Wer das Spiel schon kennt (alter Spielstand, alte Browser-Schlüssel), landet ohne Frage in der **Freien Jagd** – wie bisher.
   - **Freie Jagd**: wie das Spiel jetzt, alles kaufbar, kein Tutorial (Tutorial-Schlüssel wird gesetzt).
   - **Story-Modus**: 3.000 $, .308, Glas 2–8×42. Danach ein **Platzhalter-Fenster** für den Tutorial-Einstieg (`TLMODUS.storyEinstieg` – in Prompt 2 ersetzen).
   - Jeder Modus hat einen **eigenen Spielstand**. Der gerade nicht gespielte liegt im Feld `modusAblage`. Wechsel in den **Einstellungen → Spielmodus** (Rückfrage, dann Neuladen). Geprüft: Geld, Level, Forschung bleiben je Modus erhalten.
2. **XP und Level** (nur Story), Level 1–20. XP gibt es beim **Bergen** (Insel: `collectAnimal`, sonst `harvest`), nie doppelt.
   - Grund-XP je Wildart: Kitz 30 · Frischling 30 · Fuchs 40 · Ricke 50 · Rehbock 60 · Überläufer 60 · Rotwildkalb 60 · Alttier 90 · Bache 90 · Keiler 120 · Rothirsch 150
   - Zuschläge: Kammer (Herz/Lunge/Blatt, erster Schuss) **+50 %**, sauber Haupt/Träger/Wirbel **+25 %**; Entfernung ab 100 m **+20 %**, ab 200 m **+40 %**, ab 300 m **+60 %**.
   - Fehlabschuss: **keine Strafe**, nur Grund-XP ohne Zuschläge. Krank geschossen und nachgesucht: Grund-XP.
   - Beispiele (geprüft): Hirsch Herz 230 m = 285 XP · Rehbock weidwund 80 m = 60 · Ricke (Fehlabschuss) = 50 · Fuchs Kopf 310 m = 74.
3. **Forschungsbaum** (nur Story) mit Ästen Waffen & Kaliber, Optik (Wärmebild spät), Ausrüstung (Taschenlampe früh, Zweitwaffe), Fahrzeuge (Quad spät), Wildverwertung (Schlachterei „kommt bald“), Können (kleine Vorteile). Jeder Knoten: Mindest-Level + Forschungspunkte (FP), Linien zeigen, worauf er aufbaut.
   - FP: **3 pro Level-Aufstieg**, +1 extra bei Level 5, 10, 15, 20 → 61 FP bei Level 20. Alle Knoten zusammen kosten 57 FP.
   - Vorteile: Ruhigere Hand I/II (Wackeln −15/−30 %), Ruhiger Puls I/II (sinkt 30/70 % schneller), Leiser gehen I/II (−15/−30 %).
   - Zweitwaffe: ohne Forschung keine Zweitwaffe im Spiel, im Laden „🔒 Zweitwaffe: erforschen ab Level 7“.
   - **Laden**: gesperrte Dinge zeigen „🔒 erforschen ab Level X“ (bzw. „kommt bald“) und sind nicht kaufbar (Waffen, Gläser, Ferngläser, Dämpfer, Munition, Zubehör, Fahrzeuge).
4. **Anzeige**: „Lv X“ + XP-Balken in der Ecke der kleinen Karte (leuchtet, wenn etwas erforscht werden kann). Antippen öffnet den Forschungsbaum (Milchglas, Wischen mit einem Finger, Zoomen mit zwei Fingern / Mausrad / Knöpfe + −, Knoten antippen → Karte mit „Erforschen“). Kurze Meldung „+XP“ und „Level X erreicht!“ neben der Karte.
5. **Test-Menü** (Knopf „Test“ unten links) nur wenn `window.TL_TESTKANAL==='modi'`: XP +100/+1000, Level setzen, FP +5, alles erforschen / zurücksetzen, Geld +10.000 $, Moduswahl neu, Spielstand zurücksetzen (löscht nur `tlmodi:`-Schlüssel). Im echten Spiel geprüft: kein Knopf, kein Menü.

### XP-Tabelle

| Level | ab XP | XP für diesen Aufstieg | FP gesamt |
|---|---|---|---|
| 1 | 0 | – | 0 |
| 2 | 120 | 120 | 3 |
| 3 | 260 | 140 | 6 |
| 4 | 420 | 160 | 9 |
| 5 | 610 | 190 | 13 |
| 6 | 830 | 220 | 16 |
| 7 | 1.090 | 260 | 19 |
| 8 | 1.400 | 310 | 22 |
| 9 | 1.760 | 360 | 25 |
| 10 | 2.180 | 420 | 29 |
| 11 | 2.670 | 490 | 32 |
| 12 | 3.250 | 580 | 35 |
| 13 | 3.920 | 670 | 38 |
| 14 | 4.710 | 790 | 41 |
| 15 | 5.630 | 920 | 45 |
| 16 | 6.710 | 1.080 | 48 |
| 17 | 7.970 | 1.260 | 51 |
| 18 | 9.450 | 1.480 | 54 |
| 19 | 11.180 | 1.730 | 57 |
| 20 | 13.210 | 2.030 | 61 |

Annahme: im Schnitt ca. 9 Stück pro Stunde à ca. 85 XP → Level 15 (Wärmebild-Fernglas, Quad) nach etwa 7 Stunden. Die Kurve hängt an **einer Zahl** (`120` in `js/modi.js`, Zeile mit `XP_AB`). Die echte Spielzeit im Story-Modus wird mitgezählt (`story.zeit`), damit man später nachjustieren kann.

### Forschungsknoten (Level · FP)

- Waffen & Kaliber: .222 (2·1), 6,5 Creedmoor (4·2), Kipplauf (3·1), .30-06 (6·2), 9,3×62 (9·3), .300 Win Mag (13·3), Bleifrei (3·1), Kupfer-Zerlegung (7·2), Dämpfer K-45 (5·1), OB-60 (8·2), HL-93 (10·2), HL-200 (11·2)
- Optik: 1–6×24 (2·1), Rotpunkt (3·1), Fernglas 12×50 (5·1), **Wärmebild-Fernglas (15·3)**, **Wärmebild-Zielfernrohr (16·3)**, 3–12×56 (4·1), 4–16×44 (6·2), 3–18×50 (12·3), 2–12×50 (8·2), 2,5–15×56 (10·2)
- Ausrüstung: **Taschenlampe (2·1)**, Zweitwaffe (7·2) · Fahrzeuge: **Quad (15·4)** · Wildverwertung: Schlachterei (8·2, kommt bald)
- Können: Ruhigere Hand I (3·1)/II (9·2), Ruhiger Puls I (4·1)/II (11·2), Leiser gehen I (2·1)/II (8·2)

## Geänderte / neue Dateien

- **neu** `js/modi.js` – alles zu Modi, XP, Forschung, Anzeige, Test-Menü
- **neu** `werkzeuge/testkanal.sh` – baut `test-modi/`
- **neu** `CLAUDE.md`, `berichte/spielmodi.md`, `berichte/bilder_spielmodi/*.jpg`, `werkzeuge/browsertests/spielmodi/*.js`
- `index.html` – lädt `js/modi.js` nach `js/konto.js`
- `js/save.js` – `SAVE_V` 3 → 4, Migration `SAVE_MIGR[3]`, `saveNormalize` für die neuen Felder; Server aus bei `TL_TESTKANAL`
- `js/konto.js` – Test-Kanal startet als Gast ohne Anmeldung (2 Stellen, wie beim Testordner)
- `js/ui.js` – `openShop` lädt im Test-Kanal `test-modi/shop.html`
- `shop.html` – Schloss im Laden (`TLP`, `LOCK`, `lockEl`, `buyBtnL`, CSS `.lock`), Zweitwaffe-Knopf gesperrt
- `test-modi/` – gebauter Test-Kanal

## Neue Spielstand-Felder (SAVE_V 4)

| Feld | Inhalt |
|---|---|
| `spielmodus` | `'frei'` oder `'story'` (Migration v3→v4: `'frei'`) |
| `story` | `{xp, fpExtra, erforscht:[Knoten-IDs], zeit (Sekunden Spielzeit), einstieg (1 = Platzhalter gesehen)}` oder `null` |
| `modusAblage` | `{frei?: Spielstand, story?: Spielstand}` – kompletter Stand des gerade nicht gespielten Modus (ohne eigene Ablage) |

Gäste (ohne Code) speichern diese drei Felder zusätzlich im Browser unter `treeline-modi`. Level und FP werden nicht gespeichert, sondern aus `xp` und `erforscht` berechnet.

## Neue globale Namen

`TLMODUS`, `TLPROG` (auch an `window` gehängt, weil der Laden im iframe darauf zugreift), Funktionen `TLMODUS_gast`, `TLMODUS_start`, `TLMODUS_nachStart`, `TLMODUS_wahl`, `TLMODUS_neuerStand`, `TLMODUS_wechsel`, `TLMODUS_wechselFrage`, `TLMODUS_xpStueck`, `TLMODUS_anzeige`, `TLMODUS_toast`, `TLMODUS_baum`, `TLMODUS_setzen`, `TLMODUS_zoom`, `TLMODUS_baumMalen`, `TLMODUS_karte`, `TLMODUS_wisch`, `TLMODUS_setRender`, `TLMODUS_testRender`, Objekt `TLMODUS_B`. Schalter `window.TL_TESTKANAL`. In `shop.html`: `TLP`, `LOCK`, `lockEl`, `buyBtnL`. Element-IDs/Klassen beginnen mit `tlm`. Vorher gesucht: keine Kollision.

Umhüllt (Wrapper) wurden: `saveCollect`, `saveApply`, `saveBegin`, `saveNow`, `tlFinish`, `collectAnimal`, `harvest`, `stanceSway`, `updatePirsch`, `swpPair`, `renderSettings`.

## Schnittstelle für spätere Teile

- `TLPROG.frei('schlachterei')` → `true`, wenn erforscht (in der Freien Jagd immer `true`; unbekannte Namen gelten als frei). Ebenso `'zweitwaffe'`, `'lampe'`, `'quad'`, `'waermebild'`, `'waermebild_zf'`.
- `TLPROG.knotenNeu({id:'tarnung', ast:'ausr', col:7, lv:6, fp:2, name:'Tarnung', text:'…', req:[…]})` hängt einen Knoten an.
- Schlachterei freigeben: im Knoten `schlachterei` `bald:true` entfernen.
- `TLPROG.vorteil('hand'|'puls'|'leise')`, `TLPROG.xpGeben(n, grund)`, `TLPROG.sperre(art, id)`, `TLPROG.level()`, `TLPROG.oeffnen()`.
- `TLMODUS.storyEinstieg` = Platzhalter für den Tutorial-Einstieg (Prompt 2).

## Tests (Playwright + Chrome/SwiftShader, Skripte in `werkzeuge/browsertests/spielmodi/`)

- Neuer Spielstand → Moduswahl erscheint; Story → 3.000 $, .308, 2–8×42, Platzhalter-Fenster ✓
- Neu laden → Modus, XP, Forschung bleiben ✓
- XP-Berechnung (4 Fälle), echtes Bergen über `collectAnimal` (zweimal aufgerufen → nur einmal XP) ✓
- Level-Aufstieg → Meldung + FP ✓; Erforschen kostet FP, Voraussetzungen und Level werden geprüft ✓
- Laden: Schlösser in Waffen/Gläsern/Ferngläsern/Fahrzeugen ✓; Freie Jagd: keine Schlösser ✓
- Vorteile wirken (Wackeln 1,8 → 1,26 mit Hand II), Zweitwaffe gesperrt ✓
- Baum: Wischen und Mausrad-Zoom ✓
- Wechsel Story → Frei → Story: Geld und Level je Modus richtig, Ablage enthält den anderen Modus ✓
- Echtes Spiel (ohne Schalter): kein Test-Knopf ✓
- Bilder: `berichte/bilder_spielmodi/`

## Offene Punkte

- XP-Kurve ist geschätzt – nach echten Spielstunden mit `story.zeit` prüfen.
- Tutorial-Einstieg ist nur ein Platzhalter (Prompt 2).
- Am Schießstand („Entdecken“) kann man im Story-Modus weiter alles kostenlos ausprobieren – gewollt?
- Wenn man den Laden direkt (`shop.html` ohne Spiel) öffnet, gibt es keine Sperren.
- `werkzeuge/spielstand_test.py` (Server-Test) kennt die Moduswahl noch nicht: neue Codes bleiben dort an der Moduswahl hängen (der Test erwartet außerdem noch v2).
- Pinch-Zoom wurde mit der Maus geprüft, nicht mit echten Fingern – bitte am iPad ausprobieren.

## Mögliche Konflikte beim Zusammenführen

- `js/save.js`: `SAVE_V` und `SAVE_MIGR` – falls der Hauptchat inzwischen v4 vergeben hat, meine Migration als nächste Nummer einhängen.
- `shop.html`: die sechs `buyBtn(`-Aufrufe heißen jetzt `buyBtnL(LOCK(…),…`; Munitions-Knopf und Zweitwaffe-Knopf geändert. Neue Ladenartikel brauchen `buyBtnL` + einen Knoten, sonst sind sie im Story-Modus frei.
- Neue Waffen/Gläser aus dem Testordner (z. B. echte Zielfernrohre) haben noch keinen Forschungsknoten → im Story-Modus sofort kaufbar.
- `index.html`: zusätzliche Zeile `js/modi.js` nach `js/konto.js`.

## Vorschlag „Was ist neu“

- Neu: Zwei Spielmodi. **Freie Jagd** – alles offen wie bisher. **Story-Modus** – du startest klein mit der .308 und sammelst Erfahrung.
- Im Story-Modus bringt jedes geborgene Stück XP. Saubere Kammerschüsse und weite Schüsse bringen mehr. Mit jedem Level bekommst du Forschungspunkte.
- Tippe auf dein Level an der kleinen Karte: Im Forschungsbaum schaltest du Waffen, Gläser, Taschenlampe, Quad, Wärmebild und kleine Vorteile frei.
- Wechseln kannst du in den Einstellungen unter „Spielmodus“ – beide Spielstände bleiben erhalten.
