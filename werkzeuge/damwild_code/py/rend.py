import numpy as np
from PIL import Image
def rot(yaw,pitch):
  cy,sy,cp,sp=np.cos(yaw),np.sin(yaw),np.cos(pitch),np.sin(pitch)
  Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Rx=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]);return Rx@Ry
def render(P,T,yaw=0,pitch=0,W=500,H=500,col=None,center=None,scale=None,tex=None,UV=None,bg=(30,28,26)):
  """Punkt-Splatting: P (n,3), T (m,3). Ansicht: Kamera schaut entlang -z (Bildschirm x rechts, y oben)."""
  R=rot(yaw,pitch);Q=P@R.T
  if center is None:center=(Q.min(0)+Q.max(0))/2
  else:center=np.asarray(center)@R.T
  if scale is None:scale=0.9*min(W/(np.ptp(Q[:,0])+1e-6),H/(np.ptp(Q[:,1])+1e-6))
  a,b,c=Q[T[:,0]],Q[T[:,1]],Q[T[:,2]];fn=np.cross(b-a,c-a);area=np.linalg.norm(fn,axis=1)/2*scale*scale
  fnn=fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
  k=np.clip(np.ceil(area*2.5),1,400).astype(int);ti=np.repeat(np.arange(len(T)),k)
  r1=np.random.rand(len(ti));r2=np.random.rand(len(ti));m=r1+r2>1;r1[m]=1-r1[m];r2[m]=1-r2[m]
  pts=a[ti]+(b[ti]-a[ti])*r1[:,None]+(c[ti]-a[ti])*r2[:,None]
  x=((pts[:,0]-center[0])*scale+W/2).astype(int);y=(H/2-(pts[:,1]-center[1])*scale).astype(int);z=pts[:,2]
  ok=(x>=0)&(x<W)&(y>=0)&(y<H);x,y,z,ti=x[ok],y[ok],z[ok],ti[ok];r1,r2=r1[ok],r2[ok]
  o=np.lexsort((z,y*W+x));pix=(y*W+x)[o];last=np.r_[pix[1:]!=pix[:-1],True];sel=o[last]
  img=np.zeros((H,W,3));img[:]=bg
  n=fnn[ti[sel]];L=np.array([.4,.6,.7]);L/=np.linalg.norm(L);sh=np.clip(np.abs(n@L),0,1)*.75+.25
  if tex is not None and UV is not None:
    tt=ti[sel];u=UV[T[tt,0]]*(1-r1[sel]-r2[sel])[:,None]+UV[T[tt,1]]*r1[sel][:,None]+UV[T[tt,2]]*r2[sel][:,None]
    th,tw=tex.shape[:2];cc=tex[np.clip((u[:,1]*th).astype(int),0,th-1),np.clip((u[:,0]*tw).astype(int),0,tw-1)]
    base=cc
  elif col is not None:base=col[ti[sel]] if col.ndim==2 else np.tile(col,(len(sel),1))
  else:base=np.tile([215,200,180],(len(sel),1))
  img[y[sel],x[sel]]=base*sh[:,None]
  return Image.fromarray(img.clip(0,255).astype(np.uint8))
def grid(ims,cols):
  w,h=ims[0].size;rows=(len(ims)+cols-1)//cols;out=Image.new('RGB',(w*cols,h*rows))
  for i,im in enumerate(ims):out.paste(im,((i%cols)*w,(i//cols)*h))
  return out
