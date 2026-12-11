# Kleiner Software-Renderer (z-Puffer, Lambert) für Prüfbilder
import numpy as np
from PIL import Image
def look(az,el):
  az,el=np.radians(az),np.radians(el)
  d=np.array([np.cos(el)*np.sin(az),np.sin(el),np.cos(el)*np.cos(az)])  # Blickrichtung zur Kamera
  r=np.cross([0,1,0],d);r/=np.linalg.norm(r);u=np.cross(d,r);return np.stack([r,u,d])
def render(meshes,az=0,el=10,W=500,Hh=500,ctr=None,span=None,light=(0.4,0.8,0.5),bg=(40,36,32)):
  R=look(az,el);allv=np.concatenate([m[0] for m in meshes])
  if ctr is None:ctr=(allv.min(0)+allv.max(0))/2
  P=[(m[0]-ctr)@R.T for m in meshes];ap=np.concatenate(P)
  if span is None:span=max(np.ptp(ap[:,0]),np.ptp(ap[:,1]))*1.08
  s=min(W,Hh)/span;img=np.zeros((Hh,W,3));img[:]=np.array(bg)/255;zb=np.full((Hh,W),-1e9)
  L=np.array(light);L=L/np.linalg.norm(L)
  for (V,F,C),p in zip(meshes,P):
    x=p[:,0]*s+W/2;y=Hh/2-p[:,1]*s;z=p[:,2]
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    nv=n@R.T
    sh=np.abs(n@(R.T@L))*0.75+0.25
    TX=None
    if isinstance(C,tuple):TX=C[1];C=np.asarray(C[0],float)
    else:
      C=np.asarray(C,float)
      if C.ndim==1:C=np.tile(C,(len(V),1))
    for t in range(len(F)):
      i=F[t];xs=x[i];ys=y[i]
      x0=max(int(np.floor(xs.min())),0);x1=min(int(np.ceil(xs.max())),W-1);y0=max(int(np.floor(ys.min())),0);y1=min(int(np.ceil(ys.max())),Hh-1)
      if x1<x0 or y1<y0:continue
      gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
      d=(xs[1]-xs[0])*(ys[2]-ys[0])-(xs[2]-xs[0])*(ys[1]-ys[0])
      if abs(d)<1e-12:continue
      w1=((gx-xs[0])*(ys[2]-ys[0])-(xs[2]-xs[0])*(gy-ys[0]))/d;w2=((xs[1]-xs[0])*(gy-ys[0])-(gx-xs[0])*(ys[1]-ys[0]))/d;w0=1-w1-w2
      m=(w0>=-1e-6)&(w1>=-1e-6)&(w2>=-1e-6)
      if not m.any():continue
      zz=w0*z[i[0]]+w1*z[i[1]]+w2*z[i[2]]
      sub=zb[y0:y1+1,x0:x1+1];m&=zz>sub
      if not m.any():continue
      sub[m]=zz[m]
      col=(w0[...,None]*C[i[0]]+w1[...,None]*C[i[1]]+w2[...,None]*C[i[2]])
      if TX is not None:
        th,tw=TX.shape[:2];uu=np.clip((col[...,0]*tw).astype(int),0,tw-1);vv=np.clip((col[...,1]*th).astype(int),0,th-1);col=TX[vv,uu]
      col=col*sh[t]
      img[y0:y1+1,x0:x1+1][m]=col[m]
  return Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8))
def tafel(imgs,cols):
  w,h=imgs[0].size;rows=(len(imgs)+cols-1)//cols;T=Image.new('RGB',(w*cols,h*rows))
  for k,im in enumerate(imgs):T.paste(im,((k%cols)*w,(k//cols)*h))
  return T
