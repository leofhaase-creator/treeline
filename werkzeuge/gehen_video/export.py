# Schreibt an/gehen_daten.json (wird als DAT in test/gehen_video.js eingesetzt). Nach analyse.py ausführen.
import numpy as np,sys,json;sys.path.insert(0,'an')
from ik import J,PH,smooth
T=J['TIM'];C=J['CURV']
def delta(l,n,K):
    v=smooth(C[l][n],K);st=np.array([((p-T[l]['td_ph'])%1)<T[l]['duty'] for p in PH]);return v-v[st].mean()
r=lambda a,d=2:[round(float(x),d) for x in a]
D={'quelle':'Video 1,49 s, 60 Bilder/s; Zyklus F16–F86 (70 Bilder); Gelenke in 16 Bildern markiert, Fourier-geglättet',
 'n':72,'tdF':round(T['f']['td_ph'],4),'dutyF':round(T['f']['duty'],4),'tdH':round(T['h']['td_ph'],4),'dutyH':round(T['h']['duty'],4),
 'schritt':round(J['stride'],2),'zyklusReh':70/60,'rehWiderrist':0.70,'k':round(J['k'],5),
 'tief':-10,'xcV':31,'xcH':-51,'minBeug':15,
 'v':{'unterarm':r(smooth(C['f']['unterarm'],4)),'roehre':r(smooth(C['f']['roehre'],4)),'fessel':r(delta('f','fessel',4)),'huf':r(delta('f','huf',2))},
 'h':{'roehre':r(smooth(C['h']['roehre'],4)),'fessel':r(delta('h','fessel',4)),'huf':r(delta('h','huf',2))},
 'swV':{'s':r(J['SW']['f']['s'],3),'h':r(J['SW']['f']['h'])},'swH':{'s':r(J['SW']['h']['s'],3),'h':r(J['SW']['h']['h'])},
 'rumpf':{k:r(v) for k,v in J['BODY'].items()}}
json.dump(D,open('an/gehen_daten.json','w'),separators=(',',':'))
