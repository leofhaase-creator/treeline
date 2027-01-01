#!/usr/bin/env python3
"""Prüft Update-Mails: SQL, Rechte und Versandskript. Vorher:
  PostgreSQL auf -h /tmp -p 5433 mit werkzeuge/mails/test_stub.sql + supabase/treeline_{teil1,planb,release_v5,mails}.sql
  python3 werkzeuge/ersatz_server.py --port 8787"""
import json, os, re, subprocess, sys, urllib.error, urllib.request
S = 'http://localhost:8787'
KEY = 'sb_publishable_KDwdheN19oVQJZgmi7DruA_5FZvm8uE'
DIENST = 'sb_secret_test'
fehler = []
# Kopie des Versandskripts: einmal mit dem echten Entwurf (Update noch nicht im Spiel), danach mit passender Version
import pathlib, shutil, tempfile
TMP = pathlib.Path(tempfile.mkdtemp()); (TMP / 'werkzeuge/mails').mkdir(parents=True); (TMP / 'js').mkdir()
shutil.copy('js/login.js', TMP / 'js'); shutil.copy('werkzeuge/mails/versand.py', TMP / 'werkzeuge/mails')
ENTWURF = json.loads(pathlib.Path('werkzeuge/mails/naechste_mail.json').read_text())
IM_SPIEL = re.search(r"\{v:'([0-9-]+)'", pathlib.Path('js/login.js').read_text()).group(1)
VERSAND = str(TMP / 'werkzeuge/mails/versand.py')


def entwurf(v):
    (TMP / 'werkzeuge/mails/naechste_mail.json').write_text(json.dumps(dict(ENTWURF, v=v)))


entwurf('2999-01-01')


def ok(bed, name):
    print(('ok    ' if bed else 'FEHLER') + ' ' + name)
    if not bed:
        fehler.append(name)


