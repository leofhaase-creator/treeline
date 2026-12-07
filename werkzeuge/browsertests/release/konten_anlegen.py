#!/usr/bin/env python3
"""Legt im Ersatz-Server Testkonten an und schreibt Spielstände hinein (wie sie auf Supabase liegen).
Aufruf: python3 konten_anlegen.py <testmaterial.json> [--extra]
  Konto 1–5 aus dem Testmaterial → konto1@test.de … konto5@test.de, Passwort geheim123
  --spiel: spiel@test.de mit dem Stand von Konto 4 (für spiel.js)
  --extra: zusätzlich v4testordner@test.de (v4 mit wildkammer) und v4modi@test.de (v4 mit Story-Modus)
Braucht: ersatz_server.py auf :8787 und PostgreSQL (-h /tmp -p 5433 -U postgres)."""
import json, subprocess, sys, urllib.request, copy
KEY = 'sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE'
PG = ['psql', '-X', '-q', '-At', '-h', '/tmp', '-p', '5433', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1']

def signup(mail):
    r = urllib.request.Request('http://localhost:8787/auth/v1/signup', data=json.dumps({'email': mail, 'password': 'geheim123'}).encode(),
                               headers={'apikey': KEY, 'Content-Type': 'application/json'}, method='POST')
    try:
        return json.load(urllib.request.urlopen(r))['user']['id']
    except urllib.error.HTTPError as e:   # gibt es schon → uid aus der Datenbank
        return subprocess.run(PG + ['-c', "select id from auth.users where email='%s'" % mail], capture_output=True, text=True).stdout.strip()

def setze(mail, stand, alter_code=None):
    uid = signup(mail)
    tag = '$tl$'
    sql = ("insert into treeline_konten(user_id) values ('{u}') on conflict do nothing; "
           "update treeline_konten set spielstand={t}{s}{t}::jsonb, version={v}, geaendert_ms={ms}, alter_code={ac} where user_id='{u}';"
           ).format(u=uid, t=tag, s=json.dumps(stand), v=int(stand.get('v', 0)), ms=int(stand.get('t', 0)), ac=("'%s'" % alter_code) if alter_code else 'null')
    p = subprocess.run(PG + ['-c', sql], capture_output=True, text=True)
    if p.returncode: raise SystemExit(p.stderr)
    print(mail, 'v%s' % stand.get('v'), 'Geld', stand.get('geld'))

T = json.load(open(sys.argv[1]))['staende']
if '--spiel' in sys.argv:
    setze('spiel@test.de', copy.deepcopy(T[3]['spielstand'])); raise SystemExit
for i, x in enumerate(T[:5]):
    setze('konto%d@test.de' % (i + 1), x['spielstand'], 'XX01A' if x.get('alter_code_vorhanden') else None)
if '--extra' in sys.argv:
    a = copy.deepcopy(T[1]['spielstand']); a.update(v=4, t=a['t'] + 5, wildkammer={'haken': [], 'ql': [], 'carry': None})
    setze('v4testordner@test.de', a)
    b = copy.deepcopy(T[3]['spielstand'])
    frei = copy.deepcopy(T[0]['spielstand']); frei.update(v=4, spielmodus='frei', story=None)
    b.update(v=4, t=b['t'] + 5, spielmodus='story', story={'xp': 1500, 'fpExtra': 0, 'erforscht': ['lampe', 'k_leise1', 'o_rd1'], 'zeit': 1800, 'einstieg': 0},
             modusAblage={'frei': frei})
    b['geld'] = 4321
    setze('v4modi@test.de', b)
