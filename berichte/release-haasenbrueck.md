# Release „Revier Haasenbrück“ ins echte Spiel

**Rückweg:** `main` direkt vor dem Release = `6ff2037`. Release-Merge = `087b658`. (Älter, als Branch gesichert: `archiv/2026-12-27-main` = `6855c7ec`, ohne den neuen Testordner.)

Zurückdrehen (am 27.12. ausprobiert, Ergebnis gleich `6ff2037` bis auf Doku), danach Pull Request nach `main`:
```
git checkout -b feature/zurueck origin/main
git revert -m 1 --no-commit 087b658      # meldet einen Konflikt beim Bericht – normal
git checkout HEAD -- CLAUDE.md berichte
git commit -m "Release zurückgedreht"
```

## Stand (zum Weitermachen)
- [x] Schritt 0: Rückweg, Branch `feature/release-haasenbrueck`
- [x] Schritt 1: Wind (`js/wind.js`, Spielstand v13 Feld `wind`)
- [x] Schritt 2: Konto (`js/modusstand.js`, `js/revier/start.js`)
- [x] Schritt 3: Teile nach `js/` und `models/` verschoben
- [x] Schritt 4: Moduswahl bei jedem Öffnen
- [x] Schritt 5: Prüfungen grün (i hatte Fehler gefunden; behoben und nachgeprüft). Einschränkungen: Code + PIN nicht geprüft (abgeschaltet); `konto.js` und `zwei.js` liefen vor der letzten kleinen Änderung (stehender Hinweis, Tab-Sperre), danach nur `angriffe.js`, `revier_ablauf.js`, `groessen.js`; d) gegen alte offene Tabs setzt auf dem echten Server `treeline_release_v5.sql` voraus
- [x] Schritt 6: Veröffentlicht am 27.12.2026 (PR #47, #48, #49)

## Prüfungen bisher
- Wind, 1000 Spieltage: Insel 15,8–17,2 % schlechte Tage je Sitz, Revier 15,8–18,8 %, kein Tag ohne guten Sitz; mit nur dem Start-Sitz im Revier 0,5 %.
- a) Migration v1 → v13 (`jahreszeiten/migration_v13.js`), auch volle v12-Stände mit Freier Jagd und Story Feld für Feld: bestanden.
- b) drei Modi, zweites Gerät, altes Lesezeichen (`release_haasen/konto.js b`): bestanden.
- c) offline, zwei Geräte, Schließen beim Speichern, zwei Konten (`konto.js c`): bestanden.
- d) alte Fassung speichert, zurück und wieder vor, alter Tab offen (`konto.js d`): bestanden.
- f) Kompass, Windpfeil, Witterung aus acht Richtungen, 60 Minuten höchstens 0,5°/s (`windschau.js`): bestanden.
- Zwei Geräte, Wettlauf und verlorene Server-Antwort (`zwei.js`): bestanden.
- e) Revier im echten Spiel (`revier_ablauf.js`): Präparat in Freier Jagd, Tutorial bis Urkunde (die 49 Schritte durchgeschaltet, nicht einzeln gespielt), Schuss, Anschuss, Aufbrechen, Präparieren, Verkauf beim Metzger, Flächenkauf, Hochsitz angelegt, Lodge, Präparate aus beiden Modi aufgehängt, neu laden: bestanden.
- g) Hauptordner ohne Test-Hilfen, ohne `tltest:`/`tlrevier:`, ohne Verweis auf `test/` (nur Kommentare zu alten Prüfseiten).
- h) iPad 1180×820, Handy 844×390, PC 1600×900: keine 404, keine Konsolenfehler (`groessen.js`). Insel-Start: 85,6 MB statt 88,7 MB, nichts von der Lodge. Messstrecke Revier: gleiche Zeichenaufrufe und Dreiecke wie im Testordner (`messen.js`), Rechenzeit unter 0,5 ms je Bild.
- Testordner aus diesem Stand in einer Kopie gebaut: Insel und Revier laufen, Knopf „Test“ da, keine 404, keine Konsolenfehler.
- Größe: frisch mit drei Modi rund 37 KB; alle Listen randvoll 449 KB → Chronik wird gekürzt, danach 281 KB (Grenze 300 000).