def req(pfad, daten=None, key=KEY, token=None):
    kopf = {'apikey': key, 'Content-Type': 'application/json'}
    if token:
        kopf['Authorization'] = 'Bearer ' + token
    r = urllib.request.Request(S + pfad, data=None if daten is None else json.dumps(daten).encode(), headers=kopf)
    try:
        with urllib.request.urlopen(r) as a:
            return a.status, json.loads(a.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, {}


def rpc(fn, args=None, **kw):
    return req('/rest/v1/rpc/' + fn, args or {}, **kw)


def sql(q):
    return subprocess.run(['psql', '-X', '-At', '-h', '/tmp', '-p', '5433', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c', q],
                          capture_output=True, text=True, check=True).stdout.strip()


def konto(mail):
    t = req('/auth/v1/signup', {'email': mail, 'password': 'geheim123'})[1]['access_token']
    rpc('treeline_konto_laden', token=t)
    return t


def abmelde_token(mail):
    return sql("select abmelde_token from treeline_mail_einwilligung e join auth.users u on u.id=e.user_id where u.email='%s'" % mail)


def lauf(an, extra=None):
    env = dict(os.environ, BREVO_API_KEY='x', SUPABASE_SECRET_KEY=DIENST, MAIL_ADRESSE='antwort@test.de', AN=an,
               SUPABASE_URL=S, BREVO_URL=S, **(extra or {}))
    return subprocess.run([sys.executable, VERSAND], env=env, capture_output=True, text=True)


brevo = lambda: req('/test/brevo')[1]
status = lambda c: req('/test/brevo', {'status': c})

sql('truncate treeline_mail_einwilligung, treeline_mail_versand, treeline_mail_tests, net.ausgang; delete from auth.users')
a, b, c, d = (konto(x + '@test.de') for x in 'abcd')

# --- Ja / Nein / Bestätigen
r = rpc('treeline_mail_status', token=a)[1]
ok(r == {'ok': True, 'gefragt': False, 'will': False, 'bestaetigt': False}, 'neu: noch nicht gefragt')
r = rpc('treeline_mail_antwort', {'p_ja': True}, token=a)[1]
ok(r['mail'] == 'bestaetigt' and r['danke'] is True, 'Ja zählt sofort, Dankes-Mail geht raus')
ok(sql("select body->'sender'->>'email' || ' ' || (body->'replyTo'->>'email') from net.ausgang limit 1") == 'info@treeline-jagd.de antwort@test.de', 'Absender und Antwort-Adresse')
t = sql("select (body->>'htmlContent') || (body->>'textContent') from net.ausgang limit 1")
ok('bestaetigen=' not in t and t.count('abmelden=' + abmelde_token('a@test.de')) == 2, 'Dankes-Mail: kein Bestätigen, Abmelde-Link in Bild- und Textfassung')
r = rpc('treeline_mail_antwort', {'p_ja': True}, token=a)[1]
ok(r['danke'] is False and sql('select count(*) from net.ausgang') == '1', 'zweites Ja: keine zweite Dankes-Mail')
r = rpc('treeline_mail_status', token=a)[1]
ok(r['gefragt'] and r['will'] and r['bestaetigt'], 'Ja ohne Klick in der Mail zählt')
rpc('treeline_mail_antwort', {'p_ja': False}, token=b)
r = rpc('treeline_mail_status', token=b)[1]
ok(r['gefragt'] and not r['will'], 'Nein wird gemerkt')
ok(sql('select count(*) from net.ausgang') == '1', 'Nein: keine Mail')

# --- alter Stand (vor dem 01.01.2027): alle werden einmal neu gefragt; altes Häkchen ohne Antwort zählt nicht
rpc('treeline_konto_einstellungen', {'p_update_mails': True}, token=c)
rpc('treeline_mail_antwort', {'p_ja': True}, token=d)
sql("update treeline_mail_einwilligung set frage_v=1, danke_am=null, bestaetigt_am=null, bestaetigt_email=null, gesendet_am=now() where user_id=(select id from auth.users where email='d@test.de')")
ok(rpc('treeline_mail_status', token=d)[1]['gefragt'] is False, 'alte Antwort: wird neu gefragt')
ok(rpc('treeline_mail_antwort', {'p_ja': True}, token=d)[1]['danke'] is True, 'neue Antwort Ja: Dankes-Mail')
ok(rpc('treeline_mail_status', token=d)[1]['gefragt'] is True, 'danach nicht noch einmal gefragt')

# --- alter Bestätigungs-Link gilt noch
ALT = 'ab' * 24
sql("insert into treeline_mail_einwilligung(user_id) select id from auth.users where email='c@test.de' on conflict do nothing; "
    "update treeline_mail_einwilligung set confirm_hash=encode(extensions.digest('%s','sha256'),'hex'), confirm_email='c@test.de', confirm_bis=now()+interval '1 day' "
    "where user_id=(select id from auth.users where email='c@test.de')" % ALT)
ok(rpc('treeline_mail_bestaetigen', {'p_token': 'f' * 48})[1]['ok'] is False, 'falscher Bestätigungs-Link')
ok(rpc('treeline_mail_bestaetigen', {'p_token': ALT})[1]['ok'] is True, 'alter Bestätigungs-Link gilt noch')
rpc('treeline_konto_einstellungen', {'p_update_mails': False}, token=c)
ok(rpc('treeline_mail_bestaetigen', {'p_token': ALT})[1]['ok'] is False, 'nach dem Abschalten nicht mehr')

# --- Rechte
for t in ('treeline_mail_einwilligung', 'treeline_mail_versand', 'treeline_mail_tests'):
    for rolle in ('anon', 'authenticated'):
        p = subprocess.run(['psql', '-X', '-h', '/tmp', '-p', '5433', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c',
                            'set role %s; select * from public.%s' % (rolle, t)], capture_output=True, text=True)
        ok('permission denied' in p.stderr, '%s darf %s nicht lesen' % (rolle, t))
for fn, args in (('treeline_mail_offen', {'p_version': 'x'}), ('treeline_mail_test_ok', {'p_version': 'x'}),
                 ('treeline_mail_test_token', {'p_email': 'a@test.de'}), ('treeline_mail_holen', {'p_version': 'x', 'p_user': '0' * 32})):
    ok(rpc(fn, args)[0] == 401 and rpc(fn, args, token=a)[0] == 401, fn + ' nur mit geheimem Schlüssel')

# --- Update noch nicht im Spiel: Testmail geht, „An alle“ nie
p = lauf('Testmail nur an mich')
ok(p.returncode == 0 and len(brevo()) == 1, 'Testmail für ein kommendes Update')
p = lauf('An alle')
ok(p.returncode != 0 and 'noch nicht im Spiel' in p.stderr and len(brevo()) == 1, '„An alle“ gesperrt, solange das Update nicht im Spiel ist')
sql('truncate treeline_mail_tests'); entwurf(IM_SPIEL); VOR = len(brevo())

# --- Testmail-Sperre
p = lauf('An alle')
ok(p.returncode != 0 and 'Gesperrt' in p.stderr and len(brevo()) == VOR, '„An alle“ ohne Testmail gesperrt')
status(401)
p = lauf('Testmail nur an mich')
ok(p.returncode != 0 and sql('select count(*) from treeline_mail_tests') == '0', 'gescheiterte Testmail schaltet nichts frei')
status(201)
p = lauf('Testmail nur an mich')
m = brevo()[VOR:]
ok(p.returncode == 0 and len(m) == 1 and m[0]['to'] == [{'email': 'antwort@test.de'}], 'Testmail nur an die Testadresse')
h = m[0]['htmlContent']
ok(ENTWURF['knopf'] in h and 'abmelden=test' in h and '#impressum' in h and ENTWURF['titel'] in h and 'mail_kopf.jpg' in h and '#fffaf2' not in h, 'Inhalt der Mail')
open(os.environ.get('MAILBILD', '/tmp/update_mail.html'), 'w').write(h)

# --- Versand: erst abgelehnt (Kontingent), dann normal, dann nichts doppelt
status(429)
p = lauf('An alle')
ok(p.returncode != 0 and sql('select count(*) from treeline_mail_versand') == '0', 'Brevo lehnt ab: Platz wird frei')
status(201)
p1 = lauf('An alle')
neu = brevo()[VOR + 1:]
ok(p1.returncode == 0 and sorted(x['to'][0]['email'] for x in neu) == ['a@test.de', 'd@test.de'], 'nur wer Ja gesagt hat bekommt die Mail, jeder einzeln')
p2 = lauf('An alle')
ok(p2.returncode == 0 and len(brevo()) == VOR + 3, 'zweiter Lauf: kein doppelter Versand')
ok(all('@' not in (x.stdout + x.stderr) for x in (p, p1, p2)), 'Protokoll ohne Adressen')

# --- Abmelden
ok(rpc('treeline_mail_abmelden', {'p_token': abmelde_token('a@test.de')})[1]['ok'] is True, 'Abmelden ohne Anmeldung')
r = rpc('treeline_mail_status', token=a)[1]
ok(not r['will'] and not r['bestaetigt'], 'abgemeldet: Häkchen aus, Bestätigung weg')
ok(r['gefragt'], 'nach dem Abmelden nicht noch einmal gefragt')
rpc('treeline_mail_antwort', {'p_ja': False}, token=d)
r = rpc('treeline_mail_antwort', {'p_ja': True}, token=d)[1]
ok(r['mail'] == 'bestaetigt' and r['danke'] is False, 'aus und wieder an: gilt, aber keine zweite Dankes-Mail am selben Tag')
rpc('treeline_mail_antwort', {'p_ja': False}, token=d)
sql("insert into treeline_mail_tests values ('v2')")
ok(rpc('treeline_mail_offen', {'p_version': 'v2'}, key=DIENST)[1]['ids'] == [], 'Abgemeldete sind nicht mehr Empfänger')
uid = sql("select id from auth.users where email='a@test.de'")
ok(rpc('treeline_mail_holen', {'p_version': 'v2', 'p_user': uid}, key=DIENST)[1]['fehler'] == 'abgemeldet', 'Prüfung direkt vor dem Versand')

# --- höchstens 280 je Lauf
sql("with u as (insert into auth.users(email) select 'm'||g||'@test.de' from generate_series(1,283) g returning id, email), "
    "k as (insert into treeline_konten(user_id, update_mails) select id, true from u returning 1) "
    "insert into treeline_mail_einwilligung(user_id, bestaetigt_am, bestaetigt_email) select id, now(), email from u")
vor = len(brevo())
p = lauf('An alle')
ok(len(brevo()) - vor == 280 and 'noch offen: 3' in p.stdout, '280 je Lauf')
p = lauf('An alle')
ok(len(brevo()) - vor == 283, 'Rest beim nächsten Start')

# --- Konto löschen räumt mit auf
rpc('treeline_konto_loeschen', token=b)
ok(sql('select count(*) from treeline_mail_einwilligung e left join auth.users u on u.id=e.user_id where u.id is null') == '0', 'Konto löschen löscht die Einwilligung mit')
print('\n%d Fehler' % len(fehler))
sys.exit(1 if fehler else 0)
