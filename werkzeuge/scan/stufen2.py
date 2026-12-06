# Hirsch-Stufen aus dem echten Geweih (2. Fassung): entfernte Sprossen verschwinden ganz in der Stange,
# das Loch wird mit einem eigenen Flächenstück auf der Rundung der Stange geschlossen (feste Topologie für alle Stufen).
import numpy as np,pickle,struct
from scipy.spatial import cKDTree
from scipy.ndimage import median_filter,uniform_filter1d
d=np.load('skel_in.npz');Pw0=d['Pw'];T0=d['T'];wi0=d['wi'];U0=d['U']
O=pickle.load(open('teile.pkl','rb'));SP=pickle.load(open('spitzen.pkl','rb'))
ROLLE=[{4:'aug',5:'eis',3:'mittel',2:'krone_tief',1:'krone'},{5:'aug',4:'mittel',3:'krone_tief',1:'krone',2:'krone_kind'}]
WEG={'12':[set(),set()],'10':[{5},{3}],'8':[{5,2},{3,2}],'6':[{5,2,1},{3,2,1}],'1':[{1,2,3,4,5},{1,2,3,4,5}]}
PAR={'12':dict(sL=1,rf=1,a=0,tf=1,st=0),'10':dict(sL=.9,rf=.91,a=3,tf=.88,st=0),'8':dict(sL=.79,rf=.8,a=7,tf=.76,st=.1),
     '6':dict(sL=.67,rf=.68,a=12,tf=.62,st=.25,aug=.5),'1':dict(sL=.34,rf=.45,a=16,tf=0,st=.75,spitz=1)}
