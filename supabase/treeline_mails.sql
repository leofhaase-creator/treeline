-- =====================================================================
-- Treeline – Update-Mails (Einwilligung, Dankes-Mail, Abmelden, Versand)
-- Braucht Plan B (treeline_planb.sql). Einmal komplett in Supabase → SQL Editor einfügen und „Run“ drücken.
-- Kann gefahrlos noch einmal ausgeführt werden. Löscht nichts.
--
-- Seit 01.01.2027: Ein Ja im Spiel zählt sofort. Es kommt einmal eine Dankes-Mail, danach nur noch Update-Mails.
-- Schlüssel stehen NICHT hier, sondern in Supabase → Vault:
--   brevo_api_key   (Pflicht)   Schlüssel von Brevo
--   mail_antwort    (freiwillig) Antwort-Adresse
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;
-- pg_net verschickt die Dankes-Mail direkt aus der Datenbank
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net;
  end if;
end $$;

-- ---------- Tabellen ----------
create table if not exists public.treeline_mail_einwilligung (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  gefragt_am       timestamptz,                 -- wann zuletzt geantwortet (null = noch nie gefragt)
  antwort          boolean,                     -- Ja / Nein
  confirm_hash     text,                        -- alt: Bestätigungs-Link (nur als Prüfwert)
  confirm_email    text,
  confirm_bis      timestamptz,
  gesendet_am      timestamptz,                 -- alt: letzte Bestätigungs-Mail
  sende_tag        date,
  sende_zahl       int not null default 0,      -- alt
  bestaetigt_am    timestamptz,                 -- seit wann die Einwilligung gilt
  bestaetigt_email text,
  abmelde_token    text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  abgemeldet_am    timestamptz
);
-- neu 01.01.2027
alter table public.treeline_mail_einwilligung add column if not exists danke_am timestamptz;              -- letzte Dankes-Mail
alter table public.treeline_mail_einwilligung add column if not exists frage_v  int not null default 1;   -- welche Fassung der Frage beantwortet ist (jetzt 2: alle werden einmal neu gefragt)
-- Welche Version ging an wen (höchstens einmal je Spieler)
create table if not exists public.treeline_mail_versand (
  version       text not null,
  user_id       uuid not null references auth.users(id) on delete cascade,
  reserviert_am timestamptz not null default now(),
  gesendet_am   timestamptz,
  primary key (version, user_id)
);
-- Für welche Version ist schon eine Testmail raus
create table if not exists public.treeline_mail_tests (
  version text primary key,
  am      timestamptz not null default now()
);

alter table public.treeline_mail_einwilligung enable row level security;
alter table public.treeline_mail_versand      enable row level security;
alter table public.treeline_mail_tests        enable row level security;
revoke all on table public.treeline_mail_einwilligung, public.treeline_mail_versand, public.treeline_mail_tests
  from public, anon, authenticated;

-- ---------- Häkchen geht aus → Bestätigung verfällt (auch wenn eine alte Spielfassung abschaltet) ----------
create or replace function public.treeline_mail_haken_aus()
returns trigger language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  update treeline_mail_einwilligung
     set bestaetigt_am = null, bestaetigt_email = null, confirm_hash = null,
         abgemeldet_am = case when bestaetigt_am is not null then now() else abgemeldet_am end
   where user_id = new.user_id;
  return new;
end $$;
drop trigger if exists treeline_mail_haken on public.treeline_konten;
create trigger treeline_mail_haken after update of update_mails on public.treeline_konten
  for each row when (old.update_mails and not new.update_mails) execute function public.treeline_mail_haken_aus();

