# Rohstange → Volumen (cm, VOX 0,25) + Äste. python3 -I vol0.py cerR …  → arbeit/v0_<name>_sdf/_lo.npy, arbeit/v0_<name>_aeste.json
import sys,time,json;sys.path.insert(0,'.')
from rw_lib import *
for n in sys.argv[1:]:
    t=time.time();F,lo=vorbereiten(n,1,1,gl=0.8,k=3);speichere('v0_'+n,F,lo)
    A=aeste(F,lo);json.dump([dict(typ=a['typ'],pfad=a['pfad'].round(3).tolist(),J=np.asarray(a['J']).round(3).tolist(),von=a['von'],bei=a['bei'],L=a['L']) for a in A],open('arbeit/v0_%s_aeste.json'%n,'w'))
    print(n,round(time.time()-t),F.shape,[(a['typ'],round(a['L'],1),a['von'],round(anteil(A[a['von']]['pfad'],min(a['bei'],len(A[a['von']]['pfad'])-1)) if a['von']>=0 else 0,2),np.round(a['pfad'][-1],1).tolist()) for a in A],flush=True)
