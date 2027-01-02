# Treeline – Regeln (Stand 01.01.2027)

Was Treeline werden soll und was Vorrang hat, steht in `ZIEL.md`.

## Grundregeln
- Spiel „Treeline“: 3D-Jagdspiel im Browser (three.js r128 in `lib/`). Gespielt wird auf dem iPad im Querformat, Freunde spielen am Laptop.
- Antworten auf Deutsch, ohne Gendern, in einfacher Sprache – der Auftraggeber programmiert nicht selbst.
- GitHub Pages zeigt `main` unter https://treeline-jagd.de/ (Testordner: `/test/`); die Datei `CNAME` im Hauptordner nie löschen. Der Hauptordner ist das **echte Spiel** (Anmeldung mit Mail, Spielstände auf Supabase), `test/` ist der **Testordner**.
- Gearbeitet wird nur auf `feature/…`-Branches, nie direkt auf `entwicklung` oder `main` (Ablauf und Ausnahmen: Abschnitt „Ablauf jedes Auftrags“ unten). Neue Stände kommen erst in den Testordner (`werkzeuge/testordner.sh`), erst nach dem OK des Auftraggebers ins echte Spiel.
- Den Rückweg-Commit (letzter `main`-Stand vor einem Release) immer im Bericht notieren. Bei einem gemeldeten Fehler: `git revert` zurück auf diesen Stand.
- **Keine Abkürzungen im echten Spiel:** Test-Menü, +XP, Forschung freischalten, Testgeld, Start ohne Anmeldung gibt es nur im Testordner. Dafür liegen sie in `werkzeuge/testordner/` (`testhilfen.js`, `testladen.js`) und werden nur von `testordner.sh` eingebaut – nie in `js/` oder `shop.html` schreiben.
- Spielmodi: `js/modi.js` (Freie Jagd / Story, XP, Forschungsbaum), `js/storytut.js` (Jagdschein). Neue Ladenartikel brauchen `buyBtnL(LOCK(…))` in `shop.html` und einen Knoten im Forschungsbaum, sonst sind sie im Story-Modus sofort kaufbar.
- Vor neuen globalen Namen im Code suchen (Kollisionen gab es schon). Neue Oberflächen im Milchglas-Stil (dunkel, halbdurchsichtig, dünner Rand).
- CSS: `display=''` fällt auf `display:none` aus dem Stylesheet zurück → immer `flex`/`grid`/`block` ausdrücklich setzen.
- **Prüfen:** jeden Schritt mit Bildern im Testbrowser prüfen, bevor der Auftraggeber ihn bekommt. Wie: `doku/pruefen.md`.
- Am Ende jedes Auftrags: Bericht in `berichte/<name>.md`, auf dem Feature-Branch mit committet (was gebaut, geänderte Dateien, neue Spielstand-Felder, neue globale Namen, Tests, offene Punkte, Vorschlag „Was ist neu“).
- **Landkarte pflegen:** Wer eine Datei anlegt, löscht, umbenennt oder ihre Aufgabe ändert, aktualisiert die „Landkarte“ (unten) und die passende Datei in `doku/` im selben Commit.

## Spielstand und Konto
- Spielstand: `js/save.js` mit `SAVE_V` (jetzt 14, Handy/Kleidung/Wildkameras) und `SAVE_MIGR`. Neue Pflicht-Felder oder geänderte Bedeutung → `SAVE_V` erhöhen + Migration + `saveNormalize`. Ein Feld, das fehlen darf (`saveNormalize` kommt damit zurecht), braucht kein neues `SAVE_V`. Alte Stände (v1–v13) müssen immer vollständig ankommen; ein unlesbarer Stand wird gesichert (`saveKaputt`), nie gelöscht. Prüfen mit `node werkzeuge/browsertests/einbau/migration_v14.js js/save.js` (Nachfolger von v13; prüft alte Stände aller Modi).
- **Ein Konto, drei Modi** (`js/modusstand.js`): Revier, Freie Jagd und Story liegen in **einem** Konto-Stand. Oben liegt immer ein Insel-Modus, das Revier immer in `modusAblage.revier` (so reicht eine alte Fassung es unverändert durch). Zusammengeführt wird **je Modus** nach Änderungszeit `mt`; vor jedem Hochladen wird mit dem Server abgeglichen. Nie ohne Abgleich hochladen. Es speichert nur ein offener Tab (`treeline-tab`), weil sich die Modi Geräte-Schlüssel teilen; beim Abmelden auch die Insel-Schlüssel aus dem Revier heraus löschen (`DREI.geraetLeeren`). Prüfen mit `werkzeuge/browsertests/release_haasen/` (`konto.js b c d`, `zwei.js`, `angriffe.js`).
- Alles, was bleiben soll (vor allem Spielfortschritt), gehört in den Spielstand, nie nur in einen Geräte-Schlüssel. Eigene `localStorage`-Schlüssel (`treeline-…`) sind nur für Einstellungen und Anzeige des Geräts erlaubt.

