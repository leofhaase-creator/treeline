# Schädel + Brett aus „Deer skull“ (Giebel, CC-BY-SA-4.0) für die präparierte Trophäe: gleicher Anzeige-Raum wie das Geweih
# (X rechts, Y oben, Z zum Betrachter, cm, Ursprung Mitte zwischen den Rosen). Vereinfacht per Gitter je UV-Insel (keine Risse).
# Aufruf im Arbeitsordner glb2 (roh.npz, wid.npy, keep.npy, roses.npy): python3 schaedel.py ZIEL.bin [gitter_cm]
import numpy as np,struct,sys
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d=np.load('roh.npz');P,N,UV,I=d['P'],d['N'].astype(np.float64),d['UV'],d['I'];wid=np.load('wid.npy');keep=np.load('keep.npy')[wid];ro=np.load('roses.npy')
tri=I[~keep[I].any(1)];used=np.unique(tri);rm=-np.ones(len(P),np.int64);rm[used]=np.arange(len(used))
Q=P[used];NN=N[used];U=UV[used];T=rm[tri];W2=wid[used]
mid=(ro[0,:3]+ro[1,:3])/2;toD=lambda a:np.stack([a[:,2],a[:,1],-a[:,0]],1);D=toD(Q-mid)*100
W=np.array([[0.03182460694710887,-0.12622152298280476,-0.004140231251779897],[0.12520896371866108,0.032092686200301486,-0.01595600976924238],[0.016484209502988012,-8.13923034360459e-05,0.12919010442286805]]).T
Nw=NN@np.linalg.inv(W);Nw/=np.linalg.norm(Nw,axis=1,keepdims=True);ND=toD(Nw)
n=len(D);e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])
_,isl=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)
g=float(sys.argv[2]) if len(sys.argv)>2 else .7
cell=np.floor(D/g).astype(np.int64);ck=(cell[:,0]*1000003+cell[:,1])*1000003+cell[:,2]
_,cid=np.unique(ck,return_inverse=True);nc=cid.max()+1
cp=np.zeros((nc,3));np.add.at(cp,cid,D);cnt=np.bincount(cid,minlength=nc);cp/=cnt[:,None]
key=cid*(isl.max()+1)+isl;uk,vid=np.unique(key,return_inverse=True);nv=len(uk)
Pv=cp[uk//(isl.max()+1)];Uv=np.zeros((nv,2));np.add.at(Uv,vid,U);Nv=np.zeros((nv,3));np.add.at(Nv,vid,ND);c2=np.bincount(vid,minlength=nv);Uv/=c2[:,None]
Nv/=np.maximum(np.linalg.norm(Nv,axis=1,keepdims=True),1e-9)
T2=vid[T];ok=(T2[:,0]!=T2[:,1])&(T2[:,1]!=T2[:,2])&(T2[:,0]!=T2[:,2]);T2=T2[ok]
s=np.sort(T2,1);_,ui=np.unique(s,axis=0,return_index=True);T2=T2[np.sort(ui)]
print('Schädel: Punkte',len(Pv),'Dreiecke',len(T2),'Ausdehnung',Pv.min(0).round(1),Pv.max(0).round(1))
q=np.round(Pv*300).astype(np.int16);n8=np.round(Nv*127).astype(np.int8);u16=np.round(np.clip(Uv,0,1)*65535).astype(np.uint16)
out=struct.pack('<4sII',b'TLS1',len(Pv),len(T2))+q.tobytes()+n8.tobytes()
if len(out)%2:out+=b'\0'
out+=u16.tobytes()+T2.astype(np.uint16).tobytes()
open(sys.argv[1],'wb').write(out);print('Bytes',len(out))
