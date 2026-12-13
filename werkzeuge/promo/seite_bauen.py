#!/usr/bin/env python3
# Baut promo/index.html aus index.html: gleiche Oberfläche und Skripte wie das Spiel, dazu Regie (promo/promo.js).
# Eigener Speicher (Präfix tlpromo:), kein Server, keine Anmeldung. Die Seite ist nirgends im Spiel verlinkt.
# Aufruf: python3 werkzeuge/promo/seite_bauen.py   (nach Änderungen am Spiel neu ausführen)
import os,re
D=os.path.dirname(os.path.abspath(__file__))+'/../..'
s=open(D+'/index.html',encoding='utf-8').read()
SHIM=('<base href="../"><meta name="robots" content="noindex,nofollow">'
 '<script>window.TL_PROMO=true;(function(){var P="tlpromo:",S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;'
 'S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)};'
 'var f=window.fetch;window.fetch=function(u){if(/supabase|\\/rest\\/v1|\\/auth\\/v1/.test(String(u&&u.url||u)))return Promise.reject(new Error("promo: kein Server"));return f.apply(this,arguments)}})();</script>')
i=s.index('<head>')+len('<head>')
s=s[:i]+SHIM+s[i:]
s=s.replace('<title>Treeline</title>','<title>Treeline – Promo</title>',1)
s=re.sub(r'<link rel="manifest"[^>]*>','',s)
s=s.replace('<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;700&display=swap" rel="stylesheet">','<link rel="stylesheet" href="promo/promo.css">',1)
j=s.rindex('</body>')
s=s[:j]+'<script src="promo/text.js"></script>\n<script src="promo/ton.js"></script>\n<script src="promo/promo.js"></script>\n'+s[j:]
open(D+'/promo/index.html','w',encoding='utf-8').write(s)
print('promo/index.html gebaut')
