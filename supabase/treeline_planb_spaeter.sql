-- =====================================================================
-- Treeline – Plan B (SPÄTER, erst wenn es die Mail-Anmeldung gibt – jetzt NICHT ausführen)
-- Ablauf: Spieler registriert sich mit Mail (Supabase Auth) → gibt im Spiel Code + PIN ein
--         → treeline_uebernehmen() kopiert den Spielstand in sein Konto → der Code wird gelöscht.
-- Braucht Teil 1 (treeline_teil1.sql).
-- =====================================================================

create table if not exists public.treeline_konten (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  spielstand    jsonb  not null default '{}'::jsonb,
  version       int    not null default 0,
  geaendert_ms  bigint not null default 0,
  alter_code    text,                       -- nur zur Nachvollziehbarkeit, welcher Code übernommen wurde
  erstellt      timestamptz not null default now(),
  aktualisiert  timestamptz not null default now()
);
alter table public.treeline_konten enable row level security;
revoke all on table public.treeline_konten from public, anon, authenticated;
-- Angemeldete Spieler dürfen nur ihren eigenen Eintrag lesen
drop policy if exists "eigener Spielstand lesen" on public.treeline_konten;
create policy "eigener Spielstand lesen" on public.treeline_konten for select to authenticated using (user_id = auth.uid());
grant select on table public.treeline_konten to authenticated;

-- Code + PIN → Spielstand ins eigene Konto, danach Code löschen
create or replace function public.treeline_uebernehmen(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s treeline_spieler%rowtype; uid uuid := auth.uid();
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
  insert into treeline_konten(user_id, spielstand, version, geaendert_ms, alter_code)
  values (uid, s.spielstand, s.version, s.geaendert_ms, s.code)
  on conflict (user_id) do update
    set spielstand = excluded.spielstand, version = excluded.version, geaendert_ms = excluded.geaendert_ms,
        alter_code = excluded.alter_code, aktualisiert = now()
    where treeline_konten.geaendert_ms < excluded.geaendert_ms;   -- neuester Stand gewinnt
  delete from treeline_spieler where code = s.code;                -- Sitzungen fallen mit weg (cascade)
  return jsonb_build_object('ok', true, 'spielstand', s.spielstand, 'version', s.version, 'geaendert_ms', s.geaendert_ms);
end $$;

-- Speichern ins Konto (später statt treeline_speichern, wenn man mit Mail angemeldet ist)
create or replace function public.treeline_konto_speichern(p_spielstand jsonb, p_version int, p_geaendert_ms bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); alt bigint;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  if octet_length(coalesce(p_spielstand, '{}'::jsonb)::text) > 300000 then return jsonb_build_object('ok', false, 'fehler', 'zu_gross'); end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  select geaendert_ms into alt from treeline_konten where user_id = uid for update;
  if p_geaendert_ms <= alt then return jsonb_build_object('ok', false, 'fehler', 'aelter', 'geaendert_ms', alt); end if;
  update treeline_konten set spielstand = p_spielstand, version = p_version, geaendert_ms = p_geaendert_ms, aktualisiert = now()
   where user_id = uid;
  return jsonb_build_object('ok', true, 'geaendert_ms', p_geaendert_ms);
end $$;

revoke all on function public.treeline_uebernehmen(text, text)              from public, anon, authenticated;
revoke all on function public.treeline_konto_speichern(jsonb, int, bigint)  from public, anon, authenticated;
grant execute on function public.treeline_uebernehmen(text, text)             to authenticated;   -- nur mit Mail-Konto
grant execute on function public.treeline_konto_speichern(jsonb, int, bigint) to authenticated;
