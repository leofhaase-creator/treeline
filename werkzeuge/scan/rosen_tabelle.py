# Rosen-Tabelle für js/hirschtrophaeen.js: je Stufe und Seite die Schnittebene am Stangenfuß (Mitte c, Normale n zeigt vom Geweih weg,
# Schnitttiefe hc), Radius R des Rings dort und eine UV-Stelle mit Geweihfarbe. Grundlage: offener Rand am Fuß (Reste des Schädels)
# = verschweißte Randkanten nahe am Rosenboden. Aufruf: python3 rosen_tabelle.py models/trophaeen/hirsch_stufen.bin
import struct,numpy as np,sys,json
b=open(sys.argv[1],'rb').read();nV,nT,nS=struct.unpack('<III',b[4:16]);o=16
uu=np.frombuffer(b,np.uint16,nV*2,o).reshape(-1,2)/65535.;o+=nV*4;ix=np.frombuffer(b,np.uint16,nT*3,o).reshape(-1,3).astype(np.int64);o+=nT*6
side=np.frombuffer(b,np.uint8,nV,o);o+=nV
if o%2:o+=1
st=[]
for k in range(nS):
  q=np.frombuffer(b,np.int16,nV*3,o).reshape(-1,3)/300.;o+=nV*6+nV*3
  if o%2:o+=1
  st.append(q)
def rim(k,s):
  q=st[k];dead=(q==0).all(1);T=ix[~dead[ix].any(1)]
  key=np.round(q*300).astype(np.int64);_,wid=np.unique(key,axis=0,return_inverse=True);wid=wid.ravel()
  W=wid[T];E=np.concatenate([W[:,[0,1]],W[:,[1,2]],W[:,[2,0]]]);u,c=np.unique(np.sort(E,1),axis=0,return_counts=True);bd=np.unique(u[c==1])
  vs=np.where(np.isin(wid,bd)&(side==s)&~dead&(np.linalg.norm(q,axis=1)<6))[0];return vs
# Rand-Punkte: Original je Seite aus dem Zwölfer (4), gespiegelte Seite 1 aus dem Achter (2)
RIM={'o0':rim(4,0),'o1':rim(4,1),'m1':rim(2,1)}
print({k:len(v) for k,v in RIM.items()})
from PIL import Image
img=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float) if len(sys.argv)>2 else None
def texb(u):return img[min(img.shape[0]-1,int(u[1]*img.shape[0])),min(img.shape[1]-1,int(u[0]*img.shape[1]))].mean() if img is not None else 50
out=[]
for k in range(nS):
  q=st[k];dead=(q==0).all(1);row=[]
  for s in [0,1]:
    vs=RIM['o0'] if s==0 else (RIM['o1'] if not dead[RIM['o1']].all() else RIM['m1'])
    vs=vs[~dead[vs]];P=q[vs];c=P.mean(0);U,S,Vt=np.linalg.svd(P-c);n=Vt[2]
    ia=np.where((side==s)&~dead)[0];A=q[ia];far=A[(np.linalg.norm(A,axis=1)>5)&(np.linalg.norm(A,axis=1)<10)].mean(0)
    if (far-c)@n>0:n=-n
    hc=float(((P-c)@(-n)).max())+.25
    h=(A-c)@(-n);rad=np.linalg.norm((A-c)+np.outer(h,n),axis=1);m=(h>hc)&(h<hc+.6)&(rad<8)
    R=float(np.median(rad[m])) if m.sum()>5 else 2.
    cand=ia[(np.abs(h-(hc+1.2))<.4)&(rad<R*1.5)];br=np.array([texb(uu[j]) for j in cand]);j=cand[np.argsort(br)[len(br)//2]] if len(cand) else ia[0]
    row.append([round(float(x),3) for x in [*c,*n,hc,R,*uu[j]]])
    print(k,s,'c',c.round(2),'n',n.round(2),'hc',round(hc,2),'R',round(R,2),'Helligkeit',round(texb(uu[j])))
  out.append(row)
print('ROSE='+json.dumps(out,separators=(',',':')))
