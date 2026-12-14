# Bericht: Update „Jahreszeiten“ (12/2026)

Branch `feature/jahreszeiten` (von `entwicklung`), gemergt in `entwicklung`, Testordner neu gebaut (`main/test/`).
**Nicht im echten Spiel.** Rückweg-Commit `main` vor dem Testordner: `66c87ff` (bei Fehlern im Testordner: `git revert` des Testordner-Commits).

## Was gebaut
1. **Zeit**: Ein Spieltag dauert ca. 1 Stunde echt (`TD_TEMPO=3` in `tageslauf.js`, Schlafen unverändert). Jede Mitternacht (auch beim Schlafen) beginnt ein neuer Monat. Kästchen neben der Uhr: „Oktober · Jahr 2“. Neue Stände starten im September, Jahr 1. Sonnenauf-/-untergang je Monat wie in Hamburg (Juni ca. 4:55–21:45, Dezember ca. 8:30–16:05); `TD_CURVE` und die Tageszeit-Phasen (Morgen/Tag/Abend/Nacht) werden zu jedem Monat verschoben.
2. **Jagdzeiten** (Schleswig-Holstein, ganze Monate) wie im Auftrag. Gilt auf der Insel (nicht in der Jagdschein-Prüfung, nicht im alten Revier „Stand“). Schonzeit-Abschuss = Fehlabschuss mit derselben Strafe wie beim führenden Muttertier (−150 XP im Story-Modus, −300 $), im Fernglas „NICHT FREI – Schonzeit – … nur Aug–Jan“, in der Auswertung Zeile „Grund: Schonzeit …“. Einstellungen: neuer Reiter **Jagdzeiten** (Tabelle 12 Monate × Wildklassen, grün/grau, aktueller Monat hervorgehoben, „Jetzt frei: …“, unten grob der Bestand). Nur im Testordner: Monat-Wähler + „Nächster Monat (wie Mitternacht)“.
3. **Fester Wildbestand** (`wildbestand.js`): jedes Stück mit id, Art, Geschlecht, Geburtsmonat, Stärke (0–99), Muttertier, Geweih-Seed, Zahl der Jungtiere. Gruppen auf der Insel werden aus dem Bestand gezogen (Kahlwild-Rudel mit Kälbern, Hirschrudel, Ricke mit Kitzen, Rotten, Keiler, Fuchs; Brunft Sep–Okt: Hirsch beim Kahlwild), sichtbare Zahl wie bisher begrenzt. Erlegte Stücke verschwinden.
4. **Geweih und Fell nach Monat** (`geweihfell.js`): Abwurf/Bast/gefegt je Art, Bast dunkel-matt, dicker, stumpf und wachsend (Rothirsch über Shader am Scan-Geweih, Damhirsch über die Stangen-Größe, Rehbock über die Gehörn-Größe). Fell über Tint/Uniforms. Ohne Geweih/im Bast: keine Trophäe zum Präparieren, Hinweis in der Auswertung.
5. **Umgebung** (`jahreslauf.js`): Shader-Werte an den vorhandenen Materialien (Boden, Gras, Laubbäume, Büsche, Teebäume) – Schnee, kahles Laub, Herbstfarben, Frühlingsgrün, trockenes Gras; weich über den Spieltag zum nächsten Monat. An etwa jedem zweiten Wintertag leichter Schneefall (Punkte im Shader, nicht in der Lodge).
6. **Spielstand v10** mit Migration.

(Ergebnisse, Zahlen und offene Punkte folgen unten.)
