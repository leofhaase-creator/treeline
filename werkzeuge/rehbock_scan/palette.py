# Farbverlauf aus dem Scan „normand“ messen (keine Pixel kopiert): je Höhenstufe (12) die Farbe bei 15 %, 50 %, 88 % Helligkeit → arbeit/palette_normand.npy
import sys;sys.path.insert(0,'.')
import numpy as np
from bock import laden,tex_laden,tex_farbe
from scipy.spatial import cKDTree
d=laden('normand');T=tex_laden('arbeit/normand_tex0.jpg',2048);rows=[]
for k in 'RL':
    r=np.load('arbeit/roh_nor%s.npz'%k);Q=(d['P']-r['c'])@r['R'].T;Q[:,1]+=0.45*0.011;Q*=r['sc']
    dd,_=cKDTree(r['P']).query(Q,distance_upper_bound=0.05);m=np.isfinite(dd)&(Q[:,1]>0.2)
    C=tex_farbe(T,d['UV'][m]);rows.append((Q[m,1]/Q[m,1].max(),C))
y=np.concatenate([r[0] for r in rows]);C=np.concatenate([r[1] for r in rows]);lum=C@[.3,.59,.11]
pal=np.zeros((12,3,3))
for b in range(12):
    mm=(y>=b/12)&(y<(b+1)/12);l=lum[mm];c=C[mm]
    for j,pc in enumerate((15,50,88)):
        t=np.percentile(l,pc);sel=np.abs(l-t)<np.std(l)*.15;pal[b,j]=c[sel].mean(0)
np.save('arbeit/palette_normand.npy',pal);print(np.round(pal[:,1]*255).astype(int).tolist())
