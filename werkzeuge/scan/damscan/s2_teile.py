import numpy as np,sys,time
from scipy import ndimage as ndi
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
d=np.load(sys.argv[1]);SD=d['SD'];H=float(d['H']);lo=d['lo']
r=float(sys.argv[2])
inside=SD<0
Din=ndi.distance_transform_edt(inside)*H
er=Din>r
op=ndi.distance_transform_edt(~er)*H<=r
op=op&inside
# Kopf = größtes Teil der Öffnung
lab,n=ndi.label(op);sz=np.bincount(lab.ravel());sz[0]=0;kopf=lab==sz.argmax()
rest=inside&~ndi.binary_dilation(kopf,iterations=1)
lab,n=ndi.label(rest,structure=np.ones((3,3,3)));sz=np.bincount(lab.ravel());sz[0]=0
o=np.argsort(-sz)[:6];print('Teile',n,[(int(i),int(sz[i])*H**3) for i in o])
fig=plt.figure(figsize=(18,7))
for k,ax_ in enumerate([0,2]):
  ax=fig.add_subplot(1,2,k+1)
  img=np.zeros(kopf.shape[1:] if ax_==0 else (kopf.shape[0],kopf.shape[1]))
  pr=lambda b:b.any(axis=ax_)
  base=pr(inside).astype(float)*.3+pr(kopf)*.3
  for j,i in enumerate(o[:4]):base+=pr(lab==i)*(j+1)*.6
  ax.imshow(base.T if ax_==2 else base,origin='lower',cmap='nipy_spectral');ax.set_title('Proj Achse %d'%ax_)
plt.savefig(sys.argv[3],dpi=60)
np.savez_compressed(sys.argv[4],kopf=kopf,lab=lab,o=o)
