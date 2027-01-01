#!/usr/bin/env python3
"""Lokaler Ersatz-Server für Treeline-Spielstände (nur zum Testen).

Ahmt die Supabase-Schnittstelle nach: POST /rest/v1/rpc/<funktion> mit Header 'apikey'.
Dahinter läuft eine echte lokale PostgreSQL mit genau dem SQL aus supabase/treeline_teil1.sql,
und jeder Aufruf läuft wie bei Supabase als Rolle 'anon' (also mit denselben Rechten).

Plan B: dazu ein kleiner Nachbau von Supabase Auth (/auth/v1/signup, /token, /logout, /recover, /user).
Mit --confirm braucht eine neue Anmeldung erst den Bestätigungs-Link (steht in GET /test/mails).

Start:  python3 werkzeuge/ersatz_server.py --port 8787 "--pg=-h /tmp -p 5433 -U postgres"
Spiel:  http://localhost:8000/index.html?server=http://localhost:8787
"""
import argparse, hashlib, json, secrets, subprocess, sys, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SIG = {  # Funktion → Parameter (Name, Typ), wie im SQL
    'treeline_erstellen': [('p_code', 'text'), ('p_pin', 'text'), ('p_spielstand', 'jsonb'), ('p_version', 'int'), ('p_geaendert_ms', 'bigint')],
    'treeline_anmelden': [('p_code', 'text'), ('p_pin', 'text')],
    'treeline_laden': [('p_code', 'text'), ('p_token', 'text')],
    'treeline_speichern': [('p_code', 'text'), ('p_token', 'text'), ('p_spielstand', 'jsonb'), ('p_version', 'int'), ('p_geaendert_ms', 'bigint')],
    'treeline_abmelden': [('p_code', 'text'), ('p_token', 'text')],
    'treeline_konto_laden': [],
    'treeline_konto_speichern': [('p_spielstand', 'jsonb'), ('p_version', 'int'), ('p_geaendert_ms', 'bigint')],
    'treeline_uebernehmen': [('p_code', 'text'), ('p_pin', 'text')],
    'treeline_konto_einstellungen': [('p_update_mails', 'boolean')],
    'treeline_konto_loeschen': [],
    # Update-Mails (supabase/treeline_mails.sql)
    'treeline_mail_status': [],
    'treeline_mail_antwort': [('p_ja', 'boolean')],
    'treeline_mail_bestaetigen': [('p_token', 'text')],
    'treeline_mail_abmelden': [('p_token', 'text')],
    'treeline_mail_offen': [('p_version', 'text'), ('p_limit', 'int')],
    'treeline_mail_holen': [('p_version', 'text'), ('p_user', 'uuid')],
    'treeline_mail_ergebnis': [('p_version', 'text'), ('p_user', 'uuid'), ('p_gesendet', 'boolean')],
    'treeline_mail_test_ok': [('p_version', 'text')],
    'treeline_mail_test_token': [('p_email', 'text')],
}
DIENST = 'sb_secret_test'   # Ersatz für den geheimen Schlüssel (Rolle service_role)
BREVO = {'status': 201, 'mails': []}   # Brevo-Attrappe: POST /v3/smtp/email, Antwort-Code über POST /test/brevo
USERS = {}      # email -> {id, pw, confirmed, data}
TOKENS = {}     # access token -> (uid, ablauf)
REFRESH = {}    # refresh token -> uid
MAILS = []      # verschickte „Mails“ (Links) für Tests


