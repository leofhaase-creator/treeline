import numpy as np,sys
sys.path.insert(0,'py');from render import render,tafel
from PIL import Image,ImageDraw
rows=[]
for az,el in [(0,8),(90,8),(-90,8)]:
  imgs=[]
  for t in range(7):
    for si in (0,1):
      z=np.load('out/st_%d_%d.npz'%(t,si));v,f=z['v'],z['f'];col=z['rgb']/255.
      if si==1:v=v*np.array([-1,1,1]);f=f[:,::-1]   # rechte Stange gespiegelt wie im Spiel
      imgs.append((v,f,col))
  # alle nebeneinander: Paare
  ims=[]
  for t in range(7):
    a,b=imgs[2*t],imgs[2*t+1];bh=4.5
    va=a[0]+[bh,0,0];vb=b[0]+[-bh,0,0]
    im=render([(va,a[1],a[2]),(vb,b[1],b[2])],az=az,el=el,W=260,Hh=300,ctr=np.array([0,30,0.]),span=95 if az==0 else 75)
    ImageDraw.Draw(im).text((5,5),'Stufe %d'%t,fill=(255,255,255));ims.append(im)
  rows.append(tafel(ims,7))
tafel(rows,1).save(sys.argv[1])
