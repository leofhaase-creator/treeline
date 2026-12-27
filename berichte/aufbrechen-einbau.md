# Aufbrechen: Ablauf „von allein“ in der Testversion

Branch `feature/aufbrechen-einbau`. Rückweg: `entwicklung` vorher `1b6244c`, `main` vorher `efac2c2`.

## Was gebaut
- In der Testversion (Insel und Revier) läuft beim Aufbrechen jetzt der Ablauf „von allein“: hinknien, sieben Schritte in etwa 10 Sekunden, danach geht es wie gewohnt mit Auswertung oder Auswahl weiter. „Schnell“ macht den Rest in 3 Sekunden, „Abbrechen“ lässt das Stück, wie es war. Am Laptop: Enter = Schnell, Esc = Abbrechen.
- Steht man auf der Rückenseite, geht die Kamera im Bogen um das Stück herum (dauert dann bis zu etwa 2 Sekunden länger).
- Gras an der Stelle wird niedergetreten, sonst verdeckt es Hände und Aufbruch. Bäume und große Büsche bleiben stehen.
- Nachts wird es beim Knien etwas heller. Anzeige, Waffe und Tutorial-Fenster sind solange ausgeblendet.
- Der Aufbruch bleibt liegen, auch wenn das Stück weg ist: höchstens vier, beim nächsten Monat sind sie verschwunden, und nach einem Neustart sind sie weg (wie bisher).
- Organe und Hände werden vorgebaut, sobald ein Stück liegt, in kleinen Schritten von etwa 3 ms.

## Dateien
Neu: `werkzeuge/testordner/aufbrechen/aufbruch_spiel.js`, `…/pruefung/spiel.js`, dieser Bericht. Geändert: `aufbruch.js` (Kamera im Bogen, Vorarbeit in Schritten), `aufbruch_teile.js` (Bauen in Schritten), `werkzeuge/testordner.sh`, `CLAUDE.md` (Landkarte). In `js/` ist nichts geändert, das echte Spiel bleibt gleich.
Neue Spielstand-Felder: keine. Neue globale Namen: keine (`AUFBRUCH` gab es schon).

## Geprüft
- Im gebauten Testordner: Insel mit Rehbock, Kitz, Hirsch, Keiler; Revier mit Hirsch, Keiler, Bache. Hinweis, Abbrechen über den Knopf, ganzer Ablauf, Auswahl, Aufnehmen, Aufbruch bleibt liegen. Tag und Nacht, 1180×820 und 844×390. Keine Konsolenfehler.
- Ganzer Weg mit echtem Schuss auf der Insel bis in die Auswertung.
- Rechenzeit je Bild für das Aufbrechen: höchstens 5,3 ms. Die alte Prüfung der Testseite läuft weiter ohne Fehler.

![](bilder_aufbrechen/spiel_kitz.jpg)

## Offen
- Auf dem iPad nicht gemessen.
- Liegt das Stück direkt an einem Baum, kann der Stamm im Bild stehen.
- Das Jagdschein-Tutorial ist mit dem neuen Ablauf nicht ganz durchgespielt; sein Fenster ist währenddessen ausgeblendet und kommt danach zurück.
- Die Röntgen-Ansicht zeigt noch die alten Organe und Knochen.

**Vorschlag „Was ist neu“:** „Aufbrechen ist jetzt ein richtiger Arbeitsgang mit Händen und Messer. Der Aufbruch bleibt neben dem Stück liegen.“
