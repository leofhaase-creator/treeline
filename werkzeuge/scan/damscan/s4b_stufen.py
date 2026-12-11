# Schritt 4: 7 Stufen × 2 Stangen aus dem Scan, Marching Cubes, Farbe aus der Scan-Textur, TDS2 schreiben
import os;REPO=os.environ.get('TL_REPO','.')
import numpy as np,sys,json,gzip,struct,trimesh,time
sys.path.insert(0,'py');from tds import lesen;from naechst import closest
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
from scipy import sparse
RA=json.load(open('out/rahmen.json'))
mag,ALT=lesen(REPO+'/models/damwild_scan/damhirsch_schaufeln_alt.bin')
NUR=sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='alle' else None
HF=float(sys.argv[2]) if len(sys.argv)>2 else .30
# --- Scan-Textur und Dreiecke ---
d=np.load('out/feld2.npz');V=d['V'];F=d['F'];UV=d['UV'].copy();UV[:,1]=1-UV[:,1]
s_=trimesh.load('scan_in/fd.glb');TEX=np.asarray(s_.geometry[s_.graph['Object_4'][1]].visual.material.baseColorTexture.convert('RGB'),np.float32)
TH,TW=TEX.shape[:2]
def tex(uv):
  x=uv[:,0]*TW-.5;y=uv[:,1]*TH-.5;x0=np.floor(x).astype(int);y0=np.floor(y).astype(int);fx=(x-x0)[:,None];fy=(y-y0)[:,None]
  g=lambda yy,xx:TEX[np.clip(yy,0,TH-1),np.clip(xx,0,TW-1)]
  return (g(y0,x0)*(1-fx)*(1-fy)+g(y0,x0+1)*fx*(1-fy)+g(y0+1,x0)*(1-fx)*fy+g(y0+1,x0+1)*fx*fy)
STUFEN=[dict(n='Spießer',typ='rohr'),
  dict(n='Knieper',s=.52,b=None,kl=None),
  dict(n='geringer Schaufler',s=.72,b=.40),dict(n='mittlerer Schaufler',s=.805,b=.55),dict(n='guter Schaufler',s=.89,b=.70),
  dict(n='starker Schaufler',s=.975,b=.85),dict(n='kapitaler Schaufler',s=1.06,b=1.0)]
def altmittel(t):
  L=[a['h'] for a in ALT if a['h']['tier']==t];o={}
  for k in ('L','aug','mit','stem','uU','oU','rose','vol','Lp','Bp','thumb','E'):
    if k in L[0]:o[k]=round(float(np.mean([h.get(k,0) for h in L])),1)
  if 'E' in o:o['E']=int(round(o['E']))
  return o
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def taubin(v,f,it=6,lam=.5,mu=-.53):
  n=len(v);e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]])
  A=sparse.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n));A.data[:]=1;deg=np.asarray(A.sum(1)).ravel()
  for _ in range(it):
    for w in (lam,mu):v=v+w*(A@v/deg[:,None]-v)
  return v
def normals(v,f):
  n=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
  for k in range(3):np.add.at(n,f[:,k],fn)
  return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def pruef(v,f):
  e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1);_,c=np.unique(e,axis=0,return_counts=True)
  m=trimesh.Trimesh(v,f,process=False);return int((c!=2).sum()),len(m.split(only_watertight=False)),m.is_watertight,m.is_winding_consistent,float(m.volume)
