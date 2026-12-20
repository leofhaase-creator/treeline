# Rohstange → Löcher füllen → Maßstab (einheitlich su, Länge sy) → Volumen (SDF, cm) → glätten. python3 -I vorbereiten.py capR su sy glatt
import sys,time;sys.path.insert(0,'.')
from bau import *
from feld import *
VOX=0.04
def vorbereiten(name,su,sy,gl):
    d=np.load('arbeit/roh_%s.npz'%name);P=d['P']*su;I=d['I']
    P=strecken(P,sy) if sy!=1 else P
    P,I=loecher_fuellen(P,I);sdf,lo=volumen(P,I,VOX);sdf=glaetten(sdf,gl)
    np.save('arbeit/%s_sdf.npy'%name,sdf.astype(np.float32));np.save('arbeit/%s_lo.npy'%name,lo)
    return sdf,lo
if __name__=='__main__':
    a=sys.argv[1:]
    for i in range(0,len(a),4):
        t0=time.time();vorbereiten(a[i],float(a[i+1]),float(a[i+2]),float(a[i+3]));print(a[i],time.time()-t0,flush=True)
