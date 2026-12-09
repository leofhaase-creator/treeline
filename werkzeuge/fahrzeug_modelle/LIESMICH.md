# Fahrzeug-Modelle umwandeln (Carry, Truck – 12/2026)

Aus einer Fahrzeug-GLB wird `models/<name>.b64.txt` für das Spiel:
Meter, vorne = −z, Boden y = 0, Mitte zwischen den Achsen; Räder als eigene Teile (`wheel_fl/fr/rl/rr`, Drehpunkt = Radmitte),
Lenkrad als eigenes Teil (`lenkrad`, Achse = lokale z), Scheiben mit Material `glas`.

1. Ordner anlegen mit `v.html`, `proc.js`, `conv.js`, dazu aus three r128: `three.min.js`, `GLTFLoader.js`, `GLTFExporter.js`, `BufferGeometryUtils.js` und die Quell-GLB; dort `python3 -m http.server 8765`.
2. `node runconv.js quelle.glb cfg_truck.js ausgabe` (Playwright) → `ausgabe.glb` + Kontrollbilder.
3. `node comp.mjs ausgabe.glb fertig.glb 2048 512` (npm: @gltf-transform/core, extensions, functions, sharp) → Texturen als JPEG, ohne AO/Metall-Karten.
4. `base64 -w0 fertig.glb > models/truck.b64.txt`

Die Einstellungen je Modell (Drehung, Maßstab, Radmitten, Lenkrad, Scheiben, weggelassene Teile) stehen in `cfg_carry.js` / `cfg_truck.js`.
