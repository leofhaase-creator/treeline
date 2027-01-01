#!/usr/bin/env python3
"""Update-Mail verschicken (GitHub Action „Update-Mail“). Braucht nur Python und node.

Umgebung: BREVO_API_KEY, SUPABASE_SECRET_KEY, MAIL_ADRESSE (Test- und Antwort-Adresse), AN.
Das Repo ist öffentlich: hier werden NIE Adressen, Schlüssel oder Server-Antworten ausgegeben – nur Anzahlen und Statuscodes.
SUPABASE_URL und BREVO_URL lassen sich nur auf localhost umbiegen (Tests)."""
import html, json, os, pathlib, re, subprocess, sys, time, urllib.error, urllib.request

WURZEL = pathlib.Path(__file__).resolve().parents[2]
SPIEL = 'https://leofhaase-creator.github.io/treeline/'
HOECHSTENS = 280


def ziel(name, echt):
    v = os.environ.get(name, '')
    return v.rstrip('/') if re.match(r'^http://(localhost|127\.0\.0\.1)(:\d+)?/?$', v) else echt


SUPABASE = ziel('SUPABASE_URL', 'https://otevvtoyhiijadpjmzbh.supabase.co')
BREVO = ziel('BREVO_URL', 'https://api.brevo.com')


def neuestes_update():
    """Neuester Eintrag aus TL_NEWS (js/login.js)."""
    js = ("const s=require('fs').readFileSync(process.argv[1],'utf8');"
          "const a=s.indexOf('const TL_NEWS='),b=s.indexOf('const TL_VERSION');"
          "process.stdout.write(JSON.stringify(new Function(s.slice(a,b)+';return TL_NEWS[0]')()))")
    r = subprocess.run(['node', '-e', js, str(WURZEL / 'js' / 'login.js')], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def post(url, daten, kopf):
    """→ (Statuscode, JSON). Statuscode 0 = keine Antwort (unklar, ob angekommen)."""
    r = urllib.request.Request(url, data=json.dumps(daten).encode(), method='POST',
                               headers=dict(kopf, **{'Content-Type': 'application/json', 'Accept': 'application/json',
                                                     'User-Agent': 'treeline-mailversand'}))
    try:
        with urllib.request.urlopen(r, timeout=30) as a:
            t = a.read()
            return a.status, json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        return e.code, {}
    except Exception:
        return 0, {}


def rpc(fn, **args):
    key = os.environ['SUPABASE_SECRET_KEY']
    kopf = {'apikey': key}
    if key.startswith('eyJ'):   # alter service_role-Schlüssel
        kopf['Authorization'] = 'Bearer ' + key
    st, j = post(SUPABASE + '/rest/v1/rpc/' + fn, args, kopf)
    if st != 200:
        sys.exit('Fehler: Supabase antwortet mit Status %s bei %s. SQL ausgeführt? Schlüssel richtig?' % (st, fn))
    return j


def mail_bauen(n, token, test):
    ab = SPIEL + 'mails.html?abmelden=' + token
    impressum = SPIEL + 'datenschutz.html#impressum'
    e = html.escape
    datum = '.'.join(reversed(n['v'].split('-')))
    punkte = ''.join('<li style="margin:0 0 8px">%s</li>' % e(p) for p in n['punkte'])
    inhalt = (
        '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'
        '<body style="margin:0;padding:12px;background:#14110d;font-family:Arial,Helvetica,sans-serif">'
        '<div style="max-width:560px;margin:0 auto;background:#fffaf2;border-radius:14px;padding:22px;color:#22190f;font-size:17px;line-height:1.45">'
        '<p style="margin:0;font-size:14px;color:#8a7a66">Treeline · Update vom %s</p>'
        '<h1 style="font-size:25px;margin:6px 0 14px">%s</h1>'
        '<ul style="padding-left:20px;margin:0">%s</ul>'
        '<p style="text-align:center;margin:26px 0"><a href="%s" style="display:inline-block;background:#c8461f;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:15px 32px;border-radius:10px">Jetzt spielen</a></p>'
        '<p style="font-size:14px;color:#6b5c4b;border-top:1px solid #e4d8c6;padding-top:14px">Du bekommst diese Mail, weil du im Spiel Update-Mails eingeschaltet hast.<br>'
        '<a href="%s" style="color:#8a3a1a">Abmelden</a> · <a href="%s" style="color:#8a3a1a">Impressum</a></p>'
        '</div></body></html>') % (e(datum), e(n['titel']), punkte, SPIEL, ab, impressum)
    text = '%s\n\n%s\n\nJetzt spielen: %s\n\nAbmelden: %s\nImpressum: %s\n' % (
        n['titel'], '\n'.join('- ' + p for p in n['punkte']), SPIEL, ab, impressum)
    betreff = ('[Test] ' if test else '') + 'Treeline: Neu – ' + n['titel']
    return {'sender': {'name': 'Treeline', 'email': 'info@treeline-jagd.de'}, 'subject': betreff,
            'htmlContent': inhalt, 'textContent': text, 'headers': {'List-Unsubscribe': '<%s>' % ab}}


def senden(mail, an):
    antwort = os.environ.get('MAIL_ADRESSE', '').strip()
    daten = dict(mail, to=[{'email': an}])
    if antwort:
        daten['replyTo'] = {'email': antwort}
    return post(BREVO + '/v3/smtp/email', daten, {'api-key': os.environ['BREVO_API_KEY']})[0]


def main():
    fehlt = [k for k in ('BREVO_API_KEY', 'SUPABASE_SECRET_KEY', 'MAIL_ADRESSE') if not os.environ.get(k, '').strip()]
    if fehlt:
        sys.exit('Es fehlen GitHub Secrets: ' + ', '.join(fehlt))
    n = neuestes_update()
    version = n['v']
    print('Version:', version, '·', n['titel'])

    if os.environ.get('AN') != 'An alle':
        adresse = os.environ['MAIL_ADRESSE'].strip()
        token = rpc('treeline_mail_test_token', p_email=adresse).get('token') or 'test'
        st = senden(mail_bauen(n, token, True), adresse)
        if not 200 <= st < 300:
            sys.exit('Testmail nicht verschickt. Brevo-Status: %s (401 = Schlüssel oder IP-Sperre prüfen)' % st)
        rpc('treeline_mail_test_ok', p_version=version)
        print('Testmail verschickt: 1. „An alle“ ist für diese Version jetzt freigeschaltet.')
        return

    offen = rpc('treeline_mail_offen', p_version=version, p_limit=HOECHSTENS)
    if not offen.get('ok'):
        sys.exit('Gesperrt: Für diese Version wurde noch keine Testmail verschickt.')
    gesendet = abgelehnt = unklar = uebersprungen = 0
    abbruch = None
    for uid in offen['ids'][:HOECHSTENS]:
        h = rpc('treeline_mail_holen', p_version=version, p_user=uid)   # prüft direkt vor dem Versand die Abmeldung
        if not h.get('ok'):
            uebersprungen += 1
            continue
        st = senden(mail_bauen(n, h['token'], False), h['email'])
        if 200 <= st < 300:
            rpc('treeline_mail_ergebnis', p_version=version, p_user=uid, p_gesendet=True)
            gesendet += 1
        elif 400 <= st < 500:   # sicher nicht verschickt → beim nächsten Start noch einmal
            rpc('treeline_mail_ergebnis', p_version=version, p_user=uid, p_gesendet=False)
            abgelehnt += 1
            if st in (401, 402, 403, 429):
                abbruch = st
                break
        else:                   # unklar → reserviert lassen, damit niemand die Mail doppelt bekommt
            unklar += 1
            if unklar >= 5:
                abbruch = st
                break
        time.sleep(0.15)
    rest = max(offen['offen'] - gesendet - unklar - uebersprungen, 0)
    print('Verschickt: %d · abgelehnt: %d · unklar: %d · übersprungen: %d · noch offen: %d' % (gesendet, abgelehnt, unklar, uebersprungen, rest))
    if abbruch is not None:
        sys.exit('Abgebrochen wegen Status %s. Später noch einmal starten.' % abbruch)
    if rest:
        print('Den Rest verschickt der nächste Start (höchstens %d je Lauf, Brevo gratis: 300 Mails am Tag).' % HOECHSTENS)


if __name__ == '__main__':
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:      # keine Einzelheiten ins öffentliche Protokoll
        sys.exit('Unerwarteter Fehler: ' + type(e).__name__)
