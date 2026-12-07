import numpy as np,re
from scipy.spatial import cKDTree
from lese import lese
_js=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'../../../js/hirschtrophaeen.js')).read()
ROSE=eval(re.search(r'const ROSE=(\[.*?\]);',_js).group(1))
D=lese()
class Scan:
  """Eine Rotwild-Stange (Stufe k, Seite s) als Abstandsfeld; Fuß an der Rosen-Ebene abgeschnitten."""
  def __init__(s,k,side=0,step=0.07):
    q,n=D['st'][k];T=D['T'];m=(D['side'][T[:,0]]==side);T=T[m];T=T[(np.abs(q[T]).sum(2)>0).all(1)]
    F=ROSE[k][side];c=np.array(F[:3]);nn=np.array(F[3:6]);s.cut_n=nn;s.cut_p=c-nn*F[6];s.ringR=F[7]
    # Dreiecke ganz unterhalb der Schnittebene weg
    h=((q[T]-s.cut_p)@nn).max(1);T=T[h<0.8]
    s.P=q;s.T=T;s.U=D['U'];s.VN=n
    a,b,cc=q[T[:,0]],q[T[:,1]],q[T[:,2]];fn=np.cross(b-a,cc-a);ar=np.linalg.norm(fn,axis=1)/2;fn/=np.maximum(2*ar[:,None],1e-12)
    # Ausrichtung prüfen (Dreiecks-Normale gegen Punkt-Normalen)
    vn=n[T].mean(1);sg=np.sign((fn*vn).sum(1));sg[sg==0]=1;s.FN=fn*sg[:,None];s.flip=sg<0
    cnt=np.clip(np.ceil(ar/(step*step)*2),1,2000).astype(int);ti=np.repeat(np.arange(len(T)),cnt)
    r1=np.random.RandomState(1).rand(len(ti));r2=np.random.RandomState(2).rand(len(ti));mm=r1+r2>1;r1[mm]=1-r1[mm];r2[mm]=1-r2[mm]
    s.sp=a[ti]+(b[ti]-a[ti])*r1[:,None]+(cc[ti]-a[ti])*r2[:,None];s.sti=ti;s.sb=np.stack([1-r1-r2,r1,r2],1)
    s.tree=cKDTree(s.sp)
  def sdf(s,X,k=4):
    d,i=s.tree.query(X,k=k,workers=-1)
    i0=i[:,0];v=X-s.sp[i0];sg=np.sign((v*s.FN[s.sti[i0]]).sum(1))
    # Mehrheit der k Nachbarn für das Vorzeichen (stabiler in Ecken)
    sgs=np.sign(((X[:,None,:]-s.sp[i])*s.FN[s.sti[i]]).sum(2)).sum(1);sg=np.where(sgs!=0,np.sign(sgs),sg)
    dd=d[:,0]
    out=sg*dd
    # Fußebene
    pl=(X-s.cut_p)@s.cut_n
    return np.maximum(out,pl)
  def uv_affin(s,tri_ids,X):
    """UV an Punkten X mit der affinen Abbildung des Quell-Dreiecks (auch etwas außerhalb)."""
    T=s.T[tri_ids];a,b,c=s.P[T[:,0]],s.P[T[:,1]],s.P[T[:,2]];e1=b-a;e2=c-a;v=X-a
    d00=(e1*e1).sum(1);d01=(e1*e2).sum(1);d11=(e2*e2).sum(1);d20=(v*e1).sum(1);d21=(v*e2).sum(1);den=d00*d11-d01*d01
    bad=np.abs(den)<1e-12;den=np.where(bad,1,den)
    l1=np.where(bad,0,(d11*d20-d01*d21)/den);l2=np.where(bad,0,(d00*d21-d01*d20)/den);l0=1-l1-l2
    return s.U[T[:,0]]*l0[:,None]+s.U[T[:,1]]*l1[:,None]+s.U[T[:,2]]*l2[:,None]
  def naechstes(s,X):
    d,i=s.tree.query(X,workers=-1);return s.sti[i],d

