import sys,time;sys.path.insert(0,'.')
from bau import *
d=laden('capreolus');SC=0.082;S=1.5
for k in sys.argv[1]:
    t0=time.time();Q,I,info=kanon(d,CAP,k,SC);Q2=strecken(Q,S)
    Q2,I=loecher_fuellen(Q2,I);sdf,lo=volumen(Q2,I,0.04);print(k,'volumen',time.time()-t0,flush=True)
    sdf=glaetten(sdf,0.6)
    v,f,nr=zu_netz(sdf,lo,0.04);print(' MC',len(v),len(f),time.time()-t0,Q2.max(0).round(2),flush=True)
    np.save('arbeit/cap%s_sdf.npy'%k,sdf);np.save('arbeit/cap%s_lo.npy'%k,lo)
    np.savez('arbeit/cap%s_hoch.npz'%k,v=v,f=f);json_speichern('arbeit/cap%s_hoch.json'%k,v,f,None)