## Endlauf mit dem fertigen Stand (27.12.)
- `angriffe.js` (7 Angriffe), `revier_ablauf.js`, `groessen.js` (iPad, Handy, PC, Testordner): alles OK. Insel-Start 85,6 MB statt 91,0 MB, nichts von der Lodge.
- Offen: Beim Schließen der Seite kommt der letzte Stand manchmal nicht mehr zum Server (er bleibt im Gerät und wird beim nächsten Start hochgeladen). Spielt vorher ein anderes Gerät denselben Modus, gilt dessen Stand.
- Nicht geprüft: echtes iPad/Safari, echter Server, falsch gehende Geräte-Uhr.

## Online geprüft (GitHub Pages)
- Testordner: Insel und Revier laden, keine fehlende Datei, keine Fehler.
- Echtes Spiel: Anmeldung erscheint (Start und `?revier=1`), Laden lädt, keine fehlende Datei, keine Fehler; alle 477 Spiel-Dateien erreichbar. Dabei kam three.js aus dem Repo statt von den fremden Servern, und angemeldet wurde nicht (keine echten Konten).

## Offen
- **SQL prüfen** (Supabase SQL-Editor, liest nur): `select prosrc like '%altv%' from pg_proc where proname='treeline_konto_speichern';` – `false` heißt: `supabase/treeline_release_v5.sql` wurde noch nicht ausgeführt.
- Alte, noch offene Fenster des Spiels auf allen Geräten neu laden oder schließen.
- Sind zwei Geräte im selben Modus sichtbar offen, kann das unbenutzte das benutzte sperren, weil seine Uhr weiterläuft (aus dem Code vermutet, nicht nachgestellt). Vor dem Gerätewechsel das Spiel schließen.

## Hinweise
- Gefunden und behoben: (1) ein Insel-Stand ohne Änderungszeit galt bei jedem Revier-Speichern als neu gespielt; (2) speicherte ein zweites Gerät zwischen Abgleich und Hochladen, wurde das erste dauerhaft gesperrt.
- Am Server (SQL) wurde nichts geändert.
- Nur mit Mail-Konto geprüft: Die Anmeldung mit Code und PIN ist im echten Spiel seit dem 05.12. abgeschaltet (`TL_NUR_MAIL=true` in `js/konto.js`), auch für Geräte, die früher mit Code angemeldet waren.
- Ein Tab der alten Fassung, der nach dem Update noch offen ist: Mit `supabase/treeline_release_v5.sql` lehnt der Server sein Speichern ab (kleinere Versionsnummer). Ob dieses SQL auf dem echten Server ausgeführt wurde, ist von hier aus nicht zu sehen. Ohne das SQL kann er das Revier auf dem Server überschreiben; das Gerät, das im Revier gespielt hat, stellt es beim nächsten Öffnen aus seiner Sicherung wieder her (die Sicherung bleibt auch nach dem Abmelden).

## Funde der unabhängigen Prüfung (i), alle behoben (`release_haasen/angriffe.js`)
1. Nach einem Konflikt kam der verworfene Revier-Stand beim Neuladen wieder.
2. Ein Konflikt in einem Modus hielt auch die ohne Internet gespielten anderen Modi zurück; beim Abmelden gingen sie verloren.
3. „Abmelden“ lud den letzten Stand nicht sicher hoch.
4. Nach dem Abmelden aus dem Revier bekam ein zweites Konto den Stand des ersten angeboten.
5. Zwei offene Tabs vermischten Freie Jagd und Story. Jetzt speichert nur der neueste Tab, der andere zeigt einen Hinweis.

Außerdem entfernt: das direkte Hochladen ohne Abgleich beim Weglegen der Seite (hätte einen anderen Modus überschreiben können). Kommt es beim Schließen nicht mehr an, wird es beim nächsten Start nachgeholt.

## Was drin ist
Revier Haasenbrück (mit Werkstoffhof, Schlachthaus, Jagdlodge), neue Jagdhütte und neues Schlachthaus auf der Insel, Aufbrechen, Wild-Haltung, Schnee bleibt draußen, Zählung in Monaten, Anschüsse verschwinden, Präparieren, Sitznamen, Moduswahl bei jedem Öffnen, neuer Wind mit Kompass.

**Nur im Test:** Knopf „Test“, Testgeld, 100.000 $ Startgeld, Start ohne Anmeldung, Zeit springen, Trophäenraum, Hege-Test, Ruckler aufzeichnen, Leistung messen, alte Darstellung, Prüfseiten, vier Laden-Vorschläge.

**Neue Spielstand-Felder (v13):** `wind`, `praeparate`, `sitznamen`, `revier` (im Ablage-Eintrag), `mt`/`mk` je Modus. **Neue globale Namen:** `WIND`, `DREI`, `TL_BOOT`, `TL_ZIEL`, `TL_BASIS`.
