# Vereinfachen eines geschlossenen Dreiecksnetzes (Quadric Error Metrics, Garland & Heckbert).
# Hält das Netz geschlossen und mannigfaltig (Link-Bedingung), verhindert umklappende Dreiecke.
import numpy as np,heapq
def vereinfache(v,f,ziel,attr=None,maxfehler=None):
  v=v.astype(np.float64).copy();f=f.astype(np.int64).copy();nv=len(v)
  # Ebenen-Quadriken
  a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];n=np.cross(b-a,c-a);ar=np.linalg.norm(n,axis=1);n=n/np.maximum(ar,1e-12)[:,None]
  d=-(n*a).sum(1);p=np.concatenate([n,d[:,None]],1);K=p[:,:,None]*p[:,None,:]*ar[:,None,None]
  Q=np.zeros((nv,4,4));
  for k in range(3):np.add.at(Q,f[:,k],K)
  alive=np.ones(len(f),bool);vf=[set() for _ in range(nv)]
  for i,t in enumerate(f):
    for x in t:vf[x].add(i)
  ver=np.zeros(nv,np.int64);dead=np.zeros(nv,bool)
  def cost(i,j):
    q=Q[i]+Q[j];A=q[:3,:3];bb=-q[:3,3]
    try:
      if abs(np.linalg.det(A))>1e-10:x=np.linalg.solve(A,bb)
      else:raise np.linalg.LinAlgError
      m=(v[i]+v[j])/2
      if np.linalg.norm(x-m)>np.linalg.norm(v[i]-v[j])*2:x=m
    except np.linalg.LinAlgError:x=(v[i]+v[j])/2
    h=np.r_[x,1];return float(h@q@h),x
  H=[];edges=set()
  for t in f:
    for k in range(3):
      i,j=sorted((t[k],t[(k+1)%3]))
      if (i,j) in edges:continue
      edges.add((i,j));c_,x=cost(i,j);H.append((c_,i,j,0,0))
  heapq.heapify(H);faces=len(f)
  def nbrs(i):
    s=set()
    for t in vf[i]:s.update(f[t])
    s.discard(i);return s
  while faces>ziel and H:
    c_,i,j,vi,vj=heapq.heappop(H)
    if dead[i] or dead[j] or ver[i]!=vi or ver[j]!=vj:continue
    if maxfehler is not None and c_>maxfehler:break
    # Link-Bedingung
    Ni,Nj=nbrs(i),nbrs(j)
    if j not in Ni:continue
    shared=vf[i]&vf[j]
    if len(shared)!=2 or len(Ni&Nj)!=2:continue
    _,x=cost(i,j)
    # Umklappen prüfen
    ok=True
    for t in (vf[i]|vf[j])-shared:
      tri=f[t];P=[x if q in (i,j) else v[q] for q in tri];P0=[v[q] for q in tri]
      n0=np.cross(P0[1]-P0[0],P0[2]-P0[0]);n1=np.cross(P[1]-P[0],P[2]-P[0])
      l0=np.linalg.norm(n0);l1=np.linalg.norm(n1)
      if l1<1e-12 or (n0@n1)<.3*l0*l1:ok=False;break
    if not ok:continue
    # zusammenlegen j → i
    v[i]=x;Q[i]=Q[i]+Q[j];dead[j]=True
    if attr is not None:attr[i]=(attr[i]+attr[j])/2
    for t in shared:alive[t]=False;faces-=1
    for t in shared:
      for q in f[t]:vf[q].discard(t)
    for t in vf[j]:
      f[t][f[t]==j]=i;vf[i].add(t)
    vf[j]=set();ver[i]+=1
    for q in nbrs(i):
      c2,_=cost(i,q);a_,b_=(i,q) if i<q else (q,i);heapq.heappush(H,(c2,a_,b_,ver[a_],ver[b_]))
  F=f[alive];used=np.unique(F);rm=-np.ones(nv,np.int64);rm[used]=np.arange(len(used))
  return v[used].astype(np.float32),rm[F].astype(np.int32),(attr[used] if attr is not None else None)
