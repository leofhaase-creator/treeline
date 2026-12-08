# Damhirsch-Schaufeln aus den Rotwild-Scan-Stangen (models/trophaeen/hirsch_stufen.bin, Scan „Deer skull“, CC-BY-SA-4.0).
# Stück für Stück: Stange + Augspross + Mittelspross = echtes Scan-Stück (Rotwild-Stufe, gedreht und skaliert),
# Schaufelenden und Daumen = Kopien echter Sprossen-Spitzen aus dem Scan (abgeflacht, runder), dazwischen die gewölbte Schaufelplatte.
# Alles wird in ein gemeinsames Abstandsfeld geschrieben und einmal neu vernetzt (Marching Cubes) → eine geschlossene Haut,
# keine Ränder, keine Übergangsstücke, keine Löcher. Ausgabe: models/trophaeen/damhirsch_schaufeln.bin (gzip).
# Aufruf: python3 damschaufel.py [OUT.bin] [nur=STUFE]
import numpy as np,json,struct,gzip,sys,time
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
from geo import welded,geod,spitzen,mittellinie

def sstep(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def nrm(v):return v/np.linalg.norm(v)
def rotX(t):c,s=np.cos(t),np.sin(t);return np.array([[1,0,0],[0,c,s],[0,-s,c]])   # y'=y c+z s, z'=-y s+z c
def rotZ(t):c,s=np.cos(t),np.sin(t);return np.array([[c,-s,0],[s,c,0],[0,0,1]])

# ---------------- Scan lesen: Proben (Punkte + Normalen) auf der Oberfläche ----------------
CACHE={}
def scan(k):
  if k in CACHE:return CACHE[k]
  Pw,T,fn,V,n=welded(k)
  base=V[np.argmin(np.linalg.norm(Pw[V],axis=1))];db=geod(Pw,T,base)
  sp=spitzen(Pw,T,V,db) if k>0 else [V[np.argmax(np.where(np.isfinite(db[V]),db[V],-1))]]
  # Proben: je Dreieck nach Fläche
  a,b,c=Pw[T[:,0]],Pw[T[:,1]],Pw[T[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2
  m=np.clip(np.ceil(np.sqrt(ar/.012)),1,40).astype(int)
  S=[];Nn=[]
  for mm in np.unique(m):
    idx=np.where(m==mm)[0];uv=[(i/mm,j/mm) for i in range(mm+1) for j in range(mm+1-i)]
    if mm==1:uv=[(1/3,1/3)]+[(1,0),(0,1),(0,0)]
    for u,v in uv:S.append(a[idx]*u+b[idx]*v+c[idx]*(1-u-v));Nn.append(fn[idx])
  S=np.concatenate(S);Nn=np.concatenate(Nn)
  CACHE[k]=dict(Pw=Pw,T=T,V=V,db=db,tips=sp,S=S,N=Nn,n=n);return CACHE[k]

def deckel(c,n,r,sp=.08):
  """Scheibe aus Proben (schließt offene Schnitte für die Innen/Außen-Bestimmung)."""
  n=nrm(np.asarray(n,float));e1=nrm(np.cross(n,[0,0,1.]) if abs(n[2])<.9 else np.cross(n,[1,0,0.]));e2=np.cross(n,e1)
  a=np.arange(-r,r+sp,sp);A,B=np.meshgrid(a,a);m=A**2+B**2<=r*r;A=A[m];B=B[m]
  P=c+np.outer(A,e1)+np.outer(B,e2);return P,np.tile(n,(len(P),1))
def feld_flut(G,S,N,h,caps=(),cap=3.5):
  """Vorzeichen-Abstand über Flutfüllung: außen = alles, was mit dem Rand des Gitters verbunden ist (robust gegen
  innere Flächen im Scan). Nahe der Fläche entscheiden die Normalen der nächsten Proben."""
  from scipy.ndimage import label,binary_dilation
  X,Y,Z=G;P=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1)
  SC=[deckel(c,n,r)[0] for c,n,r in caps]
  dc=cKDTree(np.concatenate(SC)).query(P,distance_upper_bound=cap,workers=-1)[0] if SC else np.full(len(P),np.inf)
  tr=cKDTree(S)
  d,i=tr.query(P,k=8,distance_upper_bound=cap,workers=-1);du=np.where(np.isfinite(d[:,0]),d[:,0],cap).reshape(X.shape)
  dall=np.minimum(du,np.where(np.isfinite(dc),dc,cap).reshape(X.shape))
  L,nl=label(dall>.75*h)
  rand=np.unique(np.concatenate([L[0].ravel(),L[-1].ravel(),L[:,0].ravel(),L[:,-1].ravel(),L[:,:,0].ravel(),L[:,:,-1].ravel()]))
  aussen=np.isin(L,rand[rand>0])
  # die Deckel selbst sind keine Fläche: ihre schmale Zone zählt zu „außen“, wenn sie weit von der Stange liegt
  aussen=aussen|(binary_dilation(aussen,iterations=2)&(du>.75*h))
  far=du>.75*h
  # nah an der Fläche: Normalen-Abstimmung
  ok=np.isfinite(d[:,0]);ik=np.where(np.isfinite(d),i,0);dots=((P[:,None,:]-S[ik])*N[ik]).sum(2);w=np.where(np.isfinite(d),1/(np.nan_to_num(d,posinf=1e3)+.05),0)
  sg=np.sign((dots*w).sum(1)+1e-9).reshape(X.shape)
  return np.where(far,np.where(aussen,du,-du),du*sg).astype(np.float32)
def feld_wolke(G,S,N,box,cap=3.0,glatt=True):
  """Vorzeichen-Abstand eines Punkt-Gitters zur Probenwolke (nur in box). Außerhalb = +cap."""
  X,Y,Z=G;out=np.full(X.shape,cap,np.float32)
  m=(X>=box[0][0])&(X<=box[1][0])&(Y>=box[0][1])&(Y<=box[1][1])&(Z>=box[0][2])&(Z<=box[1][2])
  P=np.stack([X[m],Y[m],Z[m]],1);tr=cKDTree(S)
  d,i=tr.query(P,k=10,distance_upper_bound=cap,workers=-1);ok=np.isfinite(d[:,0])
  sgn=np.ones(len(P));Pk=P[ok];ik=i[ok];dk=d[ok];val=np.isfinite(dk);ikc=np.where(val,ik,0)
  dots=((Pk[:,None,:]-S[ikc])*N[ikc]).sum(2);wts=np.where(val,1/(dk+.05),0)
  sgn[ok]=np.sign((dots*wts).sum(1)+1e-9)
  v=np.where(ok,d[:,0]*sgn,cap);out[m]=v
  # Vorzeichen-Ausreißer (Krümel abseits der Fläche) glätten: Mehrheit der Nachbarn entscheidet, nahe der Fläche bleibt alles
  if not glatt:return out
  from scipy.ndimage import median_filter
  sg=median_filter(np.sign(out),size=5,mode='nearest');out=np.where(np.abs(out)>.35,np.abs(out)*np.where(sg==0,1,sg),out)
  return out

# ---------------- Spitzen-Bibliothek (Sprossen-Enden aus dem Scan) ----------------
def spitzen_bib():
  bib=[]
  for k in (3,2):
    sc=scan(k);Pw,T,V=sc['Pw'],sc['T'],sc['V']
    for tip in sc['tips']:
      dt=geod(Pw,T,tip);E=6.5
      sel=V[(np.linalg.norm(Pw[V]-Pw[tip],axis=1)<E)&(dt[V]<E*2.2)]
      ring=sel[np.linalg.norm(Pw[sel]-Pw[tip],axis=1)>E-1.0]
      if len(ring)<8:continue
      b0=Pw[ring].mean(0);ax=nrm(Pw[tip]-b0);l0=np.linalg.norm(Pw[tip]-b0);r0=np.linalg.norm(Pw[ring]-b0,axis=1).mean()
      # Proben dieses Stücks
      keep=np.zeros(len(Pw),bool);keep[sel]=True
      tri=T[keep[T].all(1)]
      a,b,c=Pw[tri[:,0]],Pw[tri[:,1]],Pw[tri[:,2]];fn=np.cross(b-a,c-a);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
      S=[];N=[]
      for u,v in [(1/3,1/3),(1,0),(0,1),(0,0),(.5,.5),(.5,0),(0,.5),(2/3,1/6),(1/6,2/3),(1/6,1/6)]:S.append(a*u+b*v+c*(1-u-v));N.append(fn)
      S=np.concatenate(S);N=np.concatenate(N)
      # lokaler Rahmen: y = Achse (Basis 0 … Spitze 1), x/z quer in Einheiten des Basisradius
      e1=nrm(np.cross(ax,[0,0,1]) if abs(ax[2])<.9 else np.cross(ax,[1,0,0]));e2=np.cross(ax,e1)
      L=np.stack([(S-b0)@e1/r0,(S-b0)@ax/l0,(S-b0)@e2/r0],1)
      LN=np.stack([N@e1*r0,N@ax*l0,N@e2*r0],1);LN/=np.linalg.norm(LN,axis=1,keepdims=True)
      if l0/r0<5:continue
      Lm=(S-b0)@ax/l0;mt=Lm>.88;rt=np.percentile(np.linalg.norm((S-b0)[mt]-np.outer((S-b0)[mt]@ax,ax),axis=1)/r0,90)
      if rt>.3:continue   # stumpfe Spitzen weglassen – Enden sollen in einem Punkt enden
      # Mittellinie der Spitze (z je Höhe), damit beim Abflachen die Krümmung erhalten bleibt
      yb=np.linspace(0,1,21);cl=[]
      for q in (0,2):
        c=np.array([np.mean(L[(L[:,1]>=a)&(L[:,1]<a+.05),q]) if ((L[:,1]>=a)&(L[:,1]<a+.05)).any() else np.nan for a in yb]);ok_=np.isfinite(c)
        cl.append(np.interp(L[:,1],yb[ok_]+.025,c[ok_]))
      # Spitze gerade richten (die Rotwild-Kronenenden sind gebogen; Schaufelenden laufen gerade in einen Punkt)
      L=L.copy();L[:,0]-=.85*cl[0];L[:,2]-=.85*cl[1]
      bib.append(dict(S=L,N=LN,src=k,lr=l0/r0,cz=np.zeros(len(L))))
  return bib

# ---------------- Schaufel: Umriss (2D) ----------------
def seg2(px,py,ax,ay,bx,by):
  dx,dy=bx-ax,by-ay;h=np.clip(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy),0,1);return np.hypot(px-ax-dx*h,py-ay-dy*h),h

def umriss(p,R):
  """Innerer Umriss (Grund der Einschnitte) als Polygon (s,t); s längs, t nach hinten. Enden-Liste."""
  Lp,Bp,r=p['Lp'],p['Bp'],p['r']
  u=np.linspace(0,1,90)
  wb=lambda u:r+(Bp-r)*sstep(.0,p['bauch'],u)**.9*np.sqrt(np.clip(1-np.clip((u-p['bauch'])/(1.0-p['bauch']+1e-6),0,1)**2.2,0,1))
  rear=np.stack([u*Lp,wb(u)],1)
  wf=lambda u:-r*(1-.25*u)-p['vorn']*Bp*np.sin(np.pi*np.clip(u,0,1))*.12
  front=np.stack([u*Lp,wf(u)*np.sqrt(np.clip(1-u**8,0,1))],1)[::-1]
  neck=np.array([[-r*1.6,r*.95],[-r*1.6,-r*.95]])
  poly=np.concatenate([neck[:1],rear,front,neck[1:]])
  return poly,wb,wf

def poly_sdf(px,py,poly):
  d=np.full(px.shape,1e9);ins=np.zeros(px.shape,bool)
  for k in range(len(poly)):
    a=poly[k-1];b=poly[k];q,_=seg2(px,py,a[0],a[1],b[0],b[1]);d=np.minimum(d,q)
    c=((a[1]>py)!=(b[1]>py))&(px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1]+1e-12)+a[0]);ins^=c
  return np.where(ins,-d,d)

