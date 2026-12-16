# Hirsch am Stück (KI-Modell): Geweih = alles über y 0,245 je Seite (größtes zusammenhängendes Stück), Körper weg. Nur als Spender für Kronen-Teile.
import sys;sys.path.insert(0,'.')
import numpy as np
from bock import schweissen,komponenten
from feld import ebene_kappen
from sicht2 import R0
from rtest import blatt
from PIL import Image
z=np.load('arbeit/stag.npz');P=z['P']@np.array(R0['stag'],float).T;I=z['I'];sc=3.0/0.008
for k,sv in (('R',1),('L',-1)):
    c=np.array([sv*0.025,0.245,0.26])
    Q,J=ebene_kappen(P-c,I,np.zeros(3),np.array([0,1.,0]));Q,J=ebene_kappen(Q,J,np.array([-sv*0.025,0,0]),np.array([sv*1.,0,0]))  # Mittelebene x=0
    inv,Qw=schweissen(Q,J,1e-6);T=inv[J];n,lab=komponenten(len(Qw),T);tl=lab[T[:,0]];big=np.argmax(np.bincount(tl));T=T[tl==big]
    u=np.unique(T);rm=-np.ones(len(Qw),int);rm[u]=np.arange(len(u));Q=Qw[u]*sc;T=rm[T]
    if sv<0:pass
    np.savez('arbeit/roh_sta%s.npz'%k,P=Q,I=T,sc=sc);print(k,len(Q),len(T),Q.min(0).round(1),Q.max(0).round(1))
    Image.fromarray(blatt(Q,T,['vorn','seite','oben'],400)).save('/tmp/claude-0/s/474288784224/scratchpad/raus/roh_sta%s.jpg'%k,quality=80)
