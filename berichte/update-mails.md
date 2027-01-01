# Update-Mails
„Revier Haasenbrück“ ist **schon in main**. Nichts live geschaltet, keine Mail verschickt. Rückweg (main): `20ed32e`.

## Gebaut
- Frage Ja/Nein nach der Anmeldung (vor der Moduswahl), Antwort beim Konto. Leeres Häkchen bei der Registrierung ist kein Nein.
- Bestätigungs-Mail aus der Datenbank (pg_net + Brevo), Seite `mails.html` zum Bestätigen und Abmelden (je ein Knopf, ohne Anmeldung).
- GitHub Action „Update-Mail“: Testmail (Standard) oder an alle, Testmail-Sperre, je Version einmal, 280 je Lauf.
- Inhalt: `TL_NEWS[0]` (TL_NEWS kennt kein Merkmal „groß“). Supabase-Vorlagen, Datenschutz-Text.

## Dateien
Neu: `supabase/treeline_mails.sql`, `supabase/ANLEITUNG_MAILS.md`, `supabase/mail_vorlagen/`, `js/updatemail.js`, `mails.html`,
`.github/workflows/update-mail.yml`, `werkzeuge/mails/`. Geändert: `js/konto.js`, `index.html`, `datenschutz.html`, `ersatz_server.py`, `prep_play.sh`, `CLAUDE.md`.
Spielstand: keine neuen Felder. Neue globale Namen: `UPDATEMAIL`, `KONTO.mailOk`.

## Getestet
`werkzeuge/mails/test.py` 38/38, `test_spiel.js` 21/21 (auch `?revier=1`) (Ersatz-Server, lokale PostgreSQL, Brevo als Attrappe), Konsole ohne Fehler.

## Offen / Risiken
- Nicht gegen echtes Supabase (pg_net, Vault) und echtes Brevo getestet.
- Action-Knopf und Links funktionieren erst nach dem Release (Pull Request nach entwicklung noch nicht angelegt).
- Impressum-Platzhalter vor dem Release ausfüllen. Brevo-Gratisgrenze (300/Tag) teilt sich mit Bestätigungs- und Passwort-Mails.
- Brevo-IP-Sperre muss aus (Anleitung 2a). Bestätigungs-Mails: höchstens 60 am Tag (Schutz vor Missbrauch).
- Kopf `List-Unsubscribe` bei Brevo nicht bestätigt: lehnt Brevo ihn ab, scheitert schon die Testmail und „An alle“ bleibt gesperrt.
- „Unklar“ gezählte Mails werden absichtlich nicht wiederholt (niemand bekommt sie doppelt).

## Vorschlag „Was ist neu“
„Auf Wunsch sagen wir dir per Mail Bescheid, wenn es große Updates gibt.“
