# Hirsch-Stufen (3. Fassung): wegfallende Enden werden mit einem Stück Stange herausgeschnitten (Rest rutscht nach,
# gleiche Textur, keine Löcher); zusätzliche Enden sind Kopien echter Sprossen (Eisspross gespiegelt, Kronenenden gedreht).
import numpy as np,pickle,struct,sys
from scipy.spatial import cKDTree
from scipy.ndimage import median_filter,uniform_filter1d
d=np.load('skel_in.npz');Pw0=d['Pw'];T0=d['T'];wi0=d['wi'];U0=d['U'];nW0=len(Pw0)
O=pickle.load(open('teile.pkl','rb'));SP=pickle.load(open('spitzen.pkl','rb'))
ROLLE=[{4:'aug',5:'eis',3:'mittel',2:'krone_tief',1:'krone'},{5:'aug',4:'mittel',3:'krone_tief',1:'krone',2:'krone_kind'}]
def sm(r,a=5,b=3):return uniform_filter1d(median_filter(r,a),b) if len(r)>a else r
def rotY(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rodr(a,b):
  a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=float(a@b)
  if np.linalg.norm(v)<1e-9:return np.eye(3)
  K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def axrot(ax,th):ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(th)*K+(1-np.cos(th))*K@K
class Curve:
  def __init__(s,C,r):
    s.C=C;s.r=r;s.s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];s.L=s.s[-1];T=np.gradient(C,axis=0);s.T=T/np.linalg.norm(T,axis=1,keepdims=True);s.tree=cKDTree(C)
  def at(s,x):x=np.clip(x,0,s.L);return np.stack([np.interp(x,s.s,s.C[:,k]) for k in range(3)],-1)
  def tan(s,x):x=np.clip(x,0,s.L);t=np.stack([np.interp(x,s.s,s.T[:,k]) for k in range(3)],-1);return t/np.linalg.norm(t,axis=-1,keepdims=True)
  def rad(s,x):return np.interp(np.clip(x,0,s.L),s.s,s.r)
  def param(s,P):_,k=s.tree.query(P);k=np.asarray(k);return np.clip(s.s[k]+((P-s.C[k])*s.T[k]).sum(-1),0,s.L)
# ---------- Seiten vorbereiten ----------
SIDE=[]
for side in range(2):
  o=O[side];lab=o['lab'].copy();allv=o['allv'];info=SP[side][3]
  par={i:(f['parent'] or 0) for i,f in enumerate(info) if i>0}
  for i in sorted(par,key=lambda i:par[i]):
    pa=par[i];Cp=o['cls'][pa];rp=sm(o['rss'][pa]) if pa else sm(o['rss'][0],7,5);tp=cKDTree(Cp);nP=len(Cp)
    z=allv[lab[allv]==i]
    _,kk=tp.query(Pw0[z]);kk=np.asarray(kk);c=Cp[kk];tg=Cp[np.minimum(kk+1,nP-1)]-Cp[np.maximum(kk-1,0)];tg/=np.maximum(np.linalg.norm(tg,axis=1,keepdims=True),1e-6)
    off=Pw0[z]-c;off-=(off*tg).sum(1,keepdims=True)*tg;inside=np.linalg.norm(off,axis=1)<rp[kk]*1.3
    _,kt=cKDTree(o['cls'][i]).query(Pw0[z]);inside&=np.asarray(kt)<6;lab[z[inside]]=pa
  B=Curve(o['cls'][0],sm(o['rss'][0],7,5))
  tines={}
  for i in par:
    car=B if par[i]==0 else Curve(o['cls'][par[i]],sm(o['rss'][par[i]]))
    tines[i]=dict(par=par[i],sb=float(car.param(o['cls'][i][0][None])[0]),rt=float(np.median(o['rss'][i][:4])),car=car)
  C0=B.C;t0=B.T[min(3,len(C0)-1)]
  near=allv[np.linalg.norm(Pw0[allv]-C0[0],axis=1)<5];base=C0[0]+t0*min(0,((Pw0[near]-C0[0])@t0).min())
  SIDE.append(dict(lab=lab,allv=allv,B=B,tines=tines,par=par,base=base,o=o))
  print('Seite',side,'Stange',round(B.L,1),{ROLLE[side].get(i,i):round(t['sb'],1) for i,t in tines.items()})
