# Bericht: Werbefilm für TikTok / Reels / Shorts (Branch `claude/nice-knuth-shc0zv`)

Stand: 13.12.2026

- **Rückweg-Commit (`main`):** `66c87ff` („Testordner: Videos Gang je Stück“). Am echten Spiel wurde nichts geändert; es kommen nur neue Ordner dazu (`promo/`, `werkzeuge/promo/`, dieser Bericht).
- Fertige Filme: `promo/videos/treeline-de.mp4` und `promo/videos/treeline-en.mp4`

## Was gebaut wurde

| Teil | Umsetzung |
|---|---|
| Promo-Seite `promo/` | Eigene Seite, nirgends im Spiel verlinkt (`noindex`). Lädt die echte Spiel-Technik (Karte, Wald, Modelle, Licht, Wild, Hochsitze, Quad, Trophäen) aus dem Hauptordner und spielt ein festes Drehbuch ab: Kamerafahrten, Wild-Bewegung, Texte. Keine Anmeldung, kein Speichern, keine Verbindung zu Supabase. Eigener Speicher-Präfix `tlpromo:`, damit sich nichts mit dem echten Spielstand mischt. |
| Echte Ansicht | Kanzel mit Fernglas (Entfernungsmesser zeigt echte Meter), Zielfernrohr mit Absehen, Atmen/Wackeln wie im Spiel, das zur Ruhe kommt. |
| Verbesserte Ansicht | Drohnenflug über die Wipfel auf den Hochsitz, Kamera auf Bodenhöhe, Zeitlupe, Tiefenschärfe (Hintergrund unscharf), warmes Abendlicht, leichte Vignette und Filmkorn. Nur in der Promo-Seite, das Spiel selbst ist unverändert. |
| Texte | Schrift „Barlow Condensed“ (frei, OFL, liegt in `promo/fonts/`), fett, groß, mit Schatten. Oben 12 %, unten 22 %, links 8 %, rechts 14 % bleiben frei (dort liegen die Knöpfe von TikTok/Reels/Shorts). Deutsch und Englisch; nur die Texte unterscheiden sich. |
| Ton | Nur Spielgeräusche, keine Musik: Wind, Vögel, Stoff, Herzschlag (wird lauter), Atem, Schuss mit Echo, Quad, Holz, Sauen, Zähler-Klicken, Medaille, Kauz. Gleiche Klang-Bausteine wie im Spiel (`noise`/`tone`), offline in einem Stück gerechnet. |
| Aufnahme | `werkzeuge/promo/aufnahme.js`: Playwright öffnet die Seite in 1080×1920, die Zeit läuft in festen Schritten (1/30 s), jedes Bild wird einzeln gespeichert. Die Texte werden getrennt auf durchsichtigem Grund aufgenommen (`promo/textlage.html`) und von ffmpeg darübergelegt. Ergebnis: MP4, H.264 (High), 30 Bilder/s, 1080×1920, AAC-Ton, „faststart“ für schnelles Abspielen im Netz. |
| iPad-Notlösung | Wird nicht gebraucht, ist aber eingebaut: `promo/` im Browser öffnen, antippen → Vollbild hochkant, Film läuft mit Ton (Bildschirmaufnahme möglich). Danach „Nochmal: antippen“. |

### Drehbuch (umgesetzt)

| Zeit | Ansicht | Bild | Text DE / EN |
|---|---|---|---|
| 0–2 s | verbessert | Drohne tief über die Wipfel, Dämmerung, auf den Hochsitz zu | Du hast nur einen Schuss. / You get one shot. |
| 2–4 s | echt | Blick aus der Kanzel, Fernglas hebt sich, Kahlwild am Waldrand | Abendansitz. / Evening hunt. |
| 4–7 s | verbessert | Rothirsch (Sechzehnender) tritt aus dem Wald, Kamera am Boden, langsame Fahrt, Atem dampft | Rotwild. Damwild. Schwarzwild. |
| 7–10 s | echt | Zielfernrohr, Absehen wackelt und kommt zur Ruhe, Herzschlag wird lauter | Warte … / Wait … |
| 10–11 s | verbessert | Mündungsfeuer am Kanzelfenster, Geschoss in Zeitlupe über die Lichtung, Schnitt auf Schwarz **vor** dem Einschlag, Echo | – |
| 11–14 s | gemischt | schnelle Schnitte (je 0,75 s): Quad mit Brettern, Hochsitz wächst Teil für Teil, Rotte an der Kirrung, Damschaufler | Bauen. Kirren. Jagen. / Build. Bait. Hunt. |
| 14–17 s | verbessert | Trophäe dreht sich im warmen Licht, CIC-Punkte zählen hoch (221,93 → Gold) | Hol dir die Trophäe. / Claim your trophy. |
| 17–20 s | – | TREELINE-Logo über dunklem Wald, Link `leofhaase-creator.github.io/treeline` | Kostenlos im Browser spielen · Handy · iPad · PC |

