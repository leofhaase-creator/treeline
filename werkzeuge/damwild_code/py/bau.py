# Damhirsch-Stange aus der Rotwild-Scan-Stange: Unterteil (Rose, Augspross, Mittelspross, Stange) = Scan-Feld (skaliert,
# Sprossen per weicher Verzerrung gekürzt), darüber Stange → gewölbte Schaufel (Abstandsfeld), alles weich vereinigt.
import numpy as np
from scipy import ndimage
from feld import Feld
from scan import Scan
def nz(v):return v/np.linalg.norm(v)
def sstep(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def seg2(px,py,ax,ay,bx,by):
  dx,dy=bx-ax,by-ay;h=np.clip(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy+1e-12),0,1);return np.hypot(px-ax-dx*h,py-ay-dy*h),h
def roundcone(X,a,b,r1,r2):
  ba=b-a;l2=ba@ba;rr=r1-r2;a2=l2-rr*rr;il2=1/l2
  pa=X-a;y=pa@ba;z=y-l2;xv=pa*l2-np.outer(y,ba);x2=(xv*xv).sum(1);y2=y*y*l2;z2=z*z*l2;k=np.sign(rr)*rr*rr*x2
  d=(np.sqrt(np.maximum(x2*a2*il2,0))+y*rr)*il2-r1
  d=np.where(np.sign(z)*a2*z2>k,np.sqrt(x2+z2)*il2-r2,d);d=np.where(np.sign(y)*a2*y2<k,np.sqrt(x2+y2)*il2-r1,d);return d
def bez(P0,P1,P2,t):t=np.asarray(t)[...,None];return P0*(1-t)**2+P1*2*t*(1-t)+P2*t*t

QUELLE={}
def quelle(k):
  if k not in QUELLE:
    S=Scan(k);F=Feld(f'sdf{k}.npz');L=np.load(f'linie{k}.npz');QUELLE[k]=(S,F,L['C'],L['D'],L['R'])
  return QUELLE[k]
# Sprossen der Sechser-Stange (Quell-Einheiten): Ansatz auf der Achse, Spitze
SPROSSEN1={'aug':dict(s=0.4,tip=np.array([-6.37,0.05,13.85])),'mit':dict(s=15.6,tip=np.array([-16.38,11.35,20.03]))}

