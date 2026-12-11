# Rahmen fertig machen (Angleichen an alte Stangen), Schaufel-Ebene, Mittellinie im Stangen-Rahmen
import os;REPO=os.environ.get('TL_REPO','.')
import numpy as np,sys,json
sys.path.insert(0,'py');from tds import lesen;from spitzen import enden
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter1d,map_coordinates
def rotx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def roty(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
mag,S=lesen(REPO+'/models/damwild_scan/damhirsch_schaufeln_alt.bin')
Rb=roty(.02)@rotx(-.09)@rotz(-.14)
def kenn(v):
  c=v.mean(0);low=v[np.linalg.norm(v,axis=1)<0.33*np.linalg.norm(v,axis=1).max()];aug=low[np.argmax(low[:,2])]
  return c/np.linalg.norm(c),aug/np.linalg.norm(aug)
cs=[];au=[]
for s in S:
  if s['h']['tier']==6:c,a=kenn(s['v']);cs.append(c);au.append(a)
tc=Rb@np.mean(cs,0);ta=Rb@np.mean(au,0);tc/=np.linalg.norm(tc);ta/=np.linalg.norm(ta)
def pnorm(v):
  t=v[:,1];p=v[t>0.55*t.max()];_,_,ax=np.linalg.svd(p-p.mean(0),full_matrices=False);n=ax[2];return n*np.sign(n[0]+1e-9)
tn=np.mean([Rb@pnorm(s_['v']) for s_ in S if s_['h']['tier']==6],0);tn/=np.linalg.norm(tn)
WN=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
R=json.load(open('out/rahmen0.json'));PF=json.load(open('out/pfade.json'))
hd=R['head'];r=np.array(hd['r']);u=np.array(hd['u']);f=np.array(hd['f'])
out={'head':hd,'eyes':R['eyes'],'stangen':[]}
for k,st in enumerate(R['stangen']):
  z=np.load('out/stange_%s.npz'%st['seite']);fs=z['f'];H=float(z['H']);lo=z['lo']
  v,fa,_,_=marching_cubes(np.pad(fs,1,constant_values=1),0);v=(v-1)*H+lo
  org=np.array(st['org']);x=r if st['seite']=='R' else -r
  M=np.stack([x,u,f]);vl=(v-org)@M.T
  c,_=kenn(vl)
  E,_=enden(fs<0,H,lo,org);EL=sorted([((p-org)@M.T,g) for p,g in E],key=lambda e:e[1])
  Pm=(np.array(PF[str(k)])[:PF['e%d'%k]+1]-org)@M.T
  aug=EL[0][0];fork=Pm[np.argmin(np.linalg.norm(Pm-aug,axis=1))];a=aug-fork;a/=np.linalg.norm(a)
  print('   Augspross-Ende',aug.round(1),'Gabel',fork.round(1),'Richtung',a.round(2))
  # Wahba: c->tc (Gewicht 1), a->ta (0.5)
  nn=pnorm(vl)
  B=np.outer(tc,c)+0.5*np.outer(ta,a)+WN*np.outer(tn,nn);U,_,Vt=np.linalg.svd(B);D=np.diag([1,1,np.linalg.det(U@Vt)]);Rw=U@D@Vt
  Rot=Rw@M   # Zeilen: lokale Achsen in Scan-Koordinaten
  vl=(v-org)@Rot.T;c2,_=kenn(vl);a2=Rot@M.T@a
  ang=np.degrees(np.arccos(np.clip((np.trace(Rw)-1)/2,-1,1)))
  ans=-(Rot@np.array(st['achse']))
  print('   Schaufel-Normale',(Rw@nn).round(2),'Ziel',tn.round(2))
  print(st['seite'],'Drehung %.1f°'%ang,'Schwerpunkt',c2.round(3),'Ziel',tc.round(3),'Aug',a2.round(3),'Ziel',ta.round(3),'Ansatz',ans.round(3))
  # Mittellinie: Pfad von der Basis (Index e) zur Spitze, geglättet, lokal
  P=np.array(PF[str(k)]);e=PF['e%d'%k];P=P[:e+1][::-1]
  P=gaussian_filter1d(P,4,axis=0,mode='nearest');P[0]=org
  Pl=(P-org)@Rot.T
  seg=np.linalg.norm(np.diff(Pl,axis=0),axis=1);sl=np.concatenate([[0],np.cumsum(seg)])
  # Radius (Abstand zur Oberfläche) entlang der Mittellinie
  idx=((P-lo)/H).T;rad=-map_coordinates(fs,idx,order=1)
  print('   Mittellinie Länge %.1f cm, Radius Basis %.2f, Mitte %.2f'%(sl[-1],rad[2:12].mean(),rad[len(rad)//3]))
  # Schaufel: Querschnittsfläche entlang der Schwerpunkt-Richtung
  tt=vl@c2;bins=np.arange(0,tt.max()+1,1.0)
  # Breite je Schicht = Ausdehnung senkrecht zu c2 (2. Hauptachse der Schicht)
  wid=[]
  for b0 in bins:
    q=vl[(tt>=b0)&(tt<b0+1)]
    if len(q)<5:wid.append(0);continue
    q=q-q.mean(0);q=q-np.outer(q@c2,c2);wid.append(np.ptp(q@np.linalg.svd(q,full_matrices=False)[2][0]))
  wid=np.array(wid);print('   Breite je cm:',' '.join('%.0f'%w for w in wid))
  out['stangen'].append({'seite':st['seite'],'org':org.tolist(),'Rot':Rot.tolist(),'ansatz':ans.tolist(),'achse_scan':st['achse'],
    'mitte':Pl.tolist(),'mitte_s':sl.tolist(),'mitte_r':rad.tolist(),'c':c2.tolist(),'breite':wid.tolist(),'enden':[[(Rw@q).tolist(),g] for q,g in EL]})
json.dump(out,open('out/rahmen.json','w'))