def cutsFor(S,weg,carrierPar):
  cuts=[]
  for i in weg:
    t=S['tines'][i]
    if t['par']!=carrierPar:continue
    rt=max(t['rt'],1.0);a,b=t['sb']-(1.4*rt+1.2),t['sb']+(3.6*rt+2.0)
    if carrierPar==0 and t['sb']<1.0:a=0.0   # Augspross sitzt an der Rose: Schnitt ab der Rose (nur Spießer)
    elif carrierPar==0:a=max(a,3.5)          # die Rose selbst bleibt
    cuts.append([max(a,0),min(b,t['car'].L-1.0)])
  # nie in den Fuß einer bleibenden Sprosse (gleicher Träger) schneiden
  keepT=[t for i,t in S['tines'].items() if t['par']==carrierPar and i not in weg]
  for c in cuts:
    for t in keepT:
      lo=t['sb']-(1.4*max(t['rt'],1)+1.8);hi=t['sb']+(2.2*max(t['rt'],1)+1.5)
      if c[0]<t['sb']<c[1]:continue
      if t['sb']>=c[1] and c[1]>lo:c[1]=max(c[0]+.5,lo)
      if t['sb']<=c[0] and c[0]<hi and t['sb']>1.0:c[0]=min(c[1]-.5,hi)
  cuts.sort();m=[]
  for c in cuts:
    if m and c[0]<=m[-1][1]:m[-1][1]=max(m[-1][1],c[1])
    else:m.append(c)
  return m
# ---------- Kopien (zusätzliche Enden) ----------
def tineTris(side,i):
  S=SIDE[side];lab=S['lab'];tl=lab[wi0[T0]];m=(tl==i).sum(1)>=2;return np.where(m)[0]
COP=[]  # dict(id,side,tris(unverschweißt neu),wnodes,base positions)
extraP=[];extraU=[];extraT=[];extraW=[];extraSide=[]
def addCopy(cid,dst,src,i,mode,ds=0,th=0,scale=1.0):
  S=SIDE[src];D=SIDE[dst];tri=tineTris(src,i)
  # nur der Körper der Sprosse: Dreiecke nahe der Stange weglassen (saubere runde Kante am Fuß)
  Bq=S['B'];pw=Pw0[wi0[T0[tri]]].reshape(-1,3);xq=Bq.param(pw);cq=Bq.at(xq);tq=Bq.tan(xq);oq=pw-cq;oq-=(oq*tq).sum(1,keepdims=True)*tq
  dq=np.linalg.norm(oq,axis=1).reshape(-1,3);rsb=Bq.rad(np.array([S['tines'][i]['sb']]))[0]
  tri=tri[(dq>1.55*rsb).all(1)];tv=np.unique(T0[tri])   # unverschweißte Punkte
  nwv=np.unique(wi0[tv]);wmap={w:nW0+len(extraW)+k for k,w in enumerate(nwv)}
  P=Pw0[nwv].copy();Bs=S['B'];sb=S['tines'][i]['sb'];c0=Bs.at(np.array([sb]))[0];T_s=Bs.tan(np.array([sb]))[0]
  o=P-c0
  if mode=='mirror':
    def frame(Bc,x):
      T=Bc.tan(np.array([x]))[0];up=np.array([0,0,1.]);N=up-(up@T)*T;N/=np.linalg.norm(N);return T,N,np.cross(T,N)
    T1,N1,B1=frame(Bs,sb);sbd=sb+ds;T2,N2,B2=frame(D['B'],sbd);c2=D['B'].at(np.array([sbd]))[0]
    a=o@T1;b=o@N1;c=o@B1;P2=c2+np.outer(a,T2)+np.outer(b,N2)-np.outer(c,B2);Td=T2;cd=c2
  else:
    sbd=sb+ds;cd=D['B'].at(np.array([sbd]))[0];Td=D['B'].tan(np.array([sbd]))[0]
    R=rodr(T_s,Td)@axrot(T_s,th);P2=cd+(o*scale)@R.T
  # versenken: Fuß der Kopie unter die Oberfläche der Stange
  rr=D['B'].rad(np.array([sbd]))[0];off=P2-cd;off-=np.outer(off@Td,Td);dist=np.linalg.norm(off,axis=1);dbase=np.percentile(dist,2)
  dirm=(P2.mean(0)-cd);dirm-=(dirm@Td)*Td;dirm/=np.linalg.norm(dirm);P2-=dirm*max(0,dbase-0.72*rr)
  for k,w in enumerate(nwv):extraW.append(w);extraP.append(P2[k]);extraSide.append(dst)
  # unverschweißte Kopien
  umap={}
  for u in tv:umap[u]=len(wi0)+len(extraU);extraU.append(u)
  t=np.vectorize(umap.get)(T0[tri]);
  if mode=='mirror':t=t[:,[0,2,1]]
  extraT.append(t);COP.append(dict(id=cid,side=dst,src=(src,i),sb=sbd,w=np.array([wmap[w] for w in nwv]),cd=cd,tri=tri))
