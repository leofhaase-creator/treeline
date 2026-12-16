# Farben aus dem Scan „cer“ (Wapiti, dunkelbraun, Enden hell) messen – keine Pixel kopiert: je Abstand zur nächsten Spitze (10 Stufen, 0–40 cm)
# die Farbe bei 15 %, 50 %, 88 % Helligkeit → arbeit/palette_cer.npy (10×3×3). Abstand wird im Arbeitsraum (Rose 3 cm) gemessen.
import sys,json;sys.path.insert(0,'.')
import numpy as np
from scipy.spatial import cKDTree
from bock import tex_laden,tex_farbe
from sicht2 import R0
from quellen_rw import ALLE
d=np.load('arbeit/cervus.npz');P=d['P']@np.array(R0['cervus'],float).T;M=ALLE['cer'];dist=[];col=[]
T={k:tex_laden('arbeit/cervus_tex%d.jpg'%k) for k in range(6)}
C=np.zeros((len(P),3),np.float32)
for k in range(6):
    vs=np.unique(d['I'][d['M']==k]);C[vs]=tex_farbe(T[k],d['UV'][vs])
for k in 'RL':
    r=np.load('arbeit/roh_cer%s.npz'%k);Q=(P-r['c'])@r['R'].T;Q[:,1]+=M['unten']*M['rg'];Q*=r['sc']
    dd,_=cKDTree(r['P']).query(Q,distance_upper_bound=0.3);m=np.isfinite(dd)&(Q[:,1]>1.0)
    A=json.load(open('arbeit/v0_cer%s_aeste.json'%k));pts=[];rest=[]
    for a in A:
        p=np.array(a['pfad']);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]);pts.append(p);rest.append(s[-1]-s)
    pts=np.vstack(pts);rest=np.concatenate(rest);_,ix=cKDTree(pts).query(Q[m]);dist.append(rest[ix]);col.append(C[m])
dist=np.concatenate(dist);col=np.concatenate(col);lum=col@[.3,.59,.11];pal=np.zeros((10,3,3))
for b in range(10):
    mm=(dist>=b*4)&(dist<(b+1)*4) if b<9 else dist>=36;l=lum[mm];c=col[mm]
    for j,pc in enumerate((15,50,88)):
        t=np.percentile(l,pc);sel=np.abs(l-t)<np.std(l)*.15;pal[b,j]=c[sel].mean(0)
np.save('arbeit/palette_cer.npy',pal);print('Punkte',len(dist));print(np.round(pal*255).astype(int).tolist())
