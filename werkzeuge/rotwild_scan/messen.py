# Rohstangen grob messen (Volumen 0,1 cm → Skelett): Länge der Stange (Bogen), Äste, Rosenradius. python3 -I messen.py p1R,capR,...
import sys,json;sys.path.insert(0,'.')
import numpy as np
from feld import loecher_fuellen,volumen2,glaetten,zylinder
from skelett import skelett
def bogen(p):return float(np.linalg.norm(np.diff(p,axis=0),axis=1).sum())
def boden(P,I):
    # Bodenverschluss: breiter Zylinder knapp unter y=0 (überlappt die Wand bis y=0,08); nach dem Volumen wird bei y=BODEN_Y glatt abgeschnitten
    r=np.linalg.norm(P[P[:,1]<0.5][:,[0,2]],axis=1);r=r[r<np.median(r)*1.6];rc=float(r.max())+0.15
    Z,ZI=zylinder(rc,-0.25,0.05);return np.vstack([P,Z]),np.vstack([I,ZI+len(P)])
BODEN_Y=0.2
def boden_ab(F,lo,vox):
    y=lo[1]+np.arange(F.shape[1])*vox;return np.maximum(F,(BODEN_Y-y)[None,:,None]).astype(np.float32)
def messen(name,vox=0.06):
    d=np.load('arbeit/roh_%s.npz'%name);P,I=boden(*loecher_fuellen(d['P'],d['I']));F,lo=volumen2(P,I,vox,k=3);F=boden_ab(glaetten(F,0.7),lo,vox)
    A,_=skelett(F,lo,vox,step=1,min_ast=1.2)
    r=np.linalg.norm(P[(P[:,1]>0.1)&(P[:,1]<1.2)][:,[0,2]],axis=1);rose=float(np.percentile(r,97))
    return dict(L=bogen(A[0]['pfad']),aeste=[dict(L=bogen(a['pfad']),y0=float(a['pfad'][0,1]),ende=a['pfad'][-1].round(2).tolist(),von=a['von']) for a in A],rose=rose)
if __name__=='__main__':
    out={}
    for n in sys.argv[1].split(','):
        out[n]=messen(n);print(n,json.dumps(out[n]),flush=True)
    json.dump(out,open('arbeit/masse_roh.json','w'),indent=1)