SB0=SIDE[0]['tines']
addCopy('eisL',1,0,5,'mirror')                                     # Vierzehner: Eisspross links (gespiegelt von rechts)
addCopy('k0a',0,0,1,'rot',ds=5.5,th=np.radians(62),scale=.92)       # Vierzehner: Kronenende rechts
addCopy('k0b',0,0,1,'rot',ds=10.5,th=np.radians(-58),scale=.85)     # Sechzehnender: weiteres Kronenende rechts
addCopy('k1a',1,1,1,'rot',ds=5.5,th=np.radians(-62),scale=.92)      # Sechzehnender: Kronenende links
# ganze rechte Stange (Seite 0) als Spiegel-Kopie für links (schwache Stufen: beide Seiten gleich sauber)
s0=SIDE[0]['allv'];tri0=np.where(np.isin(wi0[T0[:,0]],s0))[0];tv0=np.unique(T0[tri0]);nw0=np.unique(wi0[tv0])
MW={w:nW0+len(extraW)+k for k,w in enumerate(nw0)}
for w in nw0:extraW.append(w);extraP.append(Pw0[w]*[-1,1,1]);extraSide.append(1)
um={}
for u in tv0:um[u]=len(wi0)+len(extraU);extraU.append(u)
extraT.append(np.vectorize(um.get)(T0[tri0])[:,[0,2,1]])
MIRROR=dict(src=nw0,dst=np.array([MW[w] for w in nw0]),tri=tri0)
nE=len(extraW);Pw=np.vstack([Pw0,np.array(extraP)]);nW=len(Pw)
wi=np.r_[wi0,np.arange(nW0,nW)[np.searchsorted(np.arange(nW0,nW),np.arange(nW0,nW))]] if False else None
# unverschweißt → verschweißt für Kopien: jede kopierte unverschweißte Ecke zeigt auf die Kopie ihres verschweißten Punkts
wmapAll={}
for cp in COP:
  for w_new in cp['w']:pass
# Zuordnung über Reihenfolge
idx=0;uw=[]
for cp in COP:
  src,i=cp['src'];tri=cp['tri'];tv=np.unique(T0[tri]);nwv=np.unique(wi0[tv]);m={w:cp['w'][k] for k,w in enumerate(nwv)}
  uw+= [m[wi0[u]] for u in tv]
uw+= [MW[wi0[u]] for u in tv0]
wi=np.r_[wi0,np.array(uw)];U=np.vstack([U0,U0[np.array(extraU)]]);Tu=np.vstack([T0]+extraT)
sideW=np.zeros(nW,np.uint8);sideW[SIDE[1]['allv']]=1;sideW[nW0:]=np.array(extraSide)
print('Kopien',[c['id'] for c in COP],'Punkte',len(wi),'Dreiecke',len(Tu))
# ---------- Stufen ----------
ST={
 '1':dict(n='Spießer',spiegel=1,weg=[{1,2,3,4,5},{1,2,3,4,5}],cop=[],L=.26,rf=.85,a=14,tf=1,st=.6,spiess=1),
 '6':dict(n='Sechser',spiegel=1,weg=[{5,2,1},{3,2,1}],cop=[],L=.68,rf=.72,a=12,tf=.66,st=.2,aug=.55),
 '8':dict(n='Achter',spiegel=1,weg=[{5,2},{3,2}],cop=[],L=.8,rf=.82,a=7,tf=.8,st=.08),
 '10':dict(n='Zehner',spiegel=1,weg=[{5},{3}],cop=[],L=.9,rf=.92,a=3,tf=.9,st=0),
 '12':dict(n='ungerader Zwölfer',weg=[set(),set()],cop=[],L=1,rf=1,a=0,tf=1,st=0),
 '14':dict(n='Vierzehner',weg=[set(),set()],cop=['eisL','k0a'],L=1.03,rf=1.04,a=-1,tf=1.02,st=0),
 '16':dict(n='Sechzehnender',weg=[set(),set()],cop=['eisL','k0a','k0b','k1a'],L=1.06,rf=1.08,a=-2,tf=1.05,st=0)}
