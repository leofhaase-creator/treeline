# Quellen der Rehbock-Gehörn-Modelle (alle Sketchfab, Lizenz CC-BY-4.0, https://creativecommons.org/licenses/by/4.0/)

Die vier GLB-Dateien liegen nur in der Arbeitsumgebung (`quelle/`, nicht im Repo). Das fertige Gehörn ist daraus **verändert** (zerschnitten, skaliert, verschmolzen, vereinfacht, neu texturiert).

| Kurzname | Titel | Urheber | Link | Besonderheit |
|---|---|---|---|---|
| capreolus | Capreolus capreolus (Roe deer)(Sarna europejska) | Mammal Research Institute PAS, Poland | https://sketchfab.com/3d-models/capreolus-capreolus-roe-deersarna-europejska-205f1d9a11044f05a9ef1cab28a92382 | sehr feine Geometrie (Perlen, Rose), **keine Farbe/Textur** (Vertexfarbe konstant grau), Maßstab ≈ mm |
| p1 | P1 Cranium | Department of Archaeology in Nitra | https://sketchfab.com/3d-models/p1-cranium-6c47981216684089b8307ba73e076029 | junger Bock (Gabler, kurze Stangen), Rose mit scharfen Perlenzacken, Textur 1024² |
| menconero | Roe deer skull | Sofia Menconero | https://sketchfab.com/3d-models/roe-deer-skull-bb5c4d55069d441c87ddc4f7c5fe2ad7 | Sechser, beide Seiten, helle Farbe, 2 Texturen 4096² |
| normand | test scan of deer skull table mount | Jakob.Normand | https://sketchfab.com/3d-models/test-scan-of-deer-skull-table-mount-453f261323814606847cb7ccc96d5381 | Sechser, dunkelbraun mit hellen Perlenspitzen, Textur 4096², mit Ständer und Brett (werden abgeschnitten) |

Hinweis: Im Auftrag standen 3 Modelle, angehängt waren 4 Dateien. Alle vier wurden angesehen.

## Wo welcher Scan steckt (Stufen, Prüfseite „Alle Stücke“, `models/trophaeen/rehbock_stufen/`)

| Stufe | Form aus | Hinweis |
|---|---|---|
| Spießer | p1 | p1 ist in Wahrheit ein Spießer (beide Stangen ohne Sprosse); Spitze weich gerundet, kürzer |
| Vordergabler | p1 + Vorderspross aus menconero | Spross weich angesetzt |
| Hintergabler | p1 + Hinterspross aus normand | der Hinterspross von capreolus ist zu kurz (≈1,5 cm) – darum normand |
| Sechser | capreolus, menconero, normand | drei echte Sechser, Ständer/Brett von normand entfernt; Seed wählt einen |
| Achter | menconero + Gabel aus normand | Vorderspross oben gegabelt, Gabel = echte Sprossspitze von normand |
| alter Bock | einer der drei Sechser | erst beim Anzeigen verformt: kürzer, dünner, stumpfer |
| Farbe (alle) | normand | Farbverlauf und Perlenspitzen aus der normand-Textur, Normalentextur aus der Form gebacken |
