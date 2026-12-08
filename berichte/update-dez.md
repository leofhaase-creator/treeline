# Bericht: Update Dezember 2026 (Branch `feature/update-dez`)

Stand: 07.12.2026 · Grundlage: `origin/entwicklung` (b65c8c7)

**Stand 08.12.:** Das Update liegt jetzt im Testordner https://leofhaase-creator.github.io/treeline/test/ (der Test-Kanal `test-update/` ist gelöscht). Siehe Abschnitt „Nachbesserung 08.12.“ am Ende.
Das echte Spiel (Hauptordner von `main`), `SAVE_V`, `SAVE_MIGR` und `TL_NEWS` sind unverändert.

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


---

# Nachbesserung 08.12.

Branch `feature/update-dez` → gemergt in `entwicklung` (95d6df8) → Testordner `test/` in `main`.
**Testen nur hier:** https://leofhaase-creator.github.io/treeline/test/ (Test-App „Treeline TEST“ bleibt erhalten).

- `main`-Commit: **9c0837d** (nur `test/js`, `test/index.html`, `test/shop.html`; `test-update/` gelöscht), danach Merge 21d78cb mit einem fremden `test-damwild`-Commit.
- **Rückweg:** `main` vor dieser Änderung war **101e479** (davor 53c1be2). Bei einem Fehler: `git revert 9c0837d` – das betrifft nur `test/` und `test-update/`, das echte Spiel war nie berührt.

## Was war wirklich so? (vorher geprüft)

Der Auftraggeber hat in `test/` getestet – dort lag das Update noch gar nicht (nur in `test-update/`). Darum sah er die Waffe im Fernglas und keine Gruppen. Im Code selbst war die Waffe schon ausgeblendet; trotzdem alles einzeln nachgeprüft (iPad 1180×820, Handy 844×390) und verbessert:

| # | Aufgabe | Befund | Umsetzung |
|---|---|---|---|
| 1 | Fernglas | 3D-Waffe + Arme waren schon weg; unten blieb aber die Waffen-Anzeige (Name, Patronen-Bild, Wechselknopf) – sieht aus wie „Waffe unten im Bild“ | Solange das Glas offen ist, ist auch diese Anzeige weg (Puls/Sichtbarkeit/Fleck bleiben). |
| 2 | Wald-Spawn | Erscheinen im Wald + außer Sicht stimmte; danach ging das Wild aber oft zu beliebigen Punkten, auch im Wald | Nach dem Erscheinen zieht die Gruppe zuerst ins Offene: Lichtung vor der Kanzel, sonst die nächste Wiese/Feld (`forestD < 0,3`). Prüfung: 10 Gruppen, alle im Wald und außer Sicht erschienen, 8 nach 2–3 Spielminuten im Offenen. |
| 3 | Entdecken | war ein Reiter im Laden | Großer Knopf „Entdecken“ (Lupe) neben der Überschrift „Waffenladen“. Nochmal tippen oder ein Reiter → zurück zum Laden. Kopfzeile etwas tiefer, damit das TEST-Schild nichts berührt. 0 Überlappungen auf iPad und Handy. |
| 4 | Gruppen | Gruppen erschienen; nach dem Schuss flüchtete aber jedes Stück in eine eigene Zufallsrichtung | Jede Gruppe wird gemerkt. Nach einem Schuss: alle gesunden Stücke flüchten in **dieselbe Richtung** (weg vom Schützen), verhoffen gemeinsam und finden danach wieder zum Leittier (ist es tot, übernimmt ein anderes erwachsenes Stück). Kranke Stücke gehen eigene Wege (Nachsuche). Geprüft in Freier Jagd und Story (nach Jagdschein): Rudel Alttier+Kalb ×2 + Schmaltiere, Ricke+Kitz+Schmalreh, Überläufer-Rotten erscheinen; Fluchtrichtung aller 6 Stücke gleich (0° Abweichung), nach 60 s wieder 5/5 beim Leittier. |
| 5 | Führend im Fernglas | stand nur in der Auswertung und indirekt in „NICHT FREI – …“ | Eigene Zeile in der Fernglas-Karte: **führend** (rot) / **nicht führend** (grün), sobald das Muttertier angesprochen ist. Kalb erlegt → „nicht führend“. |
| 6 | Zustand + Nervosität | nur 3 Zustände | Balken „Nervosität“ grün→gelb→rot mit Marke. Zustände: entspannt – äst/steht · ziehend · neugierig – äugt her · aufmerksam – sichert · beunruhigt – stampft (Rehwild: schreckt, mit Schreck-Laut) · flüchtig · krank (steht schlecht / flüchtig / hat sich niedergetan). Haltung: neugierig = Kopf hoch und zum Jäger, beunruhigt = Kopf hoch + Vorderlauf stampft alle 1,6 s, krank = Kopf tief. Handy quer: Karte links oben (die rechte Seite ist voller Knöpfe) – vorher lag sie über „Wegpunkt“ und „Glas“. |
| 7 | Dämpfer + Magazine | funktionieren | Keine Änderung. Dämpfer: Flucht 45–60 m, dann sichern, danach wieder ruhig; ohne Dämpfer ca. 220 m. Magazin lang .308: 5 → 7 Schuss, Nachladen 3,2 → 4,2 s. |
| 8 | Nachsuche ohne Punkte | Strafe war −15 Punkte nach 1 Spielstunde | Frist **10 echte Minuten** (Uhrzeit des Geräts, läuft auch bei Pause/Schlafen weiter). Versäumt: **−100 XP** (Story) und **−300 $** (beide Modi), 0 Punkte. Fehlabschuss führendes Muttertier: **−150 XP** statt −40 Punkte (Geldstrafe −300 $ wie bisher), beim Bergen dieses Stücks keine XP. |

