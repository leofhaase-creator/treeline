# Einfaches Kanten-Zusammenlegen nach Fehlerquadriken (Garland/Heckbert), geschlossene Netze
import numpy as np,heapq
def dezimieren(V,F,ziel,maxfehler=None):
  V=V.astype(np.float64).copy();F=F.copy();nV=len(V)
  a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b-a,c-a);ar=np.linalg.norm(n,axis=1);n=n/np.maximum(ar[:,None],1e-12)
  d=-(n*a).sum(1);p=np.c_[n,d];K=p[:,:,None]*p[:,None,:]*ar[:,None,None]
  Q=np.zeros((nV,4,4))
  for k in range(3):np.add.at(Q,F[:,k],K)
  vf=[set() for _ in range(nV)]
  for i,f in enumerate(F):
    for v in f:vf[v].add(i)
  alive=np.ones(len(F),bool);valive=np.ones(nV,bool);ver=np.zeros(nV,int)
  def cost(i,j):
    q=Q[i]+Q[j];best=None
    for x in (V[i],V[j],(V[i]+V[j])/2):
      h=np.r_[x,1];e=h@q@h
      if best is None or e<best[0]:best=(e,x)
    return best
  H=[]
  E=set()
  for f in F:
    for u,v in ((f[0],f[1]),(f[1],f[2]),(f[2],f[0])):E.add((min(u,v),max(u,v)))
  for u,v in E:
    e,x=cost(u,v);H.append((e,u,v,ver[u],ver[v]))
  heapq.heapify(H);nf=len(F)
  while nf>ziel and H:
    e,u,v,vu,vv=heapq.heappop(H)
    if not(valive[u] and valive[v]) or ver[u]!=vu or ver[v]!=vv:continue
    if maxfehler is not None and e>maxfehler:break
    e,x=cost(u,v)
    # Nachbarschaft prüfen (Verbindungsbedingung: gemeinsame Nachbarn = 2)
    nu=set(F[list(vf[u])].ravel())-{u};nv=set(F[list(vf[v])].ravel())-{v}
    if len(nu&nv)!=2:continue
    # Umklappen verhindern
    ok=True
    for fi in (vf[u]|vf[v]):
      f=F[fi]
      if u in f and v in f:continue
      P=[x if (w==u or w==v) else V[w] for w in f];n0=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]);n1=np.cross(P[1]-P[0],P[2]-P[0])
      l0,l1=np.linalg.norm(n0),np.linalg.norm(n1)
      if l1<1e-12 or n0@n1<0.3*l0*l1:ok=False;break
    if not ok:continue
    V[u]=x;Q[u]=Q[u]+Q[v];valive[v]=False
    for fi in list(vf[v]):
      f=F[fi]
      if u in f:alive[fi]=False;nf-=1
      for w in f:
        if w!=v:vf[w].discard(fi) if not alive[fi] else None
      if alive[fi]:F[fi][F[fi]==v]=u;vf[u].add(fi)
    vf[v]=set();vf[u]={fi for fi in vf[u] if alive[fi]}
    ver[u]+=1
    for w in set(F[list(vf[u])].ravel())-{u}:
      e2,_=cost(u,w);heapq.heappush(H,(e2,min(u,w),max(u,w),ver[min(u,w)],ver[max(u,w)]))
  F=F[alive];used=np.unique(F);re=-np.ones(nV,int);re[used]=np.arange(len(used))
  return V[used],re[F]
