import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
d=np.load('skel_in.npz');Pw,e,lab,R=d['Pw'],d['e'],d['lab'],d['R'];nw=len(Pw)
L=np.linalg.norm(Pw[e[:,0]]-Pw[e[:,1]],axis=1)
G=coo_matrix((np.r_[L,L],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(nw,nw)).tocsr()
tree=cKDTree(Pw)
SIDES=[]
for side in range(2):
  rc=R[side];comp=lab[np.argmin(np.linalg.norm(Pw-rc,axis=1))];mask=lab==comp
  src=np.where(mask&(np.linalg.norm(Pw-rc,axis=1)<4.5))[0]
  g,pred,_=dijkstra(G,indices=src,min_only=True,return_predecessors=True);g[~mask]=-1
  # Spitzen: lokale Maxima
  tips=[]
  for v in np.argsort(-g):
    if g[v]<8:break
    nb=tree.query_ball_point(Pw[v],5.0)
    if g[v]>=max(g[nb])-1e-6 and all(np.linalg.norm(Pw[v]-Pw[t])>5 for t in tips):tips.append(v)
  paths=[];info=[]
  for t in tips:
    p=[t];v=t
    while pred[v]>=0:v=pred[v];p.append(v)
    p=np.array(p)
    if not paths:paths.append(p);info.append({'tip':t,'g':g[t],'gb':0,'parent':None,'len':g[t]});continue
    allp=np.concatenate(paths);owner=np.concatenate([[i]*len(q) for i,q in enumerate(paths)]);kt=cKDTree(Pw[allp])
    dd,ii=kt.query(Pw[p]);close=dd<2.2;j=int(np.argmax(close)) if close.any() else len(p)-1
    b=p[j];ln=g[t]-g[b]
    if ln<4:continue
    paths.append(p[:j+1]);info.append({'tip':t,'g':g[t],'gb':g[b],'parent':int(owner[ii[j]]),'len':ln,'bp':b})
  print('Seite',side)
  for i,f in enumerate(info):print(f"  {i}: Spitze {Pw[f['tip']].round(1)} g {f['g']:.1f} Ansatz g {f['gb']:.1f} Länge {f['len']:.1f} Eltern {f['parent']}")
  SIDES.append((g,pred,paths,info,mask))
import pickle;pickle.dump(SIDES,open('spitzen.pkl','wb'))
