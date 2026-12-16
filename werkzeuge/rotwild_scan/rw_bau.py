# Baukasten für die Rotwild-Stufen (Volumen = Signed-Distance-Feld, cm, VOX 0,25). Alles aus den Scan-Stangen (arbeit/v0_*):
#   entfernen()   – Spross weg: Feld nur, wo es näher an der Stange als am Spross liegt; Stange selbst geschützt; Stelle weich verschliffen
#   oben_tauschen() – Stange ab einem Punkt kappen und das Oberteil (Krone, Gabel, Spitze) eines anderen Scans ansetzen (Querschnitt angepasst, weich vereinigt)
#   spross()      – einzelnen Spross aus einem anderen Scan ansetzen (rehbock anschweissen)
#   auf_laenge()  – Stange auf Ziellänge (Bogen der Mittellinie), Dicke wächst schwächer als die Länge
import sys,json;sys.path.insert(0,'.')
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from rw_lib import *
def verschleifen(F,lo,m,r,s):
    i0=np.maximum(np.floor((m-r-lo)/VOX).astype(int),0);i1=np.minimum(np.ceil((m+r-lo)/VOX).astype(int)+1,np.array(F.shape))
    sl=tuple(slice(i0[i],i1[i]) for i in range(3));F=F.copy();F[sl]=abstumpfen(F[sl],lo+i0*VOX,m,r,s,1.0);return F
def lade_v0(n,pre='v0_'):
    F,lo=lade(pre+n);A=json.load(open('arbeit/%s%s_aeste.json'%(pre,n)))
    for a in A:a['pfad']=np.array(a['pfad']);a['J']=np.array(a['J'])
    return F,lo,A
def spiegeln(F,lo,A):
    """an der Ebene x=0 spiegeln (zweite Seite aus einer einzelnen Stange)"""
    nx=F.shape[0];lo2=lo.copy();lo2[0]=-(lo[0]+(nx-1)*VOX);f=np.array([-1,1,1.])
    return F[::-1].copy(),lo2,[dict(a,pfad=a['pfad']*f,J=a['J']*f) for a in A]
def kind_von(A,i):
    """alle Äste, die (mittelbar) an Ast i hängen"""
    out=[];todo=[i]
    while todo:
        j=todo.pop();k=[n for n,a in enumerate(A) if a['von']==j];out+=k;todo+=k
    return out