NAME={'12':'ungerader Zwölfer','10':'Zehner','8':'Achter','6':'Sechser','1':'Spießer'}
def rotY(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def sm(r,a=5,b=3):return uniform_filter1d(median_filter(r,a),b) if len(r)>a else r
Tw0=wi0[T0];nW0=len(Pw0)
# ---------- Flächenstücke für jede Sprosse vorbereiten ----------
newP=[];newU=[];newT=[];newSide=[];newLab=[];patches={}   # patches[(side,i)] = (Indizes neuer Punkte, Loch-Info)
uvW=np.zeros((nW0,2));uvW[wi0]=U0   # eine UV je geschweißtem Punkt (an Nähten zufällig eine)
SIDE=[]
for side in range(2):
  o=O[side];lab=o['lab'].copy();allv=o['allv'];info=SP[side][3];g=SP[side][0]
  par={i:(f['parent'] or 0) for i,f in enumerate(info) if i>0}
  for i in sorted(par,key=lambda i:par[i]):
    pa=par[i];Cp=o['cls'][pa];rp=sm(o['rss'][pa]) if pa else sm(o['rss'][0],7,5);tp=cKDTree(Cp);nP=len(Cp)
    z=allv[lab[allv]==i]
    if len(z)==0:continue
    _,kk=tp.query(Pw0[z]);kk=np.asarray(kk);c=Cp[kk];tg=Cp[np.minimum(kk+1,nP-1)]-Cp[np.maximum(kk-1,0)];tg/=np.maximum(np.linalg.norm(tg,axis=1,keepdims=True),1e-6)
    off=Pw0[z]-c;off-=(off*tg).sum(1,keepdims=True)*tg;dd=np.linalg.norm(off,axis=1)
    inside=dd<rp[kk]*1.3
    # nur nahe am Ansatz zurück zum Elternteil (nicht an der Spitze, die die Röhre wieder kreuzen könnte)
    _,kt=cKDTree(o['cls'][i]).query(Pw0[z]);inside&=np.asarray(kt)<6
    lab[z[inside]]=pa
  o=dict(o);o['lab']=lab
  C=o['cls'][0];r=sm(o['rss'][0],7,5);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
  tb=cKDTree(C);_,kv=tb.query(Pw0);kv=np.asarray(kv)
  kb={i:int(tb.query(o['cls'][i][0])[1]) for i in range(1,len(o['cls']))}
  for i,p in par.items():
    if p:kb[i]=kb[p]
  t0=C[min(3,len(C)-1)]-C[0];t0/=np.linalg.norm(t0)
  near=allv[np.linalg.norm(Pw0[allv]-C[0],axis=1)<5];base=C[0]+t0*min(0,((Pw0[near]-C[0])@t0).min())
  # Teil je Dreieck (Mehrheit)
  sideTri=np.isin(Tw0[:,0],allv)
  triLab=np.full(len(Tw0),-1)
  L3=lab[Tw0];
  for i in range(0,len(o['cls'])):
    triLab[sideTri&((L3==i).sum(1)>=2)]=i
  triLab[sideTri&(triLab<0)]=L3[sideTri&(triLab<0)][:,0]
  # Kinder einer Sprosse (für "nur in dieser Sprosse benutzt")
  def subtree(i):
    out={i}
    for j,p in par.items():
      if p==i:out|=subtree(j)
    return out
  for i in range(1,len(o['cls'])):
    pa=par[i];sub=subtree(i)
    tt=np.isin(triLab,list(sub));other=sideTri&~tt
    # Rand: Kanten zwischen Sprossen-Dreiecken und dem Rest
    def edges(m):
      e=np.concatenate([Tw0[m][:,[0,1]],Tw0[m][:,[1,2]],Tw0[m][:,[2,0]]]);return set(map(tuple,np.sort(e,1)))
    bE=edges(tt)&edges(other)
    # Schleife(n) bilden, längste nehmen
    adj={}
    for a,b in bE:adj.setdefault(a,[]).append(b);adj.setdefault(b,[]).append(a)
    seen=set();loops=[]
    for st in adj:
      if st in seen:continue
      loop=[st];seen.add(st);cur=st;prev=None
      while True:
        nx=[x for x in adj[cur] if x!=prev and x not in seen]
        if not nx:break
        prev,cur=cur,nx[0];loop.append(cur);seen.add(cur)
      loops.append(loop)
    loop=max(loops,key=len) if loops else []
    # Eltern-Mittellinie; Ringe des Flächenstücks: Topologie jetzt, Lage pro Stufe
    Cp=o['cls'][pa];tp=cKDTree(Cp);nP=len(Cp)
    B=Pw0[loop];_,kH=tp.query(B.mean(0)[None]);kH=np.asarray(kH)
    NR=5;nb=len(loop);base_idx=nW0+len(newP)
    ring_idx=[loop];uvB=uvW[loop];uvC=uvB.mean(0)
    for q in range(1,NR):
      f=q/NR;ids=list(range(nW0+len(newP),nW0+len(newP)+nb));ring_idx.append(ids)
      for j in range(nb):newP.append(B[j]);newU.append(uvB[j]*(1-f)+uvC*f);newSide.append(side);newLab.append((side,pa))
    cid=nW0+len(newP);newP.append(B.mean(0));newU.append(uvC);newSide.append(side);newLab.append((side,pa))
    tris=[]
    for q in range(NR-1):
      A=ring_idx[q];Bq=ring_idx[q+1]
      for j in range(nb):j2=(j+1)%nb;tris+= [[A[j],Bq[j],A[j2]],[A[j2],Bq[j],Bq[j2]]]
    Aq=ring_idx[NR-1]
    for j in range(nb):tris.append([Aq[j],cid,Aq[(j+1)%nb]])
    tris=np.array(tris);H=B.mean(0)
    pid=np.arange(base_idx,cid+1)
    onlyT=np.setdiff1d(np.unique(Tw0[tt]),np.unique(Tw0[other]))
    patches[(side,i)]=dict(tris=tris,pid=pid,H=H,kH=int(kH[0]),pa=pa,only=onlyT,loopn=nb,tt=tt,loop=np.array(loop),NR=NR)
    print('Seite',side,ROLLE[side].get(i,i),'Randpunkte',nb,'Schleifen',len(loops),'nur Sprosse',len(onlyT))
  SIDE.append(dict(O=o,lab=lab,allv=allv,C=C,r=r,s=s,Lb=s[-1],kb=kb,kv=kv,base=base,par=par))
# ---------- erweiterte Felder ----------
nN=len(newP);Pw=np.vstack([Pw0,np.array(newP)]);nW=len(Pw)
wi=np.r_[wi0,np.arange(nW0,nW)];U=np.vstack([U0,np.array(newU)])
patchTris=[];patchOwner=[]
for key,pt in patches.items():
  patchTris.append(pt['tris']);patchOwner+=[key]*len(pt['tris'])
Tall=np.vstack([T0]+[ (lambda t: np.where(t<nW0, np.searchsorted(np.arange(nW0),t)*0, t)*0)(pt) for pt in []]) if False else None
# unverschweißte Indizes: alte Dreiecke T0 (unverschweißt), Flächenstücke: neue Punkte 1:1, alte Randpunkte -> ein unverschweißter Vertreter
rep=np.zeros(nW0,np.int64);rep[wi0[::-1]]=np.arange(len(wi0))[::-1]
def toU(t):t=np.asarray(t);return np.where(t<nW0,rep[np.minimum(t,nW0-1)],len(wi0)+(t-nW0))
PT=np.vstack([toU(p['tris']) for p in patches.values()])
Tu=np.vstack([T0,PT]);print('Dreiecke',len(T0),'+ Flächenstücke',len(PT))
sideW=np.zeros(nW,np.uint8);sideW[SIDE[1]['allv']]=1;sideW[nW0:]=np.array(newSide)
def stufe(key):
  P=Pw.copy();p=PAR[key]
  for side in range(2):
    S=SIDE[side];lab=S['lab'].copy();allv=S['allv'];C,s,kb,kv,par=S['C'],S['s'],S['kb'],S['kv'],S['par'];r=S['r'].copy();weg=WEG[key][side];nK=len(C)
    labE=np.r_[lab,np.full(nN,-1)];kvE=np.r_[kv,np.zeros(nN,int)]
    newv=np.arange(nW0,nW)[sideW[nW0:]==side]
    cls=S['O']['cls'];rss=S['O']['rss']
    for (sd,i),pt in patches.items():
      if sd!=side:continue
      pa=pt['pa'];Cp=cls[pa];_,kc=cKDTree(Cp).query(pt['H']);Hc=Cp[kc]
      labE[pt['pid']]=pa if pa not in weg else 0;kvE[pt['pid']]=pt['kH'] if pa==0 else kb.get(pa,0)
      if i in weg:P[pt['only']]=Hc;labE[pt['only']]=labE[pt['pid'][0]]
      if not ((i in weg) and (pa not in weg)):P[pt['pid']]=pt['H']*.5+Hc*.5
    allE=np.r_[allv,newv]
    # alle übrigen Punkte entfernter Sprossen gehören jetzt zum Elternteil (werden mit ihm bewegt)
    for i in sorted(weg,key=lambda i:-par.get(i,0)):
      pa=par[i]
      while pa in weg:pa=par[pa]
      labE[allE[labE[allE]==i]]=pa
    # Stangen-Radius in Ansatz-Zonen entfernter Sprossen glätten, Stangen-Punkte dort begrenzen
    for i in weg:
      if par[i]!=0:continue
      k=kb[i];a,b=max(0,k-5),min(nK-1,k+5);r[a:b+1]=np.linspace(r[a],r[b],b-a+1)
    beamv=allE[labE[allE]==0]
    for i in weg:
      if par[i]!=0:continue
      k=kb[i];z=beamv[np.abs(kvE[beamv]-k)<=7]
      if len(z)==0:continue
      kk=kvE[z];c=C[kk];off=P[z]-c;tg=C[np.minimum(kk+1,nK-1)]-C[np.maximum(kk-1,0)];tg/=np.linalg.norm(tg,axis=1,keepdims=True)
      ax=(off*tg).sum(1,keepdims=True)*tg;rad=off-ax;rl=np.linalg.norm(rad,axis=1);lim=r[kk]*1.02
      f=np.where(rl>lim,lim/np.maximum(rl,1e-6),1);P[z]=c+ax+rad*f[:,None]
    # aktive Flächenstücke auf die (begrenzte) Oberfläche des Elternteils legen
    for (sd,i),pt in patches.items():
      if sd!=side or not ((i in weg) and (pt['pa'] not in weg)):continue
      pa=pt['pa'];Cp=cls[pa] if pa else C;rp=(sm(rss[pa]) if pa else r);tp=cKDTree(Cp);nP=len(Cp)
      B=P[pt['loop']];_,kB=tp.query(B);kB=np.asarray(kB);tg=Cp[np.minimum(kB+1,nP-1)]-Cp[np.maximum(kB-1,0)];tg/=np.maximum(np.linalg.norm(tg,axis=1,keepdims=True),1e-6)
      oB=B-Cp[kB];oB-=(oB*tg).sum(1,keepdims=True)*tg;radB=np.linalg.norm(oB,axis=1);nb=len(B);NR=pt['NR']
      Hm=B.mean(0)
      for q in range(1,NR+1):
        f=q/NR;pts=B*(1-f)+Hm*f if q<NR else Hm[None];rad=radB*(1-f)+radB.mean()*f if q<NR else np.array([radB.mean()])
        _,kk=tp.query(pts);kk=np.asarray(kk);c=Cp[kk];t2=Cp[np.minimum(kk+1,nP-1)]-Cp[np.maximum(kk-1,0)];t2/=np.maximum(np.linalg.norm(t2,axis=1,keepdims=True),1e-6)
        off=pts-c;off-=(off*t2).sum(1,keepdims=True)*t2;off/=np.maximum(np.linalg.norm(off,axis=1,keepdims=True),1e-6)
        ids=pt['pid'][(q-1)*nb:q*nb] if q<NR else pt['pid'][-1:]
        P[ids]=c+off*rad[:,None]
    # Umformen
    sg=1 if side==0 else -1;M=rotY(np.radians(p['a'])*sg)
    rose=C[0];str_=rose+(C[-1]-rose)*(s/S['Lb'])[:,None];Cm=C*(1-p['st'])+str_*p['st'];Cn=rose+((Cm-rose)*p['sL'])@M.T
    taper=np.ones(nK)
    if p.get('spitz'):u=s/S['Lb'];taper=1-.86*u**1.4;taper[:3]*=.8
    z=allE[labE[allE]==0];_,kz=cKDTree(C).query(P[z]);kz=np.asarray(kz)
    P[z]=Cn[kz]+((P[z]-C[kz])@M.T)*(p['rf']*taper[kz])[:,None]
    # Sprossen (auch Kinder) am Ansatz mitführen
    for i in kb:
      if i in weg:continue
      z=allE[labE[allE]==i];k=kb[i]
      f=p['aug'] if (ROLLE[side].get(i)=='aug' and 'aug' in p) else p['tf']
      P[z]=Cn[k]+((P[z]-C[k])@M.T)*f
    P[allE]-=S['base']
  return P
TwE=wi[Tu]
def normals(P):
  fn=np.cross(P[TwE[:,1]]-P[TwE[:,0]],P[TwE[:,2]]-P[TwE[:,0]]);N=np.zeros_like(P)
  for k in range(3):np.add.at(N,TwE[:,k],fn)
  return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
keys=['12','10','8','6','1'];nV=len(wi);nT=len(Tu)
assert nV<65536
out=struct.pack('<4sIII',b'TLG3',nV,nT,len(keys))
out+=np.round(np.clip(U,0,1)*65535).astype(np.uint16).tobytes()+Tu.astype(np.uint16).tobytes()+sideW[wi].tobytes()
if len(out)%2:out+=b'\0'
for k in keys:
  P=stufe(k);N=normals(P)
  out+=np.round(P[wi]*300).astype(np.int16).tobytes()+np.round(N[wi]*127).astype(np.int8).tobytes()
  if len(out)%2:out+=b'\0'
out+=np.array([SIDE[0]['base'],SIDE[1]['base']],np.float32).tobytes()
open('/home/claude/src_zip/treeline/test/hirsch_stufen.bin','wb').write(out);print('Punkte',nV,'Dreiecke',nT,'Bytes',len(out))
