# Rosen-Radius im TLR2-Kopf neu setzen: robuster Wert (85 %-Quantil des Abstands zur Rosenmitte unten), nicht der weiteste Perlen-Zacken.
# python3 rose_mass.py datei.bin …   (ändert nur die 4 Byte „rose“ je Stange)
import sys,struct,numpy as np
for f in sys.argv[1:]:
    d=bytearray(open(f,'rb').read());n=struct.unpack_from('<4sII',d,0)[1];o=12;alt=[];neu=[]
    for m in range(n):
        nV,nT,rose,nA=struct.unpack_from('<IIfI',d,o);ko=o+8;o+=16+nA*56
        P=np.frombuffer(bytes(d[o:o+nV*6]),'<i2').reshape(-1,3)/300.;o+=nV*6;o+=nV*3;o+=o%2;o+=nV*4;o+=nV*3;o+=o%2;o+=nT*6
        u=P[P[:,1]<.35][:,[0,2]];c=u.mean(0);r=float(np.quantile(np.linalg.norm(u-c,axis=1),.85))
        struct.pack_into('<f',d,ko,r);alt.append(round(rose,2));neu.append(round(r,2))
    assert o==len(d),(o,len(d));open(f,'wb').write(d);print(f.split('/')[-1],alt,'→',neu)