-- ---------- Dankes-Mail verschicken (nur intern). Sie ist nur nett gemeint: klappt sie nicht, gilt das Ja trotzdem ----------
drop function if exists public.treeline_mail_bestaetigung_senden(uuid);   -- alte Fassung mit Bestätigungs-Link
create or replace function public.treeline_mail_danke_senden(p_uid uuid)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare e treeline_mail_einwilligung%rowtype; mail text; schluessel text; antwort text; ab text; n int; inhalt jsonb;
begin
  select email into mail from auth.users where id = p_uid;
  select * into e from treeline_mail_einwilligung where user_id = p_uid for update;
  if mail is null or not found then return false; end if;
  -- Bremsen: je Konto höchstens eine in 24 Stunden, alle zusammen höchstens 60 in 24 Stunden
  if e.danke_am > now() - interval '24 hours' then return false; end if;
  select count(*) into n from treeline_mail_einwilligung where danke_am > now() - interval '24 hours';
  if n >= 60 then return false; end if;
  begin
    select decrypted_secret into schluessel from vault.decrypted_secrets where name = 'brevo_api_key';
    select decrypted_secret into antwort from vault.decrypted_secrets where name = 'mail_antwort';
    if coalesce(schluessel, '') = '' then return false; end if;
    ab := 'https://treeline-jagd.de/mails.html?abmelden=' || e.abmelde_token;
    inhalt := jsonb_build_object(
      'sender', jsonb_build_object('name', 'Treeline', 'email', 'info@treeline-jagd.de'),
      'to', jsonb_build_array(jsonb_build_object('email', mail)),
      'subject', 'Danke fürs Anmelden bei Treeline',
      'htmlContent',
        '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"></head><body bgcolor="#0b0907" style="margin:0;padding:0;background:#0b0907"><div style="display:none;max-height:0;overflow:hidden;opacity:0">Ab jetzt verpasst du kein großes Update mehr.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0907"><tr><td align="center" style="padding:14px 10px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1611" style="max-width:560px;border:1px solid #3a3027;border-radius:14px;overflow:hidden"><tr><td bgcolor="#1b1611"><a href="https://treeline-jagd.de/" style="color:#ffd9a8;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:bold"><img src="https://treeline-jagd.de/img/mail_kopf.jpg" alt="Treeline" width="560" style="display:block;width:100%;height:auto;border:0"></a></td></tr><tr><td bgcolor="#1b1611" style="padding:6px 24px 24px;font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.5;color:#fff6ea"><h1 style="font-size:28px;line-height:1.2;margin:8px 0 12px;color:#ffd9a8">Danke fürs Anmelden!</h1><p style="margin:0 0 14px">Ab jetzt schreiben wir dir, wenn es ein großes Update in Treeline gibt. Mehr musst du nicht tun.</p><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:22px auto"><tr><td bgcolor="#c8461f" style="border-radius:10px"><a href="https://treeline-jagd.de/" style="display:inline-block;color:#fff6ea;text-decoration:none;font-weight:bold;font-size:18px;padding:15px 34px">Jetzt ins Revier</a></td></tr></table><p style="margin:0 0 14px">Waidmannsheil<br>Treeline</p><p style="font-size:14px;color:#b8a892;border-top:1px solid #3a3027;padding-top:14px;margin:22px 0 0">Du bekommst diese Mail, weil du im Spiel Update-Mails eingeschaltet hast. Warst du das nicht oder möchtest du keine Mails? <a href="' || ab || '" style="color:#ffb35c">Abmelden</a> · <a href="https://treeline-jagd.de/datenschutz.html#impressum" style="color:#ffb35c">Impressum und Datenschutz</a></p></td></tr></table></td></tr></table></body></html>',
      'textContent', E'Danke fürs Anmelden!\n\nAb jetzt schreiben wir dir, wenn es ein großes Update in Treeline gibt. Mehr musst du nicht tun.\n\nWaidmannsheil\nTreeline\n\nWarst du das nicht oder möchtest du keine Mails? Abmelden: '
        || ab || E'\nImpressum: https://treeline-jagd.de/datenschutz.html#impressum');
    if coalesce(antwort, '') <> '' then
      inhalt := inhalt || jsonb_build_object('replyTo', jsonb_build_object('email', antwort));
    end if;
    perform net.http_post(url := 'https://api.brevo.com/v3/smtp/email', body := inhalt,
      headers := jsonb_build_object('api-key', schluessel, 'Content-Type', 'application/json', 'Accept', 'application/json'));
  exception when others then
    return false;
  end;
  update treeline_mail_einwilligung set danke_am = now() where user_id = p_uid;
  return true;
end $$;

-- ---------- Im Spiel (angemeldet): Stand abfragen ----------
create or replace function public.treeline_mail_status()
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); e treeline_mail_einwilligung%rowtype; will boolean; mail text;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  select * into e from treeline_mail_einwilligung where user_id = uid;
  select update_mails into will from treeline_konten where user_id = uid;
  select email into mail from auth.users where id = uid;
  return jsonb_build_object('ok', true, 'gefragt', coalesce(e.gefragt_am is not null and e.frage_v >= 2, false), 'will', coalesce(will, false),
                            'bestaetigt', coalesce(e.bestaetigt_am is not null and e.bestaetigt_email = mail, false));
