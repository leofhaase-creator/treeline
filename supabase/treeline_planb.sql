-- =====================================================================
-- Treeline – Plan B: Spielstand im Mail-Konto (Supabase Auth)
-- Braucht Teil 1 (treeline_teil1.sql). Einmal komplett in Supabase → SQL Editor einfügen und „Run“ drücken.
-- Kann gefahrlos noch einmal ausgeführt werden (ändert keine Spielstände).
--
-- Ablauf: Spieler meldet sich mit Mail + Passwort an (Supabase Auth). Der Spielstand liegt dann in treeline_konten.
--         Wer schon einen Spielercode hat, gibt Code + PIN ein → treeline_uebernehmen() kopiert den Stand ins Konto
--         und löscht den Code (die Code-Anmeldung bleibt für alle anderen bestehen).
-- Gespeichert wird: Spielstand, Häkchen „Update-Mails“, Zeitstempel. Die Mail-Adresse verwaltet Supabase Auth selbst.
-- Das Spiel ruft nur diese Funktionen auf (nur mit Mail-Anmeldung, nicht anonym):
--   treeline_konto_laden, treeline_konto_speichern, treeline_uebernehmen, treeline_konto_einstellungen, treeline_konto_loeschen
-- =====================================================================

create table if not exists public.treeline_konten (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  spielstand    jsonb  not null default '{}'::jsonb,
  version       int    not null default 0,
  geaendert_ms  bigint not null default 0,
  update_mails  boolean not null default false,   -- Häkchen „Update-Mails bekommen“ (Standard aus)
  alter_code    text,                              -- welcher Spielercode übernommen wurde (nur zur Nachvollziehbarkeit)
  erstellt      timestamptz not null default now(),
  aktualisiert  timestamptz not null default now()
);
alter table public.treeline_konten add column if not exists update_mails boolean not null default false;

-- Niemand darf direkt auf die Tabelle zugreifen – nur über die Funktionen unten.
alter table public.treeline_konten enable row level security;
drop policy if exists "eigener Spielstand lesen" on public.treeline_konten;
revoke all on table public.treeline_konten from public, anon, authenticated;

-- ---------- Konto-Stand laden (legt das Konto beim ersten Mal an) ----------
create or replace function public.treeline_konto_laden()
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); k treeline_konten%rowtype;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  select * into k from treeline_konten where user_id = uid;
  return jsonb_build_object('ok', true, 'spielstand', k.spielstand, 'version', k.version,
                            'geaendert_ms', k.geaendert_ms, 'update_mails', k.update_mails);
end $$;

-- ---------- Speichern ins Konto (neuester Stand gewinnt) ----------
create or replace function public.treeline_konto_speichern(p_spielstand jsonb, p_version int, p_geaendert_ms bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); alt bigint;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object' then return jsonb_build_object('ok', false, 'fehler', 'leer'); end if;
  if octet_length(p_spielstand::text) > 300000 then return jsonb_build_object('ok', false, 'fehler', 'zu_gross'); end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  select geaendert_ms into alt from treeline_konten where user_id = uid for update;
  if coalesce(p_geaendert_ms, 0) <= alt then return jsonb_build_object('ok', false, 'fehler', 'aelter', 'geaendert_ms', alt); end if;
  update treeline_konten set spielstand = p_spielstand, version = coalesce(p_version, 0), geaendert_ms = p_geaendert_ms, aktualisiert = now()
   where user_id = uid;
  return jsonb_build_object('ok', true, 'geaendert_ms', p_geaendert_ms);
end $$;