Eigene Entscheidungen:
- XP-Werte: −100 XP für versäumte Nachsuche (etwa ein Alttier), −150 XP für führendes Muttertier (schwerer Fehler, etwa ein Hirsch). Werte in `NSU.strafeXp` und `WG.fehlXp`.
- XP-Abzug nie unter den Anfang des aktuellen Levels: kein Level-Verlust und keine schon ausgegebenen Forschungspunkte weg. Direkt nach einem Aufstieg kann der Abzug darum kleiner sein (die Meldung zeigt den echten Abzug).
- In der Freien Jagd gibt es keine XP → dort nur die Geldstrafe.
- Die Grund-Punkte im übrigen Spiel (`score`, „0 Punkte“ oben links, Punkte beim Bergen) sind nicht Teil dieser Erweiterung und unverändert.
- Die Prüfungen laufen jetzt gegen `test/` (statt `test-update/`) und lassen den Spielablauf schnell über die Spielfunktionen laufen (`sim` in `u.js`), weil der Testbrowser nur ca. 1/10 Echtzeit schafft.
- Aufgaben 5 und 6 sind ein gemeinsamer Commit (gleiche Stelle im Code).

## Geänderte Dateien (Nachbesserung)

- `js/wildgruppen.js` – Austreten ins Offene, Gruppen-Gedächtnis, gemeinsame Flucht/Verhoffen/Zusammenfinden, Karte (führend, Zustand, Nervosität), Haltung, Fehlabschuss → XP
- `js/nachsuche.js` – Frist 10 echte Minuten, Strafe XP + Geld statt Punkte
- `js/modi.js` – neue Funktion `TLPROG.xpAbzug` (nur abziehen)
- `js/player.js` – Körperklasse `glasAuf` (Waffen-Anzeige weg)
- `index.html` – CSS für `glasAuf` und Karten-Lage auf dem Handy (`max-height:520px`)
- `shop.html` – Knopf „Entdecken“ in der Kopfzeile, Reiter entfernt
- Prüfungen `werkzeuge/browsertests/update/`: `u.js` (test/, `sim`), `t1`, `t2`, `t3`, `t4_flucht`, `t5_t6_karte`, `t7`, `t8`, `t9`, `t9b_strafen`, `t0`
- `werkzeuge/testupdate.sh` bleibt liegen, wird aber nicht mehr gebraucht (kein Test-Kanal mehr).

## Neue Spielstand-Felder

Keine. `SAVE_V`, `SAVE_MIGR`, `TL_NEWS` unverändert. Der XP-Abzug ändert nur das bestehende Feld `xp` im Story-Stand.

## Neue globale Namen

