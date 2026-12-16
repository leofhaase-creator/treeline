# Alle 8 Stangen herauslösen (Bock-Raum, Quell-Einheiten × sc): python3 -I quellen_raus.py cap,p1,men,nor
import sys;sys.path.insert(0,'.')
from bau import *
from raus2 import raus2
from quellen_M import ALLE
from rtest import blatt
from PIL import Image
for q in sys.argv[1].split(','):
    M=ALLE[q];d=laden(M['name'])
    for k in 'RL':
        sc=1.15/M['rg']*(14*0.082/1.15) if q=='cap' else 1.15/M['rg']
        Q,I,info=raus2(d,M,k,sc)
        np.savez('arbeit/roh_%s%s.npz'%(q,k),P=Q,I=I,R=info['R'],c=info['c'],sc=sc);print(' Rosenring-Punkte',info['nring'],'Normale',info['n'].round(3))
        print(q,k,'Punkte',len(Q),'min',Q.min(0).round(2),'max',Q.max(0).round(2),flush=True)
        mb=Q[:,1]<3.5;Ib=I[mb[I].all(1)];Image.fromarray(np.hstack([blatt(Q,I,['vorn','seite'],300),blatt(Q,Ib,['vorn','seite','z-','y-'],300)])).save('/tmp/claude-0/s/809563371498/scratchpad/roh_%s%s.png'%(q,k))
