-- =====================================================================
-- Treeline – Update-Mails (Einwilligung mit Bestätigung, Abmelden, Versand)
-- Braucht Plan B (treeline_planb.sql). Einmal komplett in Supabase → SQL Editor einfügen und „Run“ drücken.
-- Kann gefahrlos noch einmal ausgeführt werden. Löscht nichts.
--
-- Zählt für eine Update-Mail nur: Häkchen an UND Link in der Bestätigungs-Mail angetippt.
-- Schlüssel stehen NICHT hier, sondern in Supabase → Vault:
--   brevo_api_key   (Pflicht)   Schlüssel von Brevo
--   mail_antwort    (freiwillig) Antwort-Adresse
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;
-- pg_net verschickt die Bestätigungs-Mail direkt aus der Datenbank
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
  confirm_hash     text,                        -- Bestätigungs-Link (nur als Prüfwert)
  confirm_email    text,
  confirm_bis      timestamptz,
  gesendet_am      timestamptz,                 -- letzte Bestätigungs-Mail
  sende_tag        date,
  sende_zahl       int not null default 0,      -- Bestätigungs-Mails an diesem Tag
  bestaetigt_am    timestamptz,                 -- erst damit zählt die Einwilligung
  bestaetigt_email text,
  abmelde_token    text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  abgemeldet_am    timestamptz
);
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

-- ---------- Bestätigungs-Mail verschicken (nur intern) ----------
create or replace function public.treeline_mail_bestaetigung_senden(p_uid uuid)
returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare e treeline_mail_einwilligung%rowtype; mail text; schluessel text; antwort text; t text; link text; n int; inhalt jsonb;
begin
  select email into mail from auth.users where id = p_uid;
  select * into e from treeline_mail_einwilligung where user_id = p_uid for update;
  if mail is null or not found then return 'fehler'; end if;
  if e.bestaetigt_am is not null and e.bestaetigt_email = mail then return 'bestaetigt'; end if;
  -- Bremsen: je Konto alle 10 Minuten und höchstens 3 am Tag, alle zusammen höchstens 60 am Tag
  if e.gesendet_am > now() - interval '10 minutes' then return 'warten'; end if;
  if e.sende_tag = current_date and e.sende_zahl >= 3 then return 'warten'; end if;
  select coalesce(sum(sende_zahl), 0) into n from treeline_mail_einwilligung where sende_tag = current_date;
  if n >= 60 then return 'warten'; end if;
  begin
    select decrypted_secret into schluessel from vault.decrypted_secrets where name = 'brevo_api_key';
    select decrypted_secret into antwort from vault.decrypted_secrets where name = 'mail_antwort';
    if coalesce(schluessel, '') = '' then return 'nicht_eingerichtet'; end if;
    t := encode(gen_random_bytes(24), 'hex');
    link := 'https://leofhaase-creator.github.io/treeline/mails.html?bestaetigen=' || t;
    inhalt := jsonb_build_object(
      'sender', jsonb_build_object('name', 'Treeline', 'email', 'info@treeline-jagd.de'),
      'to', jsonb_build_array(jsonb_build_object('email', mail)),
      'subject', 'Treeline: Bitte bestätige die Update-Mails',
      'htmlContent',
        '<!doctype html><html lang="de"><body style="margin:0;padding:16px;background:#14110d;font-family:Arial,Helvetica,sans-serif">'
        '<div style="max-width:520px;margin:0 auto;background:#fffaf2;border-radius:14px;padding:24px;color:#22190f;font-size:17px;line-height:1.45">'
        '<h1 style="font-size:23px;margin:0 0 12px">Fast geschafft</h1>'
        '<p>Du möchtest bei großen Updates von Treeline eine Mail bekommen. Bitte bestätige das:</p>'
        '<p style="text-align:center;margin:24px 0"><a href="' || link || '" style="display:inline-block;background:#c8461f;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:10px">Ja, bestätigen</a></p>'
        '<p style="font-size:14px;color:#6b5c4b">Warst du das nicht? Dann mach einfach nichts – du bekommst keine Update-Mails. Der Link gilt 7 Tage.</p>'
        '<p style="font-size:14px"><a href="https://leofhaase-creator.github.io/treeline/datenschutz.html#impressum" style="color:#8a3a1a">Impressum und Datenschutz</a></p>'
        '</div></body></html>',
      'textContent', 'Bitte bestätige die Update-Mails von Treeline: ' || link || E'\n\nWarst du das nicht? Dann mach einfach nichts. Der Link gilt 7 Tage.');
    if coalesce(antwort, '') <> '' then
      inhalt := inhalt || jsonb_build_object('replyTo', jsonb_build_object('email', antwort));
    end if;
    perform net.http_post(url := 'https://api.brevo.com/v3/smtp/email', body := inhalt,
      headers := jsonb_build_object('api-key', schluessel, 'Content-Type', 'application/json', 'Accept', 'application/json'));
  exception when others then
    return 'nicht_eingerichtet';
  end;
  update treeline_mail_einwilligung
     set confirm_hash = encode(digest(t, 'sha256'), 'hex'), confirm_email = mail, confirm_bis = now() + interval '7 days',
         gesendet_am = now(), sende_zahl = case when sende_tag = current_date then sende_zahl + 1 else 1 end, sende_tag = current_date
   where user_id = p_uid;
  return 'gesendet';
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
  return jsonb_build_object('ok', true, 'gefragt', e.gefragt_am is not null, 'will', coalesce(will, false),
                            'bestaetigt', coalesce(e.bestaetigt_am is not null and e.bestaetigt_email = mail, false));
end $$;

-- ---------- Im Spiel (angemeldet): Ja oder Nein ----------
create or replace function public.treeline_mail_antwort(p_ja boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); ja boolean := coalesce(p_ja, false); mail_status text := 'aus';
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  insert into treeline_mail_einwilligung(user_id) values (uid) on conflict do nothing;
  update treeline_mail_einwilligung set gefragt_am = now(), antwort = ja where user_id = uid;
  update treeline_konten set update_mails = ja, aktualisiert = now() where user_id = uid;
  if ja then
    mail_status := treeline_mail_bestaetigung_senden(uid);
  else
    update treeline_mail_einwilligung set bestaetigt_am = null, bestaetigt_email = null, confirm_hash = null where user_id = uid;
  end if;
  return jsonb_build_object('ok', true, 'update_mails', ja, 'mail', mail_status);
end $$;

-- ---------- Link aus der Mail (ohne Anmeldung): bestätigen ----------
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
     set antwort = false, gefragt_am = coalesce(gefragt_am, now()), bestaetigt_am = null, bestaetigt_email = null,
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
revoke all on function public.treeline_mail_bestaetigung_senden(uuid)        from public, anon, authenticated;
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
