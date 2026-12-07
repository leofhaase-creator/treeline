# Bericht: Update Dezember 2026 (Branch `feature/update-dez`)

Stand: 07.12.2026 · Grundlage: `origin/entwicklung` (b65c8c7)

**Nur im Test-Kanal:** https://leofhaase-creator.github.io/treeline/test-update/
Das echte Spiel (Hauptordner von `main`), `test/`, `entwicklung`, `SAVE_V`, `SAVE_MIGR` und `TL_NEWS` sind unverändert.

- Letzter Arbeits-Commit im Branch: siehe `git log feature/update-dez` (der Bericht ist der letzte Commit, davor `f24e9ed` Nachsuche)
- Rückweg für `main`: **12bef8f** (letzter `main`-Stand vor dem Test-Kanal). In `main` kommt nur der Ordner `test-update/` dazu.

## Was gebaut wurde

| # | Aufgabe | Umsetzung |
|---|---|---|
| 1 | Fernglas | Solange das Glas offen ist, sind Waffe und Arme ausgeblendet (eine Zeile in `js/player.js`). |
| 2 | Wild nur aus dem Wald | Spawnpunkte auf der Insel nur, wo Wald ist (`forestD > 0,6`), und nie im Blickfeld (Sichtkegel + 22°, mind. 45 m). Das Wild zieht von dort auf Lichtung/Wiese. Findet sich kein Platz, kommt dieses Mal kein Wild (nächster Versuch nach wenigen Sekunden). |
| 3 | Entdecken im Waffenschrank | Neuer erster Reiter „Entdecken“ im Waffenschrank (Laden). Zeigt Waffen, Zielfernrohre, Schalldämpfer, Ferngläser, Zubehör und Munition mit Modellbild und Beschreibung. Keine Knöpfe zum Kaufen/Leihen, Antippen öffnet die Ansicht „ansehen und durchschauen“. Ausrüstung bleibt unverändert (geprüft). |
| 4 | Schmaltier / Schmalreh, größere Gruppen | Neue Stücke Schmaltier (Rotwild, 15 Punkte, 440 $) und Schmalreh (Rehwild, 8 Punkte, 160 $), Modell wie Alttier/Ricke, Größe ×0,9, „einjährig“, immer frei. Gruppen: Rotwild 4–8 (1–3 Alttiere mit Kalb, Schmaltiere, selten Hirsch), Rehwild 2–4 (Ricke mit 1–2 Kitzen, oft Schmalreh, manchmal Bock), Sauen 5–10 (1–2 Bachen mit 2–4 Frischlingen, Überläufer, selten Keiler). Gruppe zieht in lockeren Reihen, Jungtiere dicht beim Muttertier. Höchstens 24 lebende Stücke (+2 beim Erscheinen einer Gruppe); zu große Gruppen werden gekürzt (erst Einzelstücke, dann ganze Familien). |
| 5 | Jungtier vor Muttertier | Jedes Kitz/Kalb/Frischling hat sein Muttertier. Muttertier mit lebenden Jungtieren = führend → Fehlabschuss (bestehende Strafe −40 Punkte, −300 $). Sind alle seine Jungtiere erlegt, ist es frei. Maßgeblich ist der Stand beim ersten Treffer. Auswertung: neue Zeile „Muttertier: führend / nicht führend“. |
| 6 | Zustand des Wildes | entspannt (äst/zieht/steht), aufmerksam (sichert, Kopf hoch), flüchtig. Haltung wie bisher sichtbar (Kopf unten beim Äsen, oben beim Sichern), dazu eine kleine farbige Zeile „Zustand: …“ in der Karte, wenn man das Stück im Fernglas hat. |
| 7 | Schalldämpfer | Schuss mit Dämpfer: Wild bis 320 m schreckt, flüchtet gemeinsam ca. 50 m vom Schützen weg, bleibt stehen und sichert 14–26 s (aufmerksam), danach wieder entspannt. Ohne Dämpfer wie bisher (Flucht ca. 200 m). |
| 8 | Magazine | Neuer Laden-Reiter „Magazine“: je Büchse kurz (−1 Patrone, Nachladen ×0,85, 120 $) / normal / lang (+2 Patronen, Nachladen ×1,3, 240 $). Kipplauf hat keins. Einsetzen unter „Ausrüsten“ (neuer Block „Magazin“). Story-Modus: Knoten „Magazine“ im Ast Ausrüstung (Level 5, 1 FP) mit `buyBtnL(LOCK('magazine',…))`. |
| 9 | Nachsuche mit Wundbett | Krankes Stück flüchtet 60–140 m in den Wald und tut sich nieder (liegt, Läufe untergeschlagen, Haupt oben). Wundbett: dunkle Mulde, umgeknickte Halme, Schweiß; die Schweißspur führt hin. Überlebbar → steht nach 60–120 s auf und zieht ins nächste Wundbett (höchstens 3); hochgemacht → ebenfalls nächstes Wundbett. Tödlich → verendet im Wundbett, Bergen wie bisher. Keine Sofortstrafe mehr („krank abgegangen“ entfällt auf der Insel). Strafe nur, wenn man binnen 1 Spielstunde (= 7,5 echte Minuten, Schlafen zählt mit) nicht am Anschuss UND am ersten Wundbett war (je 5 m, zu Fuß). Jagdende vorher → Stand bis dahin zählt. |

