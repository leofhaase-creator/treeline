# Arbeitsweise und Treeline-Tafel (01.01.2027)

**Rückweg:** `main` vor diesem Auftrag = `8f6615a`. PR 2 ändert dort nur `tafel/`; zurück mit `git revert` des Merge-Commits.
Zweiter Rückweg für das gelöschte Skript: `archiv/2027-01-01-entwicklung` = `a1c4965`.

Spielcode, Modelle und Spielstände sind nicht geändert. Neue Spielstand-Felder: keine. Neue globale Namen im Spiel: keine.

## Teil 1: Regeln
| Datei | vorher | nachher |
|---|---|---|
| `CLAUDE.md` | 177 Zeilen, 34,9 KB | 160 Zeilen, 17,4 KB (halb so groß) |
| `ZIEL.md` | – | 13 Zeilen (von Leopold bestätigt) |
| `doku/` (5 Dateien, ausgelagert) | – | 109 Zeilen |

### Geändert oder gestrichen
| Regel | Änderung | Grund |
|---|---|---|
| Testordner nur nach Merge aus `entwicklung` | aus Feature-Branch erlaubt, wenn Leopold es ausdrücklich sagt; Stand muss alles aus `main/test/` enthalten | **Rückfrage**; so wurde zuletzt gearbeitet |
| Neue Felder erhöhen immer `SAVE_V` | Felder, die fehlen dürfen, brauchen es nicht | **Rückfrage**; entspricht dem Code (`sitznamen` u. a.) |
| Nie eigene `localStorage`-Schlüssel | erlaubt nur für Geräte-Einstellungen und Anzeige, nie Spielfortschritt | **Rückfrage**; entspricht dem Code. Stand zweimal da, jetzt einmal |
| `grafikauto.js` „muss als letztes Skript laden“ | „nach allen Skripten, die `loop` umschließen“ | war falsch |
| „ein Skript-Block“, Seitenliste | Revier-Skripte, `shop.html`, `lab.html` richtig beschrieben | war veraltet |
| „Nie in `js/`“ beim Revier | gestrichen | widersprach „Liegt in `js/revier/`“ |
| Ersatz-Server mit `supabase/*.sql` | nur `treeline_teil1.sql` | so steht es im Code |
| Prüf-Anleitung in `CLAUDE.md` | nach `doku/pruefen.md` | selten gebraucht; Kurzregel bleibt |
| Lange Datei-Beschreibungen, Revier, Nur-Test, Prüfungen, Baustellen, Archiv-Liste | wortgleich nach `doku/` | selten gebraucht |
| Zahlen in den Baustellen | `test/` 160 MB, große Revier-Dateien ergänzt, `.git`-Größe gestrichen | veraltet |
| „Hauptchat“ | erklärt (mergt Pull Requests, ist nicht der „Leiter“) | unklar |
| `test/gang-evolution/LIESMICH.md` Schritt 8 | Verweis auf `CLAUDE.md` | **Rückfrage**; widersprach „nie selbst mergen“ |
| `werkzeuge/testupdate.sh` | gelöscht (Archiv-Branch vorher) | **Rückfrage**; `test-update/` gibt es nicht mehr |
| `README.md` „Spielercode + PIN“ | „Mail und Passwort“ | veraltet |
| „Landkarte pflegen“ | gilt jetzt auch für die passende Datei in `doku/` | Folge der Auslagerung |
| neu in `doku/pruefen.md`: Bildgrößen; Testordner zum Prüfen nur in einer Kopie bauen | | schützt `test/` vor versehentlichen Änderungen |
| Bilder als JPG unter 150 KB | von „Ablauf“ nach `doku/pruefen.md` | gehört zum Prüfen |
| Einleitung „Archiv“ | Liste steht in `doku/archiv.md` | Auslagerung |
| neu: Ausnahme für Branch `tafel`, Abschnitte „Team“ und „Tafel“ | | Auftrag |

## Teil 2: Team
`.claude/agents/`: `bauer`, `modellbauer`, `jagd-experte` (nur Lesen und Web), `pruefer` (kein Edit/Write). Umschalter `.claude/team-modus.md` = `immer`.
„Großes Update“ (für `gross`) habe ich festgelegt als: neue Funktion, neues Modell, Änderung am Spielstand oder an mehreren Spielbereichen.
`pruefer` hat Bash und könnte damit schreiben; die Rolle verbietet es ausdrücklich.

