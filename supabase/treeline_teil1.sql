-- =====================================================================
-- Treeline – Spielstände mit Spielercode + PIN (Teil 1)
-- Einmal komplett in Supabase → SQL Editor einfügen und „Run“ drücken.
-- Kann gefahrlos noch einmal ausgeführt werden (ändert keine Spielstände).
--
-- Gespeichert wird nur: Code, PIN als Hash, Spielstand. Keine Namen, keine Mails.
-- Das Spiel darf NICHT direkt in die Tabellen schauen. Es ruft nur diese Funktionen auf:
--   treeline_erstellen   Code + PIN anlegen
--   treeline_anmelden    Code + PIN prüfen, Spielstand laden (5 Fehlversuche → 10 Minuten Sperre)
--   treeline_laden       Spielstand laden mit dem Gerät-Schlüssel („Angemeldet bleiben“)
--   treeline_speichern   Spielstand speichern (neuester Stand gewinnt)
--   treeline_abmelden    Gerät-Schlüssel löschen
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tabellen ----------
create table if not exists public.treeline_spieler (
  code          text primary key
                check (code ~ '^[A-ZÄÖÜ]{2}(0[1-9]|[12][0-9]|3[01])[A-ZÄÖÜ]([2-9]|[1-9][0-9])?$'),
  pin_hash      text   not null,                       -- PIN nur als bcrypt-Hash (pgcrypto)
  spielstand    jsonb  not null default '{}'::jsonb,
  version       int    not null default 0,             -- Format-Version des Spielstands
  geaendert_ms  bigint not null default 0,             -- Zeitstempel aus dem Spiel: neuester gewinnt
  erstellt      timestamptz not null default now(),
  aktualisiert  timestamptz not null default now(),
  fehlversuche  int    not null default 0,
  gesperrt_bis  timestamptz
);

-- Ein Eintrag je Gerät, auf dem man angemeldet ist (nur der Hash des Gerät-Schlüssels)
create table if not exists public.treeline_sitzungen (
  token_hash  text primary key,
  code        text not null references public.treeline_spieler(code) on delete cascade on update cascade,
  erstellt    timestamptz not null default now(),
  zuletzt     timestamptz not null default now()
);
create index if not exists treeline_sitzungen_code on public.treeline_sitzungen(code);

-- Niemand darf direkt auf die Tabellen zugreifen – nur über die Funktionen unten.
alter table public.treeline_spieler   enable row level security;
alter table public.treeline_sitzungen enable row level security;
revoke all on table public.treeline_spieler, public.treeline_sitzungen from public, anon, authenticated;

-- ---------- Hilfsfunktionen (nicht von außen aufrufbar) ----------
create or replace function public.treeline_code_ok(p_code text) returns boolean
language sql immutable set search_path = public, extensions, pg_temp as $$
  select p_code ~ '^[A-ZÄÖÜ]{2}(0[1-9]|[12][0-9]|3[01])[A-ZÄÖÜ]([2-9]|[1-9][0-9])?$'
$$;

create or replace function public.treeline_neue_sitzung(p_code text) returns text
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare t text := encode(gen_random_bytes(24), 'hex');
begin
  insert into treeline_sitzungen(token_hash, code) values (encode(digest(t, 'sha256'), 'hex'), p_code);
  -- höchstens 10 Geräte je Code, die ältesten fliegen raus
  delete from treeline_sitzungen where code = p_code and token_hash in (
    select token_hash from treeline_sitzungen where code = p_code order by zuletzt desc offset 10);
  return t;
end $$;

create or replace function public.treeline_sitzung_ok(p_code text, p_token text) returns boolean
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if p_token is null or length(p_token) <> 48 then return false; end if;
  update treeline_sitzungen set zuletzt = now()
   where token_hash = encode(digest(p_token, 'sha256'), 'hex') and code = p_code;
  return found;
end $$;

