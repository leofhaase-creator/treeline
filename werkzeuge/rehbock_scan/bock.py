# Gemeinsame Hilfen: Quellnetz laden, Stange (Seite) heraustrennen, in Bock-Raum bringen (x rechts, y oben, z vorn, Ursprung Rosenmitte)
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
def laden(n):
    d=np.load('arbeit/%s.npz'%n);return {k:d[k] for k in d.files}
def schweissen(P,I,eps):
    """Punkte mit gleicher Lage (UV-Nähte, Teilnetz-Grenzen) verschmelzen. Gibt (Index-Abbildung alt→neu, neue Punkte) zurück."""
    k=np.round(P/eps).astype(np.int64);k-=k.min(0);m=k.max(0)+1
    key=(k[:,0]*m[1]+k[:,1])*m[2]+k[:,2];u,inv=np.unique(key,return_inverse=True)
    first=np.zeros(len(u),np.int64);first[inv[::-1]]=np.arange(len(P))[::-1]
    return inv,P[first]
def komponenten(n,T):
    a=T.reshape(-1);b=np.roll(T,1,axis=1).reshape(-1)
    g=coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n));return connected_components(g,directed=False)
def achse_fit(P,c,a,R,L0,L1):
    """Punkte im Zylinder (Radius R um die Achse c+t·a, t in L0..L1): Schwerpunkt-Linie → verbesserte Achse (Hauptachse)"""
    a=a/np.linalg.norm(a);d=P-c;t=d@a;r=np.linalg.norm(d-np.outer(t,a),axis=1);m=(t>L0)&(t<L1)&(r<R);Q=P[m]
    mu=Q.mean(0);u,s,vt=np.linalg.svd(Q-mu,full_matrices=False);ax=vt[0]
    if ax@a<0:ax=-ax
    return mu,ax,m.sum()

def lokale_achse(P,c0,a0,rb,n=6,tl=1.6,th=1.6,dr=1.5):
    """Achse am Rosenstock: Schwerpunkte zweier dünner Schichten (unter/über der Rose) nahe der Achse, wiederholt."""
    c=np.array(c0,float);a=np.array(a0,float);a/=np.linalg.norm(a)
    for _ in range(n):
        d=P-c;t=d@a;r=np.linalg.norm(d-np.outer(t,a),axis=1)
        lo=(abs(t+tl*rb)<.35*rb)&(r<dr*rb);hi=(abs(t-th*rb)<.35*rb)&(r<dr*rb)
        if lo.sum()<20 or hi.sum()<20:break
        cl=P[lo].mean(0);ch=P[hi].mean(0);a=(ch-cl);a/=np.linalg.norm(a);c=(cl+ch)/2
    return c,a,int(lo.sum()),int(hi.sum())

def stange_raus(d,c,a,rb,tcut,mid_n,mid_d,seite_vz,eps=None,basis_r=None):
    """Stange einer Seite aus dem Quellnetz: Dreiecke jenseits der Ebene (t > tcut entlang a ab c) und auf der richtigen Seite der Mittelebene,
    größte zusammenhängende Komponente, die den Punkt c+a·rb enthält. Rückgabe: Teilnetz (P,N,UV,C,M,I) mit eigenen Indizes + Schweiß-Index"""
    P,I=d['P'],d['I'];eps=eps or rb/300
    inv,Pw=schweissen(P,I,eps)
    # Dreiecke wählen
    t=(P-c)@a;s=((P@mid_n)-mid_d)*seite_vz
    ok=(t>tcut)&(s>0)
    if basis_r:   # nahe der Rose nur innerhalb basis_r·rb von der Achse (Schädelteile über der Schnittebene weg)
        r=np.linalg.norm((P-c)-np.outer(t,a),axis=1);ok&=~((t<basis_r[1]*rb)&(r>basis_r[0]*rb))
    tri=I[ok[I].all(1)]
    tw=inv[tri];n=len(Pw)
    k,lab=komponenten(n,tw)
    seed=np.argmin(np.linalg.norm(Pw-(c+a*rb*1.5),axis=1));cl=lab[seed]
    keep=lab[tw[:,0]]==cl
    return tri[keep]

def tex_laden(pfad,maxpx=None):
    from PIL import Image
    Image.MAX_IMAGE_PIXELS=None
    im=Image.open(pfad).convert('RGB')
    if maxpx and max(im.size)>maxpx:im=im.resize((maxpx,maxpx),Image.LANCZOS)
    return np.asarray(im).astype(np.float32)/255
def tex_farbe(T,uv):
    """Bilinear aus Textur (glTF: v nach unten)"""
    H,W=T.shape[:2];x=uv[:,0]%1*W-.5;y=uv[:,1]%1*H-.5;x0=np.floor(x).astype(int);y0=np.floor(y).astype(int);fx=(x-x0)[:,None];fy=(y-y0)[:,None]
    g=lambda xx,yy:T[np.clip(yy,0,H-1),np.clip(xx,0,W-1)]
    return (g(x0,y0)*(1-fx)*(1-fy)+g(x0+1,y0)*fx*(1-fy)+g(x0,y0+1)*(1-fx)*fy+g(x0+1,y0+1)*fx*fy)
def teilnetz(d,tri):
    used=np.unique(tri);rm=-np.ones(len(d['P']),np.int64);rm[used]=np.arange(len(used))
    return {k:d[k][used] for k in ('P','N','UV','C')}|{'I':rm[tri],'src':used}
def json_speichern(pfad,P,I,C=None,N=None):
    import json
    o={'p':np.round(P,5).reshape(-1).tolist(),'i':I.reshape(-1).tolist()}
    if C is not None:o['c']=np.round(np.clip(C,0,1),3).reshape(-1).tolist()
    open(pfad,'w').write(json.dumps(o))

def kanonisch(P,c0,a0,fwd,rg,tcut):
    """Achse/Rose aus dem herausgetrennten Stangenstück: Achse = Richtung zwischen Schichtschwerpunkten (unten→oben),
    Rosenmitte = Ort des größten Radius in den ersten 3 rg. Rückgabe: R (Zeilen: rechts,oben,vorn), Ursprung c, Rosenradius"""
    a=a0/np.linalg.norm(a0)
    for _ in range(4):
        t=(P-c0)@a;r=np.linalg.norm((P-c0)-np.outer(t,a),axis=1)
        def sl(t0):
            m=(abs(t-t0)<.25*rg)&(r<2.2*rg);return P[m].mean(0)
        cb=sl(tcut+.4*rg);ct=sl(tcut+3.0*rg);a=(ct-cb);a/=np.linalg.norm(a)
    t=(P-cb)@a;q=P-cb-np.outer(t,a);r=np.linalg.norm(q,axis=1)
    best=(0,0)
    for t0 in np.arange(0,5*rg,.1*rg):
        m=(abs(t-t0)<.1*rg)&(r<3*rg)
        if m.sum()>30:
            rr=np.percentile(r[m],92)
            if rr>best[0]:best=(rr,t0)
    return a,cb,best
