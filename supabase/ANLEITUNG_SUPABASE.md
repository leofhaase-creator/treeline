# Supabase einrichten (iPad) – Treeline Spielstände, Teil 1

Dauer: ca. 5 Minuten. Du brauchst nur Safari und das Projekt „leofhaase-creator's Project“.

## A. SQL einfügen und ausführen
1. Safari öffnen → **supabase.com** → oben rechts **Dashboard** (ggf. anmelden).
2. Das Projekt **leofhaase-creator's Project** antippen.
   - Steht dort „Paused“ / „Pausiert“: **Restore project** antippen und 1–2 Minuten warten.
3. Links in der schmalen Leiste das Symbol **SQL Editor** antippen (Zeichen `>_`, Name erscheint beim Antippen bzw. im ausgeklappten Menü).
   - Auf dem iPad im Hochformat ist die Leiste manchmal eingeklappt: oben links auf das **Menü-Symbol (☰)** tippen.
4. Oben links im SQL Editor auf **+** bzw. **New query** → **Create a new snippet** (leeres Fenster).
5. Die Datei `supabase/treeline_teil1.sql` öffnen (aus dem ZIP in der Dateien-App, oder aus dem Chat), **alles markieren** und **kopieren**.
6. Ins leere SQL-Fenster tippen → **Einsetzen**.
7. Unten rechts **Run** antippen (oder Tastatur: ⌘ + Enter).
   - Kommt ein Hinweis wie „Potential issue detected … destructive operation“: **Run this query** antippen. (Das Wort `delete` im SQL steht nur in den Funktionen zum Abmelden – es wird nichts gelöscht.)
8. Unten muss **Success. No rows returned** stehen. Fertig.
   - Rote Fehlermeldung? Den Text abfotografieren oder kopieren und im Chat schicken.

## B. Prüfen, ob alles stimmt (1 Minute)
1. Links **Table Editor** antippen → es gibt zwei Tabellen: `treeline_spieler` und `treeline_sitzungen`. Beide leer.
   - Neben dem Namen steht **RLS enabled** (oder ein Schild-Symbol). Das ist richtig: Von außen kommt niemand direkt an die Tabellen.
2. Links **Database** → **Functions**: dort stehen u. a. `treeline_erstellen`, `treeline_anmelden`, `treeline_laden`, `treeline_speichern`, `treeline_abmelden`.

## C. Schlüssel (nur zur Kontrolle, nichts kopieren nötig)
1. Links unten **Project Settings** (Zahnrad) → **API Keys**.
2. Unter **Publishable key** steht `sb_publishable_KDwd…` – das ist der Schlüssel, der schon im Spiel steht. Der darf öffentlich sein.
3. Den **Secret key** (`sb_secret_…`) **nie** anzeigen, kopieren oder in einen Chat schicken. Er kommt nie ins Spiel.

## D. Später nachsehen, wer spielt
- **Table Editor → treeline_spieler**: Codes, wann zuletzt gespeichert (`aktualisiert`), Spielstand (`spielstand`).
- Eine PIN kann man dort **nicht** sehen – nur den Hash (`$2a$08$…`). Vergisst jemand die PIN: Zeile löschen, er legt einen neuen Code an.
- Sperre aufheben (5× falsch): in der Zeile `gesperrt_bis` leeren, oder 10 Minuten warten.

## E. Nicht jetzt
`treeline_planb_spaeter.sql` ist für die Mail-Anmeldung (Plan B) und wird **erst später** ausgeführt.

## Hinweis kostenloses Projekt
Ohne Nutzung pausiert Supabase das Projekt nach ca. 1 Woche. Dann im Dashboard **Restore project** antippen. Solange es pausiert ist, speichert das Spiel nur auf dem Gerät und lädt später hoch.