Werberegeln: kein Blut, kein Treffer am Tier zu sehen, Bild wird vor dem Einschlag schwarz. Die Trophäe ist ein sauberer Schädel mit Geweih auf dem Brett (wie im Spiel).

### Eigene Entscheidungen

- **Reihenfolge der schnellen Schnitte** (11–14 s): Im Skript stand Rotte → Quad → Hochsitz → Damschaufler. Ich habe Quad → Hochsitz → Rotte → Damschaufler genommen, damit das Bild zum Wort passt: „Bauen“ (Quad + Hochsitz), „Kirren“ (Rotte an der Kirrung), „Jagen“ (Damschaufler).
- Der Hirsch im Film und die Trophäe sind dasselbe Geweih (gleicher Zufallswert), damit es zusammenpasst. Gewählt wurde ein Gold-Hirsch.
- Der Ansitz spielt an Kanzel „Dickung“, weil dort der Waldrand nah genug für schöne Bilder ist.
- Die Kugel fliegt in Zeitlupe seitlich durchs Bild; der Lauf ragt aus dem Kanzelfenster.

## Geänderte / neue Dateien

Neu (am Spiel selbst nichts geändert):
- `promo/index.html` – Promo-Seite (wird aus `index.html` erzeugt, siehe unten)
- `promo/promo.js` – Regie: Drehbuch, Kamera, Licht, Nachbearbeitung (Tiefenschärfe usw.), Requisiten
- `promo/text.js` – Texte DE/EN mit Zeitplan
- `promo/ton.js` – Tonspur (live und offline)
- `promo/promo.css`, `promo/fonts/*.woff2` – Aussehen und Schrift
- `promo/textlage.html` – Textebene für die Aufnahme
- `promo/videos/treeline-de.mp4`, `promo/videos/treeline-en.mp4` – die Filme
- `werkzeuge/promo/seite_bauen.py` – erzeugt `promo/index.html` neu aus `index.html`
- `werkzeuge/promo/zeit.js` – feste Uhr für die Aufnahme (Bild für Bild)
- `werkzeuge/promo/aufnahme.js` – Aufnahme + ffmpeg
- `berichte/promo-video.md`, `berichte/promo-video.jpg` (Übersicht der Szenen)

## Neue Spielstand-Felder

Keine. `SAVE_V` bleibt 7. Die Promo-Seite speichert nichts (Speichern ist dort abgeschaltet, eigener Präfix `tlpromo:`).

## Neue globale Namen

Nur in der Promo-Seite: `PROMO`, `PROMO_TEXT`, `PROMO_TON`, `TL_PROMO`. Vorher gesucht: keine Kollision mit dem Spiel. In `js/` und `shop.html` wurde nichts geschrieben.

## Tests

- Jede Szene im Testbrowser (Chrome + SwiftShader) mit Bildern geprüft, mehrere Runden: Hirsch steht breit im Zielfernrohr, Kamera nicht im Hochsitz, Kugel im Bild, kein Treffer zu sehen, Texte im sicheren Bereich.
- Fertige Filme mit `ffprobe` geprüft: H.264 High, 1080×1920, 30 Bilder/s, genau 20,0 s, AAC 48 kHz Stereo, je ca. 31 MB (ca. 12 Mbit/s). Standbilder aus beiden Filmen angesehen (Übersicht: `berichte/promo-video.jpg`).
- Lautstärke: −18 LUFS, Spitze −1 dB (laut genug fürs Handy, Schuss bleibt der lauteste Moment).
- Antippen-Variante (Handy-Größe, Touch) geprüft: Film startet, Ton läuft, keine Fehler.
- Fehler in der Seite während der Aufnahme: keine.

## So wird der Film neu gemacht

1. `python3 werkzeuge/promo/seite_bauen.py` (nur nötig, wenn sich `index.html` geändert hat)
2. `sh werkzeuge/prep_play.sh`, `cp -r promo /tmp/play/`, in `/tmp/play` `python3 -m http.server 8000`
3. `node werkzeuge/promo/aufnahme.js /tmp/promo_aufnahme` (ca. 40 Minuten)

## Offene Punkte

- Die Promo-Seite nutzt die Spiel-Dateien aus dem Hauptordner. Ändert sich später etwas Grundlegendes im Spiel (z. B. Hochsitz-Position, Modelle), kann ein neuer Film anders aussehen. Die fertigen MP4-Dateien bleiben aber unverändert.
- `promo/` ist erst unter https://leofhaase-creator.github.io/treeline/promo/ erreichbar, wenn der Branch in `main` kommt. Für TikTok werden nur die MP4-Dateien gebraucht – `main` muss dafür nicht geändert werden.
- Das erste Bild ist schwarz (Einblenden). Als Titelbild bei TikTok am besten ein Bild aus der Trophäe oder dem Hirsch wählen.

## Vorschlag „Was ist neu“

Nicht nötig – am Spiel hat sich nichts geändert.
