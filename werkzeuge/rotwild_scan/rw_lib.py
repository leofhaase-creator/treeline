# Bausteine für die Rotwild-Stufen (Kopie von rehbock_scan/stufen_lib.py, Maße für Rotwild: VOX 0,25 cm, Rose ≈ 3 cm)
# Ursprünglich: Bausteine für die Rehbock-Stufen aus mehreren Scans (alles im Volumen = Signed-Distance-Feld, cm, VOX 0,04):
# vorbereiten (Rohstange → Volumen in Zielgröße), Äste finden, Spross aus einem anderen Scan anschweißen (glatte Vereinigung, keine Naht),
# Spitze abstumpfen. Bock-Raum: x rechts, y hoch (Rosennormale), z vorn, y=0 Unterseite.
import sys,json;sys.path.insert(0,'.')
import numpy as np
from scipy import ndimage as ndi
from feld import loecher_fuellen,volumen2,glaetten
from skelett import skelett,glatt
VOX=0.25
K=3.0/1.15   # Rotwild-Rose / Rehbock-Rose: Rehbock-Maße in cm × K
def strecken(P,S,y0=.9*K,y1=2.8*K):
    y=P[:,1];yy=np.linspace(0,max(y.max(),y1)+1,6000);uu=np.clip((yy-y0)/(y1-y0),0,1);uu=uu*uu*(3-2*uu);G=np.concatenate([[0],np.cumsum((uu[1:]+uu[:-1])/2*np.diff(yy))])
    Q=P.copy();Q[:,1]=y+(S-1)*np.interp(np.maximum(y,0),yy,G);return Q
from feld import zylinder
def boden(P,I):
    r=np.linalg.norm(P[P[:,1]<0.5*K][:,[0,2]],axis=1);r=r[r<np.median(r)*1.6];rc=float(r.max())+0.15*K
    Z,ZI=zylinder(rc,-0.25*K,0.05*K,64);return np.vstack([P,Z]),np.vstack([I,ZI+len(P)])
BODEN_Y=0.5
def boden_ab(F,lo,vox):
    y=lo[1]+np.arange(F.shape[1])*vox;return np.maximum(F,(BODEN_Y-y)[None,:,None]).astype(np.float32)
def lade(name):return np.load('arbeit/%s_sdf.npy'%name),np.load('arbeit/%s_lo.npy'%name)
def speichere(name,F,lo):np.save('arbeit/%s_sdf.npy'%name,F.astype(np.float32));np.save('arbeit/%s_lo.npy'%name,lo)
def bogen(p):return float(np.linalg.norm(np.diff(p,axis=0),axis=1).sum())
# Aufrichten (nur Haltung, Form bleibt): die p1-Stangen stehen am Schädel stark nach hinten geneigt (ca. 45° zur Rose).
# Drehung um die Querachse, ab 1 cm über der Rose weich eingeblendet (Rose selbst bleibt plan auf der Haut). Grad je Stange.
AUFRICHTEN={}
def aufrichten(P,grad,y0=1.0,y1=7.0):
    t=np.clip((P[:,1]-y0)/(y1-y0),0,1);f=np.radians(grad)*t*t*(3-2*t);c,s=np.cos(f),np.sin(f);Q=P.copy()
    Q[:,1]=P[:,1]*c-P[:,2]*s;Q[:,2]=P[:,2]*c+P[:,1]*s;return Q
def vorbereiten(roh,su,sy,gl=0.8,k=3):
    d=np.load('arbeit/roh_%s.npz'%roh);P=d['P']*su;I=d['I']
    if roh in AUFRICHTEN:P=aufrichten(P,AUFRICHTEN[roh])
    if sy!=1:P=strecken(P,sy)
    P,I=boden(*loecher_fuellen(P,I));F,lo=volumen2(P,I,VOX,k=k);F=boden_ab(glaetten(F,gl),lo,VOX)
    return F,lo
def probe(F,lo,p,order=1,aussen=5.0):
    c=((np.atleast_2d(p)-lo)/VOX).T;return ndi.map_coordinates(F,c,order=order,mode='constant',cval=aussen)
def aeste(F,lo,min_ast=4.0,max_aeste=10):
    """Skelett + Einordnung: 0 = Stange, sonst 'vorn'/'hinten' (Spitze vor/hinter dem Abzweig) bzw. 'gabel' (Ast eines Sprosses)"""
    A,_=skelett(F,lo,VOX,step=2,min_ast=min_ast,max_aeste=max_aeste,basis_y=1.0,min_y=4.0)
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
def smax(a,b,k):return -smin(-a,-b,k)
def seg_abst(X,A,B):
    ab=B-A;t=np.clip(((X-A)@ab)/max(ab@ab,1e-9),0,1);return np.linalg.norm(X-(A+t[:,None]*ab),axis=1)
