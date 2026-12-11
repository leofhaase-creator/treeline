import numpy as np,sys,json
from scipy import ndimage as ndi
from skimage.graph import route_through_array
d=np.load('out/feld2.npz');SD=d['SD'];H=float(d['H']);lo=d['lo']
t=np.load('out/teile.npz');lab=t['lab'];o=t['o'];kopf=t['kopf']
# Kontaktstellen Stange/Kopf (Schwerpunkt der Berührung), daraus der Schädelpunkt
KP=[(np.argwhere((lab==o[k])&ndi.binary_dilation(kopf,iterations=2))*H+lo).mean(0) for k in (0,1)]
inside=SD<0;Din=np.where(inside,-SD,0)
# Schädelpunkt: tief im Kopf zwischen den Stangen
mid=(KP[0]+KP[1])/2-np.array([0,5,0])
i=np.round((mid-lo)/H).astype(int);w=12
sub=Din[i[0]-w:i[0]+w,i[1]-w:i[1]+w,i[2]-w:i[2]+w];j=np.unravel_index(sub.argmax(),sub.shape);hc=i-w+np.array(j)
print('Schädelpunkt',(lo+hc*H).round(1),'Tiefe',Din[tuple(hc)])
cost=np.where(inside,1/(Din+0.15)**2,1e6)
res={}
for k in (0,1):
  C=lab==o[k];cc=np.argwhere(C);tip=cc[np.argmax(np.linalg.norm(cc-hc,axis=1))]
  b0=np.maximum(np.minimum(cc.min(0),hc)-4,0);b1=np.minimum(np.maximum(cc.max(0),hc)+5,np.array(SD.shape))
  sl=tuple(slice(b0[q],b1[q]) for q in range(3))
  path,c=route_through_array(cost[sl],tuple(tip-b0),tuple(hc-b0),fully_connected=True,geometric=True)
  path=np.array(path)+b0;P=lo+path*H
  inC=C[tuple(path.T)];inK=kopf[tuple(path.T)]
  # erster Pfadpunkt im Kopf
  e=np.argmax(inK);print('Stange',k,'Pfad',len(path),'Kopf ab Index',e,'Punkt',P[e].round(2))
  # Querschnittsradius (Din) entlang des Pfads nahe dem Übergang
  for q in range(max(0,e-40),min(len(P),e+16),4):
    print('   %4d %s Din %.2f %s'%(q-e,P[q].round(1),Din[tuple(path[q])],'K' if inK[q] else ('C' if inC[q] else '-')))
  res[k]=P.tolist();res['e%d'%k]=int(e)
json.dump(res,open('out/pfade.json','w'))