def ausgang(F,lo,A,i):
    """Pfad des Astes i ab dem Austritt aus seinem Elternast"""
    a=A[i];el=A[a['von']]['pfad'];p=a['pfad'];r=np.maximum(-probe(F,lo,el),.1);d,ix=cKDTree(el).query(p)
    k=np.nonzero(d>r[ix]*1.15+.3)[0];return p[k[0]:] if len(k) else p[len(p)//3:]
def box_idx(F,lo,pmin,pmax):
    i0=np.maximum(np.floor((pmin-lo)/VOX).astype(int),0);i1=np.minimum(np.ceil((pmax-lo)/VOX).astype(int)+1,np.array(F.shape))
    return i0,i1
def gitterpunkte(lo,i0,i1):
    ii=np.stack(np.meshgrid(*[np.arange(i0[k],i1[k]) for k in range(3)],indexing='ij'),-1).reshape(-1,3);return ii,lo+ii*VOX
def entfernen(F,lo,A,i,glatt=2.0):
    """Ast i (mit allen Kindern) entfernen; Elternast bleibt unversehrt. Danach weich verschleifen."""
    alle=[i]+kind_von(A,i);el=A[A[i]['von']]['pfad']
    weg=np.vstack([ausgang(F,lo,A,i)]+[A[j]['pfad'] for j in alle[1:]])
    bleib=np.vstack([el]+[A[j]['pfad'] for j in range(len(A)) if j not in alle and j!=A[i]['von']])   # Stange + alle anderen Äste
    r_el=np.maximum(-probe(F,lo,el),.2);rmax=float(-probe(F,lo,weg).min())+3
    i0,i1=box_idx(F,lo,weg.min(0)-rmax-2,weg.max(0)+rmax+2);ii,X=gitterpunkte(lo,i0,i1)
    de,ie=cKDTree(el).query(X,workers=-1);db,_=cKDTree(bleib).query(X,workers=-1);dw,_=cKDTree(weg).query(X,workers=-1)
    f=F[ii[:,0],ii[:,1],ii[:,2]];g=smax(f,(db-dw)*.5,.8)                         # nur, was näher an Stange/anderen Ästen liegt
    rohr=de-r_el[ie]*.97;g=smin(g,np.maximum(rohr,f),.6)                       # Stange selbst schützen (nie tiefer als ihr Innenkreis)
    F=F.copy();F[ii[:,0],ii[:,1],ii[:,2]]=g.astype(np.float32)
    J=A[i]['J'];rj=float(-probe(F,lo,J)[0]) if probe(F,lo,J)[0]<0 else 2.
    return verschleifen(F,lo,J,glatt*max(rj,1.5)+2,3.0)
def teil_oben(A,i0,ia=None):
    """Punktmengen: Oberteil der Stange ab Index i0 (mit allen Ästen, die ab Index ia abzweigen) und Unterteil"""
    st=A[0]['pfad'];oben=[st[i0:]];unten=[st[:i0+1]];ia=i0 if ia is None else ia
    for n,a in enumerate(A):
        if a['von']!=0:continue
        g=[a['pfad']]+[A[j]['pfad'] for j in kind_von(A,n)]
        (oben if a['bei']>=ia else unten).extend(g)
    return np.vstack(oben),np.vstack(unten)
def rahmen2(t,ref):
    t=t/np.linalg.norm(t);p=ref-t*(ref@t);p/=np.linalg.norm(p);return np.column_stack([t,p,np.cross(t,p)])
def radius_bei(F,lo,p,i,n=4):
    return float(np.median(-probe(F,lo,p[max(i-n,0):i+n+1])))
def oben_tauschen(Fh,loh,Ah,f_h,Fd,lod,Ad,f_d,k=None,glatt=1.6,dreh=0.0,quer=1.0,lt=5.0,warn=True):
    """Stange des Wirts ab Anteil f_h kappen, Oberteil des Spenders ab Anteil f_d ansetzen. Übergang ohne Naht: auf der Länge lt·r
    werden die beiden Felder (Wirt-Stange und Spender-Stange, Querschnitt angeglichen) stufenlos ineinander überblendet.
    dreh = Drehung des Spender-Oberteils um die Stangenachse (Grad). Rückgabe: Feld, lo, Maßstab des Spenders"""
    ph=Ah[0]['pfad'];pd=Ad[0]['pfad'];ih=bei_anteil(ph,f_h);idd=bei_anteil(pd,f_d)
    Bh=ph[ih];th=tangente(ph,ih,6);Bd=pd[idd];td=tangente(pd,idd,6)
    rh=radius_bei(Fh,loh,ph,ih);rd=radius_bei(Fd,lod,pd,idd);s=rh/rd*quer;k=k or .7*rh;LT=lt*rh
    Z=np.array([0,0,1.]);D=rahmen2(td,Z);H=rahmen2(th,Z)
    if dreh:c,sn=np.cos(np.radians(dreh)),np.sin(np.radians(dreh));Rx=np.array([[1,0,0],[0,c,-sn],[0,sn,c]]);H=H@Rx
    R=H@D.T
    stp=float(np.median(np.linalg.norm(np.diff(ph,axis=0),axis=1)));jh=min(ih+int((LT/2+rh)/stp)+1,len(ph)-2);ob_h,un_h=teil_oben(Ah,jh,ih)
    std=float(np.median(np.linalg.norm(np.diff(pd,axis=0),axis=1)));jd=max(idd-int((LT/2+rh)/s/std)-1,1);ob_d,un_d=teil_oben(Ad,jd,idd)
    if warn:   # Übergangszone frei von Ästen?
        for nm,AA,i0_,i1_ in (('Wirt',Ah,2*ih-jh,jh),('Spender',Ad,jd,2*idd-jd)):
            for n,a in enumerate(AA):
                if n>0 and a['von']==0 and i0_<=a['bei']<=i1_:print('  WARNUNG: %s-Ast %d in der Übergangszone'%(nm,n),flush=True)
    Q=Bh+(ob_d-Bd)@R.T*s;rmax=float(-probe(Fd,lod,ob_d).min())*s+3
    need_lo=np.minimum(Q.min(0),loh)-rmax;need_hi=np.maximum(Q.max(0),loh+(np.array(Fh.shape)-1)*VOX)+rmax
    pl=np.maximum(np.ceil((loh-need_lo)/VOX).astype(int),0);hi=loh+(np.array(Fh.shape)-1)*VOX;pu=np.maximum(np.ceil((need_hi-hi)/VOX).astype(int),0)
    if pl.any() or pu.any():Fh=np.pad(Fh,[(pl[i],pu[i]) for i in range(3)],constant_values=5.0);loh=loh-pl*VOX
    # 1) Wirt kappen: Feld nur, wo es näher am Unterteil liegt (Schnitt knapp über dem Übergang)
    i0,i1=box_idx(Fh,loh,ob_h.min(0)-12,ob_h.max(0)+12);ii,X=gitterpunkte(loh,i0,i1)
    do,_=cKDTree(ob_h).query(X,workers=-1);du,_=cKDTree(un_h).query(X,workers=-1)
    Fh=Fh.copy();f=Fh[ii[:,0],ii[:,1],ii[:,2]];Fh[ii[:,0],ii[:,1],ii[:,2]]=smax(f,(du-do)*.5,.6*rh).astype(np.float32)
    # 2) Spender-Oberteil ins Wirtsgitter; am Übergang Überblendung entlang der Achse, sonst weiche Vereinigung
    i0,i1=box_idx(Fh,loh,Q.min(0)-rmax,Q.max(0)+rmax);ii,X=gitterpunkte(loh,i0,i1)
    Y=Bd+((X-Bh)/s)@R;fd=probe(Fd,lod,Y);do,_=cKDTree(ob_d).query(Y,workers=-1);du,_=cKDTree(un_d).query(Y,workers=-1)
    ft=smax(fd,(do-du)*.5,.6*rd)*s;f=Fh[ii[:,0],ii[:,1],ii[:,2]]
    u=(X-Bh)@th;rho=np.linalg.norm((X-Bh)-np.outer(u,th),axis=1)
    w=np.clip((u+LT/2)/LT,0,1);w=w*w*(3-2*w);c=1-np.clip((rho-2.2*rh)/(1.2*rh),0,1);c*=1-np.clip((np.abs(u)-LT/2-2.5*rh)/rh,0,1)
    g=c*((1-w)*f+w*ft)+(1-c)*smin(f,ft,k)
    Fh[ii[:,0],ii[:,1],ii[:,2]]=g.astype(np.float32)
    if glatt:Fh=verschleifen(Fh,loh,Bh,glatt*rh+2,2.0)
    print('  Oberteil: Wirt bei %.2f (r %.1f) ← Spender bei %.2f (r %.1f), Maßstab %.2f'%(f_h,rh,f_d,rd,s),flush=True)
    return Fh,loh,s
def spross(Fh,loh,Ah,f_h,ziel,Fd,lod,Ad,i_d,fac=1.0,tief=.15,glatt=2.2,dick=1.0):
    """Spross i_d des Spenders bei Anteil f_h an die Wirtsstange (rehbock anschweissen), weich verschliffen"""
    a=Ad[i_d];el=Ad[a['von']]['pfad'];p=Ah[0]['pfad'];i=bei_anteil(p,f_h);M=p[i];b=tangente(p,i)
    Fh,info=anschweissen(Fh,loh,M,b,np.array(ziel,float),Fd,lod,a,el,fac=fac,tief=tief,dick=dick)
    loh=info['lo'];Fh=verschleifen(Fh,loh,np.array(info['M_h'])+np.array(info['d_h'])*info['r_h'],glatt*max(info['r_h'],info['r_b']*info['sq'])+2,4.0)
    print('  Spross angesetzt bei %.2f, Länge %.1f cm'%(f_h,info['L_spross']),flush=True);return Fh,loh
def G(y,sy,y0=.9*K,y1=2.8*K):
    yy=np.linspace(0,200,8001);uu=np.clip((yy-y0)/(y1-y0),0,1);uu=uu*uu*(3-2*uu);Gc=np.concatenate([[0],np.cumsum((uu[1:]+uu[:-1])/2*np.diff(yy))])
    return y+(sy-1)*np.interp(np.maximum(y,0),yy,Gc)
def abb(p,su,sy):p=np.array(p,float);q=p.copy();q[...,1]=G(p[...,1],sy);return q*su
def skalieren(F,lo,su,sy):
    hi=lo+(np.array(F.shape)-1)*VOX;lo2=abb(lo,su,sy);hi2=abb(hi,su,sy);sh=np.ceil((hi2-lo2)/VOX).astype(int)+1
    yy=np.linspace(lo[1],hi[1],6000);Yn=G(yy,sy)*su
    gx=lo2[0]+np.arange(sh[0])*VOX;gy=lo2[1]+np.arange(sh[1])*VOX;gz=lo2[2]+np.arange(sh[2])*VOX
    ix=(gx/su-lo[0])/VOX;iy=(np.interp(gy,Yn,yy)-lo[1])/VOX;iz=(gz/su-lo[2])/VOX;out=np.empty(sh,np.float32)
    for i in range(sh[0]):
        c=np.stack(np.meshgrid(np.full(1,ix[i]),iy,iz,indexing='ij'),0).reshape(3,-1);out[i]=ndi.map_coordinates(F,c,order=1,mode='nearest').reshape(sh[1],sh[2])*su
    return out,lo2
def zuschneiden(F,lo,rand=6):
    m=F<0;idx=[np.nonzero(m.any(axis=tuple(j for j in range(3) if j!=k)))[0] for k in range(3)]
    i0=np.array([max(x.min()-rand,0) for x in idx]);i1=np.array([min(x.max()+rand+1,F.shape[k]) for k,x in enumerate(idx)])
    return F[i0[0]:i1[0],i0[1]:i1[1],i0[2]:i1[2]].copy(),lo+i0*VOX
def laenge(F,lo):return aeste(F,lo)[0]['L']
def auf_laenge(F,lo,L,anteil_y=.6):
    """Stange (Bogen der Mittellinie) auf L cm: Faktor s, davon s^anteil_y als Längung über der Rose, der Rest einheitlich"""
    F,lo=zuschneiden(F,lo);L0=laenge(F,lo);s=L/L0;F0,lo0=F,lo
    for it in range(3):
        sy=s**anteil_y;su=s/sy;F,lo=skalieren(F0,lo0,su,sy);L1=laenge(F,lo)
        if abs(L1-L)<.8:break
        s*=L/L1
    print('  Länge %.1f → %.1f cm (su %.3f, sy %.3f)'%(L0,L1,su,sy),flush=True);return boden_ab(F,lo,VOX),lo
def spitzen_rund(F,lo,A=None,r=2.2,s=2.5,k=.8):
    """alle Enden leicht abrunden (wie gefegt, keine Nadelspitzen aus der Rasterung)"""
    A=A or aeste(F,lo)
    for a in A:
        p=a['pfad'];m=p[-1]-(p[-1]-p[max(-6,-len(p))])/max(np.linalg.norm(p[-1]-p[max(-6,-len(p))]),1e-6)*0.6
        F=verschleifen(F,lo,m,r,s) if k>=1 else F
    return F
def speichern_stufe(name,F,lo,extra=''):
    F,lo=zuschneiden(F,lo);B=aeste(F,lo)
    for b in B:b['r_eltern']=float(-probe(F,lo,b['J'])[0]) if b['typ']!='stange' else 0.0
    speichere(name,F,lo)
    json.dump([dict(typ=b['typ'],pfad=b['pfad'].round(3).tolist(),J=np.asarray(b['J']).round(3).tolist(),von=b['von'],bei=b['bei'],L=b['L'],r_eltern=b['r_eltern']) for b in B],open('arbeit/%s_aeste.json'%name,'w'))
    print(' gespeichert',name,'Länge %.1f'%B[0]['L'],'Enden',len(B),[(b['typ'],round(b['L'],1),round(anteil(B[b['von']]['pfad'],min(b['bei'],len(B[b['von']]['pfad'])-1)),2) if b['von']>=0 else 0) for b in B],extra,flush=True)
    return B