Eigene Entscheidungen:
- Strafe „wie bisher“: bisher gab es beim kranken Abgehen nur −15 Punkte und kein Geld – so beibehalten (Eintrag „Nachsuche versäumt (… nicht kontrolliert)“ in der Strecke).
- Verendet ein Stück vor dem ersten Wundbett (oder Fangschuss), zählt die Stelle, an der es liegt, als Wundbett.
- Nachsuche und Wald-Spawn gelten auf der Insel (das Spiel); die alten Ansitz-Reviere und die Jagdschein-Prüfung bleiben wie bisher.
- Kurzes Magazin lädt etwas schneller nach, damit es einen Vorteil hat.
- „Entdecken“ ist der erste Reiter, damit er auf dem iPad ohne Wischen sichtbar ist.
- Der Test-Kanal hat wie `test/` die Test-Hilfen (Start ohne Anmeldung, 100.000 $, Test-Menü), aber eigenen Speicher `tlupdate:`.

## Geänderte / neue Dateien

Neu:
- `js/wildgruppen.js` – Aufgaben 2, 4, 5, 6, 7
- `js/magazine.js` – Aufgabe 8 (Spiel + Laden)
- `js/nachsuche.js` – Aufgabe 9
- `werkzeuge/testupdate.sh` – baut `test-update/` (wie `testordner.sh`, Präfix `tlupdate:`, Hinweis „TEST-UPDATE“)
- `werkzeuge/browsertests/update/` – Prüfungen (u.js, t0–t9)

Geändert (klein):
- `js/player.js` – 1 Zeile (Fernglas blendet Waffe aus)
- `index.html` – 3 Script-Zeilen (wildgruppen, magazine, nachsuche nach storytut.js)
- `shop.html` – Script-Zeile `js/magazine.js`, Reiter „Entdecken“ + „Magazine“, `viewEntdecken`, `viewMagazine`, Block „Magazin“ in „Ausrüsten“

In `main` nur: `test-update/` (index.html, shop.html, js/). Keine neuen Modelldateien nötig.

## Neue globale Namen

`WG`, `WG_MUTTER`, `WG_ZTXT`, `wgLebt`, `wgJunge`, `wgFuehrend`, `wgRotwild`, `wgRehwild`, `wgSauen`, `wgKappen`, `wgLebend`, `wgMax`, `wgImBlick`, `wgWaldOK`, `wgInsel`, `wgZustand` ·
`MAGZ`, `magzAnwenden` ·
`NSU`, `NSU_MULDE`, `NSU_HALM`, `nsuAn`, `nsuJetzt`, `nsuBettPlatz`, `nsuBettZeigen`, `nsuEintrag`, `nsuNieder`, `nsuFlucht`, `nsuPruefen`, `nsuStrafe` ·
im Laden (gekapselt): `viewEntdecken`, `viewMagazine`.
Neue Einträge in bestehenden Tabellen: `KINDS`, `GLB_VAR`, `BOUNTY`, `KK_SEX`, `WK_SMALL`, `WEIBLICH`, `ANA.GROUP_OF`, `ANA.KG_TYP`, `TLPROG.XP_WILD` (schmaltier, schmalreh); Knoten `magazine` in `TLPROG.knoten`.
Gehängt an (Wrapper): `spawnGroup`, `spawnPoint0`, `tdMaxWild`, `hitAnimal`, `revPanels`, `showCard`, `fire`, `doStartle`, `updateAnimals`, `updateHealth`, `endHunt`, `clearBlood`, `applyShop`. Vorher gesucht: keine Kollisionen.

## Spielstand-Felder (nur beschrieben, nicht in save.js eingebaut)

Beide liegen in der Ausrüstung (`SH` → `ausruestung`), die `saveCollect` schon vollständig speichert. Alte Stände haben sie nicht → Standard (keine Magazine, normales Magazin). Für das echte Spiel sollte man sie trotzdem in `saveNormalize` absichern (+ `SAVE_V` 6 mit leerer Migration):
- `ausruestung.magazine`: Liste gekaufter Magazine, z. B. `["r308_lang","w65_kurz"]` (Standard `[]`)
- `ausruestung.fit[waffe].magazin`: `"kurz"` | `"lang"` | fehlt/`null` = normal
- Strecke: neue Namen „Schmaltier“, „Schmalreh“ und Eintrag „Nachsuche versäumt …“ (nur Text, kein neues Feld)

