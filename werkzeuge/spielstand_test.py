"""Browsertest Spielstände (Teil 1): Code erstellen, PIN falsch/richtig, Sperre, speichern, neu laden,
offline, alter Spielstand nach Update, Abmelden. Braucht: prep_play.sh, http.server :8000, ersatz_server.py :8787, PostgreSQL.
Bilder landen in /tmp/shots."""
import json, subprocess, sys, time, os
sys.path.insert(0, os.path.dirname(__file__))
from tl import *

OK = []
def check(name, cond, info=''):
    OK.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + ('  · ' + str(info) if info else ''), flush=True)

def poll(fn, timeout=40):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if fn(): return True
        except Exception: pass
        time.sleep(.5)
    return False

CDP = {}
def freeze(pg):
    # Seite A einfrieren, damit die anderen Geräte im Testbrowser schneller laden
    CDP.setdefault(id(pg), pg.context.new_cdp_session(pg)).send('Page.setWebLifecycleState', {'state': 'frozen'})
def thaw(pg):
    CDP.setdefault(id(pg), pg.context.new_cdp_session(pg)).send('Page.setWebLifecycleState', {'state': 'active'}); time.sleep(1)

def jclick(pg, sel):
    pg.evaluate("s=>document.querySelector(s).click()", sel)
def jtype(pg, sel, val):
    pg.evaluate("([s,v])=>{const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", [sel, val])
def jtext(pg, sel):
    return pg.evaluate("s=>{const e=document.querySelector(s);return e?e.innerText:''}", sel)
def jenabled(pg, sel):
    return pg.evaluate("s=>{const e=document.querySelector(s);return !!e&&!e.disabled}", sel)

def shot(pg, n):
    time.sleep(.4); pg.screenshot(path='/tmp/shots/%s.png' % n)

GATE = "document.getElementById('tlGate').classList.contains('on')"
STARTED = "started&&SAVE.gateDone&&!document.getElementById('tlGate').classList.contains('on')"
SERVER = None

