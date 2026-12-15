# Bericht: Fellfarbe Rotwild + Bast-Wachstum (15.12.2026)

**Branch:** `feature/fell-bast` (von `entwicklung` 8a696a0) · **Testseite:** https://leofhaase-creator.github.io/treeline/test/fell-bast-1215.html
**main:** Commit `9d8678f` (nur `test/fell-bast-1215.*`). **Rückweg-Commit main:** `e7b1c18`. Ins echte Spiel kam nichts.

## Was gebaut
- **Fellfarbe Rotwild** (Hirsch, Alttier, Schmaltier, Kalb) nur über Shader-Werte, keine neue Textur: Körper #b8927b, Rücken #bd967d, Kopf #b19e95, Äser #b2a8a1, Ohr innen hellgrau, beim Hirsch dunklere, zottige Mähne #795d49 mit weichem Übergang. Sommer = Grundfarbe, Winter = graubraun darüber. Kälber gefleckt bis September (Sept. schwächer). Rosenstock passt sich dem Kopf an.
- **Bast-Wachstum** (Rothirsch Apr–Jul, Damhirsch Jun–Aug, Rehbock Jan–Apr): Ziel = fertiges Geweih (gleicher Zufallswert), die Form wird vom Rosenstock entlang der Mittellinie „ausgefahren“ (kein Skalieren). Sprossen treiben nacheinander als Knubbel, dann länger; Krone bzw. Schaufel zuletzt (Schaufel erst schmal, dann breit). Alle Enden als runde Bastkolben, matter Bast #978577, Enden wärmer #977764.
- **Fegen** (Rot Aug, Dam Sep, Reh Mai): Bastfetzen + hängende Streifen, Regler 0–100 %, dann blank.
- **Testseite**: Liste (Rothirsch Spießer–Sechzehnender, Alttier, Schmaltier, Kalb, Damhirsch Spießer–Kapitaler, Rehbock), Monatsleiste Jan–Dez (Bast/Fegen unterstrichen), Regler „Wachstum“, „Wachstum abspielen“ (5 s), „Vorher/Nachher“, „Kopf nah“, Drehen (wischen), Zoom (zwei Finger/Mausrad), Farbvorlage-Kasten (Schalter „Foto“).

## Dateien (alle neu)
`werkzeuge/testordner/seiten/fell-bast-1215.html/.js` (Quelle, testordner.sh kopiert sie), `test/fell-bast-1215.html/.js`, `werkzeuge/browsertests/fell_bast/pruefen.js`, `berichte/fell-bast.md`, `berichte/bilder_fell_bast/*.jpg`. Keine Datei in `js/`, `shop.html` oder im Hauptordner geändert.

## Spielstand / globale Namen
Keine neuen Spielstand-Felder. Neue globale Namen nur auf der Testseite: `FB`, `vmLights` (gesucht: keine Kollision).

## Tests
`node werkzeuge/browsertests/fell_bast/pruefen.js http://localhost:8765 <ordner>` (1180×664, Touch): Zwölfer 10/30/50/75/100 % + Vorher, Damhirsch und Rehbock 30/100 %, Fegen Hirsch/Dam, Fell Hirsch/Alttier/Kalb (Sommer/Winter, nah). Ergebnis: alle Bilder geprüft, **Konsole ohne Fehler**. Zusätzlich: Abspielen läuft in 5 s von 0 auf 100 %, Drehen, Vorher-Schalter; ein Wachstumsschritt ≈ 20 ms.

## Entscheidungen
- Das Foto kam nicht im Container an → Farben aus deinen Hex-Werten, der Kasten zeigt Farbfelder statt Bild.
- Monatswerte nur auf der Seite (Vorschlag für JZW): Rothirsch Apr 15 / Mai 45 / Jun 75 / Jul 100 %, Dam Jun 30 / Jul 65 / Aug 100 %, Reh Jan 30 / Feb 60 / Mär 85 / Apr 100 %.
- Damhirsch- und Rehwild-Fell unverändert (Auftrag nur Rotwild).

## Offen
- Rehbock: Gehörn ist grob gebaut, bei ~40 % leichte Falten oben; Damhirsch-Schaufel oben stellenweise leicht wellig.
- Für das echte Spiel: Wachstum + Fell in `geweihfell.js`/`jahreszeit_werte.js` übernehmen (statt bisherigem Skalieren), auf dem iPad Leistung mit vielen Hirschen prüfen.

## Vorschlag „Was ist neu“
Rotwild hat jetzt ein natürlicheres Fell mit dunkler Mähne, und Geweihe wachsen im Bast echt heran – erst Kolben, dann Sprosse für Sprosse, im Spätsommer wird gefegt.
