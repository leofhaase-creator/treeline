# SDF anzeigen: python3 -I zeig_sdf.py name aus.jpg [ansichten] [step]
import sys;sys.path.insert(0,'.')
import numpy as np
from skimage.measure import marching_cubes
from rtest import blatt
from PIL import Image
from rw_lib import VOX
n=sys.argv[1];F=np.load('arbeit/%s_sdf.npy'%n);lo=np.load('arbeit/%s_lo.npy'%n);st=int(sys.argv[4]) if len(sys.argv)>4 else 2
v,f,_,_=marching_cubes(F[::st,::st,::st],0,spacing=(VOX*st,)*3);v+=lo
print(n,'innen',int((F<0).sum()),'Dreiecke',len(f))
Image.fromarray(blatt(v,f,(sys.argv[3] if len(sys.argv)>3 else 'vorn,seite,oben').split(','),400)).save(sys.argv[2],quality=80)
