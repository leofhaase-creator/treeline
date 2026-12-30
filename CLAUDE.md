# Treeline – Regeln (Stand: Release „Revier Haasenbrück“, 26.12.2026)

- Spiel „Treeline“: 3D-Jagdspiel im Browser (three.js r128 in `lib/`). Gespielt wird auf dem iPad im Querformat, Freunde spielen am Laptop.
- Antworten auf Deutsch, ohne Gendern, in einfacher Sprache – der Auftraggeber programmiert nicht selbst.
- GitHub Pages zeigt `main`. Der Hauptordner ist das **echte Spiel** (Anmeldung mit Mail, Spielstände auf Supabase), `test/` ist der **Testordner**.
- Gearbeitet wird nur auf `feature/…`-Branches, nie direkt auf `entwicklung` oder `main` (Ablauf und Ausnahmen: Abschnitt „Ablauf jedes Auftrags“ unten). Neue Stände kommen erst in den Testordner (`werkzeuge/testordner.sh`), erst nach dem OK des Auftraggebers ins echte Spiel.
- Den Rückweg-Commit (letzter `main`-Stand vor einem Release) immer im Bericht notieren. Bei einem gemeldeten Fehler: `git revert` zurück auf diesen Stand.
- **Keine Abkürzungen im echten Spiel:** Test-Menü, +XP, Forschung freischalten, Testgeld, Start ohne Anmeldung gibt es nur im Testordner. Dafür liegen sie in `werkzeuge/testordner/` (`testhilfen.js`, `testladen.js`) und werden nur von `testordner.sh` eingebaut – nie in `js/` oder `shop.html` schreiben.
- Spielstand: `js/save.js` mit `SAVE_V` (jetzt 14, Handy/Kleidung/Wildkameras) und `SAVE_MIGR`. Neue Felder → `SAVE_V` erhöhen + Migration + `saveNormalize`. Alte Stände (v1–v13) müssen immer vollständig ankommen; ein unlesbarer Stand wird gesichert (`saveKaputt`), nie gelöscht. Prüfen mit `node werkzeuge/browsertests/einbau/migration_v14.js js/save.js` (Nachfolger von v13; prüft alte Stände aller Modi).
- **Ein Konto, drei Modi** (`js/modusstand.js`): Revier, Freie Jagd und Story liegen in **einem** Konto-Stand. Oben liegt immer ein Insel-Modus, das Revier immer in `modusAblage.revier` (so reicht eine alte Fassung es unverändert durch). Zusammengeführt wird **je Modus** nach Änderungszeit `mt`; vor jedem Hochladen wird mit dem Server abgeglichen. Nie ohne Abgleich hochladen. Es speichert nur ein offener Tab (`treeline-tab`), weil sich die Modi Geräte-Schlüssel teilen; beim Abmelden auch die Insel-Schlüssel aus dem Revier heraus löschen (`DREI.geraetLeeren`). Alles, was bleiben soll, gehört in den Spielstand, nie nur in einen Geräte-Schlüssel. Prüfen mit `werkzeuge/browsertests/release_haasen/` (`konto.js b c d`, `zwei.js`, `angriffe.js`).
- Spielmodi: `js/modi.js` (Freie Jagd / Story, XP, Forschungsbaum), `js/storytut.js` (Jagdschein). Neue Ladenartikel brauchen `buyBtnL(LOCK(…))` in `shop.html` und einen Knoten im Forschungsbaum, sonst sind sie im Story-Modus sofort kaufbar.
- Vor neuen globalen Namen im Code suchen (Kollisionen gab es schon). Neue Oberflächen im Milchglas-Stil (dunkel, halbdurchsichtig, dünner Rand).
- CSS: `display=''` fällt auf `display:none` aus dem Stylesheet zurück → immer `flex`/`grid`/`block` ausdrücklich setzen.
- Prüfen im Testbrowser: `werkzeuge/prep_play.sh`, `python3 -m http.server` in `/tmp/play`, Ersatz-Server `werkzeuge/ersatz_server.py` (PostgreSQL mit `supabase/*.sql`), Playwright + Chrome mit `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Der Testbrowser ist sehr langsam: auf Zustände warten, Klicks per `element.click()`, Zeitabläufe direkt über Funktionen prüfen. Jeden Schritt mit Bildern prüfen, bevor der Auftraggeber ihn bekommt. Beispiele: `werkzeuge/browsertests/release/`.
- Am Ende jedes Auftrags: Bericht in `berichte/<name>.md`, auf dem Feature-Branch mit committet (was gebaut, geänderte Dateien, neue Spielstand-Felder, neue globale Namen, Tests, offene Punkte, Vorschlag „Was ist neu“).
- **Landkarte pflegen:** Wer eine Datei anlegt, löscht, umbenennt oder ihre Aufgabe ändert, aktualisiert den Abschnitt „Landkarte“ (unten) im selben Commit.

## Landkarte
Stand 26.12.2026. Alles im Hauptordner = echtes Spiel. Kein Build-Schritt: `index.html` (alles CSS + ein Skript-Block) lädt `lib/` und `js/` der Reihe nach per `<script>`; alle Dateien teilen sich die globalen Namen (Reihenfolge in `index.html` zählt). `test/js/` ist eine **erzeugte Kopie** von `js/` (`testordner.sh`) – nie von Hand ändern.

**Seiten, Ordner:** `index.html` Spiel · `shop.html` Waffenladen/Forschung (eigenes Skript, lädt nur shopobj, zielfernrohr, shop3d, optik, magazine) · `lab.html` Gangart-Labor (nur `js/lab.js`) · `netz.html` Netz-Check · `datenschutz.html` · `manifest.webmanifest` + `img/` Homescreen-App · `lib/` three.js r128, GLTFLoader, SkeletonUtils · `models/` Modelle (`*.b64.txt` = ins Skript geladene GLB, `gun_*.json` Waffen, `shop/`, `trophaeen/`, `bauen/`, `kirrung/`, `damwild_scan/`, `gras2*`) · `supabase/` SQL · `models/lodge/`, `models/gebaeude/` große Dateien für Lodge und Gebäude (werden erst in der Nähe geladen) · `werkzeuge/` Skripte und Browsertests · `berichte/` Berichte · `test/` Testordner und Prüfseiten.

**js/ – Grundlagen und Spielschleife**
- world.js – Grundwerkzeuge, Waffen-Daten, `deckTex` (weiche Leinwand-Bilder für Safari: Farbe und Deckkraft getrennt; für jedes neue Bild mit weichem Rand benutzen) – `$ R RI clamp G WEAPONS W() deckTex`
- shopgame.js – Laden↔Spiel, Ausrüstung, Geld im Browser – `SH shopLoad shopSave SHOP_KEY ammoEff`
- player.js – Spielzustand, Ton, Schuss, Kamera – `PL yaw dayT report initAudio`
- ui.js – HUD, Munition, Kompass, Hauptschleife `loop()` – `renderHud msg loop AMMO_MM`
- hud2.js – Ladebild, neue HUD-Anordnung, Karte, Reisen – `HUD2 TRAVEL travel`
- bildschutz.js – die 3D-Welt darf nie schwarz bleiben: verlorene Grafik abfangen (Hinweis, Stand sichern, alles neu backen über `REVIER.WELTB.neuBacken`, nach 3 s ohne Grafik einmal selbst neu laden und am selben Ort weiter), Renderziel und Kamera vor jedem Bild prüfen, Fehlerbericht; lädt vor `grafikauto.js`. **Wer in ein Renderziel zeichnet, stellt es mit `try/finally` zurück; neu selbst gebackene Bilder gehören in `neuBacken`** – `BILDSCHUTZ`
- steuerung.js – Einstellungen mit Reitern, Steuerung anpassen – `STEU`
- desktop.js – Laptop: Tastatur und Maus – `PC pcLike pcOn`
- schusswarm.js – wärmt Schweiß-Shader und -Texturen vor dem ersten Schuss auf (kein Ruckeln) – `SCHWARM`
- grafikauto.js – Grafik „Automatisch“ (Standard, `cfg.gfx2`): 8 Stufen (Bildschärfe, Schatten, Gras, Bodenbewuchs), misst laufend, begrenzt notfalls auf 30 Bilder, zeichnet die 3D-Welt hinter Karte/Einstellungen/Laden nur selten; letzte Stufe je Gerät im Schlüssel `treeline-gauto`; **muss als letztes Skript laden** (umschließt `loop`) – `GAUTO`
- aktionen.js – Knopf-Reihe (Einsteigen, Abladen …) – `REIHE reiheZeigen waehle`
- stance.js – Liegend-Anschlag – `setProne proneAllowed`
- lampe.js – Taschenlampe – `LAMP lampToggle`
- thermal.js – Wärmebild (nur Wild ist warm, Wärme je Körperteil aus den Knochen, normal Unsichtbares bleibt unsichtbar), Nachtjagd, Uhr-Einstellung – `THERM thermSetup setClock`
- zweitwaffe.js – zwei Waffen, Wechsel – `SWP swpToggle`
- arms.js – Arme am Gewehr – `ARMS armsBuild`
- zielfernrohr.js / shopobj.js / shop3d.js / optik.js / magazine.js – Optik- und Waffenmodelle, Laden-Fenster, Magazine – `ZF SHOPOBJ SHOP3D OPTIK MAGZ`

**js/ – Spielstand, Konto, Modi**
- save.js – Spielstand lokal + Server, Migrationen – `SAVE_V` (jetzt **14**), `SAVE_MIGR SAVE saveCollect saveNormalize`
- konto.js – Anmeldung Mail + Passwort (Supabase Auth) – `KONTO kontoRpc kontoAuth`
- login.js – Anmelde-Fenster, Spielercode + PIN, „Was ist neu“ – `TL_NEWS TL_VERSION tlShow`
- modi.js – Freie Jagd / Story, XP, Forschungsbaum – `TLMODUS TLPROG`
- storytut.js – Jagdschein-Tutorial (Story) – `STUT STUT_STEPS`
- tutorial.js – Tutorial beim ersten Ansitz – `TUT TUT_STEPS`

**js/ – Welt, Insel, Zeit**
- island.js – Insel, Lodge (mit Trophäenwand und Schild „Trophäen ansehen“), Kanzeln, Wegpunkte, große Karte, Schlafen (1 Monat 100 $ mit Aufwachzeit / 1 Jahr 1000 $, Warnung vor verderbendem Wildbret); `FARBKARTE(cv,o)` zeichnet die große Karte samt Bedienung in ein anderes Fenster (Lieferort im Handy, Teleport im Test) – `LODGE WP isleSetup openSleep sleepGo SLEEP_COST sleepZeiten FARBKARTE`
- islandforest.js – Bäume, Büsche, Gras auf der Insel (nur Sichtbares) – `ISF isfUpdate`
- forest.js – Waldboden, Relief, Steine – `FOREST buildForestGround`
- gras2.js – Gras-Büschel aus `models/gras2.bin` – `GRAS2`
- hochsitzscan.js – Hochsitz aus Foto-Scan – `HSK HS hsPlace`
- tageslauf.js – Uhr, Tag/Nacht auf der Insel – `TD tdNewDay`
- jahreslauf.js – Monat/Jahr, Umgebung je Jahreszeit – `JL`
- jahreszeit_werte.js – gemeinsame Werte-Tabelle je Monat (Farben, Fell, Geweih) – `JZW`
- jagdzeiten.js – Jagdzeiten je Art und Monat – `JZ`
- marken.js – Marken im Fernglas (Knopf „Markieren“, Taste H), Namen, Liste „Meine Marken“ in den Einstellungen, Spielstand-Feld `marken`; seit Release 20.12.2026 auch im echten Spiel (`BEN`): Knopf „Benennen“ mit Vorschlag „Tierart + Nummer“, Spielstand-Feld `benannt` (benannte Stücke bleiben im Bestand, siehe `wildbestand.js`) – `MARKE`
- range.js – Schießstand (Revier, Scheibe, Einschießen) – `RG isStand`
- schiessstand.js – freies Üben am Schießstand, Fuchs-Scheibe – `RANGE_FREE rfEnter`
- vehicle.js – Quad, Carry, Truck; Fahrzeuglicht (nur das gefahrene Fahrzeug, im Dunkeln nach `JL.SONNE` von selbst an, ein Licht ohne Schatten, ab dem Ladebild in der Szene, Lampen je Fahrzeug in `FZLICHT.LAMPEN`) – `FZT FZ fzMake FZLICHT`
- bauen.js – Holz, Hochsitze bauen – `BAU`
- kirrung.js – Futter, Kirrungen, Salzlecke – `KIRRUNG`

**js/ – Wild und Jagd**
- animals.js – Wild-Körper aus Formen, Tierliste, Update – `BODY KINDS GROUPS updateAnimals`
- glbassets.js – GLB-Modelle Rot-/Schwarzwild, Pflanzen – `GLBA loadGLBAssets`
- boar3d.js – Schwarzwild-Modelle mit Skelett – `BOARM`
- damwild.js – Damwild aus Rotwild-Modell (Fell, Geweih ansetzen) – `DAM`
- damwild_spiel.js – Damwild im Spiel (Arten, Rudel, Stufen) – `DAMSPIEL`
- gangarten.js – Gangarten gehend/laufend/flüchtend – `GANG gangArt`
- gehen.js – Schritt-Bewegung aus dem Reh-Video – `GEHV`
- geweihfell.js – Geweih und Fell nach Monat – `GWF`
- wildbestand.js – fester Wildbestand (jedes Stück eigenes Tier), Sterne-Schätzung (`WB.sterne`) und Hege-Vererbung (Junge erben von Muttertier und überlebenden Männchen ab 2 Jahren); Schutz benannter Stücke (`WB.setSchutz`: kein Sterben, nur Schuss oder Höchstalter der Art + `BENANNT_PLUS` = 4 Jahre; `WB.einfuegen` setzt ein benanntes Stück nach Neufüllen/Laden wieder ein) – `WB`
- wildgruppen.js – Wild erscheint, zieht, Rudel – `WG`
- wildlichtung.js – mehr Wild auf Lichtungen vor Kanzeln – `WLICHT`
- hauptansicht.js – Auswertung: orangener Knopf „Haupt ansehen“ unten rechts vor „Zurück“ (Kamera fliegt an Kopf und Geweih) – `HAUPT`
- muskeln_innen.js – Schussanalyse: Muskeln bleiben im Körper (Eckpunkte außerhalb der Trefferzonen werden zurückgesetzt), Knochen und Organe bleiben hinter der Haut (`MUSI.haut/innenHaut`); bei „Fell: an“ zeigt `anatomie.js` `review` nichts Inneres – `MUSI`
- health.js – Gesundheit, Anschuss, Schweiß-Zeichen – `hpHit updateHealth ANSCHUSS`
- blood.js – Blut: Flecken, Spritzer, Fährte – `BLOOD_FX addDecal`
- review.js – Shot-Review (Treffer am durchsichtigen Stück) – `recordShot revScene`
- anatomie.js – Organe, Knochen, Geschossweg – `ANA`
- nachsuche.js – Nachsuche mit Wundbett – `NSU`
- wildkammer.js – Bergen, Wildkammer, Zerwirken; Aufbrechen ist Pflicht vor Ansehen/Aufnehmen/Verkaufen (`WK.mussAuf`, `wkPflicht`, Hinweis `wkHinweis`; Fuchs und schon aufgenommene Stücke ausgenommen); `WK.verdirbt` = was beim Schlafen verdirbt – `WK`
- hirschtrophaeen.js – Hirsch-, Damhirsch- und Rehbock-Trophäen (Stufe, Auslage, CIC-Wertung, präparieren). Brett-Schädel ohne Löcher; Schädel liegt flach, nur das Geweih steht im Winkel zur Wand (Aufbau in `trophaeenbrett.js`); **das Geweih wird nie verbogen** (derselbe Körper wie am lebenden Tier). Aufbau auf dem Eichenschild in `trophaeenbrett.js`. Lodge-Wand = **ein** Hirsch (Rot-/Damhirsch mit den meisten CIC-Punkten, sonst leer). Trophäen-Ansicht als eigene Funktion `HT.ansicht({liste,start,zurueck,text})` (nicht an die Wand gekoppelt, auch für ein späteres Trophäenhaus) – `HT`
- trophaeenbrett.js – Trophäe wie im Foto: Eichenschild (Schildform, Kante abgeschrägt), Schädel flach auf dem Brett (Rückseite plan, wie im Scan), Geweih unverbogen aus `RWS.paar`/`RSC.paar`/`DSS` im Winkel zur Wand (30°, `?neigung=`; nur das Geweih wird gedreht und verschoben), jede Rose bekommt einen eigenen Rosenstock am Schädel (`rosenstock()`), Rosen als Perlenring, nichts in der Wand – `TBR`
- rotwildscan.js – Rothirsch-Scan-Geweihe je Stufe (schwach/mittel/stark, Kopf-Anpassung, Brett) – `RWS`; Dateien `models/trophaeen/rotwild_stufen/`
- rehbockstufen.js – Rehbock-Regeln ohne 3D: Stufe, Erbanlage, Masse, CIC – `RBS`
- rehbockscan.js – Rehbock-Scan-Gehörne (Spießer … alter Bock, Kopf-Anpassung, Brett, Einbau in `makeGLBAnimal`) – `RSC`; Dateien `models/trophaeen/rehbock_stufen/`
- geweihwuchs.js – Bast-Wachstum (Abwurf → Wachstum → Bast → Fegen → gefegt) für alle Geweihe, ohne Skalieren – `GWW`
- damwild_scanschaufel.js – Damhirsch-Schaufeln aus Scan (`models/trophaeen/damhirsch_schaufeln.bin`) – `DSS`
- damwild_trophaeen.js / damwild_schaufel.js / trophaeen.js – von `index.html`, `shop.html`, `lab.html`, `netz.html` **nicht geladen**, aber noch gebraucht von Prüfseiten in `test/` (`test/trophaeen.html`, `test/hirsch_scan.html` laden `trophaeen.js`; `test/damwild_stufen.html` lädt alle drei) – `DTRO DSCH TRO`. Nicht löschen, solange diese Seiten bleiben: `testordner.sh` kopiert `js/*.js` nach `test/js/`.
- lab.js – nur für `lab.html` – `LAB_KINDS GAIT_UI`

- **Nur Test** (`werkzeuge/testordner/`, `testordner.sh` baut sie ein, nie in `js/`): `testhilfen.js` (Start ohne Anmeldung, 100.000 $, Knopf „Test“ mit Testmenü: Zeit und Wetter, Wild herbeiholen, Teleportieren, Baupläne gratis, Geld und Level, Leistung und Fehler; neue Test-Knöpfe in einen dieser Bereiche, Ruckler-/Leistungs-Knöpfe nach `#tlmLeistung`. Gratis-Pläne: `tFreiEinbau()` aus `testende.js`, beim Speichern/Laden sieht das Spiel nur Gekauftes), `testende.js` (Speicher ohne Konto, lädt ganz zum Schluss), `trophaeenraum.js` (`TRR.open()`), `hegetest.js` (`HEGE.…`), `ruckler.js`, `leistung_messen.js` und `lodge_material.js` (werden an Markierungen in die Testkopie eingesetzt), `testladen.js`, Seiten `seiten/`, vier Laden-Vorschläge in `test/laden/`.
- **Wind** (Insel und Revier): `js/wind.js` – Hauptrichtung je Spieltag, gleitet alle 10–15 Minuten höchstens 25° darum, Sitze meist mit gutem Wind, Kompass an beiden Karten, Spielstand-Feld `wind` – `WIND`. Kompass, Windpfeil und Witterung nutzen nur `windDir`.
- **Konto und Modi:** `js/modusstand.js` (lädt **ganz zum Schluss**) – ein Konto-Stand für drei Modi, Abgleich je Modus, Sicherungen `treeline-revier:`, `treeline-sync:`, `treeline-gesendet:`, Größe unter der Server-Grenze – `DREI`.
- **Wild-Haltung:** `js/haltung/` – `haltung.js` (liegen, umfallen, Ruhe), `haltung_haken.js` (Spreizhaken, pendeln, `masse`), `haltung_zustand.js` (aufgebrochen, Wildbret; am Haken die neuen Knochen aus `aufbruch_roentgen.js`), `haltung_spiel.js` (Einbau: `knockDown`, Ablegen, Fahrzeuge, Haken) – `HALTUNG`; Anschluss in `js/` ist nur die Abfrage `a.haltung`. Prüfseite: `werkzeuge/testordner/haltung/seite/` (von Hand nach `test/haltung/` kopiert), Prüfung `werkzeuge/testordner/haltung/pruefung/pruefen.js`.
- **Aufbrechen (Insel und Revier):** `js/aufbrechen/` – neue Organe und Knochen (Anzeige, aus den Formen in `ANA` abgeleitet), Aufbrechen in sieben Schritten mit Händen und Messer – `AUFBRUCH`. `aufbruch_teile/organe/knochen/haende/bauch.js` und `aufbruch.js` = Grundlage, `aufbruch_spiel.js` = Einbau (ersetzt `wkAufbrechen`, Ablauf „von allein“, Vorbauen, niedergetretenes Gras; Haufen liegen in `WK.aufbr`). Testseite in `werkzeuge/testordner/aufbrechen/`: `index.html`, `seite.js`, `vorher.js` → `test/aufbrechen/` (von Hand kopiert), Prüfungen dort in `pruefung/`. `aufbruch_roentgen.js` = Röntgen-Ansicht (Auswertung): tauscht nur in der gezeigten Kopie die alten Formen gegen die neuen; am Stück selbst bleiben die alten (Trefferberechnung). Prüfung `werkzeuge/testordner/aufbrechen/pruefung/roentgen.js`.
- **Begehbare Gebäude (Insel und Revier):** `js/haus_basis.js` – `HAUSBASIS({bereit})` wird genau einmal aufgerufen und liefert das Objekt für alle Häuser: Laden erst in der Nähe, Laufen und Wände, Licht, Waffe weg, Fenster `#rvFen`, Knöpfe (`window.REVIER_AKT`), Jagdhütte mit allen Stellen und Trophäenwand. Nutzer: `revier/revier_haus.js` und `insel_haus.js`.
- **Insel:** `js/insel_haus.js` – neue Jagdhütte statt der alten Lodge, neues Schlachthaus (Modell „eigenes“, Haken und Kühlhaus weiter aus `js/wildkammer.js`), Futter-Schuppen und Schleppdach, Texte „Lodge“ → „Jagdhütte“ – `INSELHAUS`.
- **Schneefall:** `js/schneefrei.js` – Höhenkarten der Dächer, keine Flocken darunter; neue Gebäude tragen sich in `SCHNEEFREI.quellen` ein – `SCHNEEFREI`.
- **Monate statt Tage:** `js/monate.js` – ersetzt in Meldungen und Fenstern „Spieltage/Tage“ durch „Monate“ (1 Spieltag = 1 Monat); neue Fenster in die Liste oben eintragen – `MONATE`.
- **Anschüsse verschwinden:** `js/spurenalter.js` – Anschuss-Flecken, Kartenzeichen und Wundbetten: nach 1 Monat blass, nach 2 weg; offene Nachsuche bleibt (auch beim Schlafen), im Tutorial verschwindet nichts; ersetzt `spurAltern` aus `blood.js` – `SPURALTER`.
- **Präparieren:** `js/praeparieren.js` – Knopf in der Auswertung für alle Wildarten ohne eigene Trophäe, Spielstand-Feld `praeparate`; `alle()` liest die präparierten Stücke aller drei Modi (nur lesen) – `PRAEPARATE`.
- **Ruckler aufzeichnen:** **nur Test** (`werkzeuge/testordner/ruckler.js`): zwei Knöpfe im Test-Menü („Ruckler aufzeichnen“, „Ergebnis kopieren“): jedes Bild über 50 ms mit Uhrzeit, Ort, Grafikstufe und was lief, dazu Bilder je Sekunde pro Minute; das letzte Ergebnis bleibt, bis die neue Aufzeichnung eine Minute hat – `RUCKLER`.
- **Namen der Hochsitze und Karte (Insel und Revier):** `js/sitznamen.js` – Fenster „Wie soll dieser Hochsitz heißen?“ beim ersten Betreten, Umbenennen über die große Karte, zeichnet alle Sitze auf beide Karten und die Reviertafel; Spielstand-Feld `sitznamen` = `{Kennung: Name}` (darf fehlen, liegt im Stand und ist so je Modus getrennt; keine Änderung an `SAVE_V`). `ISLE.kanz[].name` wird dabei auf den eigenen Namen gesetzt (`name0` = alter). Abfragen in `js/`: `island.js` (beide Karten), `hochsitzscan.js`, `marken.js` `ort()`, `kirrung.js`, dazu `BAU.nameVon/gruss` – `SITZNAME`. Neue Stellen mit Sitznamen: nur als Text einsetzen, nie als HTML.
- **Moduswahl:** `js/moduswahl.js` – drei Modi (Revier Haasenbrück, Freie Jagd, Story), Knopf „Modus“ und Einstellungen, wechselt zwischen der Startseite und `?revier=1` (`?modus=frei|story`); im echten Spiel kommt die Wahl nach der Anmeldung bei jedem Öffnen; dazu Handy-CSS für Urkunde und Trage-Leiste – `MODUSWAHL`.
- Prüfungen zum Auftrag „Wandpräparate und Ruckler“: `werkzeuge/browsertests/wandpraeparate/` (`lodge.js` echte Lodge alt/neu, `lose_teile.py`, `perf.js` Rechenzeit, `aufwand.js` Grafik je Stufe, `auto_test.js` Grafik „Automatisch“ ohne Browser, `zeitraffer.js`).
- Prüfungen zum Auftrag „Haasenbrück“: `werkzeuge/browsertests/haasen/` (Start wie in `../revier/LIESMICH.md`). Prüfungen zum Auftrag „Finale Verbesserungen“ (Röntgen, Lodge, Anschüsse, Sichtweite, ganzer Ablauf): `werkzeuge/browsertests/final/`.
- Prüfungen zum Auftrag „Weihnachts-Update“ (Nebel, Wärmebild, Karte, Wald, Wild, Lodge, Modi, Messstrecke): `werkzeuge/browsertests/weihnachten/` (`LIESMICH.md` dort).
- **Revier Haasenbrück** – dritter Modus, Seite `?revier=1` (nur nach der Anmeldung; Übergabe per `sessionStorage treeline-weiter`). Liegt in `js/revier/`. `start.js` lädt als erstes Skript (auch im Laden), setzt `TL_REVIER`, lenkt Geräte-Schlüssel auf `tlr:` um und stellt `TL_BOOT` bereit; ein globaler Name `REVIER` (dazu nur `window.REVIER_BAU`, `TL_REVIER`, `TL_PRAEFIX`). `isIsle()` bleibt wahr; `ISLE`, `ISL`, `heightAt`, `forestD` und `buildIsland` werden durch das Revier ersetzt, damit Hütte, Fahrzeuge, Bauen, Kirrung und Uhr ohne Kopie weiterlaufen. Nie in `js/`.
  - `revier_preise.js` – alle Preise im Revier an einer Stelle (Flächen, Winde, Bauer, Flurschaden, Holz, Baumaterial, Baupläne); lädt vor `revier_daten.js`, auch im Laden (`REVIER_PREISE`).
  - `revier_daten.js` (1/8) – Landkarte Version 2: sieben Flächen (seit Revier 3 auch Gutsfelder `guts` und Moorfelder `moorfeld`) als Vielecke mit gemeinsamen Grenzlinien (`KANTEN`), Brunftwiese und Wechsel der Sauen (`BRUNFTWIESE`, `WECHSEL`), Feldfrüchte, Wege, Moor, Ort, Höhe, Wald, Plätze für Teil 2 (`PLAETZE`), Lichtungen und Schneisen (`LICHTUNGEN`, `SCHNEISEN`, `offen()`), schnelles 1-m-Raster (`REVIER.belag`, `flaeche`, `eigen`, `ackerAn`, `hoeheAn`).
  - `revier_sitze.js` – sechs fertige Hochsitze (je Fläche einer, Orte in `DEF`), nutzt Aufbaumen, Sitzen und Wild aus `js/bauen.js` über die feste Liste `BAU.fest` (nicht in `BAU.obj`, nicht im Feld `bauen`); weicht beim ersten Laden Eigenem aus, Ort dann fest in `revier.s` (darf fehlen); Schussfeld `lichten()`, einfache Form in der Ferne, fremde Fläche = nur schauen (`fremd()`) (`REVIER.SITZE`). `ISLE.kanz` nicht erweitern (Wald, Lichtungen, Tutorial hängen daran).
  - `revier_modelle.js` (2/8) – eigene 3D-Modelle: Häuser, Autos, Zäune, Laternen, Schilder, Reviertafel, Hütte (`REVIER.M`).
  - `revier_frucht.js` (3/8) – Mais, Weizen, Raps, Zuckerrüben, Stoppeln je Monat, Wildkräuter, Schilf, Gras, Birke; Wind und Umknicken im Shader; Erntemonate `ernte` (`REVIER.FRUCHT`).
  - `revier_welt.js` (4/8) – Kacheln laden/freigeben (Budget je Bild), Boden, Bäume, Felder in drei Entfernungsstufen, Moor mit Wasser und Nebel, Ort, Licht, Grenzpfähle, Schild am Lodge-Grundstück, Pfad der Sauen-Wechsel (`REVIER.WELTB`). Moornebel ist nur Dunst über `scene.fog` (Werte `NEBEL`), keine Flächen. `baumPlan` setzt die Bäume wie immer und nimmt danach mit `lichten()` die auf Lichtungen und Schneisen weg.
  - `revier_ferne.js` – Sichtweite und Gras: Halme und Büschel-Bilder auf festen Plätzen in drei Entfernungsstufen (je ein Zeichenaufruf), Werte je Stufe in `STUFEN`, gemeinsame Farbflecken für Boden und Gras, Büsche in der Ferne; `REVIER.FERNE.alt=true` zeigt die alte Darstellung. Lädt vor `revier_welt.js` (`REVIER.FERNE`).
  - `revier_grafik.js` – Einstellung „Sichtweite und Gras“ (Schlüssel `treeline-ferne`), Wächter für die Bildrate; „Darstellung: neu/alt“ und „Leistung messen“ nur im Test (`werkzeuge/testordner/leistung_messen.js`) (`REVIER.GRAFIK`). Prüfungen: `werkzeuge/browsertests/final/40…45`.
  - `revier_flur.js` (5/8) – Flurschaden: Reifenspuren (Raster 0,25 m je Feld), Speichern, Abrechnung bei der Ernte, Schulden (`REVIER.FLUR`).
  - `revier_spiel.js` (6/8) – Kaufen, Karte, fremdes Land (Waffe eingesteckt), Wildgruppen, Brunft (Rot- und Damwild), nächtlicher Zug der Sauen (`g.zug`), Kartenlinien für alle drei Karten (`linien`), Schuss- und Bauregeln, Spielstand-Feld `revier` (v:2; v:1 beginnt neu; `z:1` = Wild der neuen Flächen ist schon dazugekommen, `z:2` = dazu das zusätzliche Wild im Waldstück aus `waldWild()`); vor der Kanzel Waldlichtung begrenzen `VORN_MAX`, `VORN_ZIEL` und `austreten()` das Wild (`REVIER.SPIEL`).
  - `revier_moor.js` (7/8) – Moor: Pfosten zum Festmachen (überall einer in 35 m), Knüppeldamm, Einsinken und Festfahren, tiefe Spuren, Seilwinde (Modell und Bedienung), „Bauer rufen“ (30 echte Sekunden Wartezeit, bezahlt bei Ankunft); Werte als Konstanten oben; Spielstand `revier.m` (darf fehlen, `m.bauer` = bestellter Bauer), Winden in `ausruestung.extras` (`winde_quad` …), Verkauf im Laden-Skript von `shop.html` (`REVIER.MOOR`).
  - `revier_karte.js` (8/8) – Karte des Reviers: Luftbild aus den Weltdaten in Kacheln (5 Zoomstufen, über viele Bilder verteilt), kleine Karte, Ort des Spielers (Fahrzeug, Schlachthaus), Grenzen beim Verschieben (`REVIER.KARTENBILD`).
  - `revier_schilf.js` – Schilf im Moor: Dichte (`dicht`, `an`), Büschel in Entfernungsstufen, Umknicken, Farbe je Monat; hält Wege, Dämme und Wechsel frei (`REVIER.SCHILF`).
  - `revier_haus.js` – Holzschuppen, Futterlager, Parkplätze, geänderte Texte, Dächer auf der Karte; die Jagdhütte und alles zum Betreten kommt aus `../haus_basis.js` (`REVIER.HAUS`).
  - `revier_handel.js` – Metzger (75 %), Werkstoffhof Haasenbrück (Hof: Ware verladen; Pakete je Fahrt `CAP`: Carry 12, Truck 9, Quad 5), Schlachtreste, eigenes Schlachthaus (bauen, Haken, Kühlhaus, abreißen), Auszahlung alter Stände; Spielstand `revier.h` (darf fehlen) (`REVIER.HANDEL`). Steht ein alter Hochsitz auf dem Platz des Handels, zieht der Handel um (`ALTBAU` in `revier_daten.js`).
  - `revier_kasse.js` – Kasse im Büro des Werkstoffhofs, einzige Stelle zum Kaufen: Einkaufsliste, Holz, Baumaterial, Futter und Salz, Baupläne; Futter-Palette auf dem Hof; Futter im Trog beim neuen Spielstand. Neue Baustellen tragen sich in `REVIER.KASSE.baustellen` ein (`REVIER.KASSE`).
  - `revier_bauholz.js` – Holz der Hochsitze, Futterschalen, Salzlecken und Tröge wie an der Hütte (kein globaler Name).
  - `gebaeude.js` + `models/gebaeude/` – Gebäude-Modelle (Jagdhütte, Schuppen, Schlachthaus Stadt, eigenes Schlachthaus mit Baufortschritt, Baustoffhandel, Paletten), ein globaler Name `GEBAEUDE` in `gebaeude.js`. `daten/*.bin` und `texturen/*.jpg` sind **erzeugt** (`bau/*.py`, `bau/backen.c`) – nie von Hand ändern. Bau-Skripte, Ansichtsseite und Prüfungen: `werkzeuge/testordner/revier/gebaeude/` (`bau/`, `seite/` → `test/gebaeude/`, `pruefung/`). Schnittstelle: `berichte/gebaeude-modelle.md`.
  - `models/lodge/` – große Jagdlodge: `daten/` (Haus `haus.json`/`haus.bin`, Texturen, Präparate `stk/`, Fernansicht `fern.bin`) ist fertiges Material bzw. **erzeugt** – nie von Hand ändern. Haus samt Bett, Waffenschrank und Licht: `bau/geo.js` → `bau/bake.c` → `bau/pack.py` (im Material-Zweig `origin/material/jagdlodge`, Ordner `quelle/`, siehe `LIESMICH.md` dort), Fernansicht: `werkzeuge/testordner/revier/lodge/bau/fern.py`.
  - `werkzeuge/testordner/revier/lodge/bau/praep_haupt.py` – bearbeitet die Kopf-Schulter-Präparate in `models/lodge/daten/stk/` (lose Teile weg, Ansatzfläche mittig, runder Abschluss, Brettgröße `brett`); liest immer die Originale aus Git, deshalb beliebig oft ausführbar. Das Schild dazu baut `revier_praep.js` (`schild3d`, goldener Rahmen als Markierung; `hausSchild` blendet das eingebaute Schild aus).
  - `revier_parkplatz.js` – Kiesplatz an der Lodge: Stellplätze `STELL`, Kies mit Fahrspuren, Steine, Rundholzzaun, Holzstapel, Laterne, Hindernisse; lädt vor `revier_lodge.js` (`REVIER.PARKPLATZ`).
  - `revier_lodge.js` – Bau in vier Stufen (Vorderseite nach Norden zur Straße, `ry=π`), Material, Paletten, Betreten, Licht, Bett, Schrank, Schnellreise, Karte; zeichnet Wild hinter der Kamera nicht; `raum`: ab 21 m entfallen die Seitenflügel innen, ab 33 m auch die Halle; Waffenschrank im Kaminzimmer beim Bett; Spielstand `revier.lodge` (`p` Pläne, `m` Material, `f` fertige Stufen, `auf` Einrichtung) (`REVIER.LODGE`).
  - `revier_praep.js` – Einrichten der Lodge: 45 Plätze, Gruppen, Racks, Präparate (`REVIER.PRAEP`).
  - `revier_modus.js` – Level und Forschung im Revier (läuft immer wie der Story-Modus; Quad Lv 5, Knoten „Bauen“ Lv 5, Carry Lv 9, Truck Lv 12), Pflicht-Tutorial (Schritte aus `storytut.js` plus eigene), Anheben alter Stände auf Level 5; Spielstand `revier.modus` (`REVIER.MODUS`).
  - Anschluss in `js/`: `bauen.js` `gueltig()` (`window.REVIER_BAU`) und `aktionen.js` `kandidaten()` (`window.REVIER_AKT`). Prüfungen: `werkzeuge/browsertests/revier4/` (Gebäude, Metzger, Bauen, alter Stand, siehe `LIESMICH.md` dort), `werkzeuge/browsertests/revier3/` (sieben Flächen, Preise, Zug, Bauer, alter Stand, siehe `LIESMICH.md` dort), `werkzeuge/browsertests/revier2b/` (Hütte, Karte, Moor, Testknopf, Wildbestand), `werkzeuge/browsertests/revier2/` (Version 2, siehe `LIESMICH.md` dort), `werkzeuge/browsertests/revier/` (Testbrowser und Version 1; Stellen der alten Karte passen nicht mehr).
- Trophäen-Prüfungen (Wand, Brett, Geweih-Winkel, Ansicht): `werkzeuge/browsertests/trophaeen_schild/` (`wand_test.js`, `ansicht.js`, `blatt.py`) und `werkzeuge/browsertests/wild_trophaeen/` (Abstandsprüfung zur Wand), `werkzeuge/browsertests/geweih_trophaee/` (Bilder der Trophäe, Revier-gegen-Trophäe-Vergleich, Prüfseite `seite.js`).

**Wo kommt Neues hin?**
- Neue Tierart: eigene `js/<name>.js` (Muster `damwild_spiel.js`), Eintrag in `index.html` **nach** `animals.js` und `wildbestand.js`; Jagdzeit in `jagdzeiten.js`, Werte je Monat in `jahreszeit_werte.js`. Nie in `animals.js` hineinwuchern.
- Neues Spielsystem (wie Kirrung, Bauen): eigene `js/<name>.js`, ein Objekt als einziger globaler Name (z. B. `KIRRUNG`), Spielstand-Feld über `save.js`.
- Spielstand: nur über `save.js` (`SAVE_V` + `SAVE_MIGR` + `saveNormalize`); nie eigene `localStorage`-Schlüssel anlegen. Neue Felder gelten je Modus.
- Ladenartikel: `shop.html` (`buyBtnL(LOCK(…))`) + Knoten in `modi.js`; Modelle in `models/shop/`.
- Oberfläche (Fenster, Knöpfe): CSS steckt in `index.html`/`shop.html`, Milchglas-Stil; Knopf-Gruppen über `aktionen.js`.
- Texte „Was ist neu“: `login.js` (`TL_NEWS`, `TL_VERSION`).
- Test-Hilfen, Prüfseiten, Browsertests: nur `werkzeuge/` bzw. `test/`, nie in `js/`. Neue Prüfseite → `werkzeuge/testordner/seiten/`.
- Modelle: groß und selten gebraucht → `.glb`/`.bin` in `models/<thema>/` und per Fetch laden; `.b64.txt` nur, wenn das Modell sofort beim Start da sein muss.

- **Handy, Kleidung, Kreis-Knöpfe, Wildkameras (alle Modi):**
  - `js/kreise.js` – runde Knöpfe „Rucksack“ (Handy, Taschenlampe, Waffe wechseln, Zusätze über `KREIS.rucksack`), „Haltung“, „Locken“; PC-Tasten U, I, Q – `KREIS`.
  - `js/locken.js` – Lockrufe Reh, Rotwild, Damwild, Fuchs nach Monat, holt Stücke aus dem Bestand – `LOCKEN`.
  - `js/wetter.js` – Wind und Wetter für diesen und nächsten Monat, eine Quelle für Welt, Handy, Kleidung (Feld `wetter`) – `WETTER`.
  - `js/handy_start.js` (klein, immer geladen: Meldungen, Nachrichten, Feld `handy`) lädt bei Bedarf `js/handy/` (Handy, Karte, Apps) – `HANDY`.
  - `js/bestellung.js` – Bestellen mit 20 % Aufschlag, Palette im nächsten Monat (Feld `bestell`; Baumaterial nur im Revier) – `BESTELL`.
  - `js/kleidung.js` – Kleiderschrank (Hütte, Lodge; Höhe aus dem Boden des Hauses, `H.boedenHoehe`; Material, Farbton und Licht von den Möbeln im Haus), Tarnung/Leise/Wärme, Ärmel und Handschuhe, Fahrer auf Quad/Carry (Feld `kleidung`) – `KLEIDUNG`. Figur in `js/figur/` + `models/figur/`, wird erst bei Bedarf geladen (`FIGUR*`; `testordner.sh` kopiert die Modelle mit).
  - `js/wildkamera.js` – Wildkameras (Feld `wkam` = Ort, Richtung, Name; ohne Gurt, `messen()` setzt die Rückseite aus der Nähe genau an die Rinde, Messwerte werden nicht gespeichert; der Insel-Wald wird bei jedem Laden neu gewürfelt, deshalb hängt `anker()` die Kamera dort an den nächsten Stamm, gespeicherter Ort bleibt; Anzahl gekauft in `SH.wkam`; Bilder nur im Gerät, IndexedDB `treeline-wildkamera`): Hintergrund wird beim Aufhängen und je Monat aus der Nähe aufgenommen, eine Aufnahme zeichnet nur das Stück dazu – `WKAM`.
  - Prüfungen: `werkzeuge/browsertests/einbau/` (`richtung_1…3.txt` Steuerung, `revier.txt`, `leistung.txt`, `migration_v14.js`).

**Bekannte Baustellen (nur gelistet, nichts gelöscht)**
- Doppelte Kleinstwerkzeuge in vielen Dateien: `clamp`, `rng`, `lerp`, `vnoise`/`fbm`, `gunzip` (`gras2.js` und `damwild_scanschaufel.js`), `hash`. Jede Datei hat ihre eigene Fassung (Kollisionsgefahr, siehe oben).
- Zwei Trophäen-Welten: `trophaeen.js` (`TRO`, Reh/Rothirsch/Keiler, alt) und `hirschtrophaeen.js` (`HT`, Scan). `index.html` lädt nur `hirschtrophaeen.js`; `damwild_scanschaufel.js` fragt `DTRO` nur ab, wenn es da ist. Im Spiel werden sie nicht gebraucht; nur `test/trophaeen.html`, `test/hirsch_scan.html` und `test/damwild_stufen.html` hängen daran (Prüfung 15.12.2026, siehe `berichte/aufraeumen-klein.md`). Erst diese Prüfseiten abschalten, dann können die Dateien ins Archiv.
- Zwei Damhirsch-Geweihe: `damwild_schaufel.js` (`DSCH`, aus Formen im Code) und `damwild_scanschaufel.js` (`DSS`, Scan). Das Spiel nutzt nur den Scan; `DSCH`/`DTRO` hängen nur noch an `test/damwild_stufen.html`.
- Zwei Schießstand-Dateien: `range.js` (Revier) und `schiessstand.js` (Üben); zwei Tutorials: `tutorial.js` und `storytut.js`; zwei Gehen-Dateien: `gangarten.js` und `gehen.js`.
- Migrationstests liegen verstreut in `werkzeuge/browsertests/` (`release/`, `jahreszeiten/` mit `migration_v10.js`, `migration_v11.js` und `migration_v12.js`, `fahrzeuge/`, außerdem `bauen/`, `liste3/`, `kirrung3/`; Geweih-Prüfungen in `geweihe/`).
- Sehr große Dateien: `anatomie.js` (68 KB), `kirrung.js`, `bauen.js`, `island.js`, `storytut.js`, `modi.js`, `wildkammer.js` (alle 40–60 KB), `shop.html` (60 KB), `index.html` (42 KB, CSS + Skript in einer Datei). `player.js` (Spielzustand, Ton, Schuss) und `ui.js` (HUD, Schleife) sammeln vieles ohne klare Grenze.
- `models/*.b64.txt` (je 4–5 MB, zusammen ca. 39 MB) halten das Spiel beim ersten Laden schwer; `test/` wiegt ca. 100 MB (`gang-evolution` 75 MB, `models` 17 MB), `.git` ca. 176 MB.
- Alte Test-Kanäle, vermutlich entbehrlich (`test-damwild/` ist schon entfernt, siehe Archiv): `test/gehen_20.html`, `gehen_neu.html`, `gehen_ruhig.html`, `gehen_video.html`, `gang-evolution*`, `gang-stuecke*`, `damhirsch_scan*`, `hirsch_scan*`, `test/*.bin`, `lab.html` + `js/lab.js`, `werkzeuge/vendor/` (zweite Kopie von `lib/`).
- Ohne `'use strict'` (ältere Teile): `animals.js`, `player.js`, `ui.js`, `lampe.js`, `schiessstand.js`, `tageslauf.js`, `zweitwaffe.js`.

## Archiv
Entfernte Dateien und Seiten stehen hier, damit sie zurückgeholt werden können. Tags lassen sich in diesem Repo nicht pushen (403), deshalb gibt es Archiv-Branches. **Regel:** Vor jedem Aufräumen einen Archiv-Branch `archiv/<datum>-<branch>` anlegen (z. B. `archiv/2026-12-15-main`) und pushen. Archiv-Branches nie löschen oder ändern. **Das Aufräumen erst starten, wenn `git ls-remote origin archiv/<name>` den Branch zeigt** (sonst liegen die Dateien nur in der lokalen Sitzung). Den Commit-Hash zusätzlich im Bericht als zweiten Rückweg notieren. Wiederherstellen: `git checkout archiv/<name> -- <pfad>`.

**Aufräumen 15.12.2026 (klein)**
- `test-damwild/` (alter Test-Kanal: Seiten `index.html`, `schaufeln.html`, eigene Kopie von `js/` und `daten/`) – von `main` entfernt (Pull Request #3, `feature/aufraeumen-main`) und von `entwicklung` entfernt (Pull Request `feature/regeln-review`). Archiv-Branch `archiv/2026-12-15-main` = Commit `9d8678f`. Zurückholen: `git checkout archiv/2026-12-15-main -- test-damwild`. Gesichert auch in `archiv/2026-12-15-entwicklung` = Commit `4a290e4` (`git checkout archiv/2026-12-15-entwicklung -- test-damwild`). Achtung: `4a290e4` ist der Stand von `entwicklung` vor Pull Request #2, nicht der letzte Stand davor; `test-damwild/` ist dort identisch.
- Nicht entfernt: `js/trophaeen.js`, `js/damwild_trophaeen.js`, `js/damwild_schaufel.js` – sie werden von `test/trophaeen.html`, `test/hirsch_scan.html` und `test/damwild_stufen.html` geladen (siehe Baustellen).

## Ablauf jedes Auftrags
- **Aufträge (Neben-Chats, Claude Code):** Branch `feature/<name>`, am Ende ein Pull Request nach `entwicklung`. Nie selbst mergen, nie direkt in `entwicklung` oder `main` pushen.
- **Hauptchat:** übernimmt Aufträge nur durch Mergen der Pull Requests, nicht durch eigene Commits auf `entwicklung`.
- **Ausnahme Testordner:** `werkzeuge/testordner.sh` läuft nur nach dem Merge, aus einem frischen Checkout von `origin/entwicklung` (nie aus einem Feature-Branch). Es darf nur den Ordner `test/` (plus neue Modelldateien) nach `main` pushen. Wer: der Hauptchat, oder eine Claude-Code-Sitzung, wenn Leopold es ausdrücklich sagt. Das ist der einzige erlaubte direkte Push nach `main` (außer Archiv-Branches).
- **Ausnahme Release:** Erst wenn Leopold sagt „Update fertig, ins echte Spiel“, kommt `entwicklung` per Pull Request nach `main`.
- **Ausnahme Archiv-Branches:** Sie werden direkt gepusht (Abschnitt „Archiv“) und nie geändert oder gelöscht.
- **Bericht und Pull Request:** Der Bericht `berichte/<name>.md` wird auf dem Feature-Branch mit committet. Die Beschreibung des Pull Requests ist die Kurzfassung davon (was gebaut, geänderte Dateien, wie getestet, offene Punkte, Risiken). Den Rückweg-Commit nur im Bericht und in der Kurzfassung gleich angeben.
- **Prüfung:** Danach startet Leopold `/code-review`. Funde mit Schwere `important` werden auf demselben Branch behoben. `nit` und `pre_existing` werden nur aufgelistet; kleine Text-Fehler in der Doku werden direkt mit behoben.
- Bilder in Berichten als JPG, möglichst unter 150 KB pro Bild.