## Ablauf jedes Auftrags
- **Aufträge (Neben-Chats, Claude Code):** Branch `feature/<name>`, am Ende ein Pull Request nach `entwicklung`. Nie selbst mergen, nie direkt in `entwicklung` oder `main` pushen.
- **Hauptchat** (der Chat, der Pull Requests mergt; nicht dasselbe wie der „Leiter“ unten): übernimmt Aufträge nur durch Mergen der Pull Requests, nicht durch eigene Commits auf `entwicklung`.
- **Ausnahme Testordner:** `werkzeuge/testordner.sh` läuft nach dem Merge aus einem frischen Checkout von `origin/entwicklung`. Aus einem Feature-Branch nur, wenn Leopold es im Auftrag ausdrücklich sagt. In beiden Fällen gilt: Der Stand muss alles enthalten, was schon in `test/` auf `main` liegt, sonst verschwindet es dort. Gepusht wird nach `main` nur der Ordner `test/` (plus neue Modelldateien). Wer: der Hauptchat, oder eine Claude-Code-Sitzung, wenn Leopold es ausdrücklich sagt. Das ist der einzige erlaubte direkte Push nach `main` (außer Archiv-Branches).
- **Ausnahme Release:** Erst wenn Leopold sagt „Update fertig, ins echte Spiel“, kommt `entwicklung` per Pull Request nach `main`.
- **Ausnahme Archiv-Branches:** Sie werden direkt gepusht (Abschnitt „Archiv“) und nie geändert oder gelöscht.
- **Bericht und Pull Request:** Der Bericht `berichte/<name>.md` wird auf dem Feature-Branch mit committet. Die Beschreibung des Pull Requests ist die Kurzfassung davon (was gebaut, geänderte Dateien, wie getestet, offene Punkte, Risiken). Den Rückweg-Commit nur im Bericht und in der Kurzfassung gleich angeben.
- **Prüfung:** Danach startet Leopold `/code-review`. Funde mit Schwere `important` werden auf demselben Branch behoben. `nit` und `pre_existing` werden nur aufgelistet; kleine Text-Fehler in der Doku werden direkt mit behoben.
- **Ausnahme Tafel:** Der Branch `tafel` (nur `tafel.json`) wird direkt gepusht, nie mit Force (Abschnitt „Tafel“).

## Team
Umschalter: `.claude/team-modus.md` enthält genau ein Wort. Zu Beginn jedes Auftrags lesen.
- `immer` = bei jedem Auftrag mindestens `bauer` und `pruefer`
- `gross` = Team nur bei großen Updates (neue Funktion, neues Modell, Änderung am Spielstand oder an mehreren Spielbereichen)
- `aus` = kein Team
- Schreibt Leopold „Team: immer“, „Team: groß“ oder „Team: aus“: Wert in der Datei auf `immer`, `gross` oder `aus` ändern, auf einem Feature-Branch committen und pushen, in einem Satz bestätigen. Dauerhaft für alle Sitzungen gilt er nach dem Merge.

Rollen in `.claude/agents/`: `bauer` (Code), `modellbauer` (3D), `jagd-experte` (echte Jagd, ändert nichts), `pruefer` (testet und benotet, ändert nichts).

- Der Haupt-Chat der Sitzung ist der **Leiter**, kein eigener Agent: liest `ZIEL.md`, teilt die Aufgabe auf, ruft nur die nötigen Rollen, entscheidet bei Streit.
- Zwei Agenten ändern nie gleichzeitig dieselbe Datei. Teile ohne gemeinsame Dateien laufen gleichzeitig.
- Unter Note 8 wird nachgebessert, höchstens zwei Runden. Danach die Restmängel melden.

