#!/usr/bin/env python3
"""Eine Karte der Treeline-Tafel eintragen oder ändern (Branch „tafel“, Datei tafel.json).

  python3 werkzeuge/tafel.py ID --spalte arbeit --titel "…" --satz "…" --ort feature/x --testen "…"
  python3 werkzeuge/tafel.py ID --spalte test              # nur die genannten Felder ändern
  python3 werkzeuge/tafel.py --liste                       # Karten anzeigen

Holt immer den neuesten Stand, ändert nur die eine Karte, pusht ohne Force.
Hat inzwischen jemand anderes gepusht, wird neu geholt und wiederholt.
Der eigene Arbeitsordner und Branch bleiben unberührt. Die Tafel ist öffentlich: nichts Privates eintragen.
"""
import argparse, datetime, json, os, subprocess, sys, tempfile, time

SPALTEN = ('idee', 'arbeit', 'test', 'spiel')
FELDER = ('titel', 'satz', 'spalte', 'ort', 'testen')

def git(*a, eingabe=None, env=None):
    return subprocess.run(['git', *a], input=eingabe, env=env, check=True, capture_output=True, text=True).stdout.strip()

def holen():
    git('fetch', '-q', 'origin', 'tafel')
    kopf = git('rev-parse', 'FETCH_HEAD')
    return kopf, json.loads(git('show', kopf + ':tafel.json'))

def schreiben(kopf, daten, nachricht):
    """Neuen Commit auf Basis von kopf bauen (alle anderen Dateien bleiben) und pushen."""
    text = json.dumps(daten, ensure_ascii=False, indent=1) + '\n'
    blob = git('hash-object', '-w', '--stdin', eingabe=text)
    with tempfile.TemporaryDirectory() as d:
        env = dict(os.environ, GIT_INDEX_FILE=os.path.join(d, 'index'))
        git('read-tree', kopf, env=env)
        git('update-index', '--add', '--cacheinfo', '100644,' + blob + ',tafel.json', env=env)
        baum = git('write-tree', env=env)
    commit = git('commit-tree', baum, '-p', kopf, '-m', nachricht)
    git('push', '-q', 'origin', commit + ':refs/heads/tafel')

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('id', nargs='?')
    for f in FELDER:
        p.add_argument('--' + f, choices=SPALTEN if f == 'spalte' else None)
    p.add_argument('--pruefen', choices=('ja', 'nein'), help='Markierung „bitte prüfen“')
    p.add_argument('--liste', action='store_true')
    a = p.parse_args()
    if a.liste:
        for k in holen()[1]['karten']:
            print(k['spalte'].ljust(7), k['id'].ljust(28), k['titel'])
        return
    if not a.id:
        p.error('ID fehlt')
    neu = {f: getattr(a, f) for f in FELDER if getattr(a, f) is not None}
    if a.pruefen:
        neu['pruefen'] = a.pruefen == 'ja'
    if not neu:
        p.error('nichts zu ändern')
    for versuch in range(6):
        kopf, daten = holen()
        karte = next((k for k in daten['karten'] if k['id'] == a.id), None)
        if karte is None:
            fehlt = [f for f in ('titel', 'satz', 'spalte', 'ort') if f not in neu]
            if fehlt:
                p.error('neue Karte, es fehlt: ' + ', '.join('--' + f for f in fehlt))
            karte = {'id': a.id, 'testen': '', 'pruefen': False}
            daten['karten'].append(karte)
        karte.update(neu)
        karte['datum'] = daten['stand'] = datetime.date.today().isoformat()
        try:
            schreiben(kopf, daten, 'Tafel: ' + a.id + ' (' + karte['spalte'] + ')')
        except subprocess.CalledProcessError as e:
            if not any(w in e.stderr for w in ('rejected', 'non-fast-forward', 'fetch first', 'cannot lock ref')):
                sys.exit(e.stderr)
            time.sleep(1 + versuch)
            continue
        print('eingetragen:', a.id, '→', karte['spalte'])
        return
    sys.exit('Immer wieder Konflikt – später erneut versuchen.')

if __name__ == '__main__':
    main()