def mapper(cuts,car):
  def f(x):
    x=np.asarray(x,float);out=x.copy();inside=np.zeros(len(x),bool);s1v=np.zeros(len(x))
    sh=np.zeros(len(x))
    for a,b in cuts:
      ins=(x>=a)&(x<=b);inside|=ins;s1v[ins]=a
      sh+=np.where(x>b,b-a,0)
    out=x-sh
    for a,b in cuts:
      out[(x>=a)&(x<=b)]=a-sum(bb-aa for aa,bb in cuts if bb<=a)
    fac=np.ones(len(x))
    for a,b in cuts:
      ra,rb=car.rad(np.array([a]))[0],car.rad(np.array([b]))[0];rho=ra/max(rb,1e-3)
      if a<=0.01:rho=min(1.0,max(rho,.6))
      fac*=np.where(x>b,rho+(1-rho)*np.clip((x-b)/7,0,1),1)
    return out,inside,fac
  return f
ROTF=.3
def excise(P,ids,xs,car,cuts,hide,fixed=None,xr=None):
  """Stücke [a,b] der Kurve car herausschneiden und durch ein kurzes rundes Übergangs-Stück (Länge bl) ersetzen.
  Alles oberhalb b wird starr angesetzt. xs = Auswahl-Parameter (versteckte Sprossen-Punkte: Ansatz ihrer Sprosse),
  xr = tatsächlicher Parameter (für Lage auf dem Übergang). fixed = Sprossen, die starr mitgehen."""
  if not cuts:return P[ids].copy(),car.C.copy()
  Q=P[ids].copy();x=np.asarray(xs,float);xr=x.copy() if xr is None else np.asarray(xr,float)
  fx=np.zeros(len(ids),bool) if fixed is None else fixed
  hid=hide[ids]&~fx
  BL={}
  for a,b in cuts:
    c=car.at(x);T=car.tan(x);o=Q-c;ax=(o*T).sum(1);perp=o-ax[:,None]*T;dist=np.linalg.norm(perp,axis=1)
    # echte Dicke direkt unter und über dem Schnitt (aus den Punkten der Stange)
    nb=~fx&~hid
    sa=nb&(x>=a-1.8)&(x<a);sb_=nb&(x>b)&(x<=b+1.8)
    ra=float(np.median(dist[sa])) if sa.sum()>8 else car.rad(np.array([a]))[0]
    rb=float(np.median(dist[sb_])) if sb_.sum()>8 else car.rad(np.array([b]))[0]
    if a<0.5:ra=rb*1.22
    rho=np.clip(ra/max(rb,1e-3),.6,1.6);bl=0.12;BL[(a,b)]=bl
    up=(x>b)&~fx
    f=rho+(1-rho)*np.clip((x-b)/7,0,1);Q[up]=c[up]+ax[up,None]*T[up]+perp[up]*f[up,None]
    ins=(x>=a)&(x<=b)&~fx
    if ins.sum():
      pa=car.at(np.array([a]))[0];Ta=car.tan(np.array([a]))[0]
      xx=np.clip(xr[ins],a,b);u=(xx-a)/max(b-a,1e-6)
      cr=car.at(xr[ins]);Tr=car.tan(xr[ins]);oo=P[ids][ins]-cr;oo-=(oo*Tr).sum(1,keepdims=True)*Tr
      pp=np.array([rodr(Tr[q],Ta)@oo[q] for q in range(ins.sum())]);pp-=np.outer(pp@Ta,Ta)
      nrm=np.linalg.norm(pp,axis=1,keepdims=True);d=pp/np.maximum(nrm,1e-6)
      # Fuß der Sprosse (nahe der Stange) deckt das Loch; der Rest (helle Spitze) verschwindet im Inneren
      d0=np.linalg.norm(oo,axis=1);far=hid[ins]&(d0>ra*1.9)
      rr=np.where(hid[ins],0.0,.995)*ra
      Q[ins]=pa+np.outer(u*bl,Ta)+d*rr[:,None]
  Cc=car.C.copy();sC=car.s.copy();keep=np.ones(len(Cc),bool)
  for a,b in sorted(cuts,reverse=True):
    pa=car.at(np.array([a]))[0];pb=car.at(np.array([b]))[0];Ta=car.tan(np.array([a]))[0]
    R=rodr(car.tan(np.array([b]))[0],Ta)
    ang=np.arccos(np.clip((np.trace(R)-1)/2,-1,1))
    if ang>1e-6:
      w=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])/(2*np.sin(ang));R=axrot(w,ang*ROTF)
    tgt=pa+Ta*BL[(a,b)]
    m=x>b;Q[m]=(Q[m]-pb)@R.T+tgt
    mc=sC>b;Cc[mc]=(Cc[mc]-pb)@R.T+tgt;keep&=~((sC>a)&(sC<=b))
  return Q,Cc[keep]
