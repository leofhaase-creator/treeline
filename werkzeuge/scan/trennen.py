import numpy as np,sys
sys.path.insert(0,'.')
from plot import plot
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d=np.load('roh.npz');I=d['I'];wid=np.load('wid.npy');P=np.load('Pw.npy');C=np.load('Cw.npy');n=len(P);T=wid[I];L=C.mean(1)
z,y,x=P[:,2],P[:,1],P[:,0]
foot=((z+.135)/.122)**2+((y+.02)/.265)**2<1
ant=~foot
roses=[];LT=float(sys.argv[2]) if len(sys.argv)>2 else .4;XT=float(sys.argv[3]) if len(sys.argv)>3 else 1.235
for z0,y0 in [(-.215,.14),(-.065,.15)]:
  d2=np.hypot(z-z0,y-y0)
  beam=(~foot)&(d2>.06)&(d2<.12);B=P[beam].mean(0)
  near=foot&(d2<.03);Rc=P[near].mean(0);Rc[0]=np.percentile(x[near],30)
  D=B-Rc;D/=np.linalg.norm(D)
  cut=float(sys.argv[1]) if len(sys.argv)>1 else -.004
  dr=np.linalg.norm(P-Rc,axis=1)
  inc=foot&(((dr<.075)&((P-Rc)@D>cut))|((dr<.13)&(L<LT)&(x<XT)&((P-Rc)@D>-.02)))
  print('Rose',Rc.round(3),'Richtung',D.round(2),'innen dazu',inc.sum());ant|=inc;roses.append((Rc,D))
e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);ok=ant[e[:,0]]&ant[e[:,1]];e=e[ok]
k,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)
labs,cnt=np.unique(lab[ant],return_counts=True);o=np.argsort(-cnt);print('Teile',list(zip(cnt[o[:5]],labs[o[:5]])))
keep=ant&np.isin(lab,labs[cnt>500])
print('Geweih',keep.sum())
np.save('keep.npy',keep);np.save('roses.npy',np.array([np.r_[r[0],r[1]] for r in roses]))
plot(P,keep,'k_front.png',(2,1));plot(P,keep,'k_side.png',(0,1))
m=(y>.0)&(y<.3)&(z>-.33)&(z<.06);plot(P[m],keep[m],'k_nah.png',(2,1))
m2=m&(x>1.05);plot(P[m2],keep[m2],'k_nah_side.png',(0,1))
