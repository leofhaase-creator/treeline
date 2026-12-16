# Geweih vom Knochen trennen über die Farbe (Geweih dunkel, Schädel hell): dunkle Dreiecke → Teile. python3 -I dunkel.py name schwelle
import sys;sys.path.insert(0,'.')
import numpy as np
from bock import schweissen,komponenten
from sicht import farben
from sicht2 import R0
def teile(n,thr):
    d=np.load('arbeit/%s.npz'%n);P=d['P']@np.array(R0[n],float).T;I=d['I'];C=farben(n,d,1024);lum=C@[.3,.59,.11]
    sz=np.ptp(P,0).max();inv,Pw=schweissen(P,I,sz*2e-5);T=inv[I]
    dk=lum<thr;Td=T[dk];k,lab=komponenten(len(Pw),Td);tl=lab[Td[:,0]];cnt=np.bincount(tl,minlength=k)
    return P,I,T,Pw,lum,dk,tl,cnt
if __name__=='__main__':
    n=sys.argv[1];thr=float(sys.argv[2]);P,I,T,Pw,lum,dk,tl,cnt=teile(n,thr)
    print('Helligkeit Perzentile',np.percentile(lum,[5,25,50,75,95]).round(2),'dunkel',dk.sum())
    for c in np.argsort(-cnt)[:6]:
        Q=Pw[np.unique(T[dk][tl==c])];print(c,cnt[c],Q.min(0).round(3),Q.max(0).round(3))
