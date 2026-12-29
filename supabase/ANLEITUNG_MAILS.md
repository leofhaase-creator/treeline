# Update-Mails einrichten (Klick-Anleitung fürs iPad)

Reihenfolge: SQL → Brevo → Supabase → GitHub Secrets → Impressum → Testmail. Schlüssel nur in die genannten Felder einfügen – **nie in einen Chat und nie in eine Notiz**.

So geht das: Tab 1 = Brevo (oder Supabase), Tab 2 = das Zielfeld. Schlüssel kopieren, sofort in Tab 2 einsetzen und speichern, erst dann das Fenster in Tab 1 schließen. Ein Schlüssel wird nur einmal gezeigt; ging er verloren, einfach neu anlegen.

**Wichtig:** Spiel-Frage, Bestätigungs-Seite und der Knopf für den Versand gibt es erst, wenn dieser Stand in `main` ist. Schritte 1–5 gehen jetzt schon, die Testmail (6) erst danach.

## 1. SQL ausführen
1. Safari: **github.com/leofhaase-creator/treeline/blob/feature/update-mails/supabase/treeline_mails.sql** öffnen.
2. Rechts über dem Text auf das Symbol **Copy raw file** (zwei Quadrate) tippen.
3. Neuer Tab: **supabase.com/dashboard** → dein Projekt antippen.
4. Links (oder Menü ☰) **SQL Editor** → **+** → **Create a new snippet**.
5. Ins leere Feld tippen → **Einsetzen**.
6. **Run** tippen. Warnt Supabase vor „destructive operation“: **Run this query** (es wird nichts gelöscht).
7. Unten muss **Success. No rows returned** stehen. Sonst Screenshot an Claude.

## 2. Brevo
### 2a. IP-Sperre ausschalten (sonst kommt keine Mail an)
GitHub und Supabase haben ständig andere IP-Adressen. Brevo würde sie sperren.
1. **app.brevo.com** → oben rechts auf deinen Namen → **Settings** (Einstellungen).
2. **Security** (Sicherheit) → **Authorized IPs** (Autorisierte IPs).
3. Bei **Blocking unauthorized IP addresses**: in der Zeile **API keys** auf **Deactivate** → **Deactivate blocking**.
4. Dasselbe in der Zeile **SMTP keys**.
Folge: Wer einen Schlüssel stiehlt, kann ihn von überall benutzen. Darum Schlüssel nie weitergeben; im Zweifel in Brevo löschen und neu anlegen.

### 2b. Wo die Brevo-Schlüssel liegen (anlegen erst beim Einsetzen)
Oben rechts Name → **SMTP & API**. Reiter **API Keys**: **Generate a new API key** (brauchst du in 3a und 4). Reiter **SMTP**: dort stehen **Login** und **Generate a new SMTP key** (brauchst du in 3b).

### 2d. Freiwillig: weniger Messung
**Automations → Transactional emails → Settings → Tracking**: anonymes Tracking einschalten, falls angeboten.

## 3. Supabase
### 3a. Schlüssel für die Bestätigungs-Mail (Vault)
1. Links **Integrations** → **Vault** → Reiter **Secrets** → **Add new secret**.
2. Name genau `brevo_api_key`. Jetzt in Brevo (Tab 1, Reiter **API Keys**) einen Schlüssel mit Namen `supabase` erzeugen, kopieren, hier als Wert einsetzen → **Add secret**.
3. Noch einmal **Add new secret**: Name genau `mail_antwort`, Wert: deine Gmail-Adresse.

### 3b. SMTP
1. **Authentication** → **Emails** → **SMTP Settings** → **Enable custom SMTP** an.
2. Sender email `info@treeline-jagd.de`, Sender name `Treeline`.
3. Host `smtp-relay.brevo.com`, Port `587`, Username: der **Login** aus Brevo (Reiter **SMTP**). Password: dort **Generate a new SMTP key** → kopieren → hier einsetzen → **Save**.