`wgOffen`, `wgMitte`, `wgFluchtStart`, `wgFuehrer`, `wgNervos`, `wgZText`; `TLPROG.xpAbzug`; CSS-Klasse `glasAuf`; Element-IDs `entBtn` (Laden), `cFuehr`, `cNerv`; im Laden gekapselt: `lastShopTab`.
Neue Felder an Tieren: `wgG` (Gruppe), `wgOff`, `wgAus`, `wgFlieht`, `wgZ`, `wgSt`; `WG.gid`, `WG.offenMax`, `WG.fehlXp`; `NSU.frist`, `NSU.strafeXp`, `NSU.strafeUsd` (ersetzen `NSU.stunde`, `NSU.strafe`).
Neu gehängt an: `exitFor`, `bagIt`. Vorher gesucht: keine Kollisionen.

## Tests (Headless-Chrome, SwiftShader, Testordner `test/`)

| Test | Ergebnis |
|---|---|
| t1 Fernglas (1180×820 + 844×390) | Waffe/Arme ab halb angesetztem Glas weg, Waffen-Anzeige `none`, nach dem Absetzen wieder da ✓ (Bild n1) |
| t2 Wald + Austreten | 10 Gruppen in 240 Spielsekunden, 0 im Blick erschienen, 8 ins Offene ausgetreten; Rotwild-Rudel 7 Stück im Offenen ✓ (Bild n2) |
| t3 Entdecken | 0 Überlappungen (Zurück, Überschrift, Knopf 157×50, Kontostand, Reiter, TEST-Schild) auf beiden Größen; 27 Karten, 0 Kaufknöpfe; Umschalten hin/zurück ✓ (Bild n3) |
| t4 Gruppen + Flucht | Freie Jagd und Story: Gruppen erscheinen; Flucht aller Stücke in gleicher Richtung (0°), nach 60 s wieder beim Leittier ✓ |
| t5/t6 Karte | führend → nach Kalb nicht führend ✓; 7 Zustände mit passender Nervosität (0–100 %) ✓; Stampfen +1,1 rad, Kopf hoch ✓; Handy: Karte 12–208 px links oben, 0 Überlappungen ✓ (Bild n6) |
| t7 Dämpfer | 45–60 m, dann sichern ✓; ohne Dämpfer ~220 m ✓ |
| t8 Magazine | kaufen, einsetzen, 7 Schuss, Nachladen 4,16 s ✓ |
| t9 Nachsuche (Freie Jagd) | Wundbett, Aufstehen, Verenden ✓; nach 10 Min. ohne Kontrolle −300 $, 0 Punkte ✓; Jagdende vorher → Strafe nach Stand ✓ |
| t9b Strafen (Story) | nach 9 Min. noch keine Strafe, nach 10 Min. XP-Abzug + −300 $ ✓; Fehlabschuss Alttier: XP-Abzug, 0 Punkte, keine Bergungs-XP ✓; kein Level-Verlust ✓ |
| t0 Rauchtest | Freie Jagd mit echter Spielschleife + echter Schuss, Story-Start: keine Fehler ✓ (auch nach dem Kopieren nach `main` noch einmal gegen `main/test/` geprüft) |

## Offene Punkte

- Ins echte Spiel erst nach OK (dann wie oben: `saveNormalize` für Magazine, `TL_NEWS`).
- Bei großen Rudeln läuft die gemeinsame Flucht als Block in die gleiche Richtung; liegt dort Wasser/Inselrand, weichen alle gemeinsam bis ±1 Rad aus.
- Neugierig/beunruhigt hängen an der Wahrnehmung (`aware`); auf der Kanzel merkt das Wild weniger, darum sieht man dort meist entspannt/ziehend.
- Tagsüber erscheinen Sauen selten (Tageslauf-Gewichte, wie bisher) – Rotten sieht man vor allem abends/nachts.
- Der XP-Abzug ist durch die Level-Grenze manchmal klein; falls gewünscht, kann er auch Level kosten (dann aber ohne Forschungspunkte-Rückgabe).

## Vorschlag „Was ist neu“ (Ergänzung)

- Wild tritt aus dem Wald auf Wiese und Lichtung aus.
- Rudel und Rotten flüchten nach dem Schuss gemeinsam und finden danach wieder zusammen.
- Im Fernglas: „führend / nicht führend“, der Zustand des Stücks und ein Nervositäts-Balken.
- Neue Zustände: neugierig, beunruhigt (stampft oder schreckt), krank.
- „Entdecken“ ist jetzt ein eigener Knopf oben im Waffenschrank.
- Nachsuche: 10 Minuten Zeit für Anschuss und Wundbett – sonst −100 XP und −300 $.
- Führendes Muttertier erlegt: −150 XP und −300 $.
