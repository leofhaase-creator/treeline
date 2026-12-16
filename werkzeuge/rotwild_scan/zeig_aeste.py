# Volumen + Äste mit Nummern: python3 -I zeig_aeste.py name aus.jpg   (liest arbeit/<name>_sdf, _aeste.json)
import sys,json;sys.path.insert(0,'.')
import numpy as np
from skimage.measure import marching_cubes
from rtest import bild,VIEWS
from sicht import schraeg
from PIL import Image,ImageDraw
from rw_lib import VOX,anteil
def blatt(n,aus,px=450):
    F=np.load('arbeit/%s_sdf.npy'%n);lo=np.load('arbeit/%s_lo.npy'%n);A=json.load(open('arbeit/%s_aeste.json'%n))
    v,f,_,_=marching_cubes(F[::2,::2,::2],0,spacing=(VOX*2,)*3);v+=lo;ims=[]
    for R in [VIEWS['vorn'],VIEWS['seite'],schraeg(40,20)]:
        Q=v@R.T;a=Q[:,:2].min(0);b=Q[:,:2].max(0);im=Image.fromarray(bild(v,f,R,px,(a,b)));dr=ImageDraw.Draw(im);s=px/max(b-a)*0.95
        for i,x in enumerate(A):
            p=np.array(x['pfad']);t=p[-1]@R.T;X=(t[0]-a[0])*s+px*.025;Y=px-((t[1]-a[1])*s+px*.025)
            fr=anteil(np.array(A[x['von']]['pfad']),min(x['bei'],len(A[x['von']]['pfad'])-1)) if x['von']>=0 else 0
            dr.text((X+3,Y-6),'%d %s %.2f'%(i,x['typ'][:2],fr),fill=(255,90,60))
        ims.append(np.asarray(im))
    im=Image.fromarray(np.hstack(ims));dr=ImageDraw.Draw(im);dr.text((6,6),n+'  L=%.0f cm'%A[0]['L'],fill=(255,255,255));im.save(aus,quality=80)
if __name__=='__main__':blatt(sys.argv[1],sys.argv[2])
