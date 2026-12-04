#!/usr/bin/env python3
"""Lokaler Ersatz-Server für Treeline-Spielstände (nur zum Testen).

Ahmt die Supabase-Schnittstelle nach: POST /rest/v1/rpc/<funktion> mit Header 'apikey'.
Dahinter läuft eine echte lokale PostgreSQL mit genau dem SQL aus supabase/treeline_teil1.sql,
und jeder Aufruf läuft wie bei Supabase als Rolle 'anon' (also mit denselben Rechten).

Start:  python3 werkzeuge/ersatz_server.py --port 8787 --pg "-h /tmp -p 5433 -U postgres"
Spiel:  http://localhost:8000/index.html?server=http://localhost:8787
"""
import argparse, json, secrets, subprocess, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SIG = {  # Funktion → Parameter (Name, Typ), wie im SQL
    'treeline_erstellen': [('p_code', 'text'), ('p_pin', 'text'), ('p_spielstand', 'jsonb'), ('p_version', 'int'), ('p_geaendert_ms', 'bigint')],
    'treeline_anmelden': [('p_code', 'text'), ('p_pin', 'text')],
    'treeline_laden': [('p_code', 'text'), ('p_token', 'text')],
    'treeline_speichern': [('p_code', 'text'), ('p_token', 'text'), ('p_spielstand', 'jsonb'), ('p_version', 'int'), ('p_geaendert_ms', 'bigint')],
    'treeline_abmelden': [('p_code', 'text'), ('p_token', 'text')],
}
ARGS = None
LOG = []


def call(fn, body):
    if fn not in SIG:
        # wie PostgREST: unbekannte/gesperrte Funktion
        return 404, {'code': 'PGRST202', 'message': 'Could not find the function public.%s' % fn}
    tag = 'tl' + secrets.token_hex(6)
    raw = json.dumps(body)
    parts = []
    for name, typ in SIG[fn]:
        if name not in body:
            continue
        if typ == 'text':
            parts.append("%s := (j->>'%s')" % (name, name))
        elif typ == 'jsonb':
            parts.append("%s := nullif(j->'%s','null'::jsonb)" % (name, name))
        else:
            parts.append("%s := (j->>'%s')::%s" % (name, name, typ))
    sql = "set role anon; with a as (select $%s$%s$%s$::jsonb j) select public.%s(%s)::text from a" % (tag, raw, tag, fn, ', '.join(parts))
    p = subprocess.run(['psql', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1'] + ARGS.pg.split() + ['-c', sql], capture_output=True, text=True)
    if p.returncode != 0:
        msg = p.stderr.strip().splitlines()[-1] if p.stderr.strip() else 'Fehler'
        return (401 if 'permission denied' in msg else 400), {'message': msg}
    return 200, json.loads(p.stdout.strip().splitlines()[-1])


class H(BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'apikey, content-type, authorization, x-client-info')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        data = self.rfile.read(n) if n else b'{}'
        if not self.path.startswith('/rest/v1/rpc/'):
            return self.out(404, {'message': 'nicht gefunden'})
        if self.headers.get('apikey') != ARGS.key:
            return self.out(401, {'message': 'Invalid API key'})
        fn = self.path.split('/rest/v1/rpc/')[1].split('?')[0]
        try:
            body = json.loads(data or b'{}')
        except Exception:
            return self.out(400, {'message': 'kein JSON'})
        st, res = call(fn, body)
        LOG.append((fn, st, {k: v for k, v in body.items() if k != 'p_spielstand'}))
        self.out(st, res)

    def out(self, st, obj):
        b = json.dumps(obj).encode()
        self.send_response(st); self.cors()
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b)))
        self.end_headers(); self.wfile.write(b)

    def log_message(self, f, *a):
        if ARGS.verbose:
            sys.stderr.write('[ersatz] ' + (f % a) + '\n')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8787)
    ap.add_argument('--pg', default='-h /tmp -p 5433 -U postgres')
    ap.add_argument('--key', default='sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE')
    ap.add_argument('--verbose', action='store_true')
    ARGS = ap.parse_args()
    print('Ersatz-Server auf http://localhost:%d' % ARGS.port, flush=True)
    ThreadingHTTPServer(('127.0.0.1', ARGS.port), H).serve_forever()
