# Geweih je Seite zerlegen: Abstandsringe (geodätisch von der Rose) -> Äste (Stange, Sprossen)
import numpy as np,json
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
d=np.load('roh.npz');P,N,UV,I=d['P'],d['N'].astype(np.float64),d['UV'],d['I'];wid=np.load('wid.npy');keep=np.load('keep.npy')[wid];ro=np.load('roses.npy')
tri=I[keep[I].all(1)];used=np.unique(tri);rm=-np.ones(len(P),np.int64);rm[used]=np.arange(len(used))
Q=P[used];U=UV[used];T=rm[tri];W=wid[used]
mid=(ro[0,:3]+ro[1,:3])/2;toD=lambda a:np.stack([a[:,2],a[:,1],-a[:,0]],1)
D=toD(Q-mid)*100;R=toD(ro[:,:3]-mid)*100
# geschweißte Knoten
uw,wi=np.unique(W,return_inverse=True);nw=len(uw);Pw=np.zeros((nw,3));Pw[wi]=D
Tw=wi[T];e=np.concatenate([Tw[:,[0,1]],Tw[:,[1,2]],Tw[:,[2,0]]]);e=np.unique(np.sort(e,1),axis=0)
L=np.linalg.norm(Pw[e[:,0]]-Pw[e[:,1]],axis=1)
G=coo_matrix((np.r_[L,L],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(nw,nw)).tocsr()
k,lab=connected_components(G,directed=False);print('Teile',k,np.bincount(lab))
out={'D':D,'U':U,'T':T,'wi':wi,'Pw':Pw}
res=[]
for side in range(2):
  rc=R[side];comp=lab[np.argmin(np.linalg.norm(Pw-rc,axis=1))];mask=lab==comp
  src=np.where(mask&(np.linalg.norm(Pw-rc,axis=1)<4.5))[0]
  g=dijkstra(G,indices=src,min_only=True);g[~mask]=np.inf
  print('Seite',side,'Rose',rc.round(1),'Punkte',mask.sum(),'max geo',np.nanmax(g[mask]).round(1))
  res.append(g)
np.savez('skel_in.npz',D=D,U=U,T=T,wi=wi,Pw=Pw,R=R,g0=res[0],g1=res[1],e=e,lab=lab)
