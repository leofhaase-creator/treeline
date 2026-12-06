# Verkleinern durch Raster-Zusammenfassung (Punkte in einer Zelle -> Mittelwert), Rose/Ende/Augspross finden
import numpy as np,sys
h=float(sys.argv[1]) if len(sys.argv)>1 else .0015
d=np.load('/home/claude/werk/scan.npz');P,C,I=d['P'],d['C'],d['I']
q=np.floor((P-P.min(0))/h).astype(np.int64);key=q[:,0]*1000003+q[:,1]*1009+q[:,2]
u,inv=np.unique(key,return_inverse=True);n=len(u)
cnt=np.bincount(inv,minlength=n).astype(np.float64)
NP=np.stack([np.bincount(inv,P[:,k],n) for k in range(3)],1)/cnt[:,None]
NC=np.stack([np.bincount(inv,C[:,k],n) for k in range(3)],1)/cnt[:,None]
T=inv[I];ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]);T=T[ok]
s=np.sort(T,1);_,ui=np.unique(s[:,0]*n*n+s[:,1]*n+s[:,2],return_index=True);T=T[np.sort(ui)]
# unbenutzte Punkte entfernen
used=np.zeros(n,bool);used[T.ravel()]=True;remap=-np.ones(n,np.int64);remap[used]=np.arange(used.sum());NP=NP[used];NC=NC[used];T=remap[T]
print('h',h,'Punkte',len(NP),'Dreiecke',len(T))
np.savez('/home/claude/werk/klein.npz',P=NP,C=NC,T=T)