Nicht gespeichert (bewusst): offene Nachsuchen (Frist läuft nur in der laufenden Jagd), Wundbetten, Muttertier-Zuordnung.

## Tests (Headless-Chrome, SwiftShader, Test-Kanal `test-update/`)

| Test | Ergebnis |
|---|---|
| t1 Fernglas | Waffe sichtbar → Glas offen: ausgeblendet → Glas weg: wieder da ✓ |
| t2 Wald-Spawn | 40 Gruppen: 39 klar im Wald (1 genau auf der Grenze 0,60), 0 im Blickfeld; Obergrenze 26 lebend ✓; Muttertier-Zuordnung bei 2 Bachen richtig ✓ |
| t3 Entdecken | 27 Karten, 0 Knöpfe, 22 Modellbilder, Ansicht öffnet, Ausrüstung unverändert ✓ |
| t4 Gruppen/führend | Rudel Alttier+Kalb ×2 + 2 Schmaltiere; Alttiere „NICHT FREI“, nach Erlegen des eigenen Kalbs frei, das andere bleibt führend ✓; Schmaltier frei, Strecke „Schmaltier +20“ ✓; führendes Alttier → Fehlabschuss −40 / −300 $ ✓ |
| t7 Zustand/Dämpfer | mit Dämpfer: 45–58 m Flucht, dann „aufmerksam“ ~20 s, danach entspannt ✓; ohne Dämpfer: ~200 m ✓ |
| t8 Magazine | .308 langes Magazin gekauft und eingesetzt: 5 → 7 Schuss, Nachladen 3,2 → 4,2 s, Patronenanzeige 7 ✓ |
| t9 Nachsuche | Keulenschuss: Wundbett nach 16 s, 115 m, Wald 0,61; Aufstehen → zweites Wundbett ✓; nach 61 Spielminuten ohne Kontrolle −15 ✓; Weidwund (tödlich): verendet im Wundbett, Spieler an Anschuss + Wundbett → keine Strafe ✓; Jagdende vor Ablauf → Strafe nach Stand ✓ |
| t0 Rauchtest | Freie Jagd 90 s mit echter Spielschleife: 11 Stücke (Fuchs, Ricke, Kitz, Schmalreh, Rehbock, Überläufer), alle im Wald erschienen; echter Schuss → Rehbock „Lunge (im Knall)“; Story-Modus startet mit Jagdschein, Knoten „Magazine“ gesperrt bis Level 5 ✓; keine Fehler im Browser |

Bilder (lokal geprüft): u1_fernglas, u3_entdecken, u4_rudel_schmaltier, u7_daempfer_sichert, u8_magazin_ausruesten, u9_wundbett.

## Offene Punkte

- Ins echte Spiel erst nach OK: dann `saveNormalize` für `magazine`/`magazin` ergänzen (`SAVE_V` 6), `TL_NEWS`-Text eintragen, `testordner.sh` laufen lassen.
- Magazine haben kein eigenes 3D-Teil an der Waffe (nur Patronenzahl und Nachladezeit).
- Wundbett-Haltung ist eine einfache „niedergetan“-Pose (Körper abgesenkt, Läufe gebeugt), keine eigene Animation.
- Das Erscheinen außer Sicht: bei sehr weit offenen Flächen (Feldwiese) kommt das Wild oft von der Seite oder von hinten aus dem Wald – gewollt, kann aber etwas dauern.
- Auf dem iPad selbst noch nicht gespielt (nur Testbrowser); bitte Flüssigkeit mit großen Sauenrotten prüfen. Obergrenze steht in `WG.max` (24).

## Vorschlag „Was ist neu“

- Wild tritt jetzt aus dem Wald aus – nie mehr plötzlich mitten auf der Wiese.
- Größere, gemischte Rudel und Rotten: Alttiere mit Kälbern, Schmaltiere, Ricken mit Kitzen, Schmalrehe, Bachen mit Frischlingen und Überläufer.
- Neu: Schmaltier und Schmalreh – frei und gut für den Einstieg.
- Jungtier vor Muttertier: Eine führende Bache, Ricke oder ein führendes Alttier ist tabu, bis seine Jungen erlegt sind. Die Auswertung zeigt „führend / nicht führend“.
- Im Fernglas siehst du, ob ein Stück entspannt, aufmerksam oder flüchtig ist.
- Mit Schalldämpfer flüchtet das Wild nur ein Stück und sichert dann.
- Magazine: kurz, normal oder lang – im Waffenschrank kaufen und unter „Ausrüsten“ einsetzen.
- Nachsuche: Krankes Wild tut sich im Wald ins Wundbett nieder. Kontrolliere Anschuss und Wundbett innerhalb einer Spielstunde – dann gibt es keine Strafe.
- Im Waffenschrank: „Entdecken“ zeigt alle Ausrüstung zum Ansehen.
- Das Fernglas verdeckt nicht mehr die Waffe im Bild.