def stufe(key):
  p=ST[key];P=Pw.copy()
  for side in range(2):
    S=SIDE[side];lab=np.r_[S['lab'],np.full(nE,-9)].copy();allv=S['allv'];B=S['B'];tines=S['tines'];par=S['par'];weg=p['weg'][side]
    sb={i:t['sb'] for i,t in tines.items()}
    # Kopien: vorhanden → eigene Sprosse; sonst unsichtbar in die Stange
    myc=[c for c in COP if c['side']==side];newid=100
    for c in myc:
      newid+=1
      if c['id'] in p['cop']:lab[c['w']]=newid;sb[newid]=c['sb'];tines_c=True
      else:P[c['w']]=c['cd'];lab[c['w']]=0
    allE=np.r_[allv,np.concatenate([c['w'] for c in myc]) if myc else np.array([],int)]
    # entfernte Sprossen: alle ihre Punkte in die Mittellinie (am Ansatz) – sie liegen im herausgeschnittenen Stück
    def subtree(i):
      out={i}
      for j,q in par.items():
        if q==i:out|=subtree(j)
      return out
    gone=set()
    for i in weg:gone|=subtree(i)
    hide=np.zeros(nW,bool);selx=np.full(nW,np.nan)
    for i in sorted(gone,key=lambda i:-par[i]):
      z=allE[lab[allE]==i];a_=i
      while par[a_] in gone:a_=par[a_]
      q=par[a_];lab[z]=q;hide[z]=True;selx[z]=tines[a_]['sb']
    # entfernte Kinder einer verbleibenden Sprosse herausschneiden (auf der Sprosse); übrige Kinder bewegen sich mit
    for j in tines:
      if j in gone or par[j]!=0:continue
      kids=[i for i in gone if par[i]==j]
      if kids:
        car=tines[kids[0]]['car'];cj=cutsFor(S,kids,j);z=allE[lab[allE]==j]
        xr_=car.param(P[z]);xs_=np.where(np.isnan(selx[z]),xr_,selx[z]);Q,_=excise(P,z,xs_,car,cj,hide,None,xr_);P[z]=Q;hide[z]=False
    for i in tines:
      if i not in gone and par[i]!=0:
        q=par[i]
        while par.get(q,0)!=0:q=par[q]
        lab[allE[lab[allE]==i]]=q
    # Schnitte auf der Stange: Stange und alle Sprossen (über ihren Ansatz) gemeinsam
    cuts=cutsFor(S,gone,0)
    if p.get('spiess'):
      ro=ROLLE[side];im=[i for i in tines if ro.get(i)=='mittel'][0];ik=[i for i in tines if ro.get(i)=='krone_tief'][0]
      tm,tk=tines[im],tines[ik];sA=tm['sb']+3.6*max(tm['rt'],1)+2.5;sB=tk['sb']-(1.4*max(tk['rt'],1)+1.5)
      cuts=[[0.0,sA],[sB,B.L-0.5]]
    zb=allE[lab[allE]==0];xbr=B.param(P[zb]);xb=np.where(np.isnan(selx[zb]),xbr,selx[zb])
    tz=[];tx=[];tids=[]
    for i in list(tines)+[q for q in sb if q>100]:
      if i in gone or (i in tines and par[i]!=0):continue
      z=allE[lab[allE]==i]
      if len(z):tz.append(z);tx.append(np.full(len(z),sb[i]));tids.append(i)
    zt=np.concatenate(tz) if tz else np.array([],int);xt=np.concatenate(tx) if tx else np.array([])
    ids=np.r_[zb,zt].astype(int);xs=np.r_[xb,xt];fixed=np.r_[np.zeros(len(zb),bool),np.ones(len(zt),bool)]
    Q,Cnew=excise(P,ids,xs,B,cuts,hide,fixed,np.r_[xbr,xt]);P[ids]=Q
    # ganze Stange wieder in die ursprüngliche Richtung (Rose → Spitze) drehen
    if cuts:
      r0=B.C[0];Rc=rodr(Cnew[-1]-r0,B.C[-1]-r0);P[ids]=(P[ids]-r0)@Rc.T+r0;Cnew=(Cnew-r0)@Rc.T+r0;RC=Rc
    else:RC=np.eye(3)
    NB=Curve(Cnew,np.interp(np.linspace(0,1,len(Cnew)),np.linspace(0,1,len(B.r)),B.r))
    Lc=NB.L;k=p['L']*B.L/Lc
    sg=1 if side==0 else -1;M=rotY(np.radians(p['a'])*sg);rose=NB.C[0];end=NB.C[-1]
    def Cn(x):
      c=NB.at(x);strl=rose+(end-rose)*(np.asarray(x)/Lc)[...,None];return rose+((c*(1-p['st'])+strl*p['st'])-rose)*k@M.T
    def taper(x):
      if not p.get('spiess'):return np.ones(len(x))
      u=np.clip(np.asarray(x)/Lc,0,1);t=1-.3*u
      d=np.clip((u-.82)/.18,0,1);return t*np.sqrt(np.maximum(1-d**2,.0025))
    xn=NB.param(P[zb]);c=NB.at(xn);P[zb]=Cn(xn)+((P[zb]-c)@M.T)*(p['rf']*taper(xn))[:,None]
    for i in tids:
      z=allE[lab[allE]==i];ab=B.at(np.array([sb[i]]))
      Qa,_=excise(ab,np.array([0]),np.array([sb[i]]),B,cuts,np.zeros(1,bool),np.array([True]))
      Qa=(Qa-B.C[0])@RC.T+B.C[0]
      xa=NB.param(Qa);ca=NB.at(xa)[0]
      f=p['tf']
      if ROLLE[side].get(i)=='aug' and 'aug' in p:f=p['aug']
      P[z]=Cn(xa)[0]+((P[z]-ca)@M.T)*f
    P[allE]-=S['base']
  md=MIRROR['dst'];ms=MIRROR['src']
  if p.get('spiegel'):
    P[md]=P[ms]*[-1,1,1];P[SIDE[1]['allv']]=0
    for c in COP:
      if c['side']==1:P[c['w']]=0
  else:P[md]=0
  return P
