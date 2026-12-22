# Material: große Jagdlodge (für den Einbau ins Revier)
Dieser Zweig enthält nur Dateien für den Einbau, kein Spiel. Nichts davon ist nach `entwicklung` oder `main` übernommen.

**Holen:** `git fetch origin material/jagdlodge && git checkout origin/material/jagdlodge -- material/jagdlodge` (danach an den richtigen Ort verschieben).
**Ansehen:** in `material/jagdlodge/` einen Webserver starten, `index.html` öffnen (fertige Testseite: laufen, Tag/Abend, Einrichten).

## Dateien
- `haus.json` + `haus.bin` (15 MB): fertiges Haus mit vorberechnetem Licht. three.js r128, rund 608.000 Dreiecke, 24 Teile. `lodge.js` zeigt das Laden (`haus()`), das Material (`mat`, Shader mit `uTag`, `uLampe`) und das Laufen.
  - Maße in Metern, Vorderseite = +z, Fußboden 0,70 über Gelände. Haus x −15…14,4, z −5,9…5,9, Terrasse bis z 8,55, Treppe bis etwa z 10,2.
  - `PLAETZE`: 45 Plätze (`typ` podest, sockel, schild; Lage, Größe, Normale `n`). Reihenfolge nie ändern, gespeicherte Aufstellungen hängen daran (`p0`…`p44`).
  - `SOL`: Hindernisse `[x0,x1,z0,z1,y0,y1]`. `PFOSTEN`: Wandpfosten der Halle.
- **Baustufen:** jeder Teil in `parts` hat `st=[a,b,c,d]`, das Ende der vier Stufen im Index: 1 Sockel, 2 Wände, 3 Dach, 4 Innenausbau. `geometry.setDrawRange(0, st[n])` zeigt das Haus bis Stufe n+1, Zwischenwerte (Vielfache von 3) lassen es innerhalb der Stufe wachsen. Es entstehen keine zusätzlichen Zeichenaufrufe.
  - Teil `gras` (Gelände 40 × 40 m) sowie Büsche und Bäume (`baum.*`, `bu*`, `te*`, `zweig.png`) gehören nur zur Testseite, im Spiel weglassen. Zaun, Findlinge und Plattenweg liegen in Stufe 4.
- `praeparate.js` (Objekt `PR`): Einrichten mit Podesten, Gruppen, Racks und Wandplätzen. `STUECKE` sind Beispiele, im Spiel kommen sie aus den präparierten Stücken. Zustand: `AUF[platz]={form,auf,reihen,items:[{id,art,pose,mir,x,z,r}]}`.
- `stk/`: Wildmodelle für die Präparate (25 MB), je Wildart erst bei Bedarf laden.
- `quelle/`: Bauweg. `geo.js` (Geometrie) → `bake.c.txt` (Licht, etwa 1,5 min) → `pack.py.txt` (Packen). Nur nötig, wenn am Haus selbst etwas geändert wird.
