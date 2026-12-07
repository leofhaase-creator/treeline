# Baupläne der 7 Stufen (Damhirsch), je Stufe Varianten mit eigener Enden-Zahl
BASIS=dict(quelle=1,zurueck=12,auslage_s=38,aussen=8,cup_v=.035,cup_u=.006,twist=.0,k_sp=1.5,stem_len=.6,anzeige=30,einwaerts=-9)
STUFEN=[
 dict(n='Spießer',var=[dict(quelle=0,k=.8,spiess=1,knolle=.9,rose_f=1.15,rose_r=.7,spiess_cut=.6,seed=1)]),
 dict(n='Knieper',var=[dict(k=.92,f_aug=.55,f_mit=.38,s_cut=18.6,l1=2.0,Lp=12,Bp=5,E=e,thumb=0,lobe_l=.9,lobe_r=.55,kerbe=.9,dicke=.42,cup_v=.03,cup_u=.004,ende_ab=.45,ende_bis=.8,seed=10+e) for e in (2,3)]),
 dict(n='geringer Schaufler',var=[dict(k=1.08,f_aug=.78,f_mit=.62,s_cut=19.6,l1=3.0,Lp=26.5,Bp=9.5,E=e,thumb=1.6,lobe_l=1.0,lobe_r=.8,kerbe=1.3,dicke=.55,seed=20+e) for e in (3,5)]),
 dict(n='mittlerer Schaufler',var=[dict(k=1.2,f_aug=.8,f_mit=.65,s_cut=20.0,l1=4.0,Lp=31,Bp=11.5,E=e,thumb=2.2,lobe_l=1.1,lobe_r=.9,kerbe=1.5,dicke=.62,seed=30+e) for e in (4,6)]),
 dict(n='guter Schaufler',var=[dict(k=1.3,f_aug=.85,f_mit=.62,s_cut=20.0,l1=4.5,Lp=35,Bp=13.5,E=e,thumb=3.0,lobe_l=1.05,lobe_r=1.0,kerbe=1.6,dicke=.68,seed=40+e) for e in (5,7)]),
 dict(n='starker Schaufler',var=[dict(k=1.43,f_aug=.85,f_mit=.62,s_cut=20.0,l1=5.0,Lp=39,Bp=15.5,E=e,thumb=3.6,lobe_l=1.1,lobe_r=1.05,kerbe=1.7,dicke=.74,seed=50+e) for e in (6,9)]),
 dict(n='kapitaler Schaufler',var=[dict(k=1.56,f_aug=.88,f_mit=.65,s_cut=20.0,l1=5.5,Lp=43.5,Bp=18,E=e,thumb=4.5,lobe_l=1.1,lobe_r=1.1,kerbe=1.8,dicke=.8,seed=60+e) for e in (8,10)]),
]
def plan(i,j):
  P=dict(BASIS);P.update(STUFEN[i]['var'][j]);return P