# ---------- Zehner/Achter/Sechser: Sprossen per harmonischem Glätten auf die Stangen-Oberfläche legen ----------
from scipy.sparse import coo_matrix,diags
_e=np.concatenate([wi0[T0][:,[0,1]],wi0[T0][:,[1,2]],wi0[T0][:,[2,0]]]);_e=np.unique(np.sort(_e,1),axis=0)
_A=coo_matrix((np.ones(2*len(_e)),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),shape=(nW,nW)).tocsr()
_deg=np.asarray(_A.sum(1)).ravel();_An=diags(1/np.maximum(_deg,1))@_A
def glaetten(P,free,car,rfun,it=400):
  """free: Punkte der Sprosse; Rand bleibt fest. Jacobi-Glätten + auf die Röhre des Trägers legen."""
  m=np.zeros(nW,bool);m[free]=True;Q=P.copy()
  for k in range(it):
    Q2=_An@Q;Q[m]=Q2[m]
    x=car.param(Q[m]);c=car.at(x);T=car.tan(x);o=Q[m]-c;o-=(o*T).sum(1,keepdims=True)*T
    d=o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-6);Q[m]=c+d*rfun(x)[:,None]
  return Q
def stufeL(key):
  p=ST[key];P=Pw.copy()
  for side in range(2):
    S=SIDE[side];lab=np.r_[S['lab'],np.full(nE,-9)].copy();allv=S['allv'];B=S['B'];tines=S['tines'];par=S['par'];weg=p['weg'][side]
    sb={i:t['sb'] for i,t in tines.items()}
    for c in COP:
      if c['side']==side:P[c['w']]=c['cd'];lab[c['w']]=0
    def subtree(i):
      out={i}
      for j,q in par.items():
        if q==i:out|=subtree(j)
      return out
    gone=set()
    for i in weg:gone|=subtree(i)
    tops=[i for i in gone if par[i] not in gone]
    for i in tops:
      car=tines[i]['car'];q=par[i];sbi=tines[i]['sb']
      rc=car.r.copy();k0=np.searchsorted(car.s,sbi);a_,b_=max(0,k0-6),min(len(rc)-1,k0+9)
      rc[a_:b_+1]=np.linspace(rc[a_],rc[b_],b_-a_+1)
      rfun=lambda x,rc=rc,car=car:np.interp(np.clip(x,0,car.L),car.s,rc)
      # Wulst am Ansatz auf die glatte Röhre begrenzen
      zc=allv[lab[allv]==q];xc=car.param(P[zc]);near=(xc>sbi-7)&(xc<sbi+10);zc=zc[near];xc=xc[near]
      c=car.at(xc);T=car.tan(xc);o=P[zc]-c;ax=(o*T).sum(1);pe=o-ax[:,None]*T;dl=np.linalg.norm(pe,axis=1);lim=rfun(xc)*1.0
      f=np.where(dl>lim,lim/np.maximum(dl,1e-6),1);P[zc]=c+ax[:,None]*T+pe*f[:,None]
      free=allv[np.isin(lab[allv],list(subtree(i)))]
      P=glaetten(P,free,car,rfun);lab[free]=q
    for i in tines:
      if i not in gone and par[i]!=0:
        q=par[i]
        while par.get(q,0)!=0:q=par[q]
        lab[allv[lab[allv]==i]]=q
    # Gesamtumformung (ohne Schnitte)
    k=p['L'];sg=1 if side==0 else -1;M=rotY(np.radians(p['a'])*sg);rose=B.C[0];end=B.C[-1];Lb=B.L
    def Cn(x):
      c=B.at(x);strl=rose+(end-rose)*(np.asarray(x)/Lb)[...,None];return rose+((c*(1-p['st'])+strl*p['st'])-rose)*k@M.T
    allE=np.r_[allv,np.concatenate([c['w'] for c in COP if c['side']==side])]
    zb=allE[lab[allE]==0];xn=B.param(P[zb]);c=B.at(xn);P[zb]=Cn(xn)+((P[zb]-c)@M.T)*p['rf']
    for i in tines:
      if i in gone or par[i]!=0:continue
      z=allv[lab[allv]==i];ca=B.at(np.array([sb[i]]))[0]
      f=p['tf']
      if ROLLE[side].get(i)=='aug' and 'aug' in p:f=p['aug']
      P[z]=Cn(np.array([sb[i]]))[0]+((P[z]-ca)@M.T)*f
    P[allE]-=S['base']
  md=MIRROR['dst'];ms=MIRROR['src']
  if p.get('spiegel'):
    P[md]=P[ms]*[-1,1,1];P[SIDE[1]['allv']]=0
    for c in COP:
      if c['side']==1:P[c['w']]=0
  else:P[md]=0
  return P