def anschweissen(Fh,loh,M_h,b_h,ziel_h,Fd,lod,ast,eltern,sigma=None,tief=.15,k=None,fac=1.0,roehre_f=1.1,dick=1.0):
    """Spross 'ast' (aus aeste() des Spenders, Eltern-Pfad 'eltern') an die Stelle M_h (Achse des Wirts, Richtung b_h) setzen.
    Richtung: wie beim Spender relativ zu seiner Stange; seitlich zur Zielrichtung ziel_h gedreht.
    Maß: quer σq = Radienverhältnis·dick (der Spross-Fuß passt zur Wirtsstange wie beim Spender), längs ab dem Fuß σL = σq·fac.
    Der Spross wird ab seinem Austritt aus der Spenderstange genommen (Ebene + Röhre + Kapsel, weich), hinter der Ebene
    als sich verjüngender Kegel in den Wirt fortgesetzt; Vereinigung mit großem Übergang (keine Naht, keine Kante)."""
    from scipy.spatial import cKDTree
    p=ast['pfad'];J=np.asarray(ast['J'],float);bi=min(ast['bei'],len(eltern)-1);b_d=tangente(eltern,bi)
    j0=int(np.argmin(np.linalg.norm(p-J,axis=1)));q=p[j0:]
    s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);i1=int(np.argmin(np.abs(s-min(1.2*K,s[-1]*.4))))
    d_d=q[i1]-J;d_d/=np.linalg.norm(d_d)
    el=np.asarray(eltern);r_el=np.maximum(-probe(Fd,lod,el),0.05);te=cKDTree(el)
    de,ie=te.query(q);rq=-probe(Fd,lod,q)
    aus=np.nonzero(de>r_el[ie]*roehre_f+0.05*K)[0];ib=int(aus[0]) if len(aus) else len(q)//4
    B_d=q[ib];r_b=float(max(rq[ib],0.05))
    ib2=min(ib+8,len(q)-1);d_b=q[ib2]-q[max(ib-8,0)];d_b/=np.linalg.norm(d_b)
    r_h=float(-probe(Fh,loh,M_h)[0]);r_d=float(-probe(Fd,lod,J)[0])
    sq=r_h/r_d*dick;sL=sigma or sq*fac
    D=rahmen(b_d,d_d);H=rahmen(b_h,ziel_h);R=H@D.T;d_h=R@d_d
    aB=float((B_d-J)@d_b);O=M_h-d_h*tief*r_h
    def zu_spender(X):                         # Wirt → Spender
        u=(X-O)@R;a=u@d_b;up=u-a[:,None]*d_b
        ad=np.where(a<=sq*aB,a/sq,aB+(a-sq*aB)/sL);return J+up/sq+ad[:,None]*d_b
    def zu_wirt(Y):                            # Spender → Wirt
        w=Y-J;a=w@d_b;wp=w-a[:,None]*d_b
        ah=np.where(a<=aB,a*sq,sq*aB+(a-aB)*sL);return O+(R@(wp*sq+ah[:,None]*d_b).T).T
    rt=np.maximum(rq,0.02);Qh=zu_wirt(q)
    rmax=float(rt.max())*max(sq,1)*1.8+0.4*K
    need_lo=np.minimum(Qh.min(0),M_h)-rmax-.3;need_hi=np.maximum(Qh.max(0),M_h)+rmax+.3;hih=loh+(np.array(Fh.shape)-1)*VOX
    pl=np.maximum(np.ceil((loh-need_lo)/VOX).astype(int),0);ph=np.maximum(np.ceil((need_hi-hih)/VOX).astype(int),0)
    if pl.any() or ph.any():Fh=np.pad(Fh,[(pl[i],ph[i]) for i in range(3)],constant_values=2.0);loh=loh-pl*VOX
    lo_b=np.maximum(np.floor((need_lo-loh)/VOX).astype(int),0);hi_b=np.minimum(np.ceil((need_hi-loh)/VOX).astype(int)+1,np.array(Fh.shape))
    ii=np.stack(np.meshgrid(*[np.arange(lo_b[i],hi_b[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    X=loh+ii*VOX;Xd=zu_spender(X)
    kr=0.35*r_b;tr=cKDTree(q);ta=cKDTree(q[ib:])
    # nur der Spross: näher an seinem Pfad (ab Austritt) als an der Spenderstange (weiche Mittelfläche, keine Ebene) und in einer Kapsel um ihn
    de,_=te.query(Xd);da,_=ta.query(Xd);dd,ix=tr.query(Xd)
    kaps=dd-(np.minimum(rt[ix],rt[len(rt)//3:].max()*1.3)*1.6+0.2*K)
    Ft=smax(smax(probe(Fd,lod,Xd),(da-de)*0.5,kr),kaps,kr)*sq
    k=k or 1.0*r_h
    alt=Fh[ii[:,0],ii[:,1],ii[:,2]]
    Fh=Fh.copy();Fh[ii[:,0],ii[:,1],ii[:,2]]=smin(alt,Ft,k).astype(np.float32)
    info=dict(sigma=sL,sq=sq,r_d=r_d,r_h=r_h,r_b=r_b,M_h=M_h.tolist(),d_h=d_h.tolist(),spitze=Qh[-1].tolist(),L_spross=float((s[-1]-s[ib])*sL),lo=loh)
    return Fh,info
def abstumpfen(F,lo,mitte,radius,sigma_vox=3.0,stark=1.0):
    """Gaußglättung des Feldes nur in einer Kugel um 'mitte' (weich eingeblendet): Spitze wird runder und etwas kürzer."""
    G=ndi.gaussian_filter(F,sigma_vox)
    ii=np.indices(F.shape).reshape(3,-1).T;X=lo+ii*VOX;r=np.linalg.norm(X-mitte,axis=1)
    w=np.clip(1-r/radius,0,1);w=w*w*(3-2*w)*stark
    return (F.reshape(-1)*(1-w)+G.reshape(-1)*w).reshape(F.shape).astype(np.float32)
