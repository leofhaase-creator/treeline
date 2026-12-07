import numpy as np
from PIL import Image
from scipy import ndimage
from bau import quelle,nz
S,Fq,C,D,R=quelle(1)
tex=np.asarray(Image.open(__import__('os').path.join(__import__('os').path.dirname(__file__),'../../../models/trophaeen/hirsch_geweih.jpg')).convert('RGB')).astype(np.float32)
sa=np.arange(len(C))*0.4+0.4
W,H=256,1024;s0,s1=19.5,45.0
ss=np.linspace(s0,s1,H);th=np.linspace(0,2*np.pi,W,endpoint=False)
Cs=np.stack([np.interp(ss,sa,C[:,i]) for i in range(3)],1);Ds=np.stack([np.interp(ss,sa,D[:,i]) for i in range(3)],1);Ds/=np.linalg.norm(Ds,axis=1,keepdims=True)
# stabile Querachsen (Rahmen ohne Drehung)
a=np.zeros_like(Ds);b=np.zeros_like(Ds);ref=nz(np.cross(Ds[0],[1,0,0]))
for i in range(H):
  r=ref-(ref@Ds[i])*Ds[i];r=nz(r);a[i]=r;b[i]=np.cross(Ds[i],r);ref=r
dirs=a[:,None,:]*np.cos(th)[None,:,None]+b[:,None,:]*np.sin(th)[None,:,None]
P0=np.repeat(Cs[:,None,:],W,1)
# nach außen laufen bis außerhalb
r=np.zeros((H,W))
for step in np.arange(0.05,4,0.05):
  X=(P0+dirs*step).reshape(-1,3);f=Fq(X).reshape(H,W);r=np.where((r==0)&(f>0),step,r)
X=(P0+dirs*r[...,None]).reshape(-1,3)
ti,d=S.naechstes(X);uv=S.uv_affin(ti,X)
img=np.stack([ndimage.map_coordinates(tex[...,c],[uv[:,1]*2047,uv[:,0]*2047],order=1) for c in range(3)],-1).reshape(H,W,3)
Image.fromarray(img.clip(0,255).astype(np.uint8)).save('streifen.png');print('Umfang',2*np.pi*np.median(r),'Länge',s1-s0,'d max',d.max())
# kachelbar machen: große Hell/Dunkel-Flecken abschwächen, Enden in Längsrichtung überblenden (rundherum ist er schon nahtlos)
a=img.astype(np.float32)
bl=np.stack([ndimage.gaussian_filter(a[...,c],(70,40),mode=('reflect','wrap')) for c in range(3)],-1)
m=a.reshape(-1,3).mean(0);o=m+(a-bl)*1.0+(bl-m)*.25
b=200;t=(np.arange(b)/b)[:,None,None];o2=o[:H-b].copy();o2[:b]=o[H-b:]*(1-t)+o[:b]*t
Image.fromarray(o2.clip(0,255).astype(np.uint8)).save('schaufel_streifen.jpg',quality=88)
print('schaufel_streifen.jpg',o2.shape,'Länge je Kachel',(s1-s0)*(H-b)/H)
