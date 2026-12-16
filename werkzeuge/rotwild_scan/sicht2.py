# Sichtung mit Gitter in Hirsch-Ausrichtung (x rechts, y oben, z vorn). python3 -I sicht2.py name aus.jpg ansicht[,…] [box x0,y0,x1,y1] [maske y_min]
import sys;sys.path.insert(0,'.')
import numpy as np
from PIL import Image
from rtest import gitter,VIEWS
from sicht import farben,schraeg
R0={'cervus':[[1,0,0],[0,0,1],[0,-1,0]],'skull':[[0,0,1],[0,1,0],[-1,0,0]],'stag':[[0,0,1],[0,1,0],[-1,0,0]],'abwurf':[[1,0,0],[0,1,0],[0,0,1]]}
def lade(n):
    d=np.load('arbeit/%s.npz'%n);P=d['P']@np.array(R0[n],float).T;return P,d['I'],farben(n,d)
if __name__=='__main__':
    n=sys.argv[1];P,I,C=lade(n)
    if len(sys.argv)>5:
        for mk in sys.argv[5].split(':'):
            ax,a,b=mk.split(',');m=((P[I][:,:,int(ax)]>float(a))&(P[I][:,:,int(ax)]<float(b))).all(1);I=I[m];C=C[m]
    ims=[]
    BX=sys.argv[4].split(':') if len(sys.argv)>4 else []
    for vi,v in enumerate(sys.argv[3].split(',')):
        R=schraeg(*[float(x) for x in v[1:].split('/')]) if v.startswith('w') else VIEWS[v]
        box=None
        if vi<len(BX) and BX[vi]!='-':b=[float(x) for x in BX[vi].split(',')];box=(np.array(b[:2]),np.array(b[2:]))
        ims.append(np.asarray(gitter(P,I,R,600,box=box,C=C)))
    Image.fromarray(np.hstack(ims)).save(sys.argv[2],quality=85)
