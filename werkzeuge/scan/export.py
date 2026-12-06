# Stange als kompakte Binärdatei: Ursprung = Rosenmitte, cm im Scan-Raster (x = Stange, y = Sprossen, z = quer)
import numpy as np,struct,sys
d=np.load('/home/claude/werk/klein.npz');P,C,T=d['P'],d['C'],d['T']
x=P[:,0];m=x<x.min()+.012;B=P[m].mean(0);B[0]=x.min()+.004
Q=(P-B)*100.0  # cm
print('Ausdehnung cm',Q.min(0).round(1),Q.max(0).round(1),'Punkte',len(Q),'Dreiecke',len(T))
q=np.round(Q*500).astype(np.int16)
c=np.clip(np.round(C*255),0,255).astype(np.uint8)
out=struct.pack('<4sII',b'TLST',len(Q),len(T))+q.tobytes()+c.tobytes()
if len(out)%2: out+=b'\0'
out+=T.astype(np.uint16).tobytes()
open(sys.argv[1],'wb').write(out);print('Bytes',len(out))