### 3c. Deutsche Vorlagen
1. Safari: **github.com/leofhaase-creator/treeline/blob/feature/update-mails/supabase/mail_vorlagen/bestaetigen.html** → **Copy raw file**.
2. Supabase: **Authentication** → **Emails** → **Templates** → **Confirm signup** (Confirm sign up).
3. Subject: `Treeline: Bitte bestätige deine Mail`. Bei Body auf **Source** (Quelltext), alles markieren, **Einsetzen** → **Save**.
4. Dasselbe mit **…/supabase/mail_vorlagen/passwort.html** bei **Reset password**, Subject: `Treeline: Neues Passwort`.

### 3d. Kontrollieren
1. **Authentication** → **Sign In / Providers** → **Email**: **Confirm email bleibt aus**.
2. **Authentication** → **URL Configuration**: Site URL `https://leofhaase-creator.github.io/treeline/`, bei Redirect URLs `https://leofhaase-creator.github.io/treeline/**`.

### 3e. Wo der geheime Schlüssel für den Versand liegt (kopieren erst in 4)
**Project Settings** (Zahnrad) → **API Keys** → Abschnitt **Secret keys** (beginnt mit `sb_secret_`). Gibt es keinen: **Create new secret key**. Dieser Schlüssel darf alles – nur in GitHub einfügen.

## 4. GitHub Secrets
1. Safari: **github.com/leofhaase-creator/treeline/settings/secrets/actions**.
2. **New repository secret**, dreimal:
   - Name `BREVO_API_KEY` – in Brevo einen **zweiten** API-Schlüssel mit Namen `github` erzeugen, kopieren, einsetzen → **Add secret**.
   - Name `SUPABASE_SECRET_KEY` – in Supabase (3e) beim Schlüssel auf **Reveal/Copy**, einsetzen → **Add secret**.
   - Name `MAIL_ADRESSE` – Wert: deine Gmail-Adresse (Testadresse und Antwort-Adresse) → **Add secret**.

## 5. Impressum ausfüllen
1. Safari: **github.com/leofhaase-creator/treeline/blob/feature/update-mails/datenschutz.html**.
2. Rechts oben auf den **Stift** (Edit this file).
3. Bei **Impressum** die vier Stellen `[Vorname Nachname]`, `[Straße Hausnummer]`, `[PLZ Ort]`, `[kontakt@beispiel.de]` ersetzen.
4. **Commit changes…** → **Commit directly to the feature/update-mails branch** → **Commit changes**.
Hinweis: Das Repo und die Seite sind öffentlich, die Angaben sind für alle sichtbar.

**Jetzt Claude sagen: „Update-Mails ins echte Spiel.“** Vorher wird nichts verschickt.

## 6. Testmail (erst wenn alles in main ist)
1. Im Spiel anmelden → bei der Frage **Ja** → in deiner Mail **Ja, bestätigen** → auf der Seite nochmal **Ja, bestätigen**.
2. Safari: **github.com/leofhaase-creator/treeline/actions/workflows/update-mail.yml**.
3. **Run workflow** → Branch `main` → „An wen?“ **Testmail nur an mich** → grüner Knopf **Run workflow**.
4. Nach etwa 1 Minute: grüner Haken. In Gmail die Mail „[Test] Treeline: …“ prüfen (auch Spam), **Jetzt spielen**, **Abmelden**, **Impressum** antippen. „Abmelden“ meldet dich wirklich ab.
5. Alles gut? Dann noch einmal **Run workflow** mit **An alle**. Höchstens 280 pro Start; steht „noch offen“, am nächsten Tag wieder starten. Niemand bekommt eine Version zweimal. Steht bei „unklar“ eine Zahl (keine Antwort von Brevo), werden diese Mails absichtlich nicht wiederholt, damit niemand sie doppelt bekommt.

## Wenn etwas nicht klappt
- Roter Haken mit **Status 401**: Schlüssel falsch oder IP-Sperre (2a) noch an.
- Keine Bestätigungs-Mail: Supabase → SQL Editor → `select status_code, created from net._http_response order by created desc limit 5;` → 201 ist gut, 401 siehe oben. Neue Mail: in den Einstellungen Häkchen aus und wieder an (frühestens nach 10 Minuten, höchstens 3 am Tag).

*Stand 29.12.2026. Die Brevo-Hilfe ließ sich nur über die Suche lesen; Menünamen bei Brevo und Supabase können leicht abweichen. Quelle zur IP-Sperre: help.brevo.com/hc/en-us/articles/5740111683858*