# ---------------- ein Stangen-Modell ----------------
TIER_SRC=[0,1,1,2,3,3,3]
VAR=[0];TRY=[0]
def baue(tier,var,h=None,dbg=False):
  VAR[0]=var
  R=np.random.default_rng(1000*tier+var*7+3+7919*TRY[0])
  P=PLAN(tier,R)
  k=P['src'];sc=scan(k);Pw,T,V,db=sc['Pw'],sc['T'],sc['V'],sc['db']
  M=rotZ(P['rz'])@rotX(P['rx'])
  S=sc['S']@M.T;N=sc['N']@M.T
  tips=sc['tips'];tipP=Pw[tips]@M.T
  meta=dict(tier=tier,var=var,src=k)
  # Basis: Schnittebene am Schädel aus der Rotwild-Rosen-Tabelle (wie im Spiel). Ursprung = Mitte der Ebene,
  # AX = Achse der Rose (aus der Ebene heraus ins Geweih), Ansatz-Richtung = −AX (in den Schädel)
  AX=nrm(M@(-sc['n']));c0=np.zeros(3)
  from scipy.ndimage import uniform_filter1d
  if tier>0:
    order=sorted(range(len(tips)),key=lambda i:tipP[i][1])
    aug_i,mit_i=order[0],order[1];top_i=max(range(len(tips)),key=lambda i:db[tips[i]])
    base=V[np.argmin(np.linalg.norm(Pw[V],axis=1))]
    C,_=mittellinie(Pw,T,V,tips[top_i],base,band=1.0,slack=8)
    C=uniform_filter1d(C@M.T-c0,5,axis=0,mode='nearest')
    arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    mt=tipP[mit_i];jm=np.argmin(np.linalg.norm(C-mt,axis=1)+np.abs(C[:,1]-mt[1])*1.5)
    ja=np.argmin(np.linalg.norm(C-tipP[aug_i],axis=1))
    # Maßstab: Mittelspross-Fuß sitzt bei ~45 % der Stange bis zur Schaufel
    stemT=(P['L']-P['Lp'])/1.06
    augRaw=np.linalg.norm(tipP[aug_i]-C[np.argmin(np.linalg.norm(C-tipP[aug_i],axis=1))])*1.08;mitRaw=np.linalg.norm(tipP[mit_i]-C[jm])*1.05
    sc_=float(np.clip(.5*P['aug']/augRaw+.5*P['mit']/mitRaw,.4,1.4))
    S=S*sc_;tipP=tipP*sc_;C=C*sc_;arc=arc*sc_
    # Stange zwischen Augspross und Mittelspross strecken (Mittelspross sitzt beim Damhirsch höher)
    extra=max(0.,P['mitHoch']*stemT-arc[jm])
    if extra>0:
      u_=nrm(C[jm]-C[ja]);m1=arc[ja]+2.5*sc_;m2=max(arc[jm]-2.5*sc_,m1+1)
      def sg_(X_,a_,b_):ab=b_-a_;t_=np.clip(((X_-a_)@ab)/(ab@ab),0,1);return np.linalg.norm(X_-a_-np.outer(t_,ab),axis=1)
      dC,iC=cKDTree(C).query(S);sa=arc[iC]
      w=sstep(m1,m2,sa)
      w=np.where(sg_(S,C[jm],tipP[mit_i])<2.5*sc_,1.0,w);w=np.where(sg_(S,C[ja],tipP[aug_i])<2.5*sc_,0.0,w)
      S=S+np.outer(w*extra,u_)
      wc=sstep(m1,m2,arc);C=C+np.outer(wc*extra,u_)
      tipP=tipP.copy();tipP[mit_i]=tipP[mit_i]+u_*extra
      for i_ in range(len(tipP)):
        if i_ not in (aug_i,mit_i):tipP[i_]=tipP[i_]+u_*extra
      arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    # Augspross und Mittelspross auf DTRO-Länge bringen: nur längs der Sprosse stauchen/strecken
    def sprosse(tp,j0,ziel):
      b=C[j0];ax=nrm(tp-b);Lc=np.linalg.norm(tp-b);f=float(np.clip(ziel/Lc,.4,1.15))
      a=(S-b)@ax;rad=np.linalg.norm((S-b)-np.outer(a,ax),axis=1)
      # nur Punkte der Sprosse (weg von der Stange, nah an der Sprossen-Achse)
      dC=cKDTree(C).query(S)[0]
      w=sstep(2.2*sc_,4.5*sc_,a)*(rad<a*.9+2.5*sc_)*(dC>1.2*sc_)
      a0=2.2*sc_;an=np.where(a>a0,a0+(a-a0)*f,a)
      S[:]=S+np.outer((an-a)*w,ax)
      return b+ax*(a0+(Lc-a0)*f),ziel
    # Fußpunkte: Stelle der Mittellinie, wo die Sprosse abgeht
    P['aug']=augRaw*sc_;P['mit']=np.linalg.norm(tipP[mit_i]-C[jm])*1.05
    cutA=max(stemT,arc[jm]+P['nachMit0']*sc_);jc=np.searchsorted(arc,cutA);jc=int(min(max(jc,jm+3),len(C)-4))
    Pc=C[jc];tan=nrm(C[min(jc+3,len(C)-1)]-C[max(jc-3,0)])
    pl=(S-Pc)@tan;rad=np.linalg.norm((S-Pc)-np.outer(pl,tan),axis=1)
    m=(np.abs(pl)<.4*sc_)&(rad<4*sc_);r_scan=np.median(rad[m])
    P['dick']=float(np.clip(P['oU']/(2*np.pi)-r_scan,-.3,1.0));r_cut=r_scan+P['dick']
    jl=max(ja+2,int(jm*.55));tl=nrm(C[jl+2]-C[jl-2]);pl2=(S-C[jl])@tl;rad2=np.linalg.norm((S-C[jl])-np.outer(pl2,tl),axis=1)
    r_low=np.median(rad2[(np.abs(pl2)<.4*sc_)&(rad2<4*sc_)])+P['dick']
    oben=(pl>0)&(rad<3.2*r_cut)
    def segd(X_,a_,b_):ab=b_-a_;t_=np.clip(((X_-a_)@ab)/(ab@ab),0,1);return np.linalg.norm(X_-a_-np.outer(t_,ab),axis=1)
    schutz=(segd(S,C[ja],tipP[aug_i])<3.0*sc_)|(segd(S,C[jm],tipP[mit_i])<3.0*sc_)
    UE=float(max(.6,min(2.6*r_cut,arc[-1]-arc[jc]-2.5)))   # Stange läuft so weit in die Schaufel hinein (Überblend-Zone), nie bis ans Ende des Scans
    oben=(pl>UE)&~schutz
    S=S[~oben];N=N[~oben]
    meta.update(aug=round(float(P['aug']),1),mit=round(float(P['mit']),1),stem=round(float(arc[jc]),1),uU=round(float(2*np.pi*r_low),1),oU=round(float(2*np.pi*r_cut),1))
    # Spitzen von Augspross und Mittelspross: der Scan endet dort mit einem Knubbel → letztes Stück abschneiden
    # und eine gerade, spitze Sprossen-Spitze aus dem Scan aufsetzen
    SPITZEN=[];neu=[]
    for ti_,jb_ in ((aug_i,ja),(mit_i,jm)):
      tp_=tipP[ti_];Ltine=np.linalg.norm(tp_-C[jb_]);Lt_=float(np.clip(.32*Ltine,2.0,7.0))
      ring_=np.abs(np.linalg.norm(S-tp_,axis=1)-Lt_)<.35*sc_+.15
      near_=np.linalg.norm(S-tp_,axis=1)<Lt_*1.6
      if ring_.sum()<10:neu.append(tp_);continue
      cc_=S[ring_&near_].mean(0) if (ring_&near_).sum()>=10 else S[ring_].mean(0)
      ta_=nrm(tp_-cc_);rc_=float(np.median(np.linalg.norm((S[ring_]-cc_)-np.outer((S[ring_]-cc_)@ta_,ta_),axis=1)))+max(P['dick'],0)   # + Verdickung der Stange
      weg_=((S-cc_)@ta_>0)&(np.linalg.norm(S-tp_,axis=1)<Lt_*1.35)
      S=S[~weg_];N=N[~weg_]
      LB=BIB[0];Lsp=Lt_*1.05+1.5+max(P['dick'],0);e1_=nrm(np.cross(ta_,[0,0,1.]));e2_=np.cross(ta_,e1_);b0_=cc_-ta_*1.5
      St_=b0_+np.outer(LB['S'][:,1]*Lsp,ta_)+np.outer(LB['S'][:,0]*rc_*1.08,e1_)+np.outer(LB['S'][:,2]*rc_*1.08,e2_)
      Nt_=np.outer(LB['N'][:,1]/Lsp,ta_)+np.outer(LB['N'][:,0]/(rc_*1.08),e1_)+np.outer(LB['N'][:,2]/(rc_*1.08),e2_);Nt_/=np.linalg.norm(Nt_,axis=1,keepdims=True)
      SPITZEN.append((St_,Nt_,b0_,ta_,Lsp,rc_,cc_,tp_,Lt_));neu.append(b0_+ta_*Lsp)
    tipsKeep=neu
  else:
    sc_=P['scale'];S=S*sc_;tipP=tipP*sc_
    tp=tipP[0];Pc=None
    # oberes Ende des Scan-Spießes ist offen/abgeflacht → abschneiden, echte Sprossen-Spitze aus dem Scan aufsetzen
    yc=tp[1]*P['spitzeAb'];mc=np.abs(S[:,1]-yc)<.5;cc=S[mc].mean(0);rc=np.median(np.linalg.norm(S[mc][:,[0,2]]-cc[[0,2]],axis=1))
    mb=np.abs(S[:,1]-(yc-3))<.5;cb=S[mb].mean(0);ta=nrm(cc-cb)
    keepS=S[:,1]<yc;S=S[keepS];N=N[keepS]
    LB=BIB[[i for i,b in enumerate(BIB) if 6<b['lr']<9.5][0]]
    Lt=(tp[1]-yc)*1.9+2.0;e1=nrm(np.cross(ta,[0,0,1]));e2=np.cross(ta,e1);b0=cc-ta*2.0
    St=b0+np.outer(LB['S'][:,1]*Lt,ta)+np.outer(LB['S'][:,0]*rc*1.05,e1)+np.outer(LB['S'][:,2]*rc*1.05,e2)
    Nt=np.outer(LB['N'][:,1]/Lt,ta)+np.outer(LB['N'][:,0]/(rc*1.05),e1)+np.outer(LB['N'][:,2]/(rc*1.05),e2);Nt/=np.linalg.norm(Nt,axis=1,keepdims=True)
    SPITZE=(St,Nt,b0,ta,Lt,rc)
    tp=b0+ta*Lt;tipsKeep=[tp]
    meta.update(aug=0,mit=0,stem=round(float(np.linalg.norm(tp)),1))
    m4=np.abs(S[:,1]-4)<.5
    r_low=np.median(np.linalg.norm(S[m4][:,[0,2]]-S[m4][:,[0,2]].mean(0),axis=1))+P['dick']
    meta.update(uU=round(float(2*np.pi*r_low),1),oU=round(float(2*np.pi*r_low*.8),1))
  from geo import ROSE
  F_=ROSE[k][1];o_=np.array(F_[:3])-np.array(F_[3:6])*F_[6]
  meta.update(rx=P['rx'],rz=P['rz'],scale=sc_,c0=[float(x) for x in c0],o=[float(x) for x in o_])
  # ---------- Schaufel-Rahmen ----------
  pal=None
  if tier>0:
    a=nrm(tan*(1-P['aufr'])+np.array([P['aus'],1,-P['zurueck']])*P['aufr'])
    b0=nrm(np.array([P['bx'],P['by'],-1.0]));b=nrm(b0-a*(b0@a));n=np.cross(a,b)
    SGI=float(np.sign(n@np.array([-1.,0,0]))) or 1.0   # +1: n zeigt nach innen (zur anderen Stange)
    Lp,Bp=P['Lp'],P['Bp'];r=r_cut
    pp=dict(Lp=Lp,Bp=Bp,r=r,bauch=P['bauch'],vorn=P['vorn'])
    poly,wb,wf=umriss(pp,R)
    # Enden (am Hinterrand und oben), Daumen vorn
    ends=[];nE=P['nE']
    us=np.linspace(P['e0'],1.0,nE+1)  # +1 = Schaufelspitze oben
    us=us+np.r_[(R.random(nE)-.5)*.6/(nE+1),0]
    for j,u in enumerate(us):
      top=j==nE
      # Austritt: am inneren Umriss, Richtung: Rand-Normale, nach oben geneigt
      s0=u*Lp;t0=wb(min(u,.995))
      du=.01;tn=np.array([Lp*du,wb(min(u+du,.999))-wb(max(u-du,0))])
      out=nrm(np.array([tn[1],-tn[0]]))*-1
      if out[1]<0:out=-out
      ang=np.arctan2(out[0],out[1])*(1-P['hoch'])+P['hoch']*np.pi/2*.85
      if top:ang=np.pi/2*.92;t0=wb(.985)*.5
      d2=np.array([np.sin(ang),np.cos(ang)])
      le=P['eLen'][0]+(P['eLen'][1]-P['eLen'][0])*sstep(P['e0'],1,u)*(.75+.5*R.random())
      if top:le*=.7
      le=max(le,P['eLen'][0]*.9)
      ends.append(dict(s=s0-d2[0]*P['einB'],t=t0-d2[1]*P['einB'],d=d2,L=le+P['einB'],rb=P['eRad']*(1.05 if top else 1)*(.85+.3*R.random()),lib=int(R.integers(0,99))))
    th=None
    if P['thumb']>0:
      u=P['tu'];s0=u*Lp;t0=wf(u);ang=-np.pi/2*.55;d2=np.array([np.sin(-ang)*0+.62,-.78]);d2=nrm(d2)
      th=dict(s=s0-d2[0]*1.2,t=t0-d2[1]*1.2,d=d2,L=P['thumb']*1.3+2.2,rb=P['eRad']*.6,lib=int(R.integers(0,99)),flach=.8)
    pal=dict(Pc=Pc,a=a,b=b,n=n,Lp=Lp,Bp=Bp,r=r,poly=poly,ends=ends,th=th,P=P)
    meta.update(Lp=round(float(Lp),1),Bp=round(float(Bp),1),E=nE,thumb=round(float(P['thumb']),1) if th else 0)
  # ---------- Gitter ----------
  h=h or P['h']
  pts=[S]
  if pal:
    for s in (-3*pal['r'],pal['Lp']+P['eLen'][1]+2):
      for t in (-pal['r']-P['thumb']-3,pal['Bp']+P['eLen'][1]+3):
        for w in (-6-P['mulde']*pal['Bp']*1.3,6+P['mulde']*pal['Bp']*1.3):pts.append((pal['Pc']+pal['a']*s+pal['b']*t+pal['n']*w)[None])
  if tier==0:pts.append(SPITZE[0])
  else:
    for q_ in SPITZEN:pts.append(q_[0])
  allp=np.concatenate(pts);lo=allp.min(0)-2;hi=allp.max(0)+2
  rr_=P['roseC']/(2*np.pi) if 'roseC' in P else P['rose']
  lo=np.minimum(lo,-(rr_+2.5));hi=np.maximum(hi,rr_+2.5)
  nx,ny,nz=[int(np.ceil((hi[i]-lo[i])/h))+1 for i in range(3)]
  xs=lo[0]+np.arange(nx)*h;ys=lo[1]+np.arange(ny)*h;zs=lo[2]+np.arange(nz)*h
  Gx,Gy,Gz=np.meshgrid(xs,ys,zs,indexing='ij')
  t0_=time.time()
  # Scan-Stück
  bx=(S.min(0)-1,S.max(0)+1)
  # offene Stellen der Scan-Stange zudeckeln: unten (Schnitt am Schädel), oben (Übergang zur Schaufel), Sprossen-Spitzen
  caps=[(np.zeros(3),-AX,4.5*sc_+1.0)]
  if tier>0:
    caps.append((Pc+tan*UE,tan,r_cut*2.2+.5))
    for St_,Nt_,b0_,ta_,Lsp,rc_,cc_,tp_,Lt_ in SPITZEN:caps.append((cc_,ta_,rc_*1.8+.3))
  else:caps.append((cc,np.array([0,1.,0]),rc*2.2+.5))
  F=feld_flut((Gx,Gy,Gz),S,N,h,caps)
  if P['dick']:F=F-P['dick']
  # offenes Schnittende: Zylinder über dem Schnitt aufräumen
  if pal:
    Q=np.stack([Gx,Gy,Gz],-1)-pal['Pc'];ax_=Q@tan;rq=np.linalg.norm(Q-ax_[...,None]*tan,axis=-1)
    F=np.where((rq<pal['r']+3.0)&(ax_>UE-.2),np.maximum(F,ax_-UE),F)
    RQ=rq
  if tier==0:
    St,Nt,b0,ta,Lt,rc=SPITZE
    Q=np.stack([Gx,Gy,Gz],-1)
    F=np.where((Gy>yc-.05),np.maximum(F,yc-Gy),F)
    fs=feld_wolke((Gx,Gy,Gz),St,Nt,(St.min(0)-1,St.max(0)+1),cap=2.5)
    axq=(Q-b0)@ta;rqq=np.linalg.norm((Q-b0)-axq[...,None]*ta,axis=-1)
    fs=np.where((axq<.3*Lt)&(rqq<rc*2.5),np.maximum(fs,-axq),fs)
    F=smin(F,fs,.9)
  if tier>0:
    Q=np.stack([Gx,Gy,Gz],-1)
    for St_,Nt_,b0_,ta_,Lsp,rc_,cc_,tp_,Lt_ in SPITZEN:
      axc=(Q-cc_)@ta_;rqc=np.linalg.norm((Q-cc_)-axc[...,None]*ta_,axis=-1)
      F=np.where((axc>-.1)&(axc<Lt_*1.4)&(rqc<rc_*1.6+.4)&(np.linalg.norm(Q-tp_,axis=-1)<Lt_*1.25),np.maximum(F,axc),F)
      fs=feld_wolke((Gx,Gy,Gz),St_,Nt_,(St_.min(0)-1,St_.max(0)+1),cap=2.5,glatt=False)
      axq=(Q-b0_)@ta_;rqq=np.linalg.norm((Q-b0_)-axq[...,None]*ta_,axis=-1)
      fs=np.where((axq<.3*Lsp)&(rqq<rc_*2.5),np.maximum(fs,-axq),fs)
      F=smin(F,fs-.08,.7)
  stemF=F.copy()
  # ---------- Schaufelplatte ----------
  if pal:
    Q=np.stack([Gx,Gy,Gz],-1)-pal['Pc'];s=Q@pal['a'];t=Q@pal['b'];w=Q@pal['n']
    Lp,Bp,r=pal['Lp'],pal['Bp'],pal['r']
    u=np.clip(s/Lp,-.3,1.2)
    t_=t-P['zurB']*Lp*np.clip(u,0,1)**2           # Schaufel schwingt nach hinten
    sel=(s>-3*r)&(s<Lp+P['eLen'][1]+3)&(np.abs(w)<7+P['mulde']*Bp*1.3)
    # 2D-Umriss auf feinem Raster vorrechnen
    hs=.2;S2=np.arange(-3*r,Lp+P['eLen'][1]+4,hs);T2=np.arange(-r-P['thumb']-4,Bp+P['eLen'][1]+5,hs)
    SS,TT=np.meshgrid(S2,T2,indexing='ij');D2=poly_sdf(SS,TT,pal['poly'])
    from scipy.ndimage import map_coordinates
    def at(A,s_,t_):return map_coordinates(A,[(s_-S2[0])/hs,(t_-T2[0])/hs],order=1,mode='nearest')
    d2=np.full(s.shape,50.0);d2[sel]=at(D2,s[sel],t_[sel])
    e=np.maximum(0,-d2)
    # Wölbung (Mitte gewölbt, Ränder zurück), Längskrümmung, leichte Verdrehung
    uu=np.clip(s/Lp,0,1);tt=t_/Bp
    # Mulde: die ganze Schaufel ist wie eine Schale gewölbt – alle Ränder biegen zur Innenseite (zum anderen Geweih)
    W0=lambda uu,tt:(SGI*P['mulde']*Bp*(((uu-.55)/.5)**2*.6+((tt-.45)/.6)**2)+P['twist']*uu*tt*Bp)*sstep(-.05,.25,uu)
    w0=W0(uu,tt)
    hpl=P['hRand']+(P['hMitte']-P['hRand'])*sstep(0,3.0,e)
    ridge=r*.55*np.exp(-((t_+r*.2)**2)/(2*(r*1.1)**2))*(1-sstep(.45,.95,uu))
    hh=np.maximum(hpl+ridge,.3)
    hh=np.where(s<.25*Lp,hh+(r-hh)*(1-sstep(0,.25*Lp,s))*np.exp(-(t_**2)/(2*(r*1.3)**2)),hh)
    hh=np.maximum(hh,(r*.98)*(1-sstep(-.2*Lp,.18*Lp,s)))
    rr=np.minimum(np.minimum(hh*.98,.5+ (r-.5)*(1-sstep(0,.2*Lp,s))),hh*.98)
    qx=d2+rr;qy=np.abs(w-w0)-(hh-rr)
    pf=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rr
    pf=np.where(sel,pf,10.0)
    # ---------- Enden aus Scan-Spitzen ----------
    bib=BIB
    def ende(E,flach):
      L=bib[E['lib']%len(bib)]
      d=E['d'];axis=nrm(pal['a']*d[0]+pal['b']*d[1]);side=nrm(np.cross(pal['n'],axis))
      # Lage der Basis (auf der gewölbten Platte)
      uu0=np.clip(E['s']/Lp,0,1);tt0=E['t']/Bp
      wE=W0(uu0,tt0)
      # Ende folgt der Krümmung der Fläche (Steigung in Richtung des Endes)
      st_=1.0;dw=(W0(np.clip((E['s']+d[0]*st_)/Lp,0,1.2),(E['t']+d[1]*st_)/Bp)-wE)/st_
      axis=nrm(axis+pal['n']*float(np.clip(dw,-.8,.8)));side=nrm(np.cross(pal['n'],axis))
      base=pal['Pc']+pal['a']*E['s']+pal['b']*(E['t']+P['zurB']*Lp*uu0**2)+pal['n']*wE
      dl=P['rund'];W=E['rb'];Hn=E['rb']*E.get('flach',flach);Ll=E['L']
      # zur Spitze hin weniger abgeflacht (runder Querschnitt) → die Spitze endet sauber in einem Punkt
      flv=E.get('flach',flach);Hy=W*flv
      Sx=base+np.outer(L['S'][:,1]*Ll,axis)+np.outer(L['S'][:,0]*W,side)+(L['cz']*W+(L['S'][:,2]-L['cz'])*Hy)[:,None]*pal['n'][None]
      # Normalen: inverse Transponierte
      Nx=np.outer(L['N'][:,1]/Ll,axis)+np.outer(L['N'][:,0]/W,side)+(L['N'][:,2]/Hy)[:,None]*pal['n'][None];Nx/=np.linalg.norm(Nx,axis=1,keepdims=True)
      bxE=(Sx.min(0)-1,Sx.max(0)+1)
      f=feld_wolke((Gx,Gy,Gz),Sx,Nx,bxE,cap=2.5,glatt=False)
      # offene Basis: unterhalb der Basis (in der Platte) aufräumen
      Q=np.stack([Gx,Gy,Gz],-1)-base;ax_=Q@axis;rq=np.linalg.norm(Q-ax_[...,None]*axis,axis=-1)
      f=np.where((ax_<.25*Ll)&(rq<W*2.2),np.maximum(f,-ax_+.0),f)
      return f-dl,base,axis,Ll+dl
    EF=np.full(F.shape,9.0,np.float32);tipinfo=[]
    for E in pal['ends']+([pal['th']] if pal['th'] else []):
      # Enden dürfen sich außerhalb der Platte nicht berühren (sonst entsteht ein Ring/Tunnel) → notfalls kürzen
      frei=False
      for _k in range(5):
        f,base,axis,Ll=ende(E,P['flach'])
        if not ((f<.4)&(EF<.4)&(pf>.1)).any():frei=True;break
        E['L']=E['L']*.8
      if not frei:E['weg']=True;continue   # berührt ein Nachbar-Ende auch gekürzt noch → weglassen
      EF=np.minimum(EF,f);tipinfo.append((base,axis,Ll))
    meta['E']=int(sum(1 for E in pal['ends'][:-1] if not E.get('weg')))
    palm=smin(pf,EF,P['kEnd'])
    # Einschnitte zwischen den Enden: runde Kerben bis unter den inneren Rand
    for j in range(len(pal['ends'])-1):
      A,B=pal['ends'][j],pal['ends'][j+1];sm_=(A['s']+B['s'])/2+(A['d'][0]+B['d'][0])*P['einB']/2;tm_=(A['t']+B['t'])/2+(A['d'][1]+B['d'][1])*P['einB']/2
      dd=nrm((A['d']+B['d'])/2)
      c0_=np.array([sm_,tm_])-dd*P['kerbe'];c1_=c0_+dd*(P['kerbe']+P['einB']+.8)   # nur bis knapp über den Rand, die Enden selbst bleiben heil
      dk,_=seg2(s,t_,c0_[0],c0_[1],c1_[0],c1_[1]);abst=np.hypot(A['s']-B['s'],A['t']-B['t']);kr=min(P['kerbR'],.24*abst)
      notch=np.where(sel,dk-kr,10.0)
      palm=smax(palm,-notch,.55)
    # Übergang Stange → Schaufel: auf der Achse beide Felder ineinander überblenden (kein Wulst, keine Stufe)
    wv=sstep(-pal['r']*1.0,UE*.8,s)
    morph=stemF*(1-wv)+palm*wv
    F=np.where(RQ<pal['r']*4.0,np.minimum(morph,np.where(s<-pal['r']*1.0,stemF,morph)),smin(stemF,palm,.5))
    import os
    if os.environ.get('NURSTAMM'):F=stemF
    palmD=pf
  # ---------- Rose ----------
  E1=nrm(np.cross(AX,[0,0,1.]));E2=np.cross(AX,E1)
  Gh=Gx*AX[0]+Gy*AX[1]+Gz*AX[2];G1=Gx*E1[0]+Gy*E1[1]+Gz*E1[2];G2=Gx*E2[0]+Gy*E2[1]+Gz*E2[2]
  rq=np.hypot(G1,G2);ang=np.arctan2(G2,G1)
  if 'roseC' in P:P['rose']=min(max(P['roseC']/(2*np.pi)-P['roseT']*1.05,r_low*1.02),r_low+P['roseT']*.6)
  rng_=np.random.default_rng(tier*11+var)
  ph=rng_.random(4)*6.28
  perl=1+.38*P['perl']*(.5*np.sin(ang*13+ph[0])+.3*np.sin(ang*7+ph[1]+Gh*.8)+.2*np.sin(ang*23+ph[2]))
  RT=P['roseT']*perl
  ro=np.hypot(rq-P['rose'],(Gh-P['roseY'])*P['roseFlach'])-RT
  F=smin(F,ro,.35)
  if P.get('knolle'):   # Spießer: kräftige Knolle über der Rose
    rk=r_low*P['knolle'];kn=np.hypot(rq/rk,(Gh-1.4)/(2.3))-1;kn=kn*min(rk,2.3)
    F=smin(F,kn,1.6)
  # Perlung an der Stange unten
  if P['perl']>0:
    bump=(np.sin(Gx*3.1+Gz*1.7)*np.sin(Gy*2.3+Gx*1.1)*np.sin(Gz*2.9-Gy*1.3))
    F=F-P['perl']*.07*bump*(1-sstep(3,14,Gh))*sstep(1.2,.2,np.abs(F))
  # Boden (Rosenboden, Richtung Schädel)
  F=np.maximum(F,-Gh)
  F=gaussian_filter(F,.6)
  # kleine Tunnel (Löcher quer durch das Material) schließen: in allen Schnitten eingeschlossene Lücken füllen
  from scipy.ndimage import binary_fill_holes,label as lab_
  for _ in range(3):
    I_=F<0;n_=0
    for ax_ in range(3):
      for k_ in range(I_.shape[ax_]):
        sl=np.take(I_,k_,axis=ax_)
        if not sl.any():continue
        hh_=binary_fill_holes(sl)&~sl
        if hh_.any():
          L_,nl=lab_(hh_);sz=np.bincount(L_.ravel())
          for q_ in range(1,nl+1):
            if sz[q_]<=200:
              idx_=[slice(None)]*3;idx_[ax_]=k_;sub=F[tuple(idx_)];sub[L_==q_]=-.05;n_+=1
    if n_==0:break
    meta['tunnel']=meta.get('tunnel',0)+n_
  t1_=time.time()
  v,f,nn,_=marching_cubes(F,0,spacing=(h,h,h))
  v=v+lo
  # nur das größte zusammenhängende Teil behalten (keine losen Krümel)
  from scipy.sparse import coo_matrix
  from scipy.sparse.csgraph import connected_components
  e_=np.concatenate([f[:,[0,1]],f[:,[1,2]]]);nc,lab=connected_components(coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),shape=(len(v),len(v))),directed=False)
  if nc>1:
    big=np.argmax(np.bincount(lab[f[:,0]]));keepF=lab[f[:,0]]==big;used=np.unique(f[keepF]);remap=-np.ones(len(v),int);remap[used]=np.arange(len(used))
    meta['kruemel']=int(nc-1);f=remap[f[keepF]];v=v[used];nn=nn[used]
  # vereinfachen (gleichmäßig gekrümmte Flächen brauchen weniger Dreiecke)
  if P.get('ziel',1)<1:
    from qem import vereinfache
    t2_=time.time();n0=len(f);v,f,_=vereinfache(v,f,int(len(f)*P['ziel']),maxfehler=(h*.06)**2*4)
    meta['vereinfacht']=[n0,len(f)];
    if dbg:print(f'    vereinfacht {n0} → {len(f)} Dreiecke in {time.time()-t2_:.0f}s',flush=True)
  # Normalen nach außen? (Gradient zeigt zu größeren Werten = außen)
  gF=np.stack(np.gradient(F,h),-1)
  from scipy.ndimage import map_coordinates
  idx=((v-lo)/h).T
  g=np.stack([map_coordinates(gF[...,i],idx,order=1) for i in range(3)],1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-12
  fn_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);cen=(g[f[:,0]]+g[f[:,1]]+g[f[:,2]])
  if (fn_*cen).sum()<0:f=f[:,[0,2,1]]
  e_=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);meta['euler']=int(len(v)-len(np.unique(e_,axis=0))+len(f))
  # Volumen (für Gewicht)
  vol=float((F<0).sum()*h**3)
  # ---------- Helligkeit (Spitzen, Schaufelrand) ----------
  hell=np.zeros(len(v))
  for tp in tipsKeep:
    L0=12.0 if tier>0 else meta['stem']*.6
    hell=np.maximum(hell,sstep(L0*.55,0,np.linalg.norm(v-tp,axis=1)))
  if tier==0:hell=np.maximum(hell,sstep(meta['stem']*.55,meta['stem']*1.05,v[:,1]))
  if pal:
    Q=v-pal['Pc'];s=Q@pal['a'];t=Q@pal['b']
    tq=t-P['zurB']*pal['Lp']*np.clip(s/pal['Lp'],0,1)**2
    d2v=map_coordinates(D2,[(s-S2[0])/hs,(tq-T2[0])/hs],order=1,mode='nearest')
    rim=sstep(1.8,-.3,-d2v)*sstep(.2*pal['Lp'],.5*pal['Lp'],s)
    hell=np.maximum(hell,rim*.7)
    for base,axis,Ll in tipinfo:
      par=(v-base)@axis/Ll;dist=np.linalg.norm((v-base)-np.outer((v-base)@axis,axis),axis=1)
      hell=np.maximum(hell,sstep(.35,.95,par)*(dist<Ll*.9))
  # Ansatz (Rosenboden-Mitte, Richtung in den Schädel)
  meta.update(ansatz=dict(pos=[0,0,0],dir=[round(float(-x),4) for x in AX]),rose=round(float(2*np.pi*(P['rose']+P['roseT']*1.05)),1),vol=round(vol,1))
  # Stangenlänge (außen gemessen): Stamm + Schaufel
  meta['L']=round(float(meta['stem']*1.06+(meta.get('Lp',0))),1) if tier>0 else round(float(meta['stem']*1.05),1)
  if dbg:print(f'  Stufe {tier}/{var}: Euler {meta["euler"]} Gitter {nx}x{ny}x{nz} h={h} Feld {t1_-t0_:.1f}s, {len(v)} Punkte, {len(f)} Dreiecke',{k:meta[k] for k in ('L','aug','mit','Lp','Bp','uU','oU','rose','vol') if k in meta},flush=True)
  return v.astype(np.float32),g.astype(np.float32),f.astype(np.int32),np.clip(hell,0,1).astype(np.float32),meta

