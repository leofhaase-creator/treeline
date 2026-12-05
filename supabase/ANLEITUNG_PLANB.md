# Treeline Plan B – Mail-Anmeldung einrichten (Klick-Anleitung fürs iPad)

Dauer: ca. 10 Minuten. Reihenfolge einhalten. Danach Claude Bescheid geben, dann wird die Mail-Anmeldung für alle eingeschaltet.

## 1. SQL ausführen
1. Safari: **github.com/leofhaase-creator/treeline/blob/main/supabase/treeline_planb.sql** öffnen.
2. Rechts über dem Code auf **Raw** tippen → es erscheint nur der Text.
3. Lange in den Text tippen → **Alles auswählen** → **Kopieren**.
4. Neuer Tab: **supabase.com/dashboard** → dein Projekt „leofhaase-creator's Project“.
5. Links (bei schmalem Bildschirm: Menü ☰ oben links) **SQL Editor** → oben **+** bzw. **New query**.
6. Ins leere Feld tippen → **Einsetzen**.
7. Unten rechts **Run** (oder „Run“ oben). Fragt Supabase nach („destructive operation“), mit **Run this query** bestätigen – es wird nichts gelöscht, nur „drop policy if exists“ steht drin.
8. Unten muss **Success. No rows returned** stehen. Wenn nicht: Screenshot an Claude.

## 2. Mail-Anmeldung einschalten
1. Links **Authentication** → **Sign In / Providers** (manchmal „Providers“).
2. **Email** antippen:
   - **Enable Email provider**: an.
   - **Confirm email**: **aus** (Empfehlung, siehe unten).
   - **Minimum password length**: **8**.
   - **Save**.
3. Weiter oben auf derselben Seite: **Allow new users to sign up**: an.

**Warum „Confirm email“ aus?** Ohne eigenen Mail-Dienst verschickt Supabase Mails nur an Mitglieder deines Supabase-Teams (also an dich) und höchstens 2 pro Stunde. Deine Freunde bekämen keine Bestätigungs-Mail und könnten sich nicht anmelden. Mit „aus“ ist man nach dem Registrieren sofort angemeldet. Nachteil: „Passwort vergessen“ funktioniert erst mit eigenem Mail-Dienst (Schritt 5).

## 3. Adressen für die Links aus den Mails
1. **Authentication** → **URL Configuration**.
2. **Site URL**: `https://leofhaase-creator.github.io/treeline/` → **Save**.
3. **Redirect URLs** → **Add URL**: `https://leofhaase-creator.github.io/treeline/**` → **Save URLs**.

## 4. Testen (mit ?mail=1, noch nicht für alle sichtbar)
1. **leofhaase-creator.github.io/treeline/?mail=1** öffnen.
2. Unter den beiden großen Knöpfen: **Mit Mail anmelden** → **Noch kein Konto? Registrieren**.
3. Mail + Passwort (8 Zeichen), Datenschutz-Häkchen → **Konto erstellen** → „Neu anfangen“ oder „Ich habe einen Spielercode“.
4. Im Supabase-Dashboard: **Table Editor** → **treeline_spielerliste** zeigt jetzt deine Mail (nur du siehst das).

## 5. Später: eigener Mail-Dienst (für „Passwort vergessen“ und Bestätigungs-Mails)
Kostenlos z. B. mit **Brevo** (300 Mails pro Tag). Kurz: Konto bei brevo.com anlegen → dort unter „SMTP & API“ die SMTP-Daten ablesen → in Supabase **Authentication → Emails → SMTP Settings** → **Enable custom SMTP** → Host `smtp-relay.brevo.com`, Port `587`, Benutzer und Passwort von Brevo, Absender-Mail + Name „Treeline“ → **Save**. Danach kann „Confirm email“ wieder an. Den Brevo-Schlüssel nie in einen Chat kopieren.

## 6. Datenschutz und Impressum ausfüllen
In `datenschutz.html` stehen gelb markierte Platzhalter (Name, Anschrift, Mail). Die müssen echt ausgefüllt sein, bevor die Mail-Anmeldung für alle eingeschaltet wird.
