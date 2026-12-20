import sys;sys.path.insert(0,'.')
import numpy as np
from bock import schweissen,komponenten
from sicht2 import R0
for n in sys.argv[1].split(','):
    d=np.load('arbeit/%s.npz'%n);P=d['P']@np.array(R0[n],float).T;I=d['I']
    sz=np.ptp(P,0).max();inv,Pw=schweissen(P,I,sz*2e-5);T=inv[I];k,lab=komponenten(len(Pw),T);tl=lab[T[:,0]]
    cnt=np.bincount(tl);o=np.argsort(-cnt)
    print(n,'Teile',k,'größte:')
    for c in o[:8]:
        m=tl==c;Q=Pw[np.unique(T[m])];print('  ',c,cnt[c],'mat',np.unique(d['M'][m]),Q.min(0).round(3),Q.max(0).round(3))