# ---------------- Pläne je Stufe (Maße angelehnt an DTRO-Bereiche) ----------------
# Bereiche aus DTRO.RANGE (js/damwild_trophaeen.js): L, aug, mit, Lp, Bp, Rose, uU, oU
RANGE=[None,
 dict(L=(30,40),aug=(6,10),mit=(3,7),Lp=(10,14),Bp=(4,6),rose=(11,13),uU=(7.5,8.5),oU=(6.5,7.5),ends=(2,3),thumb=(0,0)),
 dict(L=(45,52),aug=(9,12),mit=(7,10),Lp=(24,29),Bp=(8,10),rose=(14,16),uU=(9,10),oU=(8,9),ends=(3,5),thumb=(1,2)),
 dict(L=(52,58),aug=(11,14),mit=(9,12),Lp=(29,33),Bp=(10,12.5),rose=(16,18),uU=(10,11),oU=(9,10),ends=(4,6),thumb=(1.5,3)),
 dict(L=(58,63),aug=(13,16),mit=(10,13),Lp=(33,37),Bp=(12.5,14.5),rose=(18,19.5),uU=(11,12),oU=(10,11),ends=(5,8),thumb=(2.5,4)),
 dict(L=(63,68),aug=(15,18),mit=(11,14),Lp=(37,41),Bp=(14.5,16.5),rose=(19.5,21),uU=(12,13),oU=(11,12),ends=(6,9),thumb=(3,4.5)),
 dict(L=(68,75),aug=(17,21),mit=(12,15),Lp=(41,46),Bp=(16.5,20),rose=(21,23.5),uU=(13,14.5),oU=(12,13.5),ends=(8,12),thumb=(3.5,5.5))]
