# Update-Mails einfacher
Wunsch von Leopold (01.01.2027): Ja im Spiel reicht, kein Link zum Bestätigen mehr. Rückweg (main): `f8964c6`.

## Gebaut
- Ja im Spiel zählt sofort, dazu einmal eine Dankes-Mail (höchstens eine in 24 Stunden je Konto, 60 insgesamt). Danach nur Update-Mails.
- Jede Mail hat einen Abmelde-Link. Alle Spieler werden im Spiel einmal neu gefragt (`frage_v` = 2). Alte Bestätigungs-Links gelten noch, bis sie ablaufen.

## Dateien
`supabase/treeline_mails.sql` (muss in Supabase noch einmal ausgeführt werden), `js/updatemail.js`, `js/konto.js`, `datenschutz.html`, `supabase/ANLEITUNG_MAILS.md`, `CLAUDE.md`, `werkzeuge/mails/`.
Spielstand: keine neuen Felder. Keine neuen globalen Namen. Neue Spalten in der Datenbank: `danke_am`, `frage_v`.

## Getestet
`werkzeuge/mails/test.py` und `test_spiel.js` ohne Fehler, SQL über den alten Stand und zweimal hintereinander. Nicht gegen echtes Supabase und Brevo.

## Offen / Risiken
- Die Mail-Adresse wird nicht geprüft („Confirm email“ ist aus): Wer eine fremde Adresse einträgt, löst dort Mails aus. Die Einwilligung ist ohne Bestätigung schwerer nachzuweisen. Leopold wurde darauf hingewiesen und hat so entschieden.
- Posteingang oder Spam entscheidet der Mail-Anbieter, garantieren lässt es sich nicht.
- Reihenfolge: erst SQL, dann dieser Stand ins echte Spiel.

## Nachtrag: eigene Domain (01.01.2027)
Alle festen Links in Mails, SQL, Vorlagen und Anleitungen zeigen jetzt auf `https://treeline-jagd.de/`. Erst ins echte Spiel übernehmen bzw. das SQL ausführen, wenn die Domain mit HTTPS läuft. Das Spiel selbst nutzt nur relative Pfade.

## Nachtrag 2: neues Aussehen (01.01.2027)
- Dunkles Aussehen mit Kopfbild `img/mail_kopf.jpg` für Update-Mail, Dankes-Mail und beide Supabase-Vorlagen.
- Texte der nächsten Mail in `werkzeuge/mails/naechste_mail.json`. Die Testmail geht schon vor dem Update, „An alle“ ist gesperrt, bis `v` dort und im neuesten `TL_NEWS`-Eintrag gleich sind.
- Rückweg (main davor): `5970229`. `test.py` 43 Prüfungen ohne Fehler.
- Offen: `supabase/treeline_mails.sql` und die zwei Vorlagen in Supabase neu einsetzen (nur Aussehen der Dankes-Mail; der Ablauf läuft schon).