## Tafel
Öffentliche Übersicht: https://treeline-jagd.de/tafel/ (Seite `tafel/`, Daten `tafel.json` auf dem Branch `tafel`).
- Jeder Auftrag trägt seine Karte ein: beim Start **In Arbeit** (`arbeit`), nach fertigem Test **Im Test** (`test`), nach der Veröffentlichung **Im Spiel** (`spiel`).
- Dazu `python3 werkzeuge/tafel.py <id> --spalte … --titel … --satz … --ort … --testen …`. Es holt den neuesten Stand, ändert nur die eine Karte, wiederholt bei Konflikt und nutzt nie Force.
- Die Seite ist öffentlich: nichts Privates (keine Mails, Namen von Spielern, Sitzungs-Links, Schlüssel, Server-Einzelheiten).

## Landkarte
Stand 01.01.2027. Alles im Hauptordner = echtes Spiel. Kein Build-Schritt: `index.html` (CSS + Skripte) lädt `lib/` und `js/` der Reihe nach per `<script>`, die Revier-Skripte nur bei `TL_REVIER`; alle Dateien teilen sich die globalen Namen (Reihenfolge zählt). `test/js/` ist eine **erzeugte Kopie** von `js/` (`testordner.sh`) – nie von Hand ändern.

**Einzelheiten:** `doku/module.md` (einzelne Dateien und Systeme) · `doku/revier.md` · `doku/pruefen.md` (Testbrowser, Prüfungen, Test-Hilfen) · `doku/baustellen.md` · `doku/archiv.md`

**Seiten, Ordner**
- `index.html` Spiel · `shop.html` Waffenladen/Forschung (eigenes Skript; lädt `revier/start.js`, `revier_preise.js`, shopobj, zielfernrohr, shop3d, optik, magazine)
- `lab.html` Gangart-Labor (world, animals, boar3d, glbassets, lab) · `netz.html` Netz-Check · `datenschutz.html` · `mails.html` · `ueber.html`, `robots.txt`, `sitemap.xml`, `CNAME` · `leopold-os/` (eigene Seite, nicht das Spiel) · `manifest.webmanifest` + `img/` Homescreen-App
- `lib/` three.js r128, GLTFLoader, SkeletonUtils · `supabase/` SQL
- `models/` Modelle (`*.b64.txt` = ins Skript geladene GLB, `gun_*.json` Waffen, `shop/`, `trophaeen/`, `bauen/`, `kirrung/`, `damwild_scan/`, `gras2*`; `lodge/`, `gebaeude/` groß, laden erst in der Nähe)
- `werkzeuge/` Skripte und Browsertests (`testordner.sh`, `testordner/` samt `app/`, `prep_play.sh`, `ersatz_server.py`, `tafel.py`, Modell- und Scan-Werkzeuge) · `berichte/` · `doku/` · `test/` Testordner und Prüfseiten (auch `test/kasse/`, `test/laden/`)
- `tafel/` Projekt-Tafel (`index.html`, `sw.js` hält die Seite für ohne Internet; Daten auf dem Branch `tafel`) · `.claude/` Rollen und Team-Umschalter · `ZIEL.md`

