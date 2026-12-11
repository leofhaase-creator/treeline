# Nahbereich: exakter Abstand zu den Scan-Dreiecken (Punkt-Dreieck nach Ericson)
import numpy as np,sys,time
d=dict(np.load('out/feld.npz'));SD=d['SD'];H=float(d['H']);lo=d['lo'];V=d['V'];F=d['F']
hi=lo+(np.array(SD.shape)-1)*H
def pt_tri(P,a,b,c):
  ab=b-a;ac=c-a;ap=P-a
  d1=ap@ab;d2=ap@ac
  bp=P-b;d3=bp@ab;d4=bp@ac
  cp=P-c;d5=cp@ab;d6=cp@ac
  va=d3*d6-d5*d4;vb=d5*d2-d1*d6;vc=d1*d4-d3*d2
  den=va+vb+vc;den=np.where(np.abs(den)<1e-20,1e-20,den)
  v=vb/den;w=vc/den;Q=a+np.outer(v,ab)+np.outer(w,ac)
  # Randfälle
  def setq(m,q):Q[m]=q[m] if q.ndim>1 else q
  m=(d1<=0)&(d2<=0);Q[m]=a
  m2=(d3>=0)&(d4<=d3)&~m;Q[m2]=b;m|=m2
  m2=(d6>=0)&(d5<=d6)&~m;Q[m2]=c;m|=m2
  t=np.where(np.abs(d1-d3)>1e-20,d1/(d1-d3+1e-30),0);m2=(vc<=0)&(d1>=0)&(d3<=0)&~m;Q[m2]=a+np.outer(t[m2],ab);m|=m2
  t=np.where(np.abs(d2-d6)>1e-20,d2/(d2-d6+1e-30),0);m2=(vb<=0)&(d2>=0)&(d6<=0)&~m;Q[m2]=a+np.outer(t[m2],ac);m|=m2
  t=(d4-d3)/((d4-d3)+(d5-d6)+1e-30);m2=(va<=0)&((d4-d3)>=0)&((d5-d6)>=0)&~m;Q[m2]=b+np.outer(t[m2],c-b);m|=m2
  return np.linalg.norm(P-Q,axis=1)
band=1.0
D=np.full(SD.shape,np.inf,np.float32)
c=V[F].mean(1);sel=np.all((V[F]>lo-band)&(V[F]<hi+band),axis=(1,2))|np.all((c>lo)&(c<hi),1)
t0=time.time()
for f in F[sel]:
  a,b,cc=V[f];bl=np.minimum(np.minimum(a,b),cc)-band;bh=np.maximum(np.maximum(a,b),cc)+band
  i0=np.maximum(np.floor((bl-lo)/H).astype(int),0);i1=np.minimum(np.ceil((bh-lo)/H).astype(int)+1,np.array(SD.shape))
  if np.any(i1<=i0):continue
  g=np.stack(np.meshgrid(*[np.arange(i0[k],i1[k]) for k in range(3)],indexing='ij'),-1).reshape(-1,3)
  dd=pt_tri(lo+g*H,a,b,cc).astype(np.float32)
  sub=D[i0[0]:i1[0],i0[1]:i1[1],i0[2]:i1[2]];sub[...]=np.minimum(sub,dd.reshape(sub.shape))
print('Zeit',time.time()-t0)
m=np.isfinite(D)&(np.abs(SD)<band)
print('verfeinert',m.sum(),'max Abw',np.abs(np.abs(SD[m])-D[m]).max())
SD[m]=np.sign(SD[m])*D[m]+(SD[m]==0)*0  # Vorzeichen bleibt (Windungszahl)
# Vorzeichen bei SD==0 (Oberflächenvoxel): aus Windungszahl
W=d['W'];z=m&(SD==0)
SD[m]=np.where(W[m]>0.5,-D[m],D[m])
d['SD']=SD;np.savez_compressed('out/feld2.npz',**d)
