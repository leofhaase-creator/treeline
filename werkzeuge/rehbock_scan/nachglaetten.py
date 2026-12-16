# Hochnetze nachglätten (Scan-Rauschen weg): python3 -I nachglaetten.py R 0.6 L 1.0
import sys;sys.path.insert(0,'.')
from export import *
from skimage.measure import marching_cubes
a=sys.argv[1:]
for k,s in zip(a[::2],a[1::2]):
    F0=np.load('arbeit/cap%s_sdf.npy'%k);lo=np.load('arbeit/cap%s_lo.npy'%k);F=ndi.gaussian_filter(F0,float(s))
    v,f,_,_=marching_cubes(F,0,spacing=(VOX,)*3);v=v+lo
    np.save('arbeit/cap%s_sdf.npy'%k,F.astype(np.float32));np.savez('arbeit/cap%s_hoch.npz'%k,v=v,f=f);print(k,len(v),len(f))