-- ---------- Spielercode + PIN → Spielstand ins Konto, danach Code löschen ----------
create or replace function public.treeline_uebernehmen(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s treeline_spieler%rowtype; uid uuid := auth.uid(); k treeline_konten%rowtype; neu boolean;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  p_code := upper(trim(coalesce(p_code, '')));
  select * into s from treeline_spieler where code = p_code for update;
  if not found then return jsonb_build_object('ok', false, 'fehler', 'unbekannt'); end if;
  if s.gesperrt_bis is not null and s.gesperrt_bis > now() then
    return jsonb_build_object('ok', false, 'fehler', 'gesperrt', 'sekunden', ceil(extract(epoch from s.gesperrt_bis - now()))::int);
  end if;
  if not (coalesce(p_pin, '') ~ '^[0-9]{4}$' and crypt(p_pin, s.pin_hash) = s.pin_hash) then
    if s.fehlversuche + 1 >= 5 then
      update treeline_spieler set fehlversuche = 0, gesperrt_bis = now() + interval '10 minutes' where code = p_code;
      return jsonb_build_object('ok', false, 'fehler', 'gesperrt', 'sekunden', 600);
    end if;
    update treeline_spieler set fehlversuche = s.fehlversuche + 1 where code = p_code;
    return jsonb_build_object('ok', false, 'fehler', 'pin', 'rest', 5 - (s.fehlversuche + 1));
  end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  update treeline_konten set spielstand = s.spielstand, version = s.version, geaendert_ms = s.geaendert_ms,
         alter_code = s.code, aktualisiert = now()
   where user_id = uid and geaendert_ms < s.geaendert_ms;          -- neuester Stand gewinnt
  neu := found;                                                     -- false = Konto hatte schon einen neueren Stand
  delete from treeline_spieler where code = s.code;                 -- Sitzungen fallen mit weg (cascade)
  select * into k from treeline_konten where user_id = uid;
  return jsonb_build_object('ok', true, 'spielstand', k.spielstand, 'version', k.version, 'geaendert_ms', k.geaendert_ms,
                            'update_mails', k.update_mails, 'code', s.code, 'code_neuer', neu);
end $$;

-- ---------- Häkchen „Update-Mails bekommen“ ----------
create or replace function public.treeline_konto_einstellungen(p_update_mails boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  update treeline_konten set update_mails = coalesce(p_update_mails, false), aktualisiert = now() where user_id = uid;
  return jsonb_build_object('ok', true, 'update_mails', coalesce(p_update_mails, false));
end $$;

-- ---------- Konto löschen (Mail-Adresse, Passwort und Spielstand – endgültig) ----------
create or replace function public.treeline_konto_loeschen()
returns jsonb language plpgsql security definer set search_path = public, auth, extensions, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  delete from public.treeline_konten where user_id = uid;
  delete from auth.users where id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Spielerliste für Leopold (nur im Supabase-Dashboard sichtbar: Table Editor → treeline_spielerliste) ----------
create or replace view public.treeline_spielerliste with (security_invoker = true) as
  select u.email, k.update_mails, k.alter_code,
         (k.spielstand->>'geld')::numeric          as geld,
         (k.spielstand->>'punkteGesamt')::numeric  as punkte_gesamt,
         k.erstellt, k.aktualisiert
    from public.treeline_konten k join auth.users u on u.id = k.user_id
   order by k.aktualisiert desc;
revoke all on table public.treeline_spielerliste from public, anon, authenticated;

-- ---------- Rechte: nur mit Mail-Anmeldung aufrufbar ----------
revoke all on function public.treeline_konto_laden()                         from public, anon, authenticated;
revoke all on function public.treeline_konto_speichern(jsonb, int, bigint)   from public, anon, authenticated;
revoke all on function public.treeline_uebernehmen(text, text)               from public, anon, authenticated;
revoke all on function public.treeline_konto_einstellungen(boolean)          from public, anon, authenticated;
revoke all on function public.treeline_konto_loeschen()                      from public, anon, authenticated;
grant execute on function public.treeline_konto_laden()                       to authenticated;
grant execute on function public.treeline_konto_speichern(jsonb, int, bigint) to authenticated;
grant execute on function public.treeline_uebernehmen(text, text)             to authenticated;
grant execute on function public.treeline_konto_einstellungen(boolean)        to authenticated;
grant execute on function public.treeline_konto_loeschen()                    to authenticated;

-- Fertig. Unten sollte „Success. No rows returned“ stehen.