TwE=wi[Tu]
def normals(P):
  fn=np.cross(P[TwE[:,1]]-P[TwE[:,0]],P[TwE[:,2]]-P[TwE[:,0]]);N=np.zeros_like(P)
  for k in range(3):np.add.at(N,TwE[:,k],fn)
  return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
keys=['1','6','8','10','12','14','16'];nV=len(wi);nT=len(Tu);assert nV<65536
out=struct.pack('<4sIII',b'TLG3',nV,nT,len(keys))
out+=np.round(np.clip(U,0,1)*65535).astype(np.uint16).tobytes()+Tu.astype(np.uint16).tobytes()+sideW[wi].tobytes()
if len(out)%2:out+=b'\0'
for kk in keys:
  P=(stufeL(kk) if kk in ('6','8','10') else stufe(kk));N=normals(P)
  print(ST[kk]['n'],'Ausdehnung',P[wi].min(0).round(1),P[wi].max(0).round(1))
  out+=np.round(P[wi]*300).astype(np.int16).tobytes()+np.round(N[wi]*127).astype(np.int8).tobytes()
  if len(out)%2:out+=b'\0'
out+=np.array([SIDE[0]['base'],SIDE[1]['base']],np.float32).tobytes()
open('/home/claude/src_zip/treeline/test/hirsch_stufen.bin','wb').write(out);print('Punkte',nV,'Dreiecke',nT,'Bytes',len(out))
