# Bausteine für die Rehbock-Stufen aus mehreren Scans (alles im Volumen = Signed-Distance-Feld, cm, VOX 0,04):
# vorbereiten (Rohstange → Volumen in Zielgröße), Äste finden, Spross aus einem anderen Scan anschweißen (glatte Vereinigung, keine Naht),
# Spitze abstumpfen. Bock-Raum: x rechts, y hoch (Rosennormale), z vorn, y=0 Unterseite.
import sys,json;sys.path.insert(0,'.')
import numpy as np
from scipy import ndimage as ndi
from feld import loecher_fuellen,volumen2,glaetten
from bau import strecken
from messen import boden,boden_ab
from skelett import skelett,glatt
VOX=0.04
def lade(name):return np.load('arbeit/%s_sdf.npy'%name),np.load('arbeit/%s_lo.npy'%name)
def speichere(name,F,lo):np.save('arbeit/%s_sdf.npy'%name,F.astype(np.float32));np.save('arbeit/%s_lo.npy'%name,lo)
def bogen(p):return float(np.linalg.norm(np.diff(p,axis=0),axis=1).sum())
def vorbereiten(roh,su,sy,gl=0.8,k=4):
    d=np.load('arbeit/roh_%s.npz'%roh);P=d['P']*su;I=d['I']
    if sy!=1:P=strecken(P,sy)
    P,I=boden(*loecher_fuellen(P,I));F,lo=volumen2(P,I,VOX,k=k);F=boden_ab(glaetten(F,gl),lo,VOX)
    return F,lo
def probe(F,lo,p,order=1,aussen=5.0):
    c=((np.atleast_2d(p)-lo)/VOX).T;return ndi.map_coordinates(F,c,order=order,mode='constant',cval=aussen)
def aeste(F,lo,min_ast=1.0):
    """Skelett + Einordnung: 0 = Stange, sonst 'vorn'/'hinten' (Spitze vor/hinter dem Abzweig) bzw. 'gabel' (Ast eines Sprosses)"""
    A,_=skelett(F,lo,VOX,step=2,min_ast=min_ast)
    out=[]
    for i,a in enumerate(A):
        p=glatt(a['pfad'],7)
        if i==0:typ='stange';J=p[0]
        else:
            par=A[a['von']]['pfad'];J=par[min(a['bei'],len(par)-1)];typ='vorn' if p[-1,2]-J[2]>0 else 'hinten'
            if a['von']!=0:typ='gabel'
        out.append(dict(typ=typ,pfad=p,J=J,von=a['von'],bei=a['bei'],L=bogen(p)))
    return out
def tangente(p,i,n=4):
    a=p[max(i-n,0)];b=p[min(i+n,len(p)-1)];t=b-a;return t/np.linalg.norm(t)
def bei_anteil(p,f):
    s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]);return int(np.argmin(np.abs(s-f*s[-1])))
def anteil(p,i):
    s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]);return s[i]/s[-1]
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def rahmen(b,p):
    b=b/np.linalg.norm(b);p=p-b*(p@b);p/=np.linalg.norm(p);return np.column_stack([b,p,np.cross(b,p)])
def anschweissen(Fh,loh,M_h,b_h,ziel_h,Fd,lod,ast,eltern,sigma=None,tief=.35,k=None,fac=1.0):
    """Spross 'ast' (aus aeste() des Spenders, Eltern-Pfad 'eltern') an die Stelle M_h (Achse des Wirts, Richtung b_h) setzen.
    Richtung: wie beim Spender relativ zu seiner Stange; seitlich zur Zielrichtung ziel_h gedreht. Größe: sigma (sonst Radienverhältnis × fac).
    Der Spross wird ab der Oberfläche seiner Spenderstange genommen, 'tief'·Radius in den Wirt gesenkt und weich vereinigt (keine Naht)."""
    p=ast['pfad'];J=ast['J'];bi=min(ast['bei'],len(eltern)-1);b_d=tangente(eltern,bi)
    j0=int(np.argmin(np.linalg.norm(p-J,axis=1)));q=p[j0:]
    s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);i1=int(np.argmin(np.abs(s-min(1.2,s[-1]*.4))))
    d_d=q[i1]-J;d_d/=np.linalg.norm(d_d)
    r_d=float(-probe(Fd,lod,J)[0]);r_h=float(-probe(Fh,loh,M_h)[0])
    sigma=sigma or r_h/r_d*fac
    D=rahmen(b_d,d_d);H=rahmen(b_h,ziel_h);R=H@D.T;d_h=R@d_d
    # Spross allein: hinter der Ebene (Spenderstangen-Oberfläche) weg, und nur nahe am Spross-Pfad
    rt=-probe(Fd,lod,q)
    tief_h=tief*r_h
    # Bereich im Wirt: Hülle der abgebildeten Pfadpunkte
    Qh=M_h+(R@((q-J).T)).T*sigma-d_h*tief_h
    rmax=float(rt.max())*sigma*1.8+0.3
    lo_b=np.maximum(np.floor((Qh.min(0)-rmax-loh)/VOX).astype(int),0);hi_b=np.minimum(np.ceil((Qh.max(0)+rmax-loh)/VOX).astype(int)+1,np.array(Fh.shape))
    ii=np.stack(np.meshgrid(*[np.arange(lo_b[i],hi_b[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    X=loh+ii*VOX
    Xd=J+((X-M_h+d_h*tief_h)@R)/sigma      # Rᵀ·(x) als Zeilen: x@R
    Ft=probe(Fd,lod,Xd)
    ebene=(r_d*.95)-(Xd-J)@d_d               # >0 = vor der Spenderstangen-Oberfläche → weg
    from scipy.spatial import cKDTree
    tr=cKDTree(q);dd,ix=tr.query(Xd);kaps=dd-(rt[ix]*1.5+0.15)
    Ft=np.maximum(np.maximum(Ft,ebene),kaps)*sigma
    k=k or 0.45*r_h
    alt=Fh[ii[:,0],ii[:,1],ii[:,2]]
    Fh=Fh.copy();Fh[ii[:,0],ii[:,1],ii[:,2]]=smin(alt,Ft,k).astype(np.float32)
    info=dict(sigma=sigma,r_d=r_d,r_h=r_h,M_h=M_h.tolist(),d_h=d_h.tolist(),spitze=(M_h+(R@(q[-1]-J))*sigma-d_h*tief_h).tolist(),L_spross=float(s[-1]*sigma))
    return Fh,info
def abstumpfen(F,lo,mitte,radius,sigma_vox=3.0,stark=1.0):
    """Gaußglättung des Feldes nur in einer Kugel um 'mitte' (weich eingeblendet): Spitze wird runder und etwas kürzer."""
    G=ndi.gaussian_filter(F,sigma_vox)
    ii=np.indices(F.shape).reshape(3,-1).T;X=lo+ii*VOX;r=np.linalg.norm(X-mitte,axis=1)
    w=np.clip(1-r/radius,0,1);w=w*w*(3-2*w)*stark
    return (F.reshape(-1)*(1-w)+G.reshape(-1)*w).reshape(F.shape).astype(np.float32)
