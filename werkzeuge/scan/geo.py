import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
from lese import lese
import os
G=lese(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','models','trophaeen','hirsch_stufen.bin'))
ROSE=[[[-1.493,1.782,-0.278,0.229,-0.939,0.258,0.262,1.887,0.25,0.103],[1.522,1.767,-0.31,-0.229,-0.939,0.256,0.262,2.024,0.242,0.099]],[[-1.593,2.402,-0.351,0.539,0.0,-0.843,0.884,1.971,0.438,0.666],[1.652,2.484,-0.399,-0.544,-0.009,-0.839,0.893,2.027,0.35,0.344]],[[-1.436,2.52,-0.564,0.629,-0.047,-0.776,0.986,2.282,0.392,0.345],[1.501,2.618,-0.634,-0.633,-0.055,-0.772,0.997,2.287,0.058,0.067]],[[-1.259,2.611,-0.747,0.691,-0.075,-0.719,1.086,2.69,0.397,0.35],[1.327,2.722,-0.837,-0.695,-0.083,-0.714,1.097,2.694,0.057,0.07]],[[-0.855,2.656,-1.065,0.716,-0.112,-0.689,1.541,2.961,0.055,0.066],[1.206,1.951,-1.053,-0.569,0.137,-0.811,0.663,2.464,0.939,0.083]],[[-0.772,2.673,-1.108,0.728,-0.112,-0.676,1.594,3.047,0.34,0.341],[1.11,1.93,-1.088,-0.583,0.137,-0.801,0.677,2.518,0.837,0.232]],[[-0.688,2.69,-1.149,0.74,-0.111,-0.664,1.647,3.136,0.054,0.065],[1.013,1.91,-1.121,-0.597,0.137,-0.79,0.696,2.65,0.378,0.568]]]
def stange(k,s):
  """Gibt (P,N,F) der Stange k, Seite s im Stangen-Raum: Ursprung = Mitte Schnittebene (Rosenboden), y = von der Schnittebene weg, x nach außen, z vorn."""
  q,nn=G['st'][k];side=G['side'];ix=G['ix']
  F=ROSE[k][s];c=np.array(F[:3]);n=np.array(F[3:6]);hc=F[6]
  live=~np.all(q==0,1)&(side==s)
  h=-((q-c)@n)
  keep=live&(h>=hc)
  tri=ix[keep[ix].all(1)]
  # Rahmen: y = -n, z ~ +z, x = y×z
  o=c-n*hc
  P=q-o;N=nn.copy();n=n.copy()
  if s==0:n[0]*=-1
  if s==0:P[:,0]*=-1;N[:,0]*=-1;tri=tri[:,[0,2,1]]
  return P,N,tri,keep,n
def geod(P,tri,src):
  e=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]);w=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)
  n=len(P);M=coo_matrix((w,(e[:,0],e[:,1])),shape=(n,n)).tocsr();M=M+M.T
  return dijkstra(M,indices=src,directed=False)

def weld(P,tri,eps=1e-3):
  k=np.round(P/eps).astype(np.int64);_,inv=np.unique(k,axis=0,return_inverse=True);return inv.ravel()

def welded(k,s=1):
  P,N,tri,keep,n=stange(k,s);w=weld(P,tri);T=w[tri];nw=w.max()+1
  Pw=np.zeros((nw,3));Pw[w]=P
  # Flächen
  a,b,c=Pw[T[:,0]],Pw[T[:,1]],Pw[T[:,2]];fn=np.cross(b-a,c-a);ar=np.linalg.norm(fn,axis=1);ok=ar>1e-9;T=T[ok];fn=fn[ok]/ar[ok,None]
  # Ausrichtung prüfen: Flächennormale vs. Original-Punktnormale
  Nw=np.zeros((nw,3));np.add.at(Nw,w,N);Nw/=np.maximum(np.linalg.norm(Nw,axis=1,keepdims=True),1e-9)
  vn=Nw[T[:,0]]+Nw[T[:,1]]+Nw[T[:,2]];bad=(fn*vn).sum(1)<0;T[bad]=T[bad][:,[0,2,1]];fn[bad]=-fn[bad]
  V=np.unique(T)
  return Pw,T,fn,V,n
def mittellinie(Pw,T,V,tip,base,band=1.5,slack=10):
  db=geod(Pw,T,base);dt=geod(Pw,T,tip);D=db[tip]
  on=V[(db[V]+dt[V])<D+slack]
  out=[]
  for a in np.arange(0,D,band):
    m=on[(db[on]>=a)&(db[on]<a+band)]
    if len(m)>5:out.append(Pw[m].mean(0))
  return np.array(out),db

def spitzen(Pw,T,V,db,r=6):
  # lokale Maxima der Geodäsie (Spitzen)
  from scipy.spatial import cKDTree
  tr=cKDTree(Pw[V]);out=[]
  order=V[np.argsort(-db[V])]
  for v in order:
    if not np.isfinite(db[v]):continue
    if all(np.linalg.norm(Pw[v]-Pw[o])>r for o in out):
      nb=tr.query_ball_point(Pw[v],r)
      if db[v]>=db[V[nb]].max()-1e-6 and db[v]>8:out.append(v)
    if len(out)>12:break
  return out
