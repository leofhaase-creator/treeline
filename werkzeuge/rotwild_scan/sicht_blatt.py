# Sichtungsblatt je Modell: vorn, seitlich, schräg (ganzes Geweih) + Krone nah + Rose nah (rechte Stange), mit Originalfarbe. 
# python3 -I sicht_blatt.py q aus.jpg   (q: cer sku abw sta)
import sys;sys.path.insert(0,'.')
import numpy as np
from PIL import Image,ImageDraw
from rtest import bild,VIEWS
from sicht import farben,schraeg
from sicht2 import R0
from quellen_rw import ALLE
q=sys.argv[1];M=ALLE[q];n=M['name'];d=np.load('arbeit/%s.npz'%n);P=d['P']@np.array(R0[n],float).T;I=d['I'];C=farben(n,d)
def zurueck(k):
    r=np.load('arbeit/roh_%s%s.npz'%(q,k));Q=r['P']/r['sc']
    if 'R' in r.files:Q[:,1]-=M.get('unten',.45)*M['rg'];Q=Q@r['R']+r['c']
    else:Q=Q+np.array([0.025 if k=='R' else -0.025,0.245,0.26])
    return Q
seiten='R' if q=='abw' else 'RL';G=np.vstack([zurueck(k) for k in seiten]);lo=G.min(0);hi=G.max(0);pad=(hi-lo)*.04
c=P[I].mean(1);m=((c>lo-pad)&(c<hi+pad)).all(1)
GR=zurueck('R');yv=GR[:,1]
def box(R,pts,s=1.15):
    Q=pts@R.T;a=Q[:,:2].min(0);b=Q[:,:2].max(0);mid=(a+b)/2;h=max(b-a)/2*s;return (mid-h,mid+h)
ims=[]
for v in ['vorn','seite','w35/15']:
    R=schraeg(35,15) if v.startswith('w') else VIEWS[v];ims.append(bild(P,I[m],R,500,box(R,G,1.05),C[m]))
# Krone nah: oberes Drittel der rechten Stange; Rose nah: unterste 12 % 
r=np.load('arbeit/roh_%s%s.npz'%(q,'R'));Qr=r['P'];top=GR[Qr[:,1]>np.percentile(Qr[:,1],75)];bas=GR[Qr[:,1]<Qr[:,1].min()+4]
R=schraeg(60,10);ims.append(bild(P,I[m],R,500,box(R,top),C[m]))
if q=='abw':bas=P[np.linalg.norm(P-np.array([-0.339,0.099,1.132]),axis=1)<0.05]
R=schraeg(70,25);ims.append(bild(P,I,R,500,box(R,bas,2.4),C))
im=Image.fromarray(np.hstack(ims));dr=ImageDraw.Draw(im)
for i,t in enumerate(['vorn','seitlich','schräg','Krone nah (rechts)','Rose nah (rechts)']):dr.text((i*500+8,8),t,fill=(255,230,200))
im=im.resize((1250,250),Image.LANCZOS);im.save(sys.argv[2],quality=82)
