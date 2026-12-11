# Schritt 3: je Stange Schnitt unter der Rose, Rahmen (x außen, y oben, z vorn), Abstandsfeld der freigestellten Stange
import numpy as np,sys,json,trimesh
from scipy import ndimage as ndi
d=np.load('out/feld2.npz');SD=d['SD'];H=float(d['H']);lo=d['lo']
t=np.load('out/teile.npz');lab=t['lab'];o=t['o'];kopf=t['kopf']
s=trimesh.load('scan_in/fd.glb')
eye={n:trimesh.transform_points(s.geometry[s.graph[n][1]].vertices,s.graph[n][0]).mean(0)*100 for n in ('Object_6','Object_8')}
E=sorted(eye.values(),key=lambda p:p[0])   # Object_8 x≈-73.8 (rechtes Auge des Hirschs), Object_6 x≈-64.9 (linkes)
eR,eL=E[0],E[1]
r=eR-eL;r[1]=0;r/=np.linalg.norm(r);u=np.array([0,1.,0]);f=np.cross(-r,u)   # rechtshändig: (-r,u,f) = links,oben,vorn
print('Augen R/L',eR.round(1),eL.round(1),'rechts',r.round(3),'vorn',f.round(3))
inside=SD<0
PFAD=json.load(open('out/pfade.json'))
out={'eyes':{'R':eR.tolist(),'L':eL.tolist()},'head':{'r':r.tolist(),'u':u.tolist(),'f':f.tolist()},'stangen':[]}
for k in (0,1):
  C=lab==o[k];cc=np.argwhere(C)*H+lo
  PF=np.array(PFAD[str(k)]);e=PFAD['e%d'%k];p0=PF[e]
  a=PF[e-10]-PF[e+3];a/=np.linalg.norm(a);sv=np.zeros(3)
  Din=-SD
  seite='R' if (p0-(eR+eL)/2)@r>0 else 'L'
  # Radius des Stangenquerschnitts am Kontakt
  ip=np.round((PF[e-12:e+1]-lo)/H).astype(int);rc=float(Din[tuple(ip.T)].max())
  print('Stange',k,seite,'p0',p0.round(2),'Achse',a.round(3),'sv',sv.round(1),'r Kontakt',round(rc,2))
  # Schnittebene: delta unter dem Kontakt; Zylinder Radius rc+0.4 verbindet Stange und Ebene
  delta=0.3
  P=np.argwhere(inside)*H+lo
  g=np.stack(np.meshgrid(*[np.arange(n) for n in SD.shape],indexing='ij'),-1).reshape(-1,3)  # teuer -> nur Ausschnitt
  bb0=np.floor((cc.min(0)-3-lo)/H).astype(int);bb1=np.ceil((cc.max(0)+3-lo)/H).astype(int)+1
  bb0=np.maximum(bb0,0);bb1=np.minimum(bb1,np.array(SD.shape))
  sl=tuple(slice(bb0[i],bb1[i]) for i in range(3))
  sd=SD[sl];Cs=C[sl]
  G=np.stack(np.meshgrid(*[np.arange(bb0[i],bb1[i]) for i in range(3)],indexing='ij'),-1)*H+lo
  rel=G-p0;tt=rel@a;rad=np.linalg.norm(rel-tt[...,None]*a,axis=-1)
  cyl=(rad<rc+0.6)&(tt>-delta-0.5)&(tt<1.0)
  Sel=ndi.binary_dilation(Cs,iterations=3)|cyl
  plane=-(tt+delta)
  fs=np.maximum(sd,plane)
  fs=np.where(tt<1.5,np.maximum(fs,rad-(rc+0.25)),fs)
  fs=np.where(Sel,fs,np.maximum(fs,H))
  # größtes zusammenhängendes Innen-Stück
  lb,n=ndi.label(fs<0);sz=np.bincount(lb.ravel());sz[0]=0;keep=lb==sz.argmax()
  fs=np.where(ndi.binary_dilation(keep,iterations=2),fs,np.maximum(fs,H))
  # Rosenboden-Mitte: Schwerpunkt des Querschnitts knapp über der Ebene
  m=keep&(np.abs(tt+delta-0.15)<0.15);org=G[m].mean(0)
  org=org-((org-p0)@a+delta)*a
  qr=np.linalg.norm((G[m]-org)-np.outer((G[m]-org)@a,a),axis=1)
  print('   Rosenboden',org.round(2),'Querschnitt r≈',round(np.sqrt(m.sum()*H*H/0.3*H/np.pi) if False else qr.max(),2),'Teile',n,'Volumen',round(keep.sum()*H**3,1))
  np.savez_compressed('out/stange_%s.npz'%seite,f=fs.astype(np.float32),lo=lo+bb0*H,H=H)
  out['stangen'].append({'seite':seite,'p0':p0.tolist(),'achse':a.tolist(),'org':org.tolist(),'rc':float(rc),'delta':delta})
json.dump(out,open('out/rahmen0.json','w'),indent=1)
