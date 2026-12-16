# Eine Stange aus einem Quellnetz in den Bock-Raum bringen: x rechts, y oben (Rosenachse, y=0 = Rosenunterseite), z vorn; cm.
import sys;sys.path.insert(0,'.')
import numpy as np
from bock import *
from feld import *
CAP=dict(name='capreolus',einheit=1.0,rg=14.0,basis_r=(1.8,2.5),fwd=np.array([1.,0,0]),rechts=np.array([0,0,1.]),mitte_n=np.array([0,0,1.]),mitte_d=-104.5,
         seiten={'R':dict(c=np.array([-52.,10,-86]),a=np.array([-.7,.75,.2]),sv=1),'L':dict(c=np.array([-52.,10,-122]),a=np.array([-.7,.75,-.2]),sv=-1)},tp=-0.5)
def kanon(d,M,seite,sc):
    S=M['seiten'][seite];rg=M['rg'];c=S['c'];a=S['a']/np.linalg.norm(S['a']);tp=M['tp']*rg
    tri=stange_raus(d,c,a,rg,tp-.25*rg,M['mitte_n'],M['mitte_d']-S['sv']*.35*rg,S['sv'],basis_r=M.get('basis_r'))   # großzügig; genau gekappt wird danach
    s=teilnetz(d,tri);P=s['P'];I=s['I']
    a2,cb,best=kanonisch(P,c,a,M['fwd'],rg,tp)
    right=M['rechts']-a2*(M['rechts']@a2);right/=np.linalg.norm(right)
    fw=np.cross(a2,right);fw=fw if fw@M['fwd']>0 else -fw
    R=np.vstack([right,a2,fw]);flip=np.linalg.det(R)<0
    Q=((P-c)@R.T)
    Pk,Ik=ebene_kappen(Q,I[:,[0,2,1]] if flip else I,np.array([0,tp,0.]),np.array([0,1.,0]))
    # Mittelebene: genau kappen (die beiden Rosen berühren sich im Schädel); Schnittfläche wird geschlossen
    pm=M['mitte_n']*M['mitte_d']/(M['mitte_n']@M['mitte_n']);pm_k=(pm-c)@R.T;nm_k=R@(M['mitte_n']*S['sv'])
    ring=Pk[np.abs(Pk[:,1]-tp)<1e-6]
    Pk,Ik=ebene_kappen(Pk,Ik,pm_k,nm_k/np.linalg.norm(nm_k))
    ctr=ring.mean(0);Pk-=np.array([ctr[0],tp,ctr[2]])
    return Pk*sc,Ik,dict(a=a2,R=R,flip=flip,uv=s['UV'],src=s['src'],c=c,tp=tp,ctr=ctr,sc=sc)
def strecken(P,S,y0=.9,y1=2.8):
    """Längung entlang der Achse oberhalb der Rose (glatt eingeblendet)"""
    y=P[:,1];u=np.clip((y-y0)/(y1-y0),0,1);u=u*u*(3-2*u)
    # G(y)=∫ u dy  (analytisch für smoothstep-Anteil: numerisch)
    yy=np.linspace(0,max(y.max(),y1)+1,4000);uu=np.clip((yy-y0)/(y1-y0),0,1);uu=uu*uu*(3-2*uu);G=np.concatenate([[0],np.cumsum((uu[1:]+uu[:-1])/2*np.diff(yy))])
    g=np.interp(np.maximum(y,0),yy,G)
    Q=P.copy();Q[:,1]=y+(S-1)*g;return Q
