# Alle Rotwild-Stufen aus den Scans bauen (je rechts + links). python3 -I stufen_rw.py stufe[,stufe] [R|L]
# Ablauf je Stange: Scan-Stange (v0_*) → Sprosse entfernen → Oberteil (Krone/Gabel/Spitze) eines anderen Scans ansetzen → Sprosse ansetzen
#   → auf Ziellänge → Enden runden → speichern (arbeit/st_<stufe><Seite>). abw (nur rechts) wird für links gespiegelt.
import sys,time;sys.path.insert(0,'.')
from rw_bau import *
def bei(A,f,tol=.05):
    """Index des Astes an der Stange, der am nächsten bei Anteil f abzweigt"""
    st=A[0]['pfad'];c=[(abs(anteil(st,min(a['bei'],len(st)-1))-f),n) for n,a in enumerate(A) if n>0 and a['von']==0]
    d,n=min(c);assert d<tol,(f,d);return n
def quelle(q,k):
    """Scan-Stange q (cer sku abw sta) für Seite k; abw gibt es nur rechts → gespiegelt"""
    if q=='abw' and k=='L':return spiegeln(*lade_v0('abwR'))
    return lade_v0(q+k)
def weg(F,lo,A,fs):
    """Sprosse bei den Anteilen fs entfernen (von oben nach unten), Äste danach neu bestimmen"""
    idx=[bei(A,f) for f in fs]
    for i in sorted(idx,key=lambda i:-anteil(A[0]['pfad'],A[i]['bei'])):F=entfernen(F,lo,A,i)
    return F,lo,aeste(F,lo)
# Ziel-Stangenlängen (mittel, cm) – Auftrag: Spießer 30–45, Sechser 55–70, Achter 70–80, Zehner 80–90, Zwölfer 90–100, Vierzehner 95–105, Sechzehnender 100–115
ZIEL=dict(spiesser=38,sechser=62,achter=75,zehner=85,zwoelfer=95,vierzehner=100,sechzehn=107,alt=84)
DICK=dict(spiesser=.45,sechser=.55,achter=.6,zehner=.6,zwoelfer=.6,vierzehner=.6,sechzehn=.6,alt=1.0)   # Anteil der Längung (Rest = Dicke mit)
ABW={'R':0,'L':0}
def bau(stufe,k):
    t=time.time();print(stufe,k,flush=True)
    if stufe=='spiesser':      # abw: Rose, Perlung, untere Stange (Aug- und Eisspross weg) + Spitze = 4. Spross von cer
        F,lo,A=quelle('abw',k);F,lo,A=weg(F,lo,A,[.02,.08])
        Fd,lod,Ad=quelle('cer',k);i=bei(Ad,.59,.04);F,lo,s=oben_tauschen_ast(F,lo,A,.30,Fd,lod,Ad,i)
    elif stufe=='sechser':     # cer: Stange, Aug-, Mittelspross (Eis- und 4. Spross weg) + Ende = Stangenende von abw
        F,lo,A=quelle('cer',k);F,lo,A=weg(F,lo,A,[.07,.59])
        Fd,lod,Ad=quelle('abw',k);F,lo,_=oben_tauschen(F,lo,A,.50,Fd,lod,Ad,.77)
    elif stufe=='achter':      # sku: Stange, Aug-, Mittelspross (links Eisspross weg) + Gabel = Stangenende von cer
        F,lo,A=quelle('sku',k)
        if k=='L':F,lo,A=weg(F,lo,A,[.10])
        Fd,lod,Ad=quelle('cer',k);F,lo,_=oben_tauschen(F,lo,A,.48,Fd,lod,Ad,.74)
    elif stufe=='zehner':      # abw: Stange, Aug-, Eis-, Mittelspross + Gabel von cer
        F,lo,A=quelle('abw',k);Fd,lod,Ad=quelle('cer',k);F,lo,_=oben_tauschen(F,lo,A,.50,Fd,lod,Ad,.74)
    elif stufe=='zwoelfer':    # cer: Stange, Aug-, Eis-, Mittelspross + Dreierkrone von sku
        F,lo,A=quelle('cer',k);Fd,lod,Ad=quelle('sku',k);F,lo,_=oben_tauschen(F,lo,A,.50,Fd,lod,Ad,{'R':.70,'L':.58}[k])
    elif stufe=='vierzehner':  # sku: Stange, Aug-, Mittelspross (rechts Eisspross von cer angesetzt) + Viererkrone von abw
        F,lo,A=quelle('sku',k)
        if k=='R':Fd,lod,Ad=quelle('cer',k);F,lo=spross(F,lo,A,.09,[0,.3,1],Fd,lod,Ad,bei(Ad,.07,.03),fac=1.0);A=aeste(F,lo)
        Fd,lod,Ad=quelle('abw',k);F,lo,_=oben_tauschen(F,lo,A,.46,Fd,lod,Ad,.50)
    elif stufe=='sechzehn':    # cer: Stange, Aug-, Eis-, Mittelspross + Viererkrone von abw + fünftes Kronenende von sta (KI-Hirsch)
        F,lo,A=quelle('cer',k);Fd,lod,Ad=quelle('abw',k);F,lo,_=oben_tauschen(F,lo,A,.50,Fd,lod,Ad,.50);A=aeste(F,lo)
        Fd,lod,Ad=quelle('sta',k);i=bei(Ad,{'R':.72,'L':.70}[k],.03)
        F,lo=spross(F,lo,A,.80,[0,.6,1],Fd,lod,Ad,i,fac=1.2,dick=2.4);
    elif stufe=='alt':         # zurückgesetzt: cer Stange (Aug, Eis, Mittel) + arme Krone = Gabel aus sku; kurz, dick, Enden stumpf
        F,lo,A=quelle('cer',k);Fd,lod,Ad=quelle('sku',k);F,lo,_=oben_tauschen(F,lo,A,.48,Fd,lod,Ad,{'R':.84,'L':.74}[k],lt={'R':2.5,'L':4.0}[k])
    F,lo=auf_laenge(F,lo,ZIEL[stufe],DICK[stufe])
    if stufe=='alt':   # Enden stumpf (alter Hirsch): Spitzen kräftig verrundet und etwas kürzer
        for a in aeste(F,lo):
            p=a['pfad'];d=p[-1]-p[max(-8,-len(p))];m=p[-1]-d/np.linalg.norm(d)*0.8;F=verschleifen(F,lo,m,4.0,4.0)
    F=ndi.gaussian_filter(F,0.6).astype(np.float32)
    speichern_stufe('st_%s%s'%(stufe,k),F,lo,'%.0fs'%(time.time()-t))
def oben_tauschen_ast(Fh,loh,Ah,f_h,Fd,lod,Ad,i):
    """wie oben_tauschen, aber das Oberteil ist ein einzelner Spross des Spenders (für die Spießer-Spitze): Spross als Stange behandeln"""
    a=Ad[i];p=a['pfad'];A2=[dict(typ='stange',pfad=p,J=p[0],von=-1,bei=0,L=bogen(p))];return oben_tauschen(Fh,loh,Ah,f_h,Fd,lod,A2,.35)
if __name__=='__main__':
    for st in sys.argv[1].split(','):
        for k in (sys.argv[2] if len(sys.argv)>2 else 'RL'):bau(st,k)