def PLAN(tier,R):
  j=lambda a,b:a+(b-a)*R.random()
  if tier==0:   # Spießer: Rotwild-Spieß, dicke Rosen/Knollen
    return dict(src=0,scale=j(.7,.95),rx=j(.42,.6),rz=j(.15,.28),basehub=.15,dick=.12,roseC=j(11,13),roseT=j(.55,.68),roseY=.7,roseFlach=.8,perl=.9,h=.17,ziel=.45,knolle=j(1.25,1.45),spitzeAb=j(.84,.9))
  G=RANGE[tier];q=R.random();pk=lambda k:j(*G[k])*.35+(G[k][0]+(G[k][1]-G[k][0])*q)*.65
  P=dict(src=[[0],[1],[1,2],[2,1],[3,2],[3,2,3],[3]][tier][VAR[0]%[1,1,2,2,2,3,1][tier]],L=pk('L'),aug=pk('aug'),mit=pk('mit'),Lp=pk('Lp'),Bp=pk('Bp'),roseC=pk('rose'),oU=pk('oU'),
    nE=int(round(j(G['ends'][0]-.4,G['ends'][1]+.4))),thumb=pk('thumb'),mitAnteil=j(.42,.5),mitHoch=j(.36,.44),nachMit0=j(5,7),
    h=[0,.2,.25,.27,.29,.31,.33][tier],roseT=[0,.72,.82,.88,.95,1.02,1.1][tier],perl=[0,.55,.6,.65,.7,.75,.8][tier])
  P['nE']=int(np.clip(P['nE'],*G['ends']))
  P['eLen']=[(1.8,3.0),(1.8,3.0),(2.8,4.8),(3.2,5.6),(3.6,6.4),(3.9,7.0),(4.2,7.8)][tier]
  P.update(rx=j(.5,.62),rz=j(.3,.42),basehub=.1,roseY=.8,roseFlach=1.0,
    aufr=j(.25,.4),aus=j(.15,.3),zurueck=j(.05,.2),bx=j(1.0,1.35),by=j(.0,.12),
    bauch=j(.6,.72),vorn=j(.5,1.2),e0=j(.32,.42) if tier>1 else .55,hoch=j(.15,.3),einB=1.6 if tier>1 else 1.0,eRad=j(1.8,2.2)*(.75+.06*tier) if tier>1 else 1.05,rund=0.16,
    flach=j(.5,.62),kEnd=.9 if tier>1 else .6,kHals=1.4 if tier>1 else .9,kerbe=j(2.0,3.0) if tier>1 else .8,kerbR=j(.8,1.05)*(.8+.05*tier) if tier>1 else .5,
    cup=0,bend=0,curl=0,mulde=j(.22,.28),twist=j(.0,.04),zurB=j(.05,.12),
    hRand=.36 if tier>1 else .34,ziel=.38,hMitte=[0,.55,.58,.62,.66,.7,.75][tier],tu=j(.13,.22))
  return P

