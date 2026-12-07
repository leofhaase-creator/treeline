# schnelle Vorschau: Punkte mit Licht, z-Puffer. zeig(v,n,hell,datei,ansichten)
import numpy as np
from PIL import Image
def rot(yaw,pitch):
  cy,sy,cp,sp=np.cos(yaw),np.sin(yaw),np.cos(pitch),np.sin(pitch)
  Ry=np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]]);Rx=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]);return Rx@Ry
def bild(v,n,hell,yaw,pitch,W=420,H=560,lo=None,hi=None):
  R=rot(yaw,pitch);p=v@R.T;q=n@R.T
  if lo is None:lo=p.min(0);hi=p.max(0)
  s=min((W-20)/(hi[0]-lo[0]+1e-6),(H-20)/(hi[1]-lo[1]+1e-6))
  x=((p[:,0]-(lo[0]+hi[0])/2)*s+W/2).astype(int);y=(H/2-(p[:,1]-(lo[1]+hi[1])/2)*s).astype(int)
  L=np.array([.4,.6,.7]);L/=np.linalg.norm(L);sh=np.clip(q@L,0,1)*.75+.25
  col=(np.array([.45,.38,.3])[None]*(1-hell[:,None])+np.array([.9,.86,.78])[None]*hell[:,None])*sh[:,None]
  img=np.zeros((H,W,3))+.15;z=np.full((H,W),-1e9)
  o=np.argsort(p[:,2])
  for dx in (0,1):
    for dy in (0,1):
      xx=np.clip(x[o]+dx,0,W-1);yy=np.clip(y[o]+dy,0,H-1);img[yy,xx]=col[o];z[yy,xx]=p[o,2]
  return (img*255).astype(np.uint8)
def zeig(v,n,hell,f,views=((0,.1),(1.57,.1),(.7,.3),(3.14,.1))):
  ims=[bild(v,n,hell,a,b) for a,b in views];Image.fromarray(np.concatenate(ims,1)).save(f)
