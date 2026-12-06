import numpy as np
d=np.load('/home/claude/werk/klein.npz');P=d['P']
x=P[:,0];print('x',x.min(),x.max())
for w in [.01,.02,.04]:
  m=x<x.min()+w;print('Rose-Bereich',w,m.sum(),'Mitte',P[m].mean(0).round(4),'Ausdehnung',(P[m].max(0)-P[m].min(0)).round(3))
m=x>x.max()-.03;print('anderes Ende',P[m].mean(0).round(3),(P[m].max(0)-P[m].min(0)).round(3))
# Querschnitte entlang x
for xx in np.linspace(x.min()+.005,x.max()-.005,16):
  m=np.abs(x-xx)<.004;pp=P[m]
  if len(pp): print(round(xx,3),len(pp),'y',pp[:,1].min().round(3),pp[:,1].max().round(3),'z',pp[:,2].min().round(3),pp[:,2].max().round(3))
