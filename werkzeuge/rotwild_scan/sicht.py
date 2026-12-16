# Sichtung: Quellmodell mit Textur (Farbe je Dreieck aus der UV-Mitte) orthographisch von mehreren Seiten. 
# python3 -I sicht.py name aus.jpg ansichten [box: x0,y0,x1,y1 in Bildkoordinaten der Ansicht] [maske: achse,min,max]
import sys;sys.path.insert(0,'.')
import numpy as np,glob
from PIL import Image
from rtest import bild,VIEWS
from bock import tex_laden,tex_farbe
Image.MAX_IMAGE_PIXELS=None
def farben(n,d,maxpx=2048):
    I=d['I'];UV=d['UV'];C=np.full((len(I),3),.7,np.float32)
    for t in sorted(glob.glob('arbeit/%s_tex*.jpg'%n)):
        k=int(t.split('_tex')[1][:-4]);m=d['M']==k
        if m.any():T=tex_laden(t,maxpx);C[m]=tex_farbe(T,UV[I[m]].mean(1))
    return C
def schraeg(az=35,el=20):
    a,e=np.radians(az),np.radians(el);z=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);x=np.cross([0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);return np.vstack([x,y,z])
if __name__=='__main__':
    n=sys.argv[1];d=np.load('arbeit/%s.npz'%n);P=d['P'];I=d['I'];C=farben(n,d)
    R0=np.eye(3)
    if len(sys.argv)>5 and sys.argv[5]!='-':R0=np.array([float(x) for x in sys.argv[5].split(',')]).reshape(3,3)   # Grunddrehung Quelle→ (x rechts, y oben, z vorn)
    P=P@R0.T
    if len(sys.argv)>6:
        ax,a,b=sys.argv[6].split(',');ax=int(ax);m=((P[I][:,:,ax]>float(a))&(P[I][:,:,ax]<float(b))).all(1);I=I[m];C=C[m]
    ims=[]
    for v in sys.argv[3].split(','):
        R=schraeg(*[float(x) for x in v[1:].split('/')]) if v.startswith('w') else VIEWS[v]
        box=None
        if len(sys.argv)>4 and sys.argv[4]!='-':b=[float(x) for x in sys.argv[4].split(',')];box=(np.array(b[:2]),np.array(b[2:]))
        ims.append(bild(P,I,R,600,box,C))
    Image.fromarray(np.hstack(ims)).save(sys.argv[2],quality=85)
