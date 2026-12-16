# Schnellbild (orthographisch, z-Puffer aus Dreieck-Schwerpunkten + Punkten): python3 -I rtest.py netz.npz|name aus.png [ansichten]
import sys;sys.path.insert(0,'.')
import numpy as np
from PIL import Image
def bild(P,I,R,px=500,box=None,C=None):
    """R: 3x3 (Zeilen: Bild-x, Bild-y(oben), Blickrichtung zum Betrachter)"""
    A=P[I[:,0]];B=P[I[:,1]];Cc=P[I[:,2]];n=np.cross(B-A,Cc-A);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    pts=[];nn=[];cc=[]
    Q0=np.vstack([A,B,Cc])@R.T;lo0,hi0=(Q0[:,:2].min(0),Q0[:,:2].max(0)) if box is None else box;s0=px/max(hi0-lo0)*0.95
    e=np.maximum(np.maximum(np.linalg.norm(A-B,axis=1),np.linalg.norm(B-Cc,axis=1)),np.linalg.norm(Cc-A,axis=1))*s0
    kk=np.clip(np.ceil(e*1.5).astype(int),1,40)
    for k in np.unique(kk):
        m=kk==k
        for a in range(k+1):
            for b in range(k+1-a):
                u,v=a/k,b/k;pts.append(A[m]*(1-u-v)+B[m]*u+Cc[m]*v);nn.append(n[m])
                if C is not None:cc.append(C[m])
    Q=np.vstack(pts)@R.T;N=np.vstack(nn)@R.T
    lo,hi=(Q[:,:2].min(0),Q[:,:2].max(0)) if box is None else box
    s=px/max(hi-lo)*0.95;x=((Q[:,0]-lo[0])*s+px*.025).astype(int);y=(px-((Q[:,1]-lo[1])*s+px*.025)).astype(int)
    ok=(x>=0)&(x<px)&(y>=0)&(y<px);x,y,z,N=x[ok],y[ok],Q[ok,2],N[ok]
    o=np.lexsort((-z,y*px+x));k=(y*px+x)[o];f=np.r_[True,k[1:]!=k[:-1]];o=o[f]
    L=np.array([.4,.5,.75]);L/=np.linalg.norm(L);sh=np.abs(N[o]@L)*.8+.15
    im=np.full((px,px,3),40,np.uint8)
    col=np.array([220,200,170]) if C is None else (np.vstack(cc)[ok][o]*255)
    im[y[o],x[o]]=np.clip(col*sh[:,None] if C is None else col*sh[:,None],0,255).astype(np.uint8)
    return im
VIEWS={'vorn':np.array([[1,0,0],[0,1,0],[0,0,1.]]),'seite':np.array([[0,0,-1],[0,1,0],[1,0,0.]]),'oben':np.array([[1,0,0],[0,0,-1],[0,1,0.]]),
       'x+':np.array([[0,1,0],[0,0,1],[1,0,0.]]),'y+':np.array([[1,0,0],[0,0,1],[0,1,0.]]),'z+':np.array([[1,0,0],[0,1,0],[0,0,1.]]),
       'x-':np.array([[0,-1,0],[0,0,1],[-1,0,0.]]),'y-':np.array([[-1,0,0],[0,0,1],[0,-1,0.]]),'z-':np.array([[-1,0,0],[0,1,0],[0,0,-1.]])}
def blatt(P,I,views,px=500,C=None):
    return np.hstack([bild(P,I,VIEWS[v],px,C=C) for v in views])
if __name__=='__main__':
    f=sys.argv[1];d=np.load(f if f.endswith('.npz') else 'arbeit/%s.npz'%f)
    P=d['P'] if 'P' in d.files else d['v'];I=d['I'] if 'I' in d.files else d['f']
    vs=sys.argv[3].split(',') if len(sys.argv)>3 else ['x+','y+','z+']
    Image.fromarray(blatt(P,I,vs)).save(sys.argv[2]);print(P.min(0),P.max(0))
def gitter(P,I,R,px=700,step=None,box=None,C=None):
    from PIL import ImageDraw
    Q=P@R.T;lo,hi=(Q[:,:2].min(0),Q[:,:2].max(0)) if box is None else box
    im=Image.fromarray(bild(P,I,R,px,(lo,hi),C));dr=ImageDraw.Draw(im);s=px/max(hi-lo)*0.95
    step=step or float('%.1g'%(max(hi-lo)/10))
    for a in np.arange(np.ceil(lo[0]/step)*step,hi[0],step):
        x=(a-lo[0])*s+px*.025;dr.line([(x,0),(x,px)],fill=(90,140,255));dr.text((x+2,2),'%g'%a,fill=(150,190,255))
    for b in np.arange(np.ceil(lo[1]/step)*step,hi[1],step):
        y=px-((b-lo[1])*s+px*.025);dr.line([(0,y),(px,y)],fill=(255,120,90));dr.text((2,y+2),'%g'%b,fill=(255,170,150))
    return im