heads=[];blobs=[];bericht=[]
for si,st in enumerate(sorted(RA['stangen'],key=lambda s:s['seite']!='L')):   # var 0 = linke Stange des Hirschs (bei +x), var 1 = rechte (gespiegelt)
  z=np.load('out/stange_%s.npz'%st['seite']);fs=z['f'];H=float(z['H']);flo=z['lo']
  org=np.array(st['org']);Rot=np.array(st['Rot']);ans=np.array(st['ansatz']);ah=-ans  # ah: nach außen (Stange)
  FS=lambda p:map_coordinates(fs,((p-flo)/H).T,order=1,cval=1.0)
  # lokale Scan-Stange
  v0,f0,_,_=marching_cubes(np.pad(fs,1,constant_values=1),0);v0=(v0-1)*H+flo;vl=(v0-org)@Rot.T
  c=np.array(st['c']);tt=vl@c;tp=25.0
  pal=vl[tt>tp];pc=pal.mean(0);_,sv,ax=np.linalg.svd(pal-pc,full_matrices=False);e1,e2,e3=ax
  if e1@c<0:e1=-e1
  if e2[2]<0:e2=-e2
  M=np.array(st['mitte']);ms=np.array(st['mitte_s']);mr=np.array(st['mitte_r'])
  ie=np.argmin(np.abs(M@c-tp));Pe=M[ie]
  le=(Pe-pc)@e1;we=(Pe-pc)@e2
  Lp_scan=np.ptp(pal@e1);Bp_scan=np.ptp(pal@e2)
  # Antler-Dreiecke dieser Seite (für die Farbe)
  cen=V[F].mean(1);af=F[FS(cen)<0.3]
  print(st['seite'],'Schaufel: Länge %.1f Breite %.1f, Dreiecke Farbe %d'%(Lp_scan,Bp_scan,len(af)),'e1',e1.round(2),'e2',e2.round(2))
  rb_scan=float(np.mean(mr[2:12]))
  for ti,S in enumerate(STUFEN):
    if NUR is not None and str(ti) not in NUR.split(','):continue
    t0=time.time();A=altmittel(ti);R=np.random.RandomState(1000+ti*7+si)
    if S.get('typ')=='rohr':
      ss=A['L']/ms[-1];C=M*ss;cs=ms*ss;sig=cs/cs[-1]
      r0=A['uU']/(2*np.pi);r1=A['oU']/(2*np.pi)
      rr=np.where(sig<.6,r0+(r1-r0)*sig/.6,r1*np.clip((1-sig)/.4,0,1)**.8)+np.where(sig>.97,0,0);rr=np.maximum(rr,.12)
      rb=r0;s=ss;h=.19
    else:
      s=S['s'];b=S['b'];kl=1.0
      if ti==1:  # Knieper: Schaufel schmal und kurz – auf die alten Maße
        b=float(np.clip(A['Bp']/(Bp_scan*s),.15,1));kl=float(np.clip(A['Lp']/(Lp_scan*s),.2,1))
      rb=rb_scan*s;h=HF*s
    # Rose
    Ro=2.05*rb;rt=.30*Ro;Rr=Ro-rt;hz=rt*.9
    q1=np.cross(ah,[0,1,0]);q1/=np.linalg.norm(q1);q2=np.cross(ah,q1)
    NP=16;th=np.arange(NP)*2*np.pi/NP+R.uniform(-.12,.12,NP)
    PP=(Rr+rt*.95)*(np.outer(np.cos(th),q1)+np.outer(np.sin(th),q2))+np.outer(hz+R.uniform(-.45,.45,NP)*rt,ah);PRr=rt*R.uniform(.45,.68,NP)
    def feld(q):
      qa=q@ah;qr=q-np.outer(qa,ah);rad=np.linalg.norm(qr,axis=1)
      tor=np.sqrt((rad-Rr)**2+(qa-hz)**2)-rt
      per=np.min(np.linalg.norm(q[:,None,:]-PP[None],axis=2)-PRr[None],axis=1)
      rose=np.minimum(tor,per)
      if S.get('typ')=='rohr':
        # Abstand zur Mittellinie (Segmente)
        best=np.full(len(q),1e9)
        for i in range(len(C)-1):
          a_=C[i];d_=C[i+1]-a_;L2=d_@d_
          tt_=np.clip(((q-a_)@d_)/L2,0,1);dd=np.linalg.norm(q-(a_+np.outer(tt_,d_)),axis=1)-(rr[i]+(rr[i+1]-rr[i])*tt_)
          best=np.minimum(best,dd)
        fb=best
      else:
        qu=q/s;t_=qu@c;bl=np.clip((t_-(tp-3))/7,0,1);bl=bl*bl*(3-2*bl)
        rel=qu-pc;l=rel@e1;w=rel@e2
        beff=1+(b-1)*bl;w2=we+(w-we)/beff
        kle=1+(kl-1)*bl;l2=np.where(l>le,le+(l-le)/kle,l)
        src=qu+np.outer(w2-w,e2)+np.outer(l2-l,e1)
        fb=FS(org+src@Rot)*s
      g=smin(fb,rose,.12*rb)
      return np.maximum(g,-qa)
    def quelle(q):  # Punkt im Scan (für die Farbe)
      if S.get('typ')=='rohr':
        dd=np.linalg.norm(q[:,None,:]-C[None],axis=2);i=dd.argmin(1);off=q-C[i]
        k=(mr[i]/np.maximum(rr[i],.1))[:,None];return org+(M[i]+off*k)@Rot
      qu=q/s;t_=qu@c;bl=np.clip((t_-(tp-3))/7,0,1);bl=bl*bl*(3-2*bl);rel=qu-pc;l=rel@e1;w=rel@e2
      w2=we+(w-we)/(1+(b-1)*bl);l2=np.where(l>le,le+(l-le)/(1+(kl-1)*bl),l)
      return org+(qu+np.outer(w2-w,e2)+np.outer(l2-l,e1))@Rot
    # Raster
    if S.get('typ')=='rohr':bb0=C.min(0)-rr.max()-Ro;bb1=C.max(0)+rr.max()+Ro
    else:bb0=np.minimum(vl.min(0)*s,-Ro)-1;bb1=np.maximum(vl.max(0)*s,Ro)+1
    n=np.ceil((bb1-bb0)/h).astype(int)+1
    G=np.stack(np.meshgrid(*[bb0[k]+np.arange(n[k])*h for k in range(3)],indexing='ij'),-1).reshape(-1,3)
    val=np.empty(len(G),np.float32)
    for i in range(0,len(G),200000):val[i:i+200000]=feld(G[i:i+200000])
    val=val.reshape(n)
    v,f,_,_=marching_cubes(np.pad(val,1,constant_values=1),0,allow_degenerate=False);v=(v-1)*h+bb0
    m=trimesh.Trimesh(v,f,process=False);parts=m.split(only_watertight=False);vols=sorted([abs(p.volume) for p in parts],reverse=True)
    teile_vor=len(parts)
    m=max(parts,key=lambda p:abs(p.volume)) if len(parts)>1 else m
    v=np.asarray(m.vertices);f=np.asarray(m.faces)
    v=taubin(v,f);nrm=normals(v,f)
    bad,nparts,wt,wc,vol=pruef(v,f)
    # Farbe
    ps=quelle(v);tid,bc=closest(ps,V[af[:,0]],V[af[:,1]],V[af[:,2]]);uv=(UV[af[tid]]*bc[:,:,None]).sum(1)
    rgb=np.clip(tex(uv),0,255).astype(np.uint8)
    # hell: dünne Stellen (Ränder, Enden)
    di=.6*rb;inn=feld(v-nrm*di);hell=np.clip(.5+inn/di,0,1)
    vq=np.round(v*100).astype(np.int16);nq=np.round(nrm*127).astype(np.int8);hq=np.round(hell*255).astype(np.uint8)
    big=len(v)>65535;ix=f.astype(np.uint32 if big else np.uint16)
    body=vq.tobytes()+nq.tobytes()+hq.tobytes()+rgb.tobytes();body+=b'\0'*((4-len(body)%4)%4);body+=ix.tobytes()
    hd=dict(tier=ti,var=si,seite=st['seite'],natur=1,src='scan',scale=round(float(s),3),breite=None if S.get('typ')=='rohr' else round(float(b),3),
      raster=round(h,3),ansatz={'pos':[0,0,0],'dir':[round(float(x),4) for x in ans]},**A)
    if ti==1:hd['kurz']=round(kl,3)
    if ti==0:
      for k_ in ('Lp','Bp','E','thumb'):hd.pop(k_,None)
    hd.update(nv=len(v),nt=len(f),big=bool(big),bytes=len(body))
    heads.append(hd);blobs.append(body)
    np.savez_compressed('out/st_%d_%d.npz'%(ti,si),v=v,f=f,n=nrm,rgb=rgb,hell=hell)
    msg='%s %s s=%.2f b=%s h=%.3f: %d Ecken %d Dreiecke, Teile vor Filter %d (Vol %s), Kanten≠2: %d, Teile %d, dicht %s, Vol %.0f cm³, Höhe %.1f, %.0fs'%(
      st['seite'],S['n'],s,hd['breite'],h,len(v),len(f),teile_vor,[round(x,2) for x in vols[:3]],bad,nparts,wt,vol,v[:,1].max(),time.time()-t0)
    print(msg);bericht.append(msg)
if NUR is None:
  order=sorted(range(len(heads)),key=lambda i:(heads[i]['tier'],heads[i]['var']))
  heads=[heads[i] for i in order];blobs=[blobs[i] for i in order]
  js=json.dumps(heads,separators=(',',':')).encode();js+=b' '*((4-(8+len(js))%4)%4)
  raw=b'TDS2'+struct.pack('<I',len(js))+js+b''.join(blobs)
  gzip.open('out/damhirsch_schaufeln.bin','wb',9).write(raw)
  open('out/stufen_bericht.txt','w').write('\n'.join(bericht))
  print('Datei',len(raw),'roh')
