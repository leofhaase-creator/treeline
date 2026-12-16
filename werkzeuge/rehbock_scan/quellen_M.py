# Lage der Stangen in den vier Quellnetzen (Quell-Einheiten): Rosenmitte c (ungefähr), Achse a, Rosenradius rg, vorn, rechts, Mittelebene.
import numpy as np
from bau import CAP
def _n(v):v=np.array(v,float);return v/np.linalg.norm(v)
P1=dict(name='p1',rg=0.15,fwd=np.array([-1.,0,0]),rechts=np.array([0,0,1.]),mitte_n=np.array([0,0,1.]),mitte_d=-6.53,tp=-0.5,basis_r=(2.7,2.0),unten=0.22,
        seiten={'R':dict(c=np.array([1.25,-8.62,-6.15]),a=_n([.75,.25,-.1]),sv=1,ebene=([1.28,-8.72,-6.22],[.62,.78,-.15])),'L':dict(c=np.array([1.32,-8.72,-6.88]),a=_n([.65,.25,.05]),sv=-1,ebene=([1.31,-8.77,-6.85],[.615,.774,.149]))})
MEN=dict(name='menconero',rg=0.65,fwd=np.array([0,0,1.]),rechts=np.array([1.,0,0]),mitte_n=np.array([1.,0,0]),mitte_d=-13.0,tp=-0.5,
        seiten={'R':dict(c=np.array([-12.35,-4.05,2.8]),a=_n([.3,.93,-.15]),sv=1),'L':dict(c=np.array([-13.7,-4.05,2.8]),a=_n([-.25,.95,-.15]),sv=-1)})
NOR=dict(name='normand',rg=0.011,fwd=np.array([0,0,-1.]),rechts=np.array([-1.,0,0]),mitte_n=np.array([-1.,0,0]),mitte_d=-0.004,tp=-0.5,basis_r=(3.2,1.4),
        seiten={'R':dict(c=np.array([-0.026,-0.335,-0.333]),a=_n([-.14,.99,-.05]),sv=1),'L':dict(c=np.array([0.035,-0.335,-0.333]),a=_n([.12,.99,-.05]),sv=-1)})
ALLE={'cap':CAP,'p1':P1,'men':MEN,'nor':NOR}
