# Schritt 1: Abstandsfeld (2,5 mm) um Kopf + Schaufeln, Innen per Windungszahl
import trimesh,numpy as np,sys,time
from scipy import ndimage as ndi
glb,out=sys.argv[1],sys.argv[2]
s=trimesh.load(glb);T,g=s.graph['Object_4'];m=s.geometry[g]
V=trimesh.transform_points(m.vertices,T)*100;F=m.faces;UV=m.visual.uv
H=0.25
lo=np.array([-95.,40.,-34.]);hi=np.array([-20.,124.,30.])
c=V[F].mean(1);selF=np.all((V[F]>lo-3)&(V[F]<hi+3),axis=(1,2))|np.all((c>lo)&(c<hi),1)
Fs=F[selF];print('Dreiecke',len(Fs))
shape=np.ceil((hi-lo)/H).astype(int)+1;print('Raster',shape,shape.prod()/1e6,'M')
# Oberfläche dicht abtasten -> Voxel markieren
tri=V[Fs];pts=[]
for t in tri:
  a,b,cc=t;n=int(np.ceil(max(np.linalg.norm(b-a),np.linalg.norm(cc-a),np.linalg.norm(cc-b))/(H*.4)))+1
  u,v=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,n+1));k=(u+v)<=1;u=u[k];v=v[k]
  pts.append(a+np.outer(u,b-a)+np.outer(v,cc-a))
pts=np.concatenate(pts);idx=np.round((pts-lo)/H).astype(int);ok=np.all((idx>=0)&(idx<shape),1);idx=idx[ok]
surf=np.ones(shape,bool);surf[idx[:,0],idx[:,1],idx[:,2]]=False
t0=time.time();D=ndi.distance_transform_edt(surf)*H;print('EDT',time.time()-t0)
# Windungszahl: grob (1 cm) überall, fein im Nahbereich
def wind(P):
  w=np.zeros(len(P));A=V[Fs[:,0]];B=V[Fs[:,1]];C=V[Fs[:,2]]
  for i in range(0,len(P),1500):
    p=P[i:i+1500,None,:];a=A[None]-p;b=B[None]-p;c=C[None]-p
    la=np.linalg.norm(a,axis=2);lb=np.linalg.norm(b,axis=2);lc=np.linalg.norm(c,axis=2)
    det=np.einsum('ijk,ijk->ij',a,np.cross(b,c))
    den=la*lb*lc+np.einsum('ijk,ijk->ij',a,b)*lc+np.einsum('ijk,ijk->ij',b,c)*la+np.einsum('ijk,ijk->ij',c,a)*lb
    w[i:i+1500]=(2*np.arctan2(det,den)).sum(1)/(4*np.pi)
  return w
g=np.stack(np.meshgrid(*[np.arange(n) for n in shape],indexing='ij'),-1)
st=4;gc=g[::st,::st,::st].reshape(-1,3);t0=time.time();wc=wind(lo+gc*H).reshape(g[::st,::st,::st].shape[:3]);print('grob',time.time()-t0)
W=ndi.zoom(wc,np.array(shape)/np.array(wc.shape),order=0)[:shape[0],:shape[1],:shape[2]]
near=D<0.95;nb=np.argwhere(near);print('nah',len(nb));t0=time.time()
W[near]=wind(lo+nb*H);print('fein',time.time()-t0)
inside=W>0.5
SD=np.where(inside,-D,D).astype(np.float32)
np.savez_compressed(out,SD=SD,W=W.astype(np.float32),lo=lo,H=H,V=V,F=F,UV=UV)
print('innen',inside.sum())
