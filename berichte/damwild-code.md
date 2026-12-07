# Bericht: Damhirsch-Schaufeln, Runde 2 – Fassung von Claude Code

Stand: 07.12.2026 · Branch `feature/damwild-code` (von `origin/feature/damwild`, 29f5e97)
Prüfseite: **…/treeline/test-damwild-code/** (eigener Ordner in `main`, das echte Spiel ist unverändert)
**Rückweg-Commit `main`:** `45ddeca` (letzter `main`-Stand vor dem neuen Ordner, schon mit der Neben-Chat-Fassung in `test-damwild/`). Bei Problemen: `git revert` des Commits, der `test-damwild-code/` hinzufügt.

## Was gebaut wurde

**Neue Schaufeln, Stück für Stück aus der echten Rotwild-Stange.**
Anders als in Runde 1 (Schaufel frei im Code gezeichnet) ist der untere Teil jeder Stange jetzt der
echte Rotwild-Scan („Deer skull“, CC BY-SA 4.0): Rose, Augspross, Mittelspross und Stange kommen
aus dem Scan. Aug- und Mittelspross wurden nur etwas verkürzt und dünner gemacht, die Grundform
bleibt die vom Rotwild. Oben geht die Stange ohne Naht in die Schaufel über.

- **Eine einzige, geschlossene Oberfläche:** Scan-Stange und Schaufel wurden als *ein* Körper
  neu berechnet (Abstandsfeld + „Marching Cubes“), nicht zusammengeklebt. Dadurch gibt es keine
  Löcher, Fransen, Stufen oder Kanten am Übergang. Die gescheiterten Wege aus Runde 1
  (Herausschneiden + Ring, Flächen über Randschleifen, kurze Übergangsstücke) wurden **nicht** benutzt.
- **Schaufel leicht gewölbt und gekrümmt** (wie eine flache Schale), Stange läuft weich in die Schaufel.
- **Zacken tiefer eingeschnitten und runder:** abgerundete Enden, Kerben unten U-förmig.
  Der „Daumen“ (hinterer unterer Zacken) sitzt hinten unten mit eigener Kerbe.
- **Spießer** wie beim Rotwild-Spießer, aber mit dickerer Rose/Knolle am Ansatz.
- **7 Stufen:** Spießer, Knieper, geringer, mittlerer, guter, starker, kapitaler Schaufler.
  Pro Stufe gibt es 2 gebaute Fassungen; beim Würfeln werden Fassung und Größe (±3,5 %)
  zufällig gewählt, links und rechts leicht verschieden. Maße nach den Damhirsch-Werten aus
  Runde 1 (DTRO). Rechts auf der Seite stehen Enden, Hauptmaße, CIC-Punkte und Medaille.
- **Textur:** die echte Rotwild-Textur (`hirsch_geweih.jpg`) bleibt auf dem Scan-Teil.
  Für die Schaufel wurde ein Streifen echter Stangen-Oberfläche „abgerollt“ und nahtlos
  gemacht, damit die Schaufel dieselbe Struktur hat. Drei Farbvorschläge, umschaltbar:
  **1 Grau-braun** (Vorschlag), **2 Hell**, **3 Dunkelbraun** – jeweils mit hellen Enden/Rand.
- **Orangener Ansatz:** kleiner orangener Zapfen unten an jeder Stange, Richtung Schädel.
  Lage und Richtung stehen als Daten in `schaufeln.json` (`ansatz: {pos, dir}`), damit die
  Stangen später am Kopf richtig sitzen. Knopf „Ansatz“ blendet ihn aus.

**Prüfseite** `test-damwild-code/` (iPad quer 1180×664, Milchglas-Stil):
links die 7 Stufen (antippen = groß), ein Finger dreht, zwei Finger zoomen (Maus: ziehen, Rad).
Knöpfe unten: Beide / Nur linke / Nur rechte · Ansatz an/aus · Farbe 1/2/3 · 🎲 Neu würfeln ·
Vorn / Seite · Rotwild-Stange (Quell-Stange in gleicher Größe daneben) · Runde 1 (alte Code-Schaufel daneben).

## Bilder

| | |
|---|---|
| Alle Stufen von der Seite ![](bilder_damwild_code/alle_stufen_seite.jpg) | Alle Stufen schräg ![](bilder_damwild_code/alle_stufen_schraeg.jpg) |
| Kapitaler Schaufler ![](bilder_damwild_code/kapitaler.jpg) | Mittlerer Schaufler ![](bilder_damwild_code/mittlerer.jpg) |
| Spießer ![](bilder_damwild_code/spiesser.jpg) | Nahaufnahmen Übergang, Zacken, Rose ![](bilder_damwild_code/nahaufnahmen.jpg) |
| Knöpfe (Rotwild daneben, Runde 1, Farben 2/3) ![](bilder_damwild_code/knoepfe.jpg) | Alle Stufen von vorn ![](bilder_damwild_code/alle_stufen_vorn.jpg) |

## Geänderte / neue Dateien

Im Branch (nicht im echten Spiel eingebunden):
- `js/damwild_scan.js` – neu: lädt die Schaufel-Daten, Material mit Farbvorschlägen, Spiegeln für die linke Stange, orangener Ansatz.
- `models/damwild/schaufel_0.bin … schaufel_6.bin`, `schaufeln.json`, `schaufel_streifen.jpg` – neu (zusammen ca. 2,5 MB).
- `werkzeuge/damwild_code/` – neu: Seite (`seite/index.html`, `seite/seite.js`), `bauen.sh` (baut den Ordner `test-damwild-code/`), `LIESMICH.md`, Bauprogramme in `py/` (Python, rechnen die Schaufeln offline aus dem Scan).
- `werkzeuge/browsertests/damwild_code/` – neu: `bilder.js`, `nah.js`, `knoepfe.js`.
- `berichte/damwild-code.md`, `berichte/bilder_damwild_code/` – dieser Bericht.

In `main`: nur der neue Ordner `test-damwild-code/` (Kopie der Seite, Skripte, Daten).
`test-damwild/` (Neben-Chat / Runde 1) und das echte Spiel bleiben unverändert.

## Neue Spielstand-Felder

Keine. (`SAVE_V` bleibt 5.)

## Neue globale Namen

- `DSK` (in `js/damwild_scan.js`) – vorher gesucht, keine Überschneidung.
- Nur auf der Prüfseite: `window.__dsk` (Zugriff für die Tests).

## Tests

- `bilder.js`: alle 7 Stufen von vorn, von der Seite und schräg – alle vollständig, Konsole ohne Fehler.
- `nah.js`: Nahaufnahmen jeder Stufe (Übergang Stange→Schaufel von außen und vorn, Zacken außen und innen, Rose mit Ansatz) – keine Löcher, Nähte oder Stufen gefunden.
- `knoepfe.js`: alle Knöpfe (Seiten, Ansatz, Farben, Würfeln, Vorn/Seite, Rotwild, Runde 1), dazu echte Touch-Gesten: ein Finger drehen und zwei Finger zoomen funktionieren.
- Beim Testen gefunden und behoben: Beim Wechseln der Stufe wurde die alte Höhe nicht zurückgesetzt, dadurch steckte der untere Teil mancher Stufen im Boden.

## Offene Punkte

1. **CIC-Werte:** geringer (~125) und mittlerer Schaufler (~143) bekommen keine Medaille (Bronze ab 160 in DTRO), der kapitale bekommt Gold (~197). Passt das so, oder sollen die mittleren Stufen etwas größer werden?
2. **Zacken bei großen Schaufeln** wirken noch etwas wie Finger. Wenn gewünscht: kürzer und breiter.
3. **Spießer-Knolle** ist eher rund und glatt; könnte noch stärker geperlt werden.
4. **Von vorn** sieht man die Schaufeln eher von der Kante. Die Auslage (wie weit die Schaufeln nach außen gedreht sind) lässt sich in `py/stufen.py` einstellen.
5. Noch **nicht im Spiel** – Einbau am Wildkörper/Kopf macht der Hauptchat bzw. Damwild-Chat, wenn diese Fassung gewählt wird. Der Ansatz (`ansatz.pos/dir`) ist dafür vorbereitet.

## Vorschlag „Was ist neu“

> **Damhirsch-Schaufeln (Vorschau):** Die Schaufeln werden jetzt aus einer echten gescannten
> Hirschstange gebaut – mit echter Rose, Aug- und Mittelspross und einer leicht gewölbten
> Schaufel mit runden Zacken. Sieben Stufen vom Spießer bis zum kapitalen Schaufler.
