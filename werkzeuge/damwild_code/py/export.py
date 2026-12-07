# Baut alle Damhirsch-Stangen (je Stufe Varianten) und schreibt models/damwild/schaufel_<i>.bin + schaufeln.json
import numpy as np,json,struct,time,sys,os
from bau import Stange,sstep,quelle
from stufen import STUFEN,plan
from netz import netz,taubin
from dezimieren import dezimieren
OUT=sys.argv[1] if len(sys.argv)>1 else 'aus'
os.makedirs(OUT,exist_ok=True)
H=[.2,.22,.24,.25,.26,.27,.28];ZIEL=[5000,9000,12000,14000,16000,18000,20000]
SKAL=200.0
def r2(x):return round(float(x),2)
meta={'skal':1/SKAL,'quelle':'Rotwild-Scan „Deer skull“ (Giebel, Sketchfab), CC BY-SA 4.0; Damhirsch-Umbau Treeline','stufen':[]}
for i,st in enumerate(STUFEN):
  blob=b'';vars_=[]
  for j in range(len(st['var'])):
    t0=time.time();P=plan(i,j);s=Stange(P);S=s.S;lo0,hi0=s.box()
    # ganze Stange um den Ansatz nach innen kippen (steiler als beim Rotwild): Y = R·Y0
    th=np.radians(P.get('anzeige',30));fwd=np.array([0,-np.sin(th),np.cos(th)]);b_=np.radians(P.get('einwaerts',0))
    K_=np.array([[0,-fwd[2],fwd[1]],[fwd[2],0,-fwd[0]],[-fwd[1],fwd[0],0]]);RR=np.eye(3)+np.sin(b_)*K_+(1-np.cos(b_))*K_@K_
    C8=np.array([[a,b,c] for a in (lo0[0],hi0[0]) for b in (lo0[1],hi0[1]) for c in (lo0[2],hi0[2])])@RR.T;lo,hi=C8.min(0),C8.max(0)
    Fr=lambda Y:s.F(Y@RR)
    v,f,_=netz(Fr,lo,hi,H[i]);v=taubin(v,f);v,f=dezimieren(v,f,ZIEL[i]);v=taubin(v,f,it=2)
    v0=v@RR;d,fl,fo=s.F(v0,parts=True);w=sstep(-.25,.25,fl-fo)
    w=np.maximum(w,1-sstep(.15*P['k'],.5*P['k'],v0@(-s.n0)))   # Rosenboden: Streifen-Textur statt Atlas-Rest
    Xs,_=s.to_src(v0);ti,dist=S.naechstes(Xs);uv=S.uv_affin(ti,Xs)
    # Atlas-Nähte: je Dreieck die affine Abbildung des Quell-Dreiecks am Schwerpunkt; abweichende Ecken bekommen eigene Punkte
    need=np.where((w[f]<.98).any(1))[0];cX=Xs[f[need]].mean(1);tc,_=S.naechstes(cX)
    newV=[];key={};F2=f.copy();cnt=0
    for k in range(3):
      idx=f[need,k];u2=S.uv_affin(tc,Xs[idx]);bad=np.abs(u2-uv[idx]).max(1)>.004
      for q in np.where(bad)[0]:
        vi=idx[q];kk=(vi,int(round(u2[q,0]*2000)),int(round(u2[q,1]*2000)))
        if kk not in key:key[kk]=len(v)+len(newV);newV.append((vi,u2[q]))
        F2[need[q],k]=key[kk]
    if newV:
      src=np.array([a for a,_ in newV]);v=np.r_[v,v[src]];v0=np.r_[v0,v0[src]];uv=np.r_[uv,np.array([b for _,b in newV])];w=np.r_[w,w[src]];Xs=np.r_[Xs,Xs[src]]
    f=F2;uv=np.clip(uv,0,1)
    # helle Enden (Schaufel)
    if not P.get('spiess'):
      pu,pv,pw=s.palm_uvw(v0);e=np.clip(s.g2at('tip',pu,pv),0,1)*w
      fr={'Pp':(RR@s.Pp).tolist(),'e1':(RR@s.e1).tolist(),'e2':(RR@s.e2).tolist(),'n':(RR@s.n).tolist()}
    else:
      e=np.zeros(len(v));n0=-s.n0;a=np.cross(n0,[1,0,0]);a/=np.linalg.norm(a)
      fr={'Pp':[0,0,0],'e1':(RR@n0).tolist(),'e2':(RR@a).tolist(),'n':(RR@np.cross(n0,a)).tolist()}
    nV,nT=len(v),len(f);assert nV<65536,nV
    b=struct.pack('<II',nV,nT)+np.round(v*SKAL).astype(np.int16).tobytes()+np.round(uv*65535).astype(np.uint16).tobytes()
    b+=np.round(np.c_[w,e]*255).clip(0,255).astype(np.uint8).tobytes()
    if len(b)%2:b+=b'\0'
    b+=f.astype(np.uint16).tobytes()
    while len(b)%4:b+=b'\0'
    k=P['k']
    if P.get('spiess'):
      Cq=s.C;Lb=len(Cq)*.4*k;mess=dict(L=r2(Lb),aug=0,mit=0,Lp=0,Bp=0,E=0,thumb=0)
    else:
      mess=dict(L=r2(P['s_cut']*k+P['l1']+P['Lp']*.97),aug=r2(13.5*k*P['f_aug']),mit=r2(13.0*k*P['f_mit']),Lp=r2(P['Lp']),Bp=r2(s.Bmess),E=int(P['E']),thumb=r2(P.get('thumb',0)))
    rb=s.rad(1.6)*k*P.get('rose_f',1.0)+P.get('rose_r',.62)*k
    mess.update(rose=r2(2*np.pi*rb),uU=r2(2*np.pi*s.rad(3.0)*k),oU=r2(2*np.pi*(s.rc if not P.get('spiess') else s.rad(10)*k)))
    lo2,hi2=v.min(0),v.max(0)
    vars_.append(dict(off=len(blob),len=len(b),nV=nV,nT=nT,mess=mess,frame=fr,ansatz={'pos':[0,0,0],'dir':(RR@s.n0).tolist()},einwaerts=RR.tolist(),quelle_c0=s.c0.tolist(),quelle_cut={'p':S.cut_p.tolist(),'n':S.cut_n.tolist()},box=[lo2.round(2).tolist(),hi2.round(2).tolist()],plan={k_:(v_ if not isinstance(v_,np.ndarray) else v_.tolist()) for k_,v_ in P.items()}))
    blob+=b;print(st['n'],j,'Punkte',nV,'Dreiecke',nT,'Nähte',len(newV),round(time.time()-t0,1),'s',flush=True)
  open(f'{OUT}/schaufel_{i}.bin','wb').write(blob)
  meta['stufen'].append(dict(n=st['n'],datei=f'schaufel_{i}.bin',bytes=len(blob),var=vars_))
json.dump(meta,open(f'{OUT}/schaufeln.json','w'),ensure_ascii=False)
print('fertig',sum(s_['bytes'] for s_ in meta['stufen']))
