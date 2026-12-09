#!/usr/bin/env python3
"""Legt im Ersatz-Server das Konto alt6@test.de (Passwort geheim123) mit einem v6-Stand an: Quad gekauft, 1 Mais-Sack auf dem Quad, 70.000 $.
Braucht: ersatz_server.py auf :8787 und PostgreSQL (-h /tmp -p 5433 -U postgres)."""
import json, subprocess, time, urllib.request
KEY = 'sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE'
PG = ['psql', '-X', '-q', '-At', '-h', '/tmp', '-p', '5433', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1']
MAIL = 'alt6@test.de'
r = urllib.request.Request('http://localhost:8787/auth/v1/signup', data=json.dumps({'email': MAIL, 'password': 'geheim123'}).encode(),
                           headers={'apikey': KEY, 'Content-Type': 'application/json'}, method='POST')
try:
    uid = json.load(urllib.request.urlopen(r))['user']['id']
except urllib.error.HTTPError:
    uid = subprocess.run(PG + ['-c', "select id from auth.users where email='%s'" % MAIL], capture_output=True, text=True).stdout.strip()
ms = int(time.time() * 1000) - 3600 * 1000
stand = {'v': 6, 't': ms, 'geld': 70000, 'punkte': 3, 'punkteGesamt': 3,
         'ausruestung': {'weapons': ['r308'], 'glasses': ['z28'], 'binos': ['g8'], 'supps': [], 'ammo': {'r308_tm': 20}, 'fit': {}, 'active': 'r308', 'vehicles': ['quad'], 'extras': []},
         'modus': 'insel', 'wegpunkte': {'n': 0, 'list': []}, 'strecke': [{'name': 'Rehbock'}], 'schuesse': {'gesamt': 1, 'liste': []},
         'uhrzeitMin': 600, 'tag': 2, 'einstellungen': {'map': 'insel'}, 'nullung': {'r308': 100}, 'spielmodus': 'frei', 'story': None, 'modusAblage': None,
         'wildkammer': None, 'kirrung': {'v': 1, 'ware': [], 'carry': None, 'ql': [{'art': 'mais', 'menge': 1, 'kauf': 0}], 'qs': 'h', 'trog': [], 'salz': False, 'last': 0}}
t = '$tl$'
sql = ("insert into treeline_konten(user_id) values ('{u}') on conflict do nothing; "
       "update treeline_konten set spielstand={t}{s}{t}::jsonb, version=6, geaendert_ms={ms} where user_id='{u}';").format(u=uid, t=t, s=json.dumps(stand), ms=ms)
p = subprocess.run(PG + ['-c', sql], capture_output=True, text=True)
if p.returncode: raise SystemExit(p.stderr)
print(MAIL, 'v6 angelegt')