## Teil 3: Tafel
- Seite `tafel/` (`index.html`, `sw.js` für ohne Internet), Daten `tafel.json` auf dem Branch `tafel`. Das Repo ist öffentlich, es braucht keinen Schlüssel.
- Karten eintragen: `python3 werkzeuge/tafel.py` (holt neu, ändert eine Karte, nie Force).
- Neue Stände erscheinen ohne Änderung an `main`, mit möglicher Verzögerung von bis zu etwa 10 Minuten (5 Minuten Zwischenspeicher bei GitHub plus 5-Minuten-Takt; gemessen beim frischen Öffnen: eine Änderung war nach gut 1 Minute da).
- PR 58 (nur `tafel/`) wurde am 01.01.2027 auf Leopolds Wunsch gemergt (`main` = `8607fc6`); der feste Link ist online und im Testbrowser geprüft.

## Prüfen
Getrennter Prüfer für die Tafel (iPad quer 1180×664 mit Touch, Handy 390×844, PC, leere Spalte, lange Titel, Ladefehler, Änderung an `tafel.json`):

| Durchgang | Gesamtnote | danach |
|---|---|---|
| 1 | 7 | ohne Internet öffnen, Hinweis klebt oben, „Im Test“ am Handy zuerst, Markierung klarer, Leseposition |
| 2 | 7 | Leseposition am iPad, Zeitlimit 4 s, größere Schrift, niedrigerer Kopf |
| Schluss | **8** | – |

Restmängel: (1) Wer am iPad eine andere Spalte als „Im Test“ liest, springt beim Nachladen bis ca. 230 px. (2) Die Spaltenüberschriften scrollen mit weg. (3) Am Handy stehen bei Ladefehler zwei „Neu laden“-Knöpfe untereinander.
„Änderung erscheint“ ist mit vorgetäuschten Antworten (5-Minuten-Takt) und echt geprüft: Karte gepusht 10:05:46, beim Öffnen um 10:06:59 (UTC) auf der Seite.
`werkzeuge/tafel.py`: Konflikt an einem lokalen Test-Repo ausgelöst; zweiter Versuch, beide Karten blieben erhalten.
Im ersten Durchgang war der neue Typ `pruefer` noch nicht ladbar; er lief als allgemeiner Agent mit dem Text aus `pruefer.md`. Danach liefen `pruefer` und `bauer` als eigene Typen.

![iPad](bilder_arbeitsweise/ipad.jpg)
![Handy](bilder_arbeitsweise/handy.jpg)

Keine Spieldateien geändert (`git diff --name-only origin/entwicklung...HEAD`):
```
.claude/agents/bauer.md
.claude/agents/jagd-experte.md
.claude/agents/modellbauer.md
.claude/agents/pruefer.md
.claude/team-modus.md
CLAUDE.md
README.md
ZIEL.md
berichte/arbeitsweise.md
berichte/bilder_arbeitsweise/handy.jpg
berichte/bilder_arbeitsweise/ipad.jpg
doku/archiv.md
doku/baustellen.md
doku/module.md
doku/pruefen.md
doku/revier.md
tafel/index.html
tafel/sw.js
test/gang-evolution/LIESMICH.md
werkzeuge/tafel.py
werkzeuge/testupdate.sh
```
`test/` betrifft nur die Anleitung `test/gang-evolution/LIESMICH.md`.

## Offen und Risiken
- **PR #56** ändert auch `CLAUDE.md` und gibt dort Konflikte. Beim Auflösen gehören seine Änderungen an diese Stellen: `SAVE_V` 14 und Prüfbefehl → „Spielstand und Konto“ und Landkarte; `bildschutz.js`, `vehicle.js`, `island.js` → Landkarte; Testmenü → `doku/pruefen.md`; Block „Handy, Kleidung …“ → Landkarte und `doku/module.md`. `feature/update-mails` ergänzt eine Zeile, ebenso prüfen.
- Bis #56 gemergt ist, darf `test/` nicht aus `entwicklung` neu gebaut werden (sonst verschwinden Handy, Kleidung, Kameras).
- Neue Sitzungen, die auf `main` starten, sehen die neuen Regeln erst nach dem nächsten Release.
- Der Skill `treeline-neben-chat` (nicht im Repo) beschreibt ein direktes Mergen nach `entwicklung` für den Testordner. Das widerspricht `CLAUDE.md`; dort anpassen.
- Karten mit „Eintrag unsicher – bitte prüfen“ sind aus Berichten abgeleitet.
- Nicht geprüft: echtes iPad/Safari; die Seite auf GitHub Pages auf einem echten Gerät.

## Vorschlag „Was ist neu“
Keiner: Für Spieler ändert sich nichts.
