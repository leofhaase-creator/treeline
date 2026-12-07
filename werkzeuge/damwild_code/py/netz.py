import numpy as np,time
from scipy import ndimage
from skimage.measure import marching_cubes
def feld_gitter(f,lo,hi,h,grob=4,chunk=400000):
  hc=h*grob;axc=[np.arange(lo[i],hi[i]+hc,hc) for i in range(3)];shc=tuple(len(a) for a in axc)
  Gc=np.stack(np.meshgrid(*axc,indexing='ij'),-1).reshape(-1,3);Fc=np.concatenate([f(Gc[i:i+chunk]) for i in range(0,len(Gc),chunk)]).reshape(shc)
  ax=[np.arange(lo[i],lo[i]+(shc[i]-1)*hc+1e-9,h) for i in range(3)];sh=tuple(len(a) for a in ax)
  I=np.meshgrid(*[np.arange(n)/grob for n in sh],indexing='ij');Ff=ndimage.map_coordinates(Fc,I,order=1).astype(np.float32)
  m=np.abs(Ff)<hc*1.5;idx=np.where(m.ravel())[0]
  G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
  out=Ff.ravel()
  for i in range(0,len(idx),chunk):j=idx[i:i+chunk];out[j]=f(G[j])
  return out.reshape(sh),lo,h
def netz(f,lo,hi,h):
  t=time.time();F,lo,h=feld_gitter(f,lo,hi,h)
  v,fc,_,_=marching_cubes(F,0,spacing=(h,h,h),gradient_direction='ascent');v+=lo
  # nur das größte zusammenhängende Teil
  from scipy.sparse import coo_matrix
  from scipy.sparse.csgraph import connected_components
  e=np.r_[fc[:,[0,1]],fc[:,[1,2]]];nc,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),len(v))),directed=False)
  if nc>1:
    big=np.bincount(lab).argmax();keep=lab==big;re=-np.ones(len(v),int);re[keep]=np.arange(keep.sum());fc=re[fc];fc=fc[(fc>=0).all(1)];v=v[keep]
  return v,fc,time.time()-t
def taubin(v,f,it=6,lam=.5,mu=-.53,fix=None):
  from scipy.sparse import coo_matrix,diags
  e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),len(v))).tocsr();A=((A+A.T)>0).astype(float)
  W=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
  for _ in range(it):
    for k in (lam,mu):v=v+k*(W@v-v)
  return v
def normalen(v,f):
  fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);N=np.zeros_like(v)
  for k in range(3):np.add.at(N,f[:,k],fn)
  return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