end $$;

-- ---------- Im Spiel (angemeldet): Ja oder Nein ----------
create or replace function public.treeline_mail_antwort(p_ja boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); ja boolean := coalesce(p_ja, false); danke boolean := false; adresse text; schon boolean;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  select email into adresse from auth.users where id = uid;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  insert into treeline_mail_einwilligung(user_id) values (uid) on conflict do nothing;
  select bestaetigt_am is not null and bestaetigt_email = adresse and danke_am is not null into schon
    from treeline_mail_einwilligung where user_id = uid;
  update treeline_mail_einwilligung set gefragt_am = now(), antwort = ja, frage_v = 2 where user_id = uid;
  update treeline_konten set update_mails = ja, aktualisiert = now() where user_id = uid;
  if ja then
    update treeline_mail_einwilligung
       set bestaetigt_am = case when bestaetigt_email = adresse then coalesce(bestaetigt_am, now()) else now() end,
           bestaetigt_email = adresse, abgemeldet_am = null
     where user_id = uid;
    if not coalesce(schon, false) then danke := treeline_mail_danke_senden(uid); end if;
  else
    update treeline_mail_einwilligung set bestaetigt_am = null, bestaetigt_email = null, confirm_hash = null where user_id = uid;
  end if;
  return jsonb_build_object('ok', true, 'update_mails', ja, 'mail', case when ja then 'bestaetigt' else 'aus' end, 'danke', danke);
end $$;

