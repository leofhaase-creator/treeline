#!/bin/bash
# Schnell: js/ und Testhilfen nach /tmp/play/test/js kopieren (nach prep.sh), ohne alles neu zu bauen
D=$(cd "$(dirname "$0")/../../.." && pwd)
cp "$D"/js/*.js /tmp/play/test/js/ && cp "$D"/werkzeuge/testordner/*.js /tmp/play/test/js/ 2>/dev/null
cp "$D"/index.html /tmp/play/index.html; echo synchron
# fehlende Skript-Zeilen aus index.html in test/index.html nachtragen (nach der Zeile davor)
python3 - <<'PY'
import re
a=open('/tmp/play/index.html').read().split('\n'); t=open('/tmp/play/test/index.html').read()
tl=t.split('\n'); changed=False
for i,l in enumerate(a):
    m=re.match(r'<script src="js/(.+?)"></script>',l)
    if not m: continue
    n='<script src="test/js/'+m.group(1)+'"></script>'
    if n in t: continue
    # vorherige bekannte Zeile finden
    j=i-1
    while j>=0:
        mm=re.match(r'<script src="js/(.+?)"></script>',a[j])
        if mm and '<script src="test/js/'+mm.group(1)+'"></script>' in tl:
            k=tl.index('<script src="test/js/'+mm.group(1)+'"></script>'); tl.insert(k+1,n); changed=True; break
        j-=1
if changed: open('/tmp/play/test/index.html','w').write('\n'.join(tl)); print('Tags nachgetragen')
PY
# Test-Skripte (Trophäenraum, Hege-Test) wie testordner.sh vor </body> einhängen
python3 - <<'PY'
t=open('/tmp/play/test/index.html').read()
add=''.join('<script src="test/js/%s.js"></script>\n'%n for n in ['trophaeenraum','hegetest'] if '/%s.js'%n not in t)
if add:
    j=t.rindex('</body>');open('/tmp/play/test/index.html','w').write(t[:j]+add+t[j:]);print('Test-Skripte eingehängt')
PY