**js/ – Grundlagen und Spielschleife**
- world.js – Grundwerkzeuge, Waffen-Daten, `deckTex` (weiche Leinwand-Bilder für Safari: Farbe und Deckkraft getrennt; für jedes neue Bild mit weichem Rand benutzen) – `$ R RI clamp G WEAPONS W() deckTex`
- shopgame.js – Laden↔Spiel, Ausrüstung, Geld im Browser – `SH shopLoad shopSave SHOP_KEY ammoEff`
- player.js – Spielzustand, Ton, Schuss, Kamera – `PL yaw dayT report initAudio`
- ui.js – HUD, Munition, Kompass, Hauptschleife `loop()` – `renderHud msg loop AMMO_MM`
- hud2.js – Ladebild, neue HUD-Anordnung, Karte, Reisen – `HUD2 TRAVEL travel`
- bildschutz.js – die 3D-Welt darf nie schwarz bleiben; lädt vor `grafikauto.js`. **Wer in ein Renderziel zeichnet, stellt es mit `try/finally` zurück; neu selbst gebackene Bilder gehören in `neuBacken`** – `BILDSCHUTZ`
- steuerung.js – Einstellungen mit Reitern, Steuerung anpassen – `STEU`
- desktop.js – Laptop: Tastatur und Maus – `PC pcLike pcOn`
- schusswarm.js – wärmt Schweiß-Shader und -Texturen vor dem ersten Schuss auf (kein Ruckeln) – `SCHWARM`
- grafikauto.js – Grafik „Automatisch“, 8 Stufen; lädt nach allen Skripten, die `loop` umschließen – `GAUTO`
- aktionen.js – Knopf-Reihe (Einsteigen, Abladen …) – `REIHE reiheZeigen waehle`
- stance.js – Liegend-Anschlag – `setProne proneAllowed`
- lampe.js – Taschenlampe – `LAMP lampToggle`
- thermal.js – Wärmebild, Nachtjagd, Uhr-Einstellung – `THERM thermSetup setClock`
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
- island.js – Insel, Lodge, Kanzeln, Wegpunkte, große Karte (auch in anderen Fenstern), Schlafen – `LODGE WP isleSetup openSleep sleepGo SLEEP_COST sleepZeiten FARBKARTE`
- islandforest.js – Bäume, Büsche, Gras auf der Insel (nur Sichtbares) – `ISF isfUpdate`
- forest.js – Waldboden, Relief, Steine – `FOREST buildForestGround`
- gras2.js – Gras-Büschel aus `models/gras2.bin` – `GRAS2`
- hochsitzscan.js – Hochsitz aus Foto-Scan – `HSK HS hsPlace`
- tageslauf.js – Uhr, Tag/Nacht auf der Insel – `TD tdNewDay`
- jahreslauf.js – Monat/Jahr, Umgebung je Jahreszeit – `JL`
- jahreszeit_werte.js – gemeinsame Werte-Tabelle je Monat (Farben, Fell, Geweih) – `JZW`
- jagdzeiten.js – Jagdzeiten je Art und Monat – `JZ`
- marken.js – Marken und Namen im Fernglas, Felder `marken`, `benannt` – `MARKE`
- range.js – Schießstand (Revier, Scheibe, Einschießen) – `RG isStand`
- schiessstand.js – freies Üben am Schießstand, Fuchs-Scheibe – `RANGE_FREE rfEnter`
- vehicle.js – Quad, Carry, Truck, Fahrzeuglicht – `FZT FZ fzMake FZLICHT`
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
- wildbestand.js – fester Wildbestand, Sterne, Vererbung, Schutz benannter Stücke – `WB`
- wildgruppen.js – Wild erscheint, zieht, Rudel – `WG`
- wildlichtung.js – mehr Wild auf Lichtungen vor Kanzeln – `WLICHT`
- hauptansicht.js – Auswertung: Knopf „Haupt ansehen“ – `HAUPT`
- muskeln_innen.js – Schussanalyse: Muskeln, Knochen, Organe bleiben im Körper – `MUSI`
- health.js – Gesundheit, Anschuss, Schweiß-Zeichen – `hpHit updateHealth ANSCHUSS`
- blood.js – Blut: Flecken, Spritzer, Fährte – `BLOOD_FX addDecal`
- review.js – Shot-Review (Treffer am durchsichtigen Stück) – `recordShot revScene`
- anatomie.js – Organe, Knochen, Geschossweg – `ANA`
- nachsuche.js – Nachsuche mit Wundbett – `NSU`
- wildkammer.js – Bergen, Wildkammer, Zerwirken; Aufbrechen ist Pflicht – `WK`
- hirschtrophaeen.js – Trophäen Hirsch, Damhirsch, Rehbock; Lodge-Wand. **Das Geweih wird nie verbogen** – `HT`
- trophaeenbrett.js – Eichenschild, Schädel, Geweih im Winkel – `TBR`
- rotwildscan.js – Rothirsch-Scan-Geweihe je Stufe (schwach/mittel/stark, Kopf-Anpassung, Brett) – `RWS`; Dateien `models/trophaeen/rotwild_stufen/`
- rehbockstufen.js – Rehbock-Regeln ohne 3D: Stufe, Erbanlage, Masse, CIC – `RBS`
- rehbockscan.js – Rehbock-Scan-Gehörne – `RSC`
- geweihwuchs.js – Bast-Wachstum (Abwurf → Wachstum → Bast → Fegen → gefegt) für alle Geweihe, ohne Skalieren – `GWW`
- damwild_scanschaufel.js – Damhirsch-Schaufeln aus Scan (`models/trophaeen/damhirsch_schaufeln.bin`) – `DSS`
- damwild_trophaeen.js / damwild_schaufel.js / trophaeen.js – nur noch für Prüfseiten in `test/`, nicht löschen – `DTRO DSCH TRO`
- lab.js – nur für `lab.html` – `LAB_KINDS GAIT_UI`