def gitter(S,h=0.2,pad=1.5,band=0.7):
  """Abstandsfeld der Stange auf einem Gitter (Quell-Einheiten). Innen/außen über zusammenhängende Bereiche."""
  from scipy import ndimage
  V=S.P[S.T].reshape(-1,3);lo=V.min(0)-pad;hi=V.max(0)+pad
  ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)];sh=tuple(len(a) for a in ax)
  G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
  d,i=S.tree.query(G,k=1,distance_upper_bound=band*1.5,workers=-1);d=np.where(np.isinf(d),band*1.5,d)
  near=d<band;idx=np.where(near)[0]
  dk,ik=S.tree.query(G[idx],k=6,workers=-1)
  sg=np.sign(((G[idx][:,None,:]-S.sp[ik])*S.FN[S.sti[ik]]).sum(2)*np.exp(-(dk/0.15)**2)).sum(1);sg[sg==0]=1
  pl=(G-S.cut_p)@S.cut_n
  ax_d=np.linalg.norm((G-S.cut_p)-np.outer(pl,S.cut_n),axis=1)
  wall=near|((np.abs(pl)<band)&(ax_d<S.ringR*1.6))
  lab,nl=ndimage.label(~wall.reshape(sh))
  edge=set(np.unique(np.r_[lab[0].ravel(),lab[-1].ravel(),lab[:,0].ravel(),lab[:,-1].ravel(),lab[:,:,0].ravel(),lab[:,:,-1].ravel()]))-{0}
  out=np.isin(lab,list(edge)).ravel()
  F=np.where(out,d,-d)
  F[idx]=sg*d[idx]
  # weit innen: genauer Abstand egal, aber stetig: Abstand zur Wand per Distanztransformation
  inn=(~out)&(~near)
  if inn.any():
    dt=ndimage.distance_transform_edt(inn.reshape(sh))*h
    F[inn]=-(band+dt.ravel()[inn]-h)
  F=np.maximum(F,pl)
  return F.reshape(sh).astype(np.float32),lo,h

def gitter2(S,h=0.2,pad=1.5,t=0.3,extra_cut=0.0):
  """Geschlossene Form (morphologisches Schließen mit Radius t): außen = mit dem Rand verbundener Bereich {d>t},
  Fläche = Abstand t zu dessen Rand. Keine Vorzeichenfehler, Ritzen < 2t werden zugemacht."""
  from scipy import ndimage
  V=S.P[S.T].reshape(-1,3);lo=V.min(0)-pad;hi=V.max(0)+pad
  ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)];sh=tuple(len(a) for a in ax)
  G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
  d,_=S.tree.query(G,k=1,distance_upper_bound=4*t,workers=-1);d=np.where(np.isinf(d),4*t,d)
  pl=(G-S.cut_p)@S.cut_n-extra_cut
  ax_d=np.linalg.norm((G-S.cut_p)-np.outer((G-S.cut_p)@S.cut_n,S.cut_n),axis=1)
  wall=(d<=t)|((pl>=t)&(pl<=2*t+h)&(ax_d<S.ringR*2.2))
  lab,nl=ndimage.label(~wall.reshape(sh))
  edge=set(np.unique(np.r_[lab[0].ravel(),lab[-1].ravel(),lab[:,0].ravel(),lab[:,-1].ravel(),lab[:,:,0].ravel(),lab[:,:,-1].ravel()]))-{0}
  out=np.isin(lab,list(edge)).ravel()
  # Randpunkte des Außenbereichs
  o3=out.reshape(sh);er=o3&~ndimage.binary_erosion(o3);bi=np.where(er.ravel())[0]
  bt=cKDTree(G[bi]);bo=np.maximum(d[bi],t)-t
  F=np.empty(len(G),np.float32)
  F[out]=d[out]
  ii=np.where(~out)[0];dd,jj=bt.query(G[ii],k=8,workers=-1);Dd=(dd-bo[jj]).min(1)
  F[ii]=t-Dd
  F=np.maximum(F,pl)
  return F.reshape(sh),lo,h
