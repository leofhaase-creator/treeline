import numpy as np
from scipy import ndimage
class Feld:
  def __init__(s,fn):
    z=np.load(fn);s.F=z['F'];s.lo=z['lo'];s.h=float(z['h']);s.hi=s.lo+(np.array(s.F.shape)-1)*s.h
  def __call__(s,X):
    X=np.atleast_2d(X);I=((X-s.lo)/s.h).T
    v=ndimage.map_coordinates(s.F,I,order=1,mode='nearest')
    # außerhalb: Abstand zur Box addieren (bleibt positiv)
    o=np.maximum(np.maximum(s.lo-X,X-s.hi),0).sum(1);return np.where(o>0,np.maximum(v,0)+o+1,v)
  def grad(s,X,e=None):
    e=e or s.h*.5;g=np.stack([(s(X+np.eye(3)[k]*e)-s(X-np.eye(3)[k]*e))/(2*e) for k in range(3)],1);return g
def mittellinie(F,p0,d0,step=0.4,R=3.5,n=41,maxlen=120):
  from scipy import ndimage as nd
  P=[p0];D=[d0/np.linalg.norm(d0)];RR=[];p=np.array(p0,float);d=D[0]
  g=np.linspace(-R,R,n);A,B=np.meshgrid(g,g,indexing='ij')
  s=0
  while s<maxlen:
    q=p+d*step
    a=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);a/=np.linalg.norm(a);b=np.cross(d,a)
    X=q+A[...,None]*a+B[...,None]*b;v=F(X.reshape(-1,3)).reshape(n,n)
    ins=v<0
    if not ins.any():break
    lab,nl=nd.label(ins);c=n//2
    # Bereich, der dem vorhergesagten Punkt am nächsten liegt
    ii,jj=np.where(ins);k=np.argmin((ii-c)**2+(jj-c)**2);L=lab[ii[k],jj[k]];m=lab==L
    if ((ii[k]-c)**2+(jj[k]-c)**2)**.5*(2*R/(n-1))>1.0:break
    w=np.where(m,-v,0);cA=(w*A).sum()/w.sum();cB=(w*B).sum()/w.sum()
    area=m.sum()*(2*R/(n-1))**2
    q2=q+a*cA+b*cB;nd_=q2-p;nd_/=np.linalg.norm(nd_);d=d*.6+nd_*.4;d/=np.linalg.norm(d)
    p=q2;s+=step;P.append(p.copy());D.append(d.copy());RR.append(np.sqrt(area/np.pi))
  return np.array(P[1:]),np.array(D[1:]),np.array(RR)