def server_start():
    global SERVER
    SERVER = subprocess.Popen([sys.executable, os.path.join(os.path.dirname(__file__), 'ersatz_server.py'), '--port', '8787'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)

def server_stop():
    subprocess.run(['pkill', '-f', 'ersatz_server.py']); time.sleep(.5)

# Alter Spieler (vor dem Update): Geld 5000, zweite Waffe, 2 Wegpunkte, Fleck 150 m
OLD = {'ansitz-shop1': json.dumps({'money': 5000, 'weapons': ['r308', 'w65'], 'glasses': ['z28'], 'supps': [], 'ammo': {'r308_tm': 17, 'w65_tm': 20},
                                   'fit': {'r308': {'glass': 'z28', 'ammo': 'r308_tm', 'stock': 'holz', 'supp': None}}, 'active': 'r308'}),
       'treeline-wp': json.dumps({'n': 3, 'list': [{'id': 'a', 'n': 1, 'x': 10, 'z': -20}, {'id': 'b', 'n': 2, 'x': -40, 'z': 55.5}]}),
       'treeline-zero': json.dumps({'r308': 150})}

server_stop(); server_start()
sql('truncate treeline_spieler cascade')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)

    # ===== 1) Gerät A, alter Spieler: Code erstellen =====
    ctxA, A = new_page(b, OLD)
    A.goto(URL, timeout=180000); until(A, GATE, 300)
    check('Fenster erscheint nach dem Ladebild, Spiel wartet', not A.evaluate('started'))
    A.click('#tlNew'); shot(A, '02_regel')
    A.fill('#tlC', 'sa7d'); A.click('#tlGo'); h = A.inner_text('#tlH')
    check('Format falsch erkannt (SA7D)', 'Code' in h or 'Ziffern' in h or 'Zeichen' in h, h)
    A.fill('#tlC', ''); A.type('#tlC', 'SA32D'); h = A.inner_text('#tlH'); check('Tag 32 abgelehnt', 'Tag' in h, h)
    A.fill('#tlC', ''); A.type('#tlC', 'sa07d'); h = A.inner_text('#tlH'); check('SA07D passt (Großbuchstaben)', 'Passt' in h and A.input_value('#tlC') == 'SA07D', h)
    shot(A, '03_code_ok')
    A.click('#tlGo'); A.wait_for_selector('#tlP1')
    check('Übernehmen-Häkchen für alten Spielstand da', A.is_visible('#tlTake'))
    A.type('#tlP1', '1234'); A.type('#tlP2', '1243'); A.click('#tlGo'); h = A.inner_text('#tlH')
    check('verschiedene PINs erkannt', 'verschieden' in h, h); shot(A, '04_pin_verschieden')
    A.fill('#tlP2', '1234'); A.click('#tlGo'); A.wait_for_selector('text=Fertig!', timeout=15000); shot(A, '05_fertig')
    sv = server_save('SA07D')
    check('Code auf dem Server, alter Stand übernommen', sv and sv['s'].get('geld') == 5000 and len(sv['s']['wegpunkte']['list']) == 2, sv and sv['s'].get('geld'))
    check('PIN nur als Hash gespeichert', sql("select pin_hash like '$2a$%' and pin_hash<>'1234' from treeline_spieler where code='SA07D'") == 't')
    A.click('#tlGo'); until(A, STARTED, 60)
    time.sleep(1.5)
    st = A.evaluate("({geld:SH.money,wp:WP.length,zero:WEAPONS.r308.zero,w:SH.weapons.join(),news:document.getElementById('tlNews').classList.contains('on')})")
    check('Spiel läuft mit altem Stand (5000 $, 2 Wegpunkte, Fleck 150, w65)', st['geld'] == 5000 and st['wp'] == 2 and st['zero'] == 150 and 'w65' in st['w'], st)
    check('„Was ist neu“ erscheint für alten Spieler', st['news']); shot(A, '06_was_ist_neu')
    A.click('#tlNewsOk')

    # ===== 2) Speichern bei Ereignissen =====
    t0 = server_save('SA07D')['t']
    A.evaluate("SH.money+=1500;shopSave();closeShop()")
    check('Kauf → gespeichert (Geld 6500)', poll(lambda: server_save('SA07D')['s']['geld'] == 6500), server_save('SA07D')['s']['geld'])
    A.evaluate("score=37;renderHud();setClock(60)")
    ok = poll(lambda: (lambda v: v['geld'] == 6400 and v['uhrzeit'] > .5 and v['punkte'] == 37)(server_save('SA07D')['s']))
    sv = server_save('SA07D'); check('Schlafen → gespeichert (Uhrzeit, −100 $, Punkte 37)', ok, (sv['s']['geld'], sv['s']['uhrzeit']))
    A.evaluate("WP.push({id:'c',n:3,x:1,z:2});wpN=4;wpSave()")
    check('Wegpunkt → gespeichert', poll(lambda: len(server_save('SA07D')['s']['wegpunkte']['list']) == 3))
    # Ortswechsel: auf die Kanzel (Waldwiese)
    t1 = server_save('SA07D')['t']
    A.evaluate("ISLE.arrive=null;ISLE.cur=2;PL.onFoot=false")
    check('Ortswechsel → gespeichert', poll(lambda: server_save('SA07D')['t'] > t1))
    # Bergen: ein Stück auf die Strecke legen und bergen
    A.evaluate("""(()=>{const L=spawnGroup(['rehbock']);const a=L;a.state='down';
       const r={name:a.k.name,age:a.ageLabel,kg:a.kg+' kg',how:'Kammerschuss',dist:'84 m',p:25,usd:260,bad:false,a,pend:true};report.push(r);a.rep=r;collectAnimal(a)})()""")
    ok = poll(lambda: (lambda v: len(v['strecke']) == 1 and v['punkte'] == 62 and v['geld'] == 6660)(server_save('SA07D')['s']))
    sv = server_save('SA07D')['s']; check('Bergen → gespeichert (Strecke 1, Punkte 62, Geld 6660)', ok, (len(sv['strecke']), sv['punkte'], sv['geld']))
    # 60-s-Takt: nur speichern, wenn sich etwas geändert hat
    A.evaluate("paused=true"); poll(lambda: not A.evaluate('SAVE.pending||SAVE.uploading')); t2 = server_save('SA07D')['t']; A.evaluate("saveNow('60s')"); time.sleep(3)
    check('60-s-Takt ohne Änderung lädt nichts hoch', server_save('SA07D')['t'] == t2)
    A.evaluate("paused=false;dayT+=.01;saveNow('60s')")
    check('60-s-Takt mit Änderung speichert', poll(lambda: server_save('SA07D')['t'] > t2))
    A.evaluate("ISLE.cur=1;PL.onFoot=true"); time.sleep(4)

    # ===== 3) Neu laden (angemeldet bleiben) =====
    A.reload(); until(A, STARTED, 300); time.sleep(1.5)
    st = A.evaluate("({geld:SH.money,score,wp:WP.length,dayT,code:SAVE.code,strecke:report.length,pts:document.getElementById('pts').textContent})")
    check('Neu laden: ohne Fenster direkt im Spiel, Stand da', st['code'] == 'SA07D' and st['geld'] == 6660 and st['score'] == 62 and st['wp'] == 3 and st['dayT'] > .5 and st['strecke'] == 1, st)
    shot(A, '07_nach_neuladen')

    # ===== 4) Offline: weiterspielen, später hochladen =====
    server_stop()
    A.evaluate("SH.money+=111;shopSave();closeShop()"); time.sleep(3)
    st = A.evaluate("({p:SAVE.pending,s:SAVE.status,loc:JSON.parse(localStorage.getItem('treeline-save:SA07D')).geld})")
    check('Offline: lokal gespeichert, wartet aufs Hochladen', st['p'] and st['s'] == 'offline' and st['loc'] == 6771, st)
    A.evaluate("openSettings()"); shot(A, '08_einstellungen_offline'); A.evaluate("document.getElementById('settings').style.display='none';paused=false")
    # Neu laden ohne Server: mit dem Gerät-Stand weiter
    A.reload(); until(A, STARTED, 300); time.sleep(1)
    st = A.evaluate("({geld:SH.money,p:SAVE.pending})")
    check('Neu laden ohne Internet: Gerät-Stand (6771 $)', st['geld'] == 6771 and st['p'], st)
    check('Server hat noch den alten Stand', server_save('SA07D')['s']['geld'] == 6660)
    server_start(); A.evaluate("dispatchEvent(new Event('online'))")
    check('Wieder online → hochgeladen (6771 $)', poll(lambda: server_save('SA07D')['s']['geld'] == 6771 and not A.evaluate('SAVE.pending')), A.evaluate('[SAVE.status,SAVE.pending,SAVE.uploading]'))

    freeze(A)
    # ===== 5) Gerät B: falsche PIN, Sperre, richtige PIN =====
    ctxB, B = new_page(b)
    B.goto(URL, timeout=180000); until(B, GATE, 300)
    check('Neues Gerät ohne Vorwissen: kein Übernehmen nötig', not B.evaluate('SAVE.knewGame'))
    jclick(B, '#tlHave'); jtype(B, '#tlC', 'SA07D')
    hints = []
    for pin in ['0000', '1111', '2222', '3333']:
        jtype(B, '#tlP', pin); jclick(B, '#tlGo'); poll(lambda: jtext(B, '#tlH') != '' and jenabled(B, '#tlGo')); hints.append(jtext(B, '#tlH'))
    check('Falsche PIN zählt runter', 'noch 4' in hints[0] and 'noch 1' in hints[3], hints)
    shot(B, '09_pin_falsch')
    jtype(B, '#tlP', '4444'); jclick(B, '#tlGo'); poll(lambda: jtext(B, '#tlH') != '' and jenabled(B, '#tlGo')); h = jtext(B, '#tlH')
    check('5. Fehlversuch → 10 Minuten gesperrt', 'gesperrt' in h and '10' in h, h)
    jtype(B, '#tlP', '1234'); jclick(B, '#tlGo'); poll(lambda: jtext(B, '#tlH') != '' and jenabled(B, '#tlGo')); h = jtext(B, '#tlH')
    check('Gesperrt: auch richtige PIN geht nicht', 'gesperrt' in h, h); shot(B, '10_gesperrt')
    sql("update treeline_spieler set gesperrt_bis=now()-interval '1 second' where code='SA07D'")  # 10 Minuten vorspulen
    B.evaluate("document.getElementById('tlRem').checked=false"); jtype(B, '#tlP', '1234'); jclick(B, '#tlGo'); until(B, STARTED, 60); time.sleep(1)
    st = B.evaluate("({geld:SH.money,score,wp:WP.length,ls:localStorage.getItem('treeline-login'),ss:!!sessionStorage.getItem('treeline-login')})")
    check('Richtige PIN → gleicher Stand wie Gerät A', st['geld'] == 6771 and st['score'] == 62 and st['wp'] == 3, st)
    check('Ohne „angemeldet bleiben“ nichts dauerhaft gespeichert', st['ls'] is None and st['ss'], st)
    # Neuester gewinnt: B spielt weiter, A lädt danach einen älteren Stand hoch → wird abgelehnt
    B.evaluate("SH.money+=1000;shopSave();closeShop()"); poll(lambda: server_save('SA07D')['s']['geld'] == 7771, 90)
    thaw(A); A.evaluate("window.__dn=Date.now;Date.now=()=>1000;dayT+=.01;saveNow('60s')")
    poll(lambda: A.evaluate("SAVE.status")=='aelter'); A.evaluate("Date.now=window.__dn"); check('A meldet: anderes Gerät neuer', A.evaluate("SAVE.status")=='aelter'); shot(A,'08b_aelter')
    check('Älterer Stand überschreibt neueren nicht', server_save('SA07D')['s']['geld'] == 7771, server_save('SA07D')['s']['geld'])
    ctxB.close(); freeze(A)

    # ===== 6) Code vergeben → Zahl anhängen =====
    ctxC, C = new_page(b)
    C.goto(URL, timeout=180000); until(C, GATE, 300)
    jclick(C, '#tlNew'); jtype(C, '#tlC', 'SA07D'); jclick(C, '#tlGo'); jtype(C, '#tlP1', '5555'); jtype(C, '#tlP2', '5555'); jclick(C, '#tlGo')
    poll(lambda: C.evaluate("s=>!!document.querySelector(s)", '.tlSug'), 15); h = jtext(C, '#tlH')
    check('Vergeben → Hinweis mit SA07D2', 'SA07D2' in h, h); shot(C, '11_vergeben')
    jclick(C, '.tlSug'); jclick(C, '#tlGo'); poll(lambda: jtext(C, '#tlBox h2') == 'Fertig!', 20); shot(C, '12_fertig_sa07d2')
    check('SA07D2 angelegt, frischer Stand (3000 $)', server_save('SA07D2') is not None and C.evaluate("SAVE.code") == 'SA07D2')
    jclick(C, '#tlGo'); until(C, STARTED, 60); time.sleep(1)
    check('Neuer Spieler: kein „Was ist neu“', not C.evaluate("document.getElementById('tlNews').classList.contains('on')"))
    check('Neuer Spieler startet mit 3000 $', C.evaluate('SH.money') == 3000)
    ctxC.close()

    # ===== 7) Alter Spielstand nach Update (v1 auf dem Server, v2 mit Lücken) =====
    sql("""select 1""")
    old_v1 = json.dumps({'v': 1, 't': 5, 'keys': {'ansitz-shop1': json.dumps({'money': 4321, 'weapons': ['r308', 'r93'], 'glasses': ['z28'], 'ammo': {'r308_tm': 9}, 'fit': {}, 'active': 'r308'}),
                                                   'treeline-wp': json.dumps({'n': 2, 'list': [{'id': 'x', 'n': 1, 'x': 5, 'z': 5}]})}})
    subprocess.run(PG + ['-c', "insert into treeline_spieler(code,pin_hash,spielstand,version,geaendert_ms) values('MA12X',extensions.crypt('2468',extensions.gen_salt('bf',8)),$j$%s$j$::jsonb,1,5)" % old_v1])
    lack_v2 = json.dumps({'v': 2, 't': 9, 'geld': 999, 'tag': 4})
    subprocess.run(PG + ['-c', "insert into treeline_spieler(code,pin_hash,spielstand,version,geaendert_ms) values('MA12Y',extensions.crypt('2468',extensions.gen_salt('bf',8)),$j$%s$j$::jsonb,2,9)" % lack_v2])
    for code, exp in [('MA12X', 4321), ('MA12Y', 999)]:
        ctxD, D = new_page(b)
        D.goto(URL, timeout=180000); until(D, GATE, 300); jclick(D, '#tlHave'); jtype(D, '#tlC', code); jtype(D, '#tlP', '2468'); jclick(D, '#tlGo'); until(D, STARTED, 60)
        if code == 'MA12X': poll(lambda: server_save(code)['v'] == 2, 40)
        st = D.evaluate("({geld:SH.money,wp:WP.length,w:SH.weapons.join(),tag:SAVE.tag,err:document.querySelectorAll('.tlHint.bad').length})")
        sv = server_save(code)
        if code == 'MA12X':
            check('v1-Spielstand migriert (4321 $, r93, 1 Wegpunkt) und als v2 zurückgespeichert', st['geld'] == 4321 and 'r93' in st['w'] and st['wp'] == 1 and sv['v'] == 2 and sv['s']['v'] == 2, (st, sv['v']))
        else:
            check('v2 mit fehlenden Feldern aufgefüllt (999 $, Tag 4, Startausrüstung)', st['geld'] == 999 and st['tag'] == 4 and st['w'] == 'r308' and st['wp'] == 0, st)
        ctxD.close()

    # ===== 8) Abmelden =====
    thaw(A)
    A.evaluate("openSettings()"); shot(A, '13_einstellungen'); A.click('#svOut'); shot(A, '14_abmelden_frage'); A.click('#tlGo')
    until(A, GATE + "&&!started", 300)
    st = A.evaluate("({l:localStorage.getItem('treeline-login'),shop:localStorage.getItem('ansitz-shop1'),save:localStorage.getItem('treeline-save:SA07D')})")
    check('Abmelden: Gerät frei, Fenster wieder da', st['l'] is None and st['save'] is None, st)
    check('Server: Gerät-Schlüssel von A gelöscht', sql("select count(*) from treeline_sitzungen where code='SA07D'") == '1')  # B-Sitzung bleibt
    shot(A, '15_nach_abmelden')
    print('Fehler im Browser (A):', [e for e in A.errors if 'TUNNEL' not in e][:5])
    b.close()

server_stop()
n = sum(1 for _, ok in OK if ok)
print('\n%d von %d bestanden' % (n, len(OK)))