-- ---------- Link aus einer alten Bestätigungs-Mail (vor dem 01.01.2027): gilt noch, bis er abläuft ----------
create or replace function public.treeline_mail_bestaetigen(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare e treeline_mail_einwilligung%rowtype;
begin
  if p_token is null or length(p_token) <> 48 then return jsonb_build_object('ok', false, 'fehler', 'ungueltig'); end if;
  select * into e from treeline_mail_einwilligung where confirm_hash = encode(digest(p_token, 'sha256'), 'hex') for update;
  if not found then return jsonb_build_object('ok', false, 'fehler', 'ungueltig'); end if;
  if e.bestaetigt_am is not null then return jsonb_build_object('ok', true); end if;
  if e.confirm_bis < now() then return jsonb_build_object('ok', false, 'fehler', 'abgelaufen'); end if;
  if not exists (select 1 from auth.users u join treeline_konten k on k.user_id = u.id
                  where u.id = e.user_id and u.email = e.confirm_email and k.update_mails) then
    return jsonb_build_object('ok', false, 'fehler', 'ungueltig');
  end if;
  update treeline_mail_einwilligung set bestaetigt_am = now(), bestaetigt_email = confirm_email, abgemeldet_am = null
   where user_id = e.user_id;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Link aus der Mail (ohne Anmeldung): abmelden ----------
create or replace function public.treeline_mail_abmelden(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid;
begin
  select user_id into uid from treeline_mail_einwilligung where abmelde_token = p_token;
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'ungueltig'); end if;
  update treeline_konten set update_mails = false, aktualisiert = now() where user_id = uid;
  update treeline_mail_einwilligung
     set antwort = false, frage_v = 2, gefragt_am = coalesce(gefragt_am, now()), bestaetigt_am = null, bestaetigt_email = null,
         confirm_hash = null, abgemeldet_am = now()
   where user_id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- =====================================================================
-- Versand (nur mit dem geheimen Schlüssel, also nur aus der GitHub Action)
-- =====================================================================
-- Wer darf die Version noch bekommen?
create or replace function public.treeline_mail_offen(p_version text, p_limit int default 280)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare ids jsonb; n int;
begin
  if not exists (select 1 from treeline_mail_tests where version = p_version) then
    return jsonb_build_object('ok', false, 'fehler', 'keine_testmail');
  end if;
  with offen as (
    select e.user_id, e.bestaetigt_am
      from treeline_mail_einwilligung e
      join auth.users u on u.id = e.user_id and u.email = e.bestaetigt_email
      join treeline_konten k on k.user_id = e.user_id and k.update_mails
     where e.bestaetigt_am is not null
       and not exists (select 1 from treeline_mail_versand v where v.version = p_version and v.user_id = e.user_id)
  )
  select (select count(*) from offen),
         (select coalesce(jsonb_agg(x.user_id), '[]'::jsonb)
            from (select user_id from offen order by bestaetigt_am, user_id limit least(greatest(coalesce(p_limit, 280), 0), 280)) x)
    into n, ids;
  return jsonb_build_object('ok', true, 'offen', n, 'ids', ids);
end $$;

-- Direkt vor jeder Mail: Abmeldung prüfen, Platz reservieren, Adresse holen (alles in einem Schritt)
create or replace function public.treeline_mail_holen(p_version text, p_user uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare mail text; tok text;
begin
  if not exists (select 1 from treeline_mail_tests where version = p_version) then
    return jsonb_build_object('ok', false, 'fehler', 'keine_testmail');
  end if;
  select u.email, e.abmelde_token into mail, tok
    from treeline_mail_einwilligung e
    join auth.users u on u.id = e.user_id and u.email = e.bestaetigt_email
    join treeline_konten k on k.user_id = e.user_id and k.update_mails
   where e.user_id = p_user and e.bestaetigt_am is not null
     for update of e, k;
  if not found then return jsonb_build_object('ok', false, 'fehler', 'abgemeldet'); end if;
  insert into treeline_mail_versand(version, user_id) values (p_version, p_user) on conflict do nothing;
  if not found then return jsonb_build_object('ok', false, 'fehler', 'schon'); end if;
  return jsonb_build_object('ok', true, 'email', mail, 'token', tok);
end $$;

-- Ergebnis: verschickt → merken · sicher abgelehnt → wieder freigeben
create or replace function public.treeline_mail_ergebnis(p_version text, p_user uuid, p_gesendet boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if p_gesendet then
    update treeline_mail_versand set gesendet_am = now() where version = p_version and user_id = p_user;
  else
    delete from treeline_mail_versand where version = p_version and user_id = p_user and gesendet_am is null;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Testmail ist raus
create or replace function public.treeline_mail_test_ok(p_version text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  insert into treeline_mail_tests(version) values (p_version) on conflict do nothing;
  return jsonb_build_object('ok', true);
end $$;

-- Abmelde-Link für die Testmail (falls die Testadresse ein Konto hat)
create or replace function public.treeline_mail_test_token(p_email text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare tok text;
begin
  select e.abmelde_token into tok from treeline_mail_einwilligung e join auth.users u on u.id = e.user_id
   where lower(u.email) = lower(p_email);
  return jsonb_build_object('ok', true, 'token', tok);
end $$;

-- ---------- Rechte ----------
revoke all on function public.treeline_mail_haken_aus()                      from public, anon, authenticated;
revoke all on function public.treeline_mail_danke_senden(uuid)               from public, anon, authenticated;
revoke all on function public.treeline_mail_status()                         from public, anon, authenticated;
revoke all on function public.treeline_mail_antwort(boolean)                 from public, anon, authenticated;
revoke all on function public.treeline_mail_bestaetigen(text)                from public, anon, authenticated;
revoke all on function public.treeline_mail_abmelden(text)                   from public, anon, authenticated;
revoke all on function public.treeline_mail_offen(text, int)                 from public, anon, authenticated;
revoke all on function public.treeline_mail_holen(text, uuid)                from public, anon, authenticated;
revoke all on function public.treeline_mail_ergebnis(text, uuid, boolean)    from public, anon, authenticated;
revoke all on function public.treeline_mail_test_ok(text)                    from public, anon, authenticated;
revoke all on function public.treeline_mail_test_token(text)                 from public, anon, authenticated;
grant execute on function public.treeline_mail_status()                      to authenticated;
grant execute on function public.treeline_mail_antwort(boolean)              to authenticated;
grant execute on function public.treeline_mail_bestaetigen(text)             to anon, authenticated;
grant execute on function public.treeline_mail_abmelden(text)                to anon, authenticated;
grant execute on function public.treeline_mail_offen(text, int)              to service_role;
grant execute on function public.treeline_mail_holen(text, uuid)             to service_role;
grant execute on function public.treeline_mail_ergebnis(text, uuid, boolean) to service_role;
grant execute on function public.treeline_mail_test_ok(text)                 to service_role;
grant execute on function public.treeline_mail_test_token(text)              to service_role;

-- Fertig. Unten sollte „Success. No rows returned“ stehen.
