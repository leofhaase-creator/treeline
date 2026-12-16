# Lage der Stangen in den Rotwild-Quellnetzen (Hirsch-Ausrichtung nach sicht2.R0: x rechts, y oben, z vorn; Quell-Einheiten):
# Rosenmitte c (ungefähr), Achse a, Rosenradius rg, Mittelebene (mitte_n·p = mitte_d), vorn.
import numpy as np
def _n(v):v=np.array(v,float);return v/np.linalg.norm(v)
X=np.array([1.,0,0]);Z=np.array([0,0,1.])
# Rosenebene aus ring.py (Grenze dunkles Geweih / heller Knochen); links die Normale von rechts gespiegelt (die gemessene linke Grenze ist unruhig)
CER=dict(name='cervus',rg=0.15,fwd=Z,mitte_n=X,mitte_d=-5.9,basis_r=None,unten=0.25,
         seiten={'R':dict(c=np.array([-5.521,-4.105,1.579]),a=_n([.41,.488,-.771]),sv=1,ebene=([-5.521,-4.105,1.579],[.41,.488,-.771])),
                 'L':dict(c=np.array([-6.278,-4.018,1.789]),a=_n([-.41,.488,-.771]),sv=-1,ebene=([-6.278,-4.018,1.789],[-.41,.488,-.771]))})
SKU=dict(name='skull',rg=0.021,fwd=Z,mitte_n=X,mitte_d=-0.145,basis_r=None,unten=0.25,
         seiten={'R':dict(c=np.array([-0.0949,0.1444,-1.2158]),a=_n([.692,.547,.471]),sv=1,ebene=([-0.0949,0.1444,-1.2158],[.692,.547,.471])),
                 'L':dict(c=np.array([-0.1954,0.145,-1.2161]),a=_n([-.742,.383,.55]),sv=-1,ebene=([-0.1954,0.145,-1.2161],[-.742,.383,.55]))})
STA=dict(name='stag',rg=0.008,fwd=Z,mitte_n=X,mitte_d=0.0,basis_r=(2.7,2.0),unten=0.45,
         seiten={'R':dict(c=np.array([0.025,0.235,0.26]),a=_n([.5,.8,-.2]),sv=1),'L':dict(c=np.array([-0.025,0.235,0.26]),a=_n([-.5,.8,-.2]),sv=-1)})
ALLE={'cer':CER,'sku':SKU,'sta':STA}
# Abwurfstange (eine rechte? Seite, ohne Schädel): Abwurffläche = Rosenebene (eingepasst), Stange wächst entlang −Flächennormale
_na=_n([.49,-.518,-.702]);_ca=np.array([-0.3386,0.0991,1.1323])
ABW=dict(name='abwurf',rg=0.04,fwd=Z,mitte_n=_na,mitte_d=float(_na@_ca)-10,basis_r=None,unten=0.25,
         seiten={'R':dict(c=_ca,a=_na,sv=1,ebene=(_ca.tolist(),_na.tolist()))})
# Hirsch am Stück (KI-Modell): nur das Geweih über dem Kopf; Schnitt waagrecht knapp über der Kopfhaut, Ohren über basis_r weg
STA=dict(name='stag',rg=0.008,fwd=Z,mitte_n=X,mitte_d=0.0,basis_r=(2.7,2.0),unten=0.25,
         seiten={'R':dict(c=np.array([0.03,0.25,0.27]),a=_n([.3,.9,-.2]),sv=1,ebene=([0.03,0.25,0.27],[0,1,0])),'L':dict(c=np.array([-0.03,0.25,0.27]),a=_n([-.3,.9,-.2]),sv=-1,ebene=([-0.03,0.25,0.27],[0,1,0]))})
ALLE={'cer':CER,'sku':SKU,'sta':STA,'abw':ABW}
