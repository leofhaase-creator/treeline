#!/usr/bin/env python3
"""Update-Mail verschicken (GitHub Action „Update-Mail“). Braucht nur Python und node.

Umgebung: BREVO_API_KEY, SUPABASE_SECRET_KEY, MAIL_ADRESSE (Test- und Antwort-Adresse), AN.
Das Repo ist öffentlich: hier werden NIE Adressen, Schlüssel oder Server-Antworten ausgegeben – nur Anzahlen und Statuscodes.
SUPABASE_URL und BREVO_URL lassen sich nur auf localhost umbiegen (Tests)."""
import html, json, os, pathlib, re, subprocess, sys, time, urllib.error, urllib.request

WURZEL = pathlib.Path(__file__).resolve().parents[2]
SPIEL = 'https://treeline-jagd.de/'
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


def entwurf():
    """Texte der nächsten Mail (naechste_mail.json), sonst None."""
    p = pathlib.Path(__file__).with_name('naechste_mail.json')
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else None


def knopf(text):
    return ('<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:22px auto"><tr>'
            '<td bgcolor="#c8461f" style="border-radius:10px"><a href="%s" style="display:inline-block;color:#fff6ea;text-decoration:none;'
            'font-weight:bold;font-size:18px;padding:15px 34px">%s</a></td></tr></table>') % (SPIEL, html.escape(text))


def rahmen(vorschau, inhalt, fuss):
    """Dunkles Aussehen wie im Spiel. Dasselbe steht in supabase/treeline_mails.sql und supabase/mail_vorlagen/."""
    return (
        '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"></head>'
        '<body bgcolor="#0b0907" style="margin:0;padding:0;background:#0b0907">'
        '<div style="display:none;max-height:0;overflow:hidden;opacity:0">%s</div>'
        '<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0907"><tr><td align="center" style="padding:14px 10px">'
        '<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1611" style="max-width:560px;border:1px solid #3a3027;border-radius:14px;overflow:hidden">'
        '<tr><td bgcolor="#1b1611"><a href="%s" style="color:#ffd9a8;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:32px;font-weight:bold">'
        '<img src="%simg/mail_kopf.jpg" alt="Treeline" width="560" style="display:block;width:100%%;height:auto;border:0"></a></td></tr>'
        '<tr><td bgcolor="#1b1611" style="padding:6px 24px 24px;font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.5;color:#fff6ea">'
        '%s<p style="font-size:14px;color:#b8a892;border-top:1px solid #3a3027;padding-top:14px;margin:22px 0 0">%s</p>'
        '</td></tr></table></td></tr></table></body></html>') % (html.escape(vorschau), SPIEL, SPIEL, inhalt, fuss)


def mail_bauen(n, token, test):
    ab = SPIEL + 'mails.html?abmelden=' + token
    impressum = SPIEL + 'datenschutz.html#impressum'
    e = html.escape
    # ohne eigene Texte: Titel und Punkte aus „Was ist neu“
    m = n.get('mail') or {'betreff': 'Treeline: Neu – ' + n['titel'], 'vorschau': n['titel'], 'titel': n['titel'], 'einstieg': '',
                          'hoehepunkte': [], 'ausserdem': n['punkte'], 'schluss': '', 'knopf': 'Jetzt spielen'}
    p = lambda t: '<p style="margin:0 0 14px">%s</p>' % e(t) if t else ''
    inhalt = '<h1 style="font-size:28px;line-height:1.2;margin:8px 0 12px;color:#ffd9a8">%s</h1>' % e(m['titel']) + p(m['einstieg'])
    if m['hoehepunkte']:
        inhalt += knopf(m['knopf'])
    for kopf, satz in m['hoehepunkte']:
        inhalt += '<h2 style="font-size:19px;margin:20px 0 4px;color:#ffb35c">%s</h2>' % e(kopf) + p(satz)
    if m['ausserdem']:
        if m['hoehepunkte']:
            inhalt += '<h2 style="font-size:19px;margin:22px 0 6px;color:#ffb35c">Außerdem neu</h2>'
        inhalt += '<ul style="padding-left:20px;margin:0 0 16px">%s</ul>' % ''.join('<li style="margin:0 0 7px">%s</li>' % e(x) for x in m['ausserdem'])
    if m['schluss']:
        inhalt += '<p style="margin:20px 0 0;text-align:center;font-weight:bold">%s</p>' % e(m['schluss'])
    inhalt += knopf(m['knopf'])
    fuss = ('Du bekommst diese Mail, weil du im Spiel Update-Mails eingeschaltet hast.<br>'
            '<a href="%s" style="color:#ffb35c">Abmelden</a> · <a href="%s" style="color:#ffb35c">Impressum</a>') % (ab, impressum)
    teile = [m['titel'], m['einstieg']] + ['%s: %s' % (k, t) for k, t in m['hoehepunkte']]
    if m['ausserdem']:
        teile.append(('Außerdem neu:\n' if m['hoehepunkte'] else '') + '\n'.join('- ' + x for x in m['ausserdem']))
    teile += [m['schluss'], m['knopf'] + ': ' + SPIEL, 'Abmelden: %s\nImpressum: %s' % (ab, impressum)]
    return {'sender': {'name': 'Treeline', 'email': 'info@treeline-jagd.de'}, 'subject': ('[Test] ' if test else '') + m['betreff'],
            'htmlContent': rahmen(m['vorschau'], inhalt, fuss), 'textContent': '\n\n'.join(t for t in teile if t) + '\n',
            'headers': {'List-Unsubscribe': '<%s>' % ab}}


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
    neu = entwurf()
    if neu and neu['v'] >= n['v']:
        if os.environ.get('AN') == 'An alle' and neu['v'] != n['v']:
            sys.exit('Gesperrt: Das Update %s aus naechste_mail.json ist noch nicht im Spiel (dort: %s).' % (neu['v'], n['v']))
        n = {'v': neu['v'], 'titel': neu['titel'], 'punkte': [], 'mail': neu}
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
