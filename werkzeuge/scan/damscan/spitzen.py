# Enden einer Stange: lokale Maxima der geodätischen Entfernung vom Rosenboden (Voxel)
import numpy as np
from scipy import ndimage as ndi
from skimage.graph import MCP_Geometric
def enden(mask,H,lo,org,min_len=2.0):
  cost=np.where(mask,1.0,np.inf)
  i0=tuple(np.round((org-lo)/H).astype(int))
  # Startpunkt: nächster Voxel in der Maske
  pts=np.argwhere(mask);s=pts[np.argmin(np.linalg.norm(pts-np.array(i0),axis=1))]
  m=MCP_Geometric(cost);D,_=m.find_costs([tuple(s)]);D=np.where(mask,D*H,-1)
  mx=ndi.maximum_filter(D,size=int(round(min_len/H))*2+1)
  cand=np.argwhere((D>=mx)&(D>0))
  # Zusammenfassen
  out=[]
  for c in cand[np.argsort(-D[tuple(cand.T)])]:
    p=lo+c*H
    if all(np.linalg.norm(p-q[0])>min_len*1.5 for q in out):out.append((p,float(D[tuple(c)])))
  return out,D
