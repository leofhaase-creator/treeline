# Rosenring je Stange: Grenze zwischen dunklem Geweih-Teil und hellem Knochen → Ebene (Mitte, Normale), Radius. python3 -I ring.py name schwelle [zmin]
import sys;sys.path.insert(0,'.')
import numpy as np
from dunkel import teile
from bock import komponenten
n=sys.argv[1];thr=float(sys.argv[2]);zmin=float(sys.argv[3]) if len(sys.argv)>3 else -1e9
P,I,T,Pw,lum,dk,tl0,_=teile(n,thr)
ok=dk&(Pw[T].mean(1)[:,2]>zmin);Td=T[ok];k,lab=komponenten(len(Pw),Td);tl=lab[Td[:,0]];cnt=np.bincount(tl,minlength=k)
Th=T[~dk];kh,lh=komponenten(len(Pw),Th);th=lh[Th[:,0]];big=np.argmax(np.bincount(th));hell=np.zeros(len(Pw),bool);hell[Th[th==big].ravel()]=True
for c in np.argsort(-cnt)[:2]:
    vs=np.unique(Td[tl==c]);Q=Pw[vs];b=vs[hell[vs]];B=Pw[b]
    # Grenzpunkte: die mit kleinem Abstand zum unteren Ende (größte Grenzgruppe nahe dem Schwerpunkt der Grenze)
    mu=np.median(B,0);r=np.linalg.norm(B-mu,axis=1);B2=B[r<np.percentile(r,80)]
    for _ in range(3):
        mu=B2.mean(0);u,s,vt=np.linalg.svd(B2-mu,full_matrices=False);nn=vt[2]
        if (Q.mean(0)-mu)@nn<0:nn=-nn
        d=B2-mu;h=d@nn;rr=np.linalg.norm(d-np.outer(h,nn),axis=1);B2=B2[np.abs(h)<2.5*np.std(h)+1e-9]
    print('Teil',c,'Dreiecke',cnt[c],'Grenzpunkte',len(b),'Mitte',mu.round(4).tolist(),'Normale',nn.round(3).tolist(),'Radius',np.median(rr).round(4),'Streuung h',np.std(h).round(4),'bbox',Q.min(0).round(3).tolist(),Q.max(0).round(3).tolist())