class Stange:
  def __init__(s,P):
    """P: Bauplan (dict). Koordinaten: cm, Ursprung = Mitte des Rosenbodens (Ansatz), Rotwild-Raum (rechte Stange, x<0 = außen)."""
    s.P=P;src=P['quelle'];S,Fq,C,D,R=quelle(src);s.S,s.Fq,s.C,s.D,s.R=S,Fq,C,D,R
    s.k=P['k'];s.c0=S.cut_p.copy();s.n0=S.cut_n.copy()
    sa=np.arange(len(C))*0.4+0.4;s.sa=sa
    s.at=lambda x:np.stack([np.interp(x,sa,C[:,i]) for i in range(3)],-1)
    s.tg=lambda x:nz(np.stack([np.interp(x,sa,D[:,i]) for i in range(3)],-1))
    s.rad=lambda x:np.interp(x,sa,R)
    # Sprossen-Verzerrung (Quellraum): Länge f, nur entlang der Sprossen-Richtung
    s.tw=[]
    if src==1:
      for nm in ('aug','mit'):
        t=SPROSSEN1[nm];b=s.at(t['s']);u=t['tip']-b;l=np.linalg.norm(u);u/=l
        s.tw.append(dict(nm=nm,b=b,u=u,l=l,f=P.get('f_'+nm,1.0),r0=s.rad(t['s'])+0.2))
    s.bau_schaufel()
  def warp_inv(s,Xs):
    """Ziel-Quellpunkte → Quellpunkte (Sprossen kürzer: Punkte weiter draußen abfragen)."""
    out=Xs.copy();phi_all=np.zeros(len(Xs))
    for t in s.tw:
      if abs(t['f']-1)<1e-3:continue
      v=Xs-t['b'];lam=v@t['u'];perp=np.linalg.norm(v-np.outer(lam,t['u']),axis=1)
      cosang=lam/np.maximum(np.linalg.norm(v,axis=1),1e-6)
      phi=sstep(t['r0']*0.6,t['r0']+1.6,lam)*sstep(0.35,0.75,cosang)
      ex=np.maximum(lam-t['r0'],0)   # Teil jenseits der Stange wird gekürzt
      out+=np.outer(phi*ex*(1/t['f']-1),t['u']);phi_all=np.maximum(phi_all,phi)
    return out,phi_all
  def to_src(s,Y):return s.warp_inv(s.c0+Y/s.k)
  # ---------------- Schaufel ----------------
  def bau_schaufel(s):
    P=s.P;k=s.k
    if P.get('spiess'):s.palm=None;return
    sc=P['s_cut'];Cc=(s.at(sc)-s.c0)*k;Dc=s.tg(sc);rc=s.rad(sc)*k*P.get('r_stem',1.0)
    mt=SPROSSEN1['mit'];Fw=mt['tip']-s.at(mt['s']);Fw=nz(Fw-(Fw@Dc)*Dc)
    O=nz(np.cross(Dc,Fw))
    if O[0]>0:O=-O
    s.Fw,s.O,s.Dc,s.Cc,s.rc=Fw,O,Dc,Cc,rc
    g,b,dl=np.radians(P['zurueck']),np.radians(P['auslage_s']),np.radians(P['aussen'])
    th=np.radians(P.get('anzeige',30));Up=np.array([0,np.cos(th),np.sin(th)])
    Fw=nz(Fw-(Fw@Up)*Up);O=nz(np.cross(Up,Fw))
    if O[0]>0:O=-O
    s.Fw,s.O=Fw,O
    e1=nz(Up+(-Fw)*np.tan(g)+O*np.tan(dl))
    e2=-Fw*np.cos(b)+O*np.sin(b);e2=nz(e2-(e2@e1)*e1);n=np.cross(e1,e2)
    if n@(Fw-O)<0:n=-n
    Pp=Cc+Dc*P['l1']
    s.e1,s.e2,s.n,s.Pp=e1,e2,n,Pp
    s.outline2d()
  def outline2d(s):
    P=s.P;R=np.random.RandomState(P['seed']);Lp,Bp,rc=P['Lp'],P['Bp'],s.rc
    def wR(x):x=np.clip(x,0,1);rise=sstep(.0,.52,x)**P.get('form',.85);top=np.sqrt(np.maximum(0,1-np.maximum(0,(x-.58)/.42)**2));return rc*.55*(1-x*.5)+Bp*rise*top*(1-.15*x)
    def wF(x):x=np.clip(x,0,1);return (rc*.5*(1-x*.3)+P.get('vorn',.12)*Bp*sstep(.2,.7,x))*np.sqrt(np.maximum(.0,1-x**6))
    N=120;us=np.linspace(0,1,N);poly=np.r_[np.c_[us*Lp,wR(us)],np.c_[us[::-1]*Lp,-wF(us[::-1])]]
    # Raster
    h=0.1;pad=6+P.get('thumb',0);u0,u1,v0,v1=-3,Lp+6,-rc-pad,Bp+rc+6
    gu=np.arange(u0,u1,h);gv=np.arange(v0,v1,h);U,V=np.meshgrid(gu,gv,indexing='ij');pu,pv=U.ravel(),V.ravel()
    d=np.full(len(pu),1e9);inside=np.zeros(len(pu),bool)
    for i in range(len(poly)):
      a=poly[i-1];bb=poly[i];q,_=seg2(pu,pv,a[0],a[1],bb[0],bb[1]);d=np.minimum(d,q)
      c=((a[1]>pv)!=(bb[1]>pv))&(pu<(bb[0]-a[0])*(pv-a[1])/(bb[1]-a[1]+1e-12)+a[0]);inside^=c
    base=np.where(inside,-d,d);f=base.copy()
    # Rand-Kurve für Enden: Hinterrand ab u0e bis oben (Bogenlänge)
    xs=np.linspace(P.get('ende_ab',.36),1.0,400);rim=np.c_[xs*Lp,wR(xs)]
    # Ende oben: über die Spitze zur Vorderseite
    seg=np.linalg.norm(np.diff(rim,axis=0),axis=1);sl=np.r_[0,np.cumsum(seg)];Ltot=sl[-1]
    E=P['E'];ends=[];lobes=[]
    # Normalen nach außen (Hinterrand: +v, oben: +u)
    tg=np.gradient(rim,axis=0);nm=np.c_[-tg[:,1],tg[:,0]];nm/=np.linalg.norm(nm,axis=1,keepdims=True)
    s.rim,s.rim_n=rim,nm
    pos=(np.arange(E)+.5)/E*P.get('ende_bis',.86);pos=np.clip(pos+(R.rand(E)-.5)*.3/E,0.02,0.9)
    # Spitze (oberes Ende): am obersten Punkt der Schaufel
    allp=list(pos)+[1.0]
    L=P['lobe_l'];RL=P['lobe_r'];DEP=P['kerbe']
    gp=Ltot/max(E,1)*P.get('ende_bis',.86)*1.05;s.gp=gp
    for j,p in enumerate(allp):
      i=int(np.clip(p*(len(rim)-1),0,len(rim)-1));base_pt=rim[i];nn=nm[i].copy()
      top=j==E
      if top:nn=np.array([1.0,-0.25]);base_pt=np.array([Lp*.97,wR(.97)*.5])
      nn=nz(nn+np.array([P.get('lobe_up',.35),0]))
      rr=min(RL,gp*.3)*(0.85+R.rand()*.3)*(1.2 if top else 1)
      ln=L*(0.55+0.5*p+R.rand()*.45)*(1.15 if top else 1)
      a=base_pt-nn*DEP*1.2;bb=base_pt+nn*ln
      lobes.append((a,bb,min(rr*1.45,gp*.4),rr,top))
    # Daumen: hinten unten an der Schaufel, nach hinten-oben, durch eine tiefe Kerbe abgesetzt
    th=P.get('thumb',0);s.thumb_kerbe=None
    if th>0.5:
      x=P.get('thumb_u',.13);bp=np.array([x*Lp,wR(x)*.8]);dd=nz(np.array([.55,1.0]));rt=RL*1.05
      lobes.append((bp-dd*rt,bp+dd*th,rt*1.35,rt,False))
      s.thumb_kerbe=(x+.09,th)
    lo=np.full(len(pu),1e9);tipm=np.zeros(len(pu))
    for a,bb,r1,r2,top in lobes:
      q,hh=seg2(pu,pv,a[0],a[1],bb[0],bb[1]);dl=q-(r1+(r2-r1)*hh);lo=np.minimum(lo,dl)
      tipm=np.maximum(tipm,np.where(dl<0.3,hh,0))
    f=smin(f,lo,0.45)
    # Kerben zwischen den Enden: runde Ausschnitte (tief)
    for j in range(E-1):
      p=(allp[j]+allp[j+1])/2
      i=int(np.clip(p*(len(rim)-1),0,len(rim)-1));c=rim[i];nn=nm[i]
      rn=max(gp*.17,0.3);dep=DEP*(0.85+R.rand()*.3)
      q,hq=seg2(pu,pv,c[0]-nn[0]*(dep-rn),c[1]-nn[1]*(dep-rn),c[0]+nn[0]*4,c[1]+nn[1]*4);f=smax(f,-(q-rn*(1+hq*P.get('kerbe_auf',.9))),0.2)
    if s.thumb_kerbe:
      x,th=s.thumb_kerbe;x2=x+RL*1.6/Lp;c=np.array([x2*Lp,wR(x2)]);t_=np.array([Lp*.01,wR(x2+.005)-wR(x2-.005)]);on=nz(np.array([-t_[1],t_[0]]))
      rn=max(RL*.55,.35);dep=min(DEP*1.1,wR(x2)*.6)
      q,hq=seg2(pu,pv,c[0]-on[0]*(dep-rn),c[1]-on[1]*(dep-rn),c[0]+on[0]*4,c[1]+on[1]*4);f=smax(f,-(q-rn*(1+hq*1.2)),0.2)
    s.g2={'u0':u0,'v0':v0,'h':h,'shape':U.shape,'f':f.reshape(U.shape),'tip':tipm.reshape(U.shape),'base':base.reshape(U.shape)}
    s.wR,s.wF=wR,wF;s.lobes=lobes;s.E=E
    s.Bmess=float((wR(np.linspace(0,1,200))+wF(np.linspace(0,1,200))).max())
  def g2at(s,key,u,v):
    g=s.g2;I=np.stack([(u-g['u0'])/g['h'],(v-g['v0'])/g['h']]);return ndimage.map_coordinates(g[key],I,order=1,mode='nearest')
  def palm_uvw(s,Y):
    q=Y-s.Pp;return q@s.e1,q@s.e2,q@s.n
  def w0(s,u,v):
    P=s.P;Lp=P['Lp'];vm=P['Bp']*.4
    return P['cup_v']*(v-vm)**2-P['cup_v']*vm**2*sstep(0,.25*Lp,u)*0+P['cup_u']*np.maximum(u-.25*Lp,0)**2+P.get('twist',0)*u*v/Lp
  def F_palm(s,Y):
    P=s.P;u,v,w=s.palm_uvw(Y);a=s.g2at('f',u,v);out=(u<-3)|(u>P['Lp']+6)
    ht=P['dicke']*(1-.35*np.clip(v/P['Bp'],0,1))*(1+.5*(1-sstep(0,.3*P['Lp'],u)))*(1+.5*np.exp(-(v/(2.2*s.rc))**2))
    b=np.abs(w-s.w0(u,v))-ht;rr=ht*.92
    qa,qb=a+rr,b+rr;d=np.hypot(np.maximum(qa,0),np.maximum(qb,0))+np.minimum(np.maximum(qa,qb),0)-rr
    return np.where(out,np.maximum(d,1.0),d)
  def stem_pts(s):
    P=s.P;sc=P['s_cut'];A=(s.at(sc-2.5/s.k)-s.c0)*s.k
    u_end=P['Lp']*P.get('stem_len',.72);v_end=-s.wF(u_end/P['Lp'])*.15
    E_=s.Pp+s.e1*u_end+s.e2*v_end+s.n*s.w0(np.array([u_end]),np.array([v_end]))[0]
    M=s.Pp+s.n*s.w0(np.array([0.]),np.array([0.]))[0]
    return A,M,E_
  def F_stem(s,Y):
    A,M,E_=s.stem_pts();rc=s.rc;n=14;ts=np.linspace(0,1,n+1)
    # zwei Stücke: A→M (gerade, Stange) und M→E (Schaufel-Vorderrand, Bogen)
    pts=np.r_[bez(A,(A+M)/2,M,np.linspace(0,1,4)),bez(M,M+(E_-M)*.45+s.n*0.0,E_,ts[1:])]
    rs=np.r_[np.full(4,rc),rc*(1-.62*ts[1:]**.9)]
    d=np.full(len(Y),1e9)
    for i in range(len(pts)-1):d=np.minimum(d,roundcone(Y,pts[i],pts[i+1],rs[i],rs[i+1]))
    return d
  # ---------------- Rose ----------------
  def F_rose(s,Y):
    P=s.P;k=s.k;n=-s.n0 # nach oben (in die Stange)
    rb=s.rad(1.6)*k*P.get('rose_f',1.0);hgt=P.get('rose_h',.55)*k
    q=Y;h=q@n;rp=np.linalg.norm(q-np.outer(h,n),axis=1)
    # Ring (Torus) knapp über dem Boden, mit Perlen
    ang=np.arctan2(q@nz(np.cross(n,[1,0,0])),q@nz(np.cross(n,np.cross(n,[1,0,0]))))
    pe=P.get('perlen',.13)*k*(np.sin(ang*P.get('nperl',17))*.6+np.sin(ang*7+1.3)*.4)
    tor=np.hypot(rp-rb,h-hgt*.9)-(P.get('rose_r',.62)*k+pe*sstep(.0,.5,1-np.abs(h-hgt)/hgt))
    d=tor
    if P.get('knolle'):
      kn=P['knolle']*k;el=np.hypot(rp/(rb*1.15+kn*.5),(h-hgt*1.3)/(hgt*2.2+kn))-1;d=smin(d,el*rb,0.4*k)
    return np.maximum(d,-h)
  def F_lower(s,Y):
    Xs,phi=s.to_src(Y);d=s.Fq(Xs)*s.k
    if not s.P.get('spiess'):
      sc=s.P['s_cut'];Cc=(s.at(sc)-s.c0)*s.k;d=smax(d,(Y-Cc)@s.tg(sc),0.25)
    else:
      cut=s.P.get('spiess_cut',0)*s.k
      if cut:d=smax(d,-(Y@(-s.n0))+cut,0.2)
    return d
  def F_lower_raw(s,Y):
    Xs,phi=s.to_src(Y);return s.Fq(Xs)*s.k
  def F(s,Y,parts=False):
    P=s.P;fr=s.F_rose(Y)
    if P.get('spiess'):
      fl=s.F_lower(Y);d=smin(fl,fr,.35*s.k)
      return (d,fl,fr) if parts else d
    fl=s.F_lower_raw(Y);fs=s.F_stem(Y);fp=s.F_palm(Y);fo=smin(fs,fp,P.get('k_sp',1.1)*s.k)
    lam=(Y-s.Cc)@s.Dc;t=sstep(-P.get('blend',3.5)*s.k,0.3*s.k,lam)
    if not hasattr(s,'_oben'):
      from scipy.spatial import cKDTree
      m=s.sa>=P['s_cut']-4;s._oben=cKDTree((s.C[m]-s.c0)*s.k);s._orad=s.R[m].max()*s.k
    dax,_=s._oben.query(Y);t=t*(1-sstep(2.2*s._orad,3.5*s._orad,dax))
    mix=fl*(1-t)+fs*t
    # Bereich der Sprossen/Unterteil bleibt Scan, darüber Stange+Schaufel
    lower=np.where(t<=0,fl,np.where(t>=1,fs,mix))
    d=smin(smin(lower,fp,P.get('k_sp',1.1)*s.k),fr,.35*s.k)
    if parts:return d,np.where(t>=1,9.0,fl),np.minimum(np.minimum(fp,np.where(t>0,fs,9.0)),fr)
    return d
  def box(s):
    S=s.S;V=S.P[S.T].reshape(-1,3);V=V[((V-S.cut_p)@S.cut_n)<0.3]
    Xs=(V-s.c0)*s.k
    if not s.P.get('spiess'):
      sc=s.P['s_cut'];Xs=Xs[(Xs-s.Cc)@s.Dc<0.5]
      P=s.P;c=[s.Pp+s.e1*a+s.e2*b+s.n*c for a in (-3,P['Lp']+7) for b in (-s.rc-7-P.get('thumb',0),P['Bp']+s.rc+7) for c in (-4,6)]
      Xs=np.r_[Xs,np.array(c)]
    return Xs.min(0)-1.5,Xs.max(0)+1.5
def self_k(s):return 0.8*s.k
