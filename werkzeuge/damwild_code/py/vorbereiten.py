# Schritt 1: Rotwild-Scan-Stangen (Spießer = Stufe 0, Sechser = Stufe 1, rechte Seite) als geschlossenes Abstandsfeld
# (sdf<k>.npz) und ihre Mittellinie mit Querschnitts-Radius (linie<k>.npz). Danach: export.py.
import numpy as np
from scan import Scan,gitter2
from feld import Feld,mittellinie
for k in (0,1):
  S=Scan(k);F,lo,h=gitter2(S);np.savez(f'sdf{k}.npz',F=F,lo=lo,h=h)
  C,D,R=mittellinie(Feld(f'sdf{k}.npz'),S.cut_p-S.cut_n*0.3,-S.cut_n);np.savez(f'linie{k}.npz',C=C,D=D,R=R)
  print('Stufe',k,'Gitter',F.shape,'Mittellinie',len(C)*.4)
