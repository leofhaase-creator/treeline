# Stangen herauslösen (Rotwild): python3 -I raus_rw.py cer,sku,sta   → arbeit/roh_<q><R|L>.npz (Hirsch-Raum, Rosenebene, y=0 Schnitt; Einheit cm nach sc)
import sys;sys.path.insert(0,'.')
import numpy as np
from raus2 import raus2
from quellen_rw import ALLE
from sicht2 import R0
from rtest import blatt
from PIL import Image
RG_CM=3.0   # Rosenradius im Arbeitsraum (cm); die Endgröße kommt später über die Stangenlänge
SC='/tmp/claude-0/s/474288784224/scratchpad/raus/'
import os;os.makedirs(SC,exist_ok=True)
for q in sys.argv[1].split(','):
    M=ALLE[q];z=np.load('arbeit/%s.npz'%M['name']);d={k:z[k] for k in z.files};d['P']=d['P']@np.array(R0[M['name']],float).T
    for k in (sys.argv[2] if len(sys.argv)>2 else ('R' if q=='abw' else 'RL')):
        sc=RG_CM/M['rg'];Q,I,info=raus2(d,M,k,sc)
        np.savez('arbeit/roh_%s%s.npz'%(q,k),P=Q,I=I,R=info['R'],c=info['c'],sc=sc)
        print(q,k,'Rosenring',info['nring'],'Normale',info['n'].round(3),'c',info['c'].round(4),'Punkte',len(Q),'min',Q.min(0).round(1),'max',Q.max(0).round(1),flush=True)
        mb=Q[:,1]<4*RG_CM;Ib=I[mb[I].all(1)]
        Image.fromarray(np.hstack([blatt(Q,I,['vorn','seite'],400),blatt(Q,Ib,['vorn','seite','y-'],400)])).save(SC+'roh_%s%s.jpg'%(q,k),quality=80)