def pg(sql):
    return subprocess.run(['psql', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1'] + ARGS.pg.split() + ['-c', sql], capture_output=True, text=True)


def pwh(pw):
    return hashlib.sha256(('salz' + pw).encode()).hexdigest()


def user_obj(email):
    u = USERS[email]
    return {'id': u['id'], 'aud': 'authenticated', 'role': 'authenticated', 'email': email,
            'email_confirmed_at': '2026-01-01T00:00:00Z' if u['confirmed'] else None, 'user_metadata': u['data']}


def session(email):
    u = USERS[email]
    a, r = 'at_' + secrets.token_hex(16), 'rt_' + secrets.token_hex(8)
    TOKENS[a] = (u['id'], time.time() + ARGS.ttl); REFRESH[r] = u['id']
    return {'access_token': a, 'token_type': 'bearer', 'expires_in': ARGS.ttl, 'expires_at': int(time.time() + ARGS.ttl),
            'refresh_token': r, 'user': user_obj(email)}


def email_of(uid):
    for e, u in USERS.items():
        if u['id'] == uid:
            return e
    return None


def link(redirect, email, typ):
    se = session(email)
    frag = urllib.parse.urlencode({'access_token': se['access_token'], 'refresh_token': se['refresh_token'],
                                   'expires_in': se['expires_in'], 'token_type': 'bearer', 'type': typ})
    MAILS.append({'an': email, 'typ': typ, 'link': (redirect or 'http://localhost:8000/') + '#' + frag})


def auth(method, path, q, body, bearer):
    if path == '/auth/v1/signup' and method == 'POST':
        e, pw = (body.get('email') or '').strip().lower(), body.get('password') or ''
        if '@' not in e:
            return 400, {'code': 400, 'error_code': 'validation_failed', 'msg': 'Unable to validate email address: invalid format'}
        if len(pw) < 6:
            return 422, {'code': 422, 'error_code': 'weak_password', 'msg': 'Password should be at least 6 characters.'}
        if e in USERS:
            return 422, {'code': 422, 'error_code': 'user_already_exists', 'msg': 'User already registered'}
        uid = pg("insert into auth.users(email) values ('%s') returning id" % e.replace("'", "''")).stdout.strip().splitlines()[-1]
        USERS[e] = {'id': uid, 'pw': pwh(pw), 'confirmed': not ARGS.confirm, 'data': body.get('data') or {}}
        if ARGS.confirm:
            link(q.get('redirect_to'), e, 'signup')
            return 200, user_obj(e)
        return 200, session(e)
    if path == '/auth/v1/token' and method == 'POST':
        gt = q.get('grant_type')
        if gt == 'password':
            e, pw = (body.get('email') or '').strip().lower(), body.get('password') or ''
            u = USERS.get(e)
            if not u or u['pw'] != pwh(pw):
                return 400, {'code': 400, 'error_code': 'invalid_credentials', 'msg': 'Invalid login credentials'}
            if not u['confirmed']:
                return 400, {'code': 400, 'error_code': 'email_not_confirmed', 'msg': 'Email not confirmed'}
            return 200, session(e)
        if gt == 'refresh_token':
            uid = REFRESH.pop(body.get('refresh_token') or '', None)
            e = email_of(uid) if uid else None
            if not e:
                return 400, {'code': 400, 'error_code': 'refresh_token_not_found', 'msg': 'Invalid Refresh Token: Refresh Token Not Found'}
            return 200, session(e)
    if path == '/auth/v1/recover' and method == 'POST':
        e = (body.get('email') or '').strip().lower()
        if e in USERS:
            link(q.get('redirect_to'), e, 'recovery')
        return 200, {}
    uid = None
    if bearer in TOKENS and TOKENS[bearer][1] > time.time():
        uid = TOKENS[bearer][0]
    if path == '/auth/v1/logout' and method == 'POST':
        TOKENS.pop(bearer, None)
        return 204, None
    if path == '/auth/v1/user':
        e = email_of(uid) if uid else None
        if not e:
            return 401, {'code': 401, 'error_code': 'bad_jwt', 'msg': 'invalid JWT'}
        if method == 'PUT':
            if body.get('password'):
                if len(body['password']) < 6:
                    return 422, {'code': 422, 'error_code': 'weak_password', 'msg': 'Password should be at least 6 characters.'}
                USERS[e]['pw'] = pwh(body['password'])
            if 'data' in body:
                USERS[e]['data'].update(body['data'])
        return 200, user_obj(e)
    return 404, {'msg': 'nicht gefunden'}
ARGS = None
LOG = []


def call(fn, body, uid=None, dienst=False):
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
    role = "set role service_role;" if dienst else "set role anon;"
    if uid:
        role = "select set_config('request.jwt.claim.sub','%s',false); set role authenticated;" % uid
    sql = role + " with a as (select $%s$%s$%s$::jsonb j) select public.%s(%s)::text from a" % (tag, raw, tag, fn, ', '.join(parts))
    p = pg(sql)
    if p.returncode != 0:
        msg = p.stderr.strip().splitlines()[-1] if p.stderr.strip() else 'Fehler'
        return (401 if 'permission denied' in msg else 400), {'message': msg}
    return 200, json.loads(p.stdout.strip().splitlines()[-1])


class H(BaseHTTPRequestHandler):
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'apikey, content-type, authorization, x-client-info')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS')

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def do_GET(self):
        if self.path.startswith('/test/mails'):
            return self.out(200, MAILS)
        if self.path.startswith('/test/brevo'):
            return self.out(200, BREVO['mails'])
        if self.path.startswith('/test/log'):
            return self.out(200, LOG[-50:])
        return self.handle_auth('GET')

    def do_PUT(self):
        return self.handle_auth('PUT')

    def bearer(self):
        a = self.headers.get('Authorization') or ''
        return a[7:] if a.lower().startswith('bearer ') else ''

    def handle_auth(self, method):
        n = int(self.headers.get('Content-Length') or 0)
        data = self.rfile.read(n) if n else b'{}'
        if self.headers.get('apikey') != ARGS.key:
            return self.out(401, {'message': 'Invalid API key'})
        u = urllib.parse.urlparse(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))
        try:
            body = json.loads(data or b'{}')
        except Exception:
            body = {}
        st, res = auth(method, u.path, q, body, self.bearer())
        LOG.append((method + ' ' + u.path, st, {k: v for k, v in body.items() if k != 'password'}))
        if st == 204:
            self.send_response(204); self.cors(); self.end_headers(); return
        self.out(st, res)

    def do_POST(self):
        if self.path.startswith('/auth/v1/'):
            return self.handle_auth('POST')
        n = int(self.headers.get('Content-Length') or 0)
        data = self.rfile.read(n) if n else b'{}'
        if self.path == '/test/brevo':
            BREVO.update(json.loads(data)); return self.out(200, {})
        if self.path == '/v3/smtp/email':
            if 200 <= BREVO['status'] < 300:
                BREVO['mails'].append(json.loads(data))
            return self.out(BREVO['status'], {'messageId': 'test'})
        if not self.path.startswith('/rest/v1/rpc/'):
            return self.out(404, {'message': 'nicht gefunden'})
        dienst = self.headers.get('apikey') == DIENST
        if not dienst and self.headers.get('apikey') != ARGS.key:
            return self.out(401, {'message': 'Invalid API key'})
        fn = self.path.split('/rest/v1/rpc/')[1].split('?')[0]
        try:
            body = json.loads(data or b'{}')
        except Exception:
            return self.out(400, {'message': 'kein JSON'})
        b = self.bearer(); uid = None
        if b and b != ARGS.key:
            if b in TOKENS and TOKENS[b][1] > time.time():
                uid = TOKENS[b][0]
            else:
                return self.out(401, {'code': 'PGRST303', 'message': 'JWT expired'})
        st, res = call(fn, body, uid, dienst)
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
    ap.add_argument('--confirm', action='store_true', help='Mail-Bestätigung nötig (wie „Confirm email“ an)')
    ap.add_argument('--ttl', type=int, default=3600, help='Gültigkeit des Zugangs-Tokens in Sekunden')
    ARGS = ap.parse_args()
    print('Ersatz-Server auf http://localhost:%d' % ARGS.port, flush=True)
    ThreadingHTTPServer(('127.0.0.1', ARGS.port), H).serve_forever()
