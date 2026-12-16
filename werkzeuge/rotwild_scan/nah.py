# Nahbild einer Stelle: python3 -I nah.py name aus.jpg x,y,z radius   (4 Blickrichtungen)
import sys;sys.path.insert(0,'.')
import numpy as np
from skimage.measure import marching_cubes
from rtest import bild
from sicht import schraeg
from PIL import Image
from rw_lib import VOX
def nahbild(n,m,r,px=360):
    F=np.load('arbeit/%s_sdf.npy'%n);lo=np.load('arbeit/%s_lo.npy'%n)
    i0=np.maximum(np.floor((m-r*1.6-lo)/VOX).astype(int),0);i1=np.minimum(np.ceil((m+r*1.6-lo)/VOX).astype(int)+1,np.array(F.shape))
    v,f,_,_=marching_cubes(F[i0[0]:i1[0],i0[1]:i1[1],i0[2]:i1[2]],0,spacing=(VOX,)*3);v+=lo+i0*VOX;ims=[]
    for az,el in [(0,10),(90,10),(200,25),(300,-20)]:
        R=schraeg(az,el);c=R@m;ims.append(bild(v,f,R,px,(c[:2]-r,c[:2]+r)))
    return np.hstack(ims)
if __name__=='__main__':
    Image.fromarray(nahbild(sys.argv[1],np.array([float(x) for x in sys.argv[3].split(',')]),float(sys.argv[4]))).save(sys.argv[2],quality=85)
