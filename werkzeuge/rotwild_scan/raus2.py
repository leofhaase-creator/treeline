# Stange herauslösen, Achse = Normale der Rosenebene (nicht Stangenrichtung): Rose liegt plan, Schnitt parallel zur Rose knapp darunter.
# Bock-Raum: x rechts, y = Rosennormale (hoch), z vorn; y=0 = Schnitt (0,45·rg unter der Rosenmitte). Einheit: Quelle × sc.
import numpy as np
from bock import stange_raus,teilnetz
from feld import ebene_kappen
def rosen_ebene(P,c,a,rg,it=5,maxw=40):
    """Rosenring = Punkte mit größtem Abstand zur Achse nahe der Rose (je Winkelsektor), Ebene hineingelegt. Normale höchstens maxw° von a."""
    a0=a/np.linalg.norm(a);a=a0.copy();nm=0
    for _ in range(it):
        d=P-c;t=d@a;q=d-np.outer(t,a);r=np.linalg.norm(q,axis=1)
        m=(t>-1.2*rg)&(t<1.6*rg)&(r<2.2*rg)
        if m.sum()<100:break
        # Höhe der Rose: größter Radius (Perzentil) über t
        tb=np.arange(-1.2,1.6,.1)*rg;pr=[np.percentile(r[m&(np.abs(t-x)<.1*rg)],95) if (m&(np.abs(t-x)<.1*rg)).sum()>20 else 0 for x in tb];tp=tb[int(np.argmax(pr))];rp=max(pr)
        # je Winkelsektor die äußersten Punkte im Band um tp
        e1=np.cross(a,[1,0,0] if abs(a[0])<.9 else [0,1,0]);e1/=np.linalg.norm(e1);e2=np.cross(a,e1);ang=np.arctan2(q@e2,q@e1)
        band=m&(np.abs(t-tp)<.7*rg)&(r>.75*rp);sel=[]
        for k in range(36):
            mk=np.nonzero(band&(ang>=-np.pi+k*np.pi/18)&(ang<-np.pi+(k+1)*np.pi/18))[0]
            if len(mk)>5:sel.append(mk[np.argsort(r[mk])[-max(3,len(mk)//4):]])
        if len(sel)<24:break
        sel=np.concatenate(sel);Q=P[sel];mu=Q.mean(0);u,sv,vt=np.linalg.svd(Q-mu,full_matrices=False);n=vt[2]
        if n@a0<0:n=-n
        w=np.degrees(np.arccos(np.clip(n@a0,-1,1)))
        if w>maxw:n=np.cos(np.radians(maxw))*a0+np.sin(np.radians(maxw))*(n-a0*(n@a0))/np.linalg.norm(n-a0*(n@a0))
        a=n/np.linalg.norm(n);c=mu-a*((mu-c)@a)*0+0;nm=len(sel)
        c=mu
    return c,a,nm
def raus2(d,M,seite,sc,unten=None):
    S=M['seiten'][seite];unten=unten if unten is not None else M.get('unten',0.45);rg=M['rg'];c=S['c'];a=S['a']/np.linalg.norm(S['a'])
    tri=stange_raus(d,c,a,rg,-1.6*rg,M['mitte_n'],M['mitte_d']-S['sv']*.35*rg,S['sv'],basis_r=M.get('basis_r'))
    s=teilnetz(d,tri);P=s['P'];I=s['I']
    if 'ebene' in S:cr,nr=np.array(S['ebene'][0],float),np.array(S['ebene'][1],float);nr/=np.linalg.norm(nr);nm=-1
    else:cr,nr,nm=rosen_ebene(P,c,a,rg)
    y=nr;z=M['fwd']-y*(M['fwd']@y);z/=np.linalg.norm(z);x=np.cross(y,z)
    R=np.vstack([x,y,z]);Q=(P-cr)@R.T
    if np.linalg.det(R)<0:I=I[:,[0,2,1]]
    Pk,Ik=ebene_kappen(Q,I,np.array([0,-unten*rg,0.]),np.array([0,1.,0]))
    pm=M['mitte_n']*M['mitte_d']/(M['mitte_n']@M['mitte_n']);pm_k=(pm-cr)@R.T;nm_k=R@(M['mitte_n']*S['sv'])
    Pk,Ik=ebene_kappen(Pk,Ik,pm_k,nm_k/np.linalg.norm(nm_k))
    Pk[:,1]+=unten*rg
    return Pk*sc,Ik,dict(R=R,c=cr,n=nr,nring=nm)