-- ---------- 1) Code erstellen ----------
create or replace function public.treeline_erstellen(p_code text, p_pin text, p_spielstand jsonb default null,
                                                     p_version int default 0, p_geaendert_ms bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare n int; v text;
begin
  p_code := upper(trim(coalesce(p_code, '')));
  if not treeline_code_ok(p_code) then return jsonb_build_object('ok', false, 'fehler', 'format'); end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then return jsonb_build_object('ok', false, 'fehler', 'pin_format'); end if;
  if p_spielstand is not null and octet_length(p_spielstand::text) > 300000 then
    return jsonb_build_object('ok', false, 'fehler', 'zu_gross'); end if;
  begin
    insert into treeline_spieler(code, pin_hash, spielstand, version, geaendert_ms)
    values (p_code, crypt(p_pin, gen_salt('bf', 8)), coalesce(p_spielstand, '{}'::jsonb),
            coalesce(p_version, 0), coalesce(p_geaendert_ms, 0));
  exception when unique_violation then
    -- vergeben: nächste freie Zahl vorschlagen (SA07D → SA07D2, SA07D3 …)
    for n in 2..99 loop
      v := regexp_replace(p_code, '[0-9]+$', '') || n;   -- Code endet immer mit dem Buchstaben, dahinter die Zahl
      if not exists (select 1 from treeline_spieler where code = v) then
        return jsonb_build_object('ok', false, 'fehler', 'vergeben', 'vorschlag', v);
      end if;
    end loop;
    return jsonb_build_object('ok', false, 'fehler', 'vergeben');
  end;
  return jsonb_build_object('ok', true, 'code', p_code, 'token', treeline_neue_sitzung(p_code));
end $$;

-- ---------- 2) Mit Code + PIN anmelden ----------
create or replace function public.treeline_anmelden(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s treeline_spieler%rowtype;
begin
  p_code := upper(trim(coalesce(p_code, '')));
  select * into s from treeline_spieler where code = p_code for update;
  if not found then return jsonb_build_object('ok', false, 'fehler', 'unbekannt'); end if;
  if s.gesperrt_bis is not null and s.gesperrt_bis > now() then
    return jsonb_build_object('ok', false, 'fehler', 'gesperrt',
      'sekunden', ceil(extract(epoch from s.gesperrt_bis - now()))::int);
  end if;
  if coalesce(p_pin, '') ~ '^[0-9]{4}$' and crypt(p_pin, s.pin_hash) = s.pin_hash then
    update treeline_spieler set fehlversuche = 0, gesperrt_bis = null where code = p_code;
    return jsonb_build_object('ok', true, 'code', s.code, 'token', treeline_neue_sitzung(s.code),
      'spielstand', s.spielstand, 'version', s.version, 'geaendert_ms', s.geaendert_ms);
  end if;
  -- falsche PIN
  if s.fehlversuche + 1 >= 5 then
    update treeline_spieler set fehlversuche = 0, gesperrt_bis = now() + interval '10 minutes' where code = p_code;
    return jsonb_build_object('ok', false, 'fehler', 'gesperrt', 'sekunden', 600);
  end if;
  update treeline_spieler set fehlversuche = s.fehlversuche + 1 where code = p_code;
  return jsonb_build_object('ok', false, 'fehler', 'pin', 'rest', 5 - (s.fehlversuche + 1));
end $$;

-- ---------- 3) Laden mit Gerät-Schlüssel („Angemeldet bleiben“) ----------
create or replace function public.treeline_laden(p_code text, p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s treeline_spieler%rowtype;
begin
  p_code := upper(trim(coalesce(p_code, '')));
  if not treeline_sitzung_ok(p_code, p_token) then return jsonb_build_object('ok', false, 'fehler', 'sitzung'); end if;
  select * into s from treeline_spieler where code = p_code;
  return jsonb_build_object('ok', true, 'code', s.code, 'spielstand', s.spielstand,
                            'version', s.version, 'geaendert_ms', s.geaendert_ms);
end $$;

-- ---------- 4) Speichern (neuester Stand gewinnt) ----------
create or replace function public.treeline_speichern(p_code text, p_token text, p_spielstand jsonb,
                                                     p_version int, p_geaendert_ms bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare alt bigint;
begin
  p_code := upper(trim(coalesce(p_code, '')));
  if not treeline_sitzung_ok(p_code, p_token) then return jsonb_build_object('ok', false, 'fehler', 'sitzung'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object' then return jsonb_build_object('ok', false, 'fehler', 'leer'); end if;
  if octet_length(p_spielstand::text) > 300000 then return jsonb_build_object('ok', false, 'fehler', 'zu_gross'); end if;
  select geaendert_ms into alt from treeline_spieler where code = p_code for update;
  if coalesce(p_geaendert_ms, 0) <= alt then
    return jsonb_build_object('ok', false, 'fehler', 'aelter', 'geaendert_ms', alt);
  end if;
  update treeline_spieler set spielstand = p_spielstand, version = coalesce(p_version, 0),
         geaendert_ms = p_geaendert_ms, aktualisiert = now()
   where code = p_code;
  return jsonb_build_object('ok', true, 'geaendert_ms', p_geaendert_ms);
end $$;

-- ---------- 5) Abmelden (nur dieses Gerät) ----------
create or replace function public.treeline_abmelden(p_code text, p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  delete from treeline_sitzungen
   where code = upper(trim(coalesce(p_code, ''))) and token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Rechte: nur die fünf Funktionen sind von außen aufrufbar ----------
revoke all on function public.treeline_code_ok(text)                     from public, anon, authenticated;
revoke all on function public.treeline_neue_sitzung(text)                from public, anon, authenticated;
revoke all on function public.treeline_sitzung_ok(text, text)            from public, anon, authenticated;
revoke all on function public.treeline_erstellen(text, text, jsonb, int, bigint)       from public, anon, authenticated;
revoke all on function public.treeline_anmelden(text, text)                            from public, anon, authenticated;
revoke all on function public.treeline_laden(text, text)                               from public, anon, authenticated;
revoke all on function public.treeline_speichern(text, text, jsonb, int, bigint)       from public, anon, authenticated;
revoke all on function public.treeline_abmelden(text, text)                            from public, anon, authenticated;
grant execute on function public.treeline_erstellen(text, text, jsonb, int, bigint)    to anon, authenticated;
grant execute on function public.treeline_anmelden(text, text)                         to anon, authenticated;
grant execute on function public.treeline_laden(text, text)                            to anon, authenticated;
grant execute on function public.treeline_speichern(text, text, jsonb, int, bigint)    to anon, authenticated;
grant execute on function public.treeline_abmelden(text, text)                         to anon, authenticated;

-- Fertig. Unten sollte „Success. No rows returned“ stehen.
