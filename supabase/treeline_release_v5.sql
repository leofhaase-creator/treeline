-- =====================================================================
-- Treeline – Release 12/2026 (Spielstand-Version 5): zusätzliche Sperre beim Speichern
-- Braucht Plan B (treeline_planb.sql). Einmal komplett in Supabase → SQL Editor einfügen und „Run“ drücken.
-- Kann gefahrlos noch einmal ausgeführt werden (ändert keine Spielstände).
--
-- Was neu ist: Ein Spielstand mit KLEINERER Versionsnummer darf einen Stand mit größerer Nummer nicht überschreiben.
-- Beispiel: Auf dem Laptop ist noch ein altes Spiel-Fenster (Version 3) offen, auf dem iPad wurde schon mit
-- Version 5 gespielt (Story-Modus). Ohne diese Sperre könnte das alte Fenster den neuen Stand überschreiben.
-- Das Spiel bekommt dann „aelter“ zurück und zeigt: „Auf einem anderen Gerät wurde später gespielt …“.
-- Wie bisher gilt außerdem: neuester Zeitstempel gewinnt.
-- =====================================================================

create or replace function public.treeline_konto_speichern(p_spielstand jsonb, p_version int, p_geaendert_ms bigint)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid(); alt bigint; altv int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'fehler', 'nicht_angemeldet'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object' then return jsonb_build_object('ok', false, 'fehler', 'leer'); end if;
  if octet_length(p_spielstand::text) > 300000 then return jsonb_build_object('ok', false, 'fehler', 'zu_gross'); end if;
  insert into treeline_konten(user_id) values (uid) on conflict do nothing;
  select geaendert_ms, version into alt, altv from treeline_konten where user_id = uid for update;
  if coalesce(p_geaendert_ms, 0) <= alt then return jsonb_build_object('ok', false, 'fehler', 'aelter', 'geaendert_ms', alt); end if;
  -- neu: ältere Spielfassung darf eine neuere nicht überschreiben
  if coalesce(p_version, 0) < coalesce(altv, 0) then return jsonb_build_object('ok', false, 'fehler', 'aelter', 'geaendert_ms', alt, 'version', altv); end if;
  update treeline_konten set spielstand = p_spielstand, version = coalesce(p_version, 0), geaendert_ms = p_geaendert_ms, aktualisiert = now()
   where user_id = uid;
  return jsonb_build_object('ok', true, 'geaendert_ms', p_geaendert_ms);
end $$;

revoke all on function public.treeline_konto_speichern(jsonb, int, bigint) from public, anon, authenticated;
grant execute on function public.treeline_konto_speichern(jsonb, int, bigint) to authenticated;