BIB=None
if __name__=='__main__':
  out=sys.argv[1] if len(sys.argv)>1 else 'damhirsch_schaufeln.bin'
  nur=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(7))
  NVAR=int(sys.argv[3]) if len(sys.argv)>3 else 3
  BIB=spitzen_bib();print('Spitzen-Bibliothek:',len(BIB),[round(b['lr'],1) for b in BIB])
  stuecke=[]
  for tier in nur:
    for var in range(NVAR if tier>1 else 2):
      for TRY[0] in range(4):
        v,g,f,hl,meta=baue(tier,var,dbg=True)
        if meta['euler']==2:break
        print('    Tunnel gefunden – neuer Versuch mit anderem Zufall',flush=True)
      TRY[0]=0;stuecke.append((v,g,f,hl,meta))
  # Datei: 'TDS1' + json-Länge + json + je Stück: pos Int16 (0,01 cm), nrm Int8, hell Uint8, idx Uint16/Uint32
  heads=[];blobs=[]
  for v,g,f,hl,meta in stuecke:
    nv=len(v);big=nv>65535
    b=(np.round(v*100).astype(np.int16).tobytes()+np.round(g*127).astype(np.int8).tobytes()+np.round(hl*255).astype(np.uint8).tobytes())
    pad=(4-len(b)%4)%4;b+=b'\0'*pad
    b+=f.astype(np.uint32 if big else np.uint16).tobytes();pad=(4-len(b)%4)%4;b+=b'\0'*pad
    meta=dict(meta,nv=nv,nt=len(f),big=big,bytes=len(b));heads.append(meta);blobs.append(b)
  js=json.dumps(heads,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
  raw=b'TDS1'+struct.pack('<I',len(js))+js+b''.join(blobs)
  open(out,'wb').write(gzip.compress(raw,9))
  print('geschrieben',out,len(raw)//1024,'KB roh,',len(gzip.compress(raw,9))//1024,'KB gzip')
