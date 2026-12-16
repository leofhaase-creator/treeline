# Hochauflösende Stangen → Spielnetz (≤7000 Dreiecke je Stange) + Farb- und Normalentextur + Binärdatei TLR1.
# Aufruf: python3 -I export.py ausgabe_prefix  (liest arbeit/<quelle><Seite>_hoch.npz/_sdf.npy)
import sys,struct,time;sys.path.insert(0,'.')
import numpy as np
from scipy import ndimage as ndi
from PIL import Image,ImageDraw
import fast_simplification as fs,xatlas
VOX=0.04
def lade(name):
    z=np.load('arbeit/%s_hoch.npz'%name);return z['v'],z['f'],np.load('arbeit/%s_sdf.npy'%name),np.load('arbeit/%s_lo.npy'%name)
def probe(F,lo,p,order=1):
    c=((p-lo)/VOX).T;return ndi.map_coordinates(F,c,order=order,mode='nearest')
def gradient(F,lo,p,h=VOX*.75):
    g=np.zeros_like(p)
    for i in range(3):
        d=np.zeros(3);d[i]=h;g[:,i]=(probe(F,lo,p+d)-probe(F,lo,p-d))/(2*h)
    n=np.linalg.norm(g,axis=1,keepdims=True);return g/np.maximum(n,1e-9)
def vereinfachen(v,f,ziel,F,lo):
    v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=1-ziel/len(f),agg=7)
    v2=v2.astype(np.float64)
    for _ in range(3):   # zurück auf die Fläche (Newton-Schritt entlang des Verlaufs)
        d=probe(F,lo,v2);g=gradient(F,lo,v2);v2=v2-g*d[:,None]*.8
    return v2,f2
import scipy.sparse as sp
def glaetten_netz(v,f,it=40,lam=.5):
    n=len(v);e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n));A=((A+A.T)>0).astype(float).tocsr()
    d=np.asarray(A.sum(1)).ravel();v=v.copy()
    for _ in range(it):v=v+lam*((A@v)/d[:,None]-v)
    return v
def uv_packen(meshes,res=1024,pad=5):
    """xatlas mit fester Texeldichte; Dichte per Halbierung so wählen, dass der Atlas in res×res passt"""
    lo_,hi_=20.,120.;best=None
    for _ in range(9):
        tpu=(lo_+hi_)/2
        at=xatlas.Atlas()
        for v,f in meshes:at.add_mesh(v.astype(np.float32),f.astype(np.uint32))
        co=xatlas.ChartOptions();co.max_iterations=4;co.normal_deviation_weight=1.0;po=xatlas.PackOptions();po.padding=pad;po.bilinear=True;po.rotate_charts=True;po.texels_per_unit=tpu;po.resolution=0
        at.generate(co,po)
        if at.width<=res and at.height<=res:best=(at,tpu);lo_=tpu
        else:hi_=tpu
    at,tpu=best;out=[]
    for i in range(len(meshes)):
        vm,idx,uv=at.get_mesh(i);out.append((vm,idx,uv))
    print('Texeldichte',round(tpu,1),'pro cm, Atlas',at.width,at.height)
    return out,at.width,at.height
def texel_info(uvs,idx,W,H):
    """ID-Bild (Dreieck je Texel), Füllung der Ränder durch nächstes Dreieck"""
    im=Image.new('I',(W,H),0);dr=ImageDraw.Draw(im)
    for t,(a,b,c) in enumerate(idx):
        pts=[(uvs[a,0]*W,uvs[a,1]*H),(uvs[b,0]*W,uvs[b,1]*H),(uvs[c,0]*W,uvs[c,1]*H)];dr.polygon(pts,fill=t+1)
    ID=np.asarray(im).astype(np.int64)-1;gueltig=ID>=0
    ind=ndi.distance_transform_edt(~gueltig,return_distances=False,return_indices=True)
    return ID,gueltig,ind
