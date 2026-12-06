# Geweih aus dem Schädel-Modell speichern: Anzeige-Raum (X rechts, Y oben, Z zum Betrachter), cm, Ursprung Mitte zwischen den Rosen
import numpy as np,struct
from PIL import Image
d=np.load('roh.npz');P,N,UV,I=d['P'],d['N'].astype(np.float64),d['UV'],d['I'];wid=np.load('wid.npy');keep=np.load('keep.npy')[wid];ro=np.load('roses.npy')
tri=I[keep[I].all(1)];used=np.unique(tri);rm=-np.ones(len(P),np.int64);rm[used]=np.arange(len(used))
Q=P[used];NN=N[used];U=UV[used];T=rm[tri]
# Normalen in Welt drehen (Knoten-Matrix ohne Skalierung)
import json
mid=(ro[0,:3]+ro[1,:3])/2
toD=lambda a:np.stack([a[:,2],a[:,1],-a[:,0]],1)
D=toD(Q-mid)*100
W=np.array([[0.03182460694710887,-0.12622152298280476,-0.004140231251779897],[0.12520896371866108,0.032092686200301486,-0.01595600976924238],[0.016484209502988012,-8.13923034360459e-05,0.12919010442286805]]).T
Nw=NN@np.linalg.inv(W);Nw/=np.linalg.norm(Nw,axis=1,keepdims=True);ND=toD(Nw)
print('Punkte',len(D),'Dreiecke',len(T),'Ausdehnung cm',D.min(0).round(1),D.max(0).round(1),'UV',U.min(0).round(3),U.max(0).round(3))
q=np.round(D*300).astype(np.int16);n8=np.round(ND*127).astype(np.int8);u16=np.round(np.clip(U,0,1)*65535).astype(np.uint16)
out=struct.pack('<4sII',b'TLG2',len(D),len(T))+q.tobytes()+n8.tobytes()
if len(out)%2:out+=b'\0'
out+=u16.tobytes()+T.astype(np.uint16).tobytes()
open('/home/claude/src_zip/treeline/test/hirsch_geweih.bin','wb').write(out);print('Bytes',len(out))
# Textur: Farbe × Schatten (AO), 2048 px
col=Image.open('img0.jpg').convert('RGB').resize((2048,2048),Image.LANCZOS);ao=Image.open('img2.png').convert('L').resize((2048,2048),Image.LANCZOS)
c=np.asarray(col).astype(np.float32);a=np.asarray(ao).astype(np.float32)/255;c*=(.72+.28*a)[...,None]
Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save('/home/claude/src_zip/treeline/test/hirsch_geweih.jpg',quality=86)
import os;print('Textur',os.path.getsize('/home/claude/src_zip/treeline/test/hirsch_geweih.jpg'))