**js/ – Systeme** (Einzelheiten: `doku/module.md`)
- wind.js `WIND` · modusstand.js (lädt **ganz zum Schluss**) `DREI` · moduswahl.js `MODUSWAHL`
- haltung/ (Wild liegt und hängt) `HALTUNG` · aufbrechen/ (Aufbrechen, Röntgen) `AUFBRUCH`
- haus_basis.js `HAUSBASIS` (begehbare Gebäude) · insel_haus.js `INSELHAUS` · schneefrei.js `SCHNEEFREI`
- updatemail.js (Frage nach Update-Mails; Versand über `werkzeuge/mails/`, Einzelheiten: `doku/module.md`) `UPDATEMAIL`
- monate.js `MONATE` · spurenalter.js `SPURALTER` · praeparieren.js `PRAEPARATE` · sitznamen.js `SITZNAME` (Sitznamen nur als Text einsetzen, nie als HTML)

**js/ – Handy, Kleidung, Kreis-Knöpfe, Wildkameras** (alle Modi; Einzelheiten: `doku/module.md`)
- kreise.js (runde Knöpfe) `KREIS` · locken.js (Lockrufe) `LOCKEN` · wetter.js (eine Quelle für Wetter) `WETTER` · bestellung.js `BESTELL`
- handy_start.js (immer geladen) + handy/ (`handy.js`, `geraet.js`, `karte.js`, `app_feld.js`, `app_foto.js`, `app_info.js`, `quellen.js`, `zeichen.js`, `handy.css`; erst bei Bedarf) `HANDY`
- kleidung.js (Kleiderschrank) `KLEIDUNG` + figur/ (`figur.js`, `bewegen.js`, `stoff.js`, `werte.js`) und `models/figur/`, erst bei Bedarf (`FIGUR*`)
- wildkamera.js (Wildkameras) `WKAM`

**js/revier/ – Revier Haasenbrück** (dritter Modus, `?revier=1`; Einzelheiten: `doku/revier.md`) – globaler Name `REVIER`
- start, preise, daten, sitze, modelle, frucht, welt, ferne, grafik, flur, spiel, moor, karte, schilf, haus, handel, kasse, bauholz, parkplatz, lodge, praep, modus (`revier_*.js`, `start.js`) und `gebaeude.js` (`GEBAEUDE`)
- `models/lodge/daten/` und `models/gebaeude/daten/`, `texturen/` sind **erzeugt** – nie von Hand ändern.

**Wo kommt Neues hin?**
- Neue Tierart: eigene `js/<name>.js` (Muster `damwild_spiel.js`), Eintrag in `index.html` **nach** `animals.js` und `wildbestand.js`; Jagdzeit in `jagdzeiten.js`, Werte je Monat in `jahreszeit_werte.js`. Nie in `animals.js` hineinwuchern.
- Neues Spielsystem (wie Kirrung, Bauen): eigene `js/<name>.js`, ein Objekt als einziger globaler Name (z. B. `KIRRUNG`), Spielstand-Feld über `save.js`.
- Spielstand: nur über `save.js` (siehe „Spielstand“ oben). Neue Felder gelten je Modus.
- Ladenartikel: `shop.html` (`buyBtnL(LOCK(…))`) + Knoten in `modi.js`; Modelle in `models/shop/`.
- Oberfläche (Fenster, Knöpfe): CSS steckt in `index.html`/`shop.html`, Milchglas-Stil; Knopf-Gruppen über `aktionen.js`.
- Texte „Was ist neu“: `login.js` (`TL_NEWS`, `TL_VERSION`).
- Test-Hilfen, Prüfseiten, Browsertests: nur `werkzeuge/` bzw. `test/`, nie in `js/`. Neue Prüfseite → `werkzeuge/testordner/seiten/`.
- Modelle: groß und selten gebraucht → `.glb`/`.bin` in `models/<thema>/` und per Fetch laden; `.b64.txt` nur, wenn das Modell sofort beim Start da sein muss.

## Archiv
Entfernte Dateien und Seiten stehen in `doku/archiv.md`, damit sie zurückgeholt werden können. Tags lassen sich in diesem Repo nicht pushen (403), deshalb gibt es Archiv-Branches. **Regel:** Vor jedem Aufräumen einen Archiv-Branch `archiv/<datum>-<branch>` anlegen (z. B. `archiv/2026-12-15-main`) und pushen. Archiv-Branches nie löschen oder ändern. **Das Aufräumen erst starten, wenn `git ls-remote origin archiv/<name>` den Branch zeigt** (sonst liegen die Dateien nur in der lokalen Sitzung). Den Commit-Hash zusätzlich im Bericht als zweiten Rückweg notieren. Wiederherstellen: `git checkout archiv/<name> -- <pfad>`.
