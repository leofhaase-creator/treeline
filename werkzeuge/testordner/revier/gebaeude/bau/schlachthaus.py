"""Schlachthaus Stadt (20 × 8 m) und eigenes Schlachthaus (7 × 5 m, in Bauabschnitten): Backstein, Fachwerk, Pultdächer."""
from bauteile import *
F=.12;BR=('ziegel',(1,1,1),2);FL=('fliesen',(1,1,1),1.2);PU=('glatt','#efeae0',2);FW='#4d3728';FW2='#5a4130';TORF='#8a5c36';DECKE='#f3e9de'
def reihe(b):
    """Zähler für die Reihenfolge beim Bauen"""
    b.folge=(b.folge or 0)+1
def fach(b,d,posten=(),riegel=(),streben=(),br=.19,c=FW,innen=False):
    z=d/2-.012
    for x,y0,y1 in posten: b.balk((x,y0,z),(x,y1,z),br,.085,c,oben=(0,0,1),fase=.012,krumm=.003,rauh=.85); b.folge is not None and reihe(b)
    for x0,x1,y in riegel: b.balk((x0,y,z+.002),(x1,y,z+.002),.085,br*.95,c,fase=.012,krumm=.003,rauh=.85); b.folge is not None and reihe(b)
    for p,q in streben: b.balk((*p,z-.003),(*q,z-.003),.085,br*.9,c,oben=(0,0,1) if False else (1,0,0) if abs(q[1]-p[1])>abs(q[0]-p[0]) else (0,1,0),fase=.012,krumm=.003,rauh=.85); b.folge is not None and reihe(b)
def pultdach(b,x0,x1,z0,z1,y,ue_v=.55,ue_h=.45,ue_s=(.4,.4),innen=DECKE,sparren=1.1,seg=5,moos=.3,c='#83503f',waende=None,bau=False):
    """y(z)=Unterkante Schalung; tief hinten. waende=(xa,xb,za,zb) Innenflucht für helle Deckenbretter"""
    X0,X1=x0-ue_s[0],x1+ue_s[1];Z0,Z1=z0-ue_h,z1+ue_v;n=max(2,round((x1-x0-.2)/sparren));tn=(y(1)-y(0));co=1/math.hypot(1,tn)
    XS=[X0+.09]+[x0+.12+(x1-x0-.24)*i/n for i in range(n+1)]+[X1-.09]
    for x in XS: b.balk((x,y(Z0+.05)-.09,Z0+.05),(x,y(Z1-.05)-.09,Z1-.05),.11,.175,FW2,krumm=.003); bau and reihe(b)
    N=einh(v3(0,1,-tn));wa=waende or (x0,x1,z0,z1)
    m=round((Z1-Z0)/co/.17)
    for i in range(m):
        za,zb=Z0+(Z1-Z0)*i/m,Z0+(Z1-Z0)*(i+1)/m;zm=(za+zb)/2;inn=wa[2]<zm<wa[3];T=[X0,wa[0],wa[1],X1] if inn else [X0,X1]
        for k,(a,e) in enumerate(zip(T[:-1],T[1:])):
            b.balk((a,y(zm),zm)+N*.013,(e,y(zm),zm)+N*.013,(zb-za)/co-.004,.026,innen if inn and k==1 else '#5d4636',oben=N,fase=0,teil=1.2,rauh=.9)
        bau and i%2 and reihe(b)
    for s,q in ((1,.035),(-1,.031)): b.netz('stein',v3(X0+.01,y(Z0+.01),Z0+.01)+N*q,(X1-X0-.02,0,0),(0,y(Z1-.01)-y(Z0+.01),Z1-Z0-.02),N*s,'#3a3634',teil=1.6)
    for x,s in ((X0-.012,-1),(X1+.012,1)): b.balk((x,y(Z0)+.0,Z0-.02),(x,y(Z1)+.0,Z1+.02),.035,.24,FW2,krumm=.002)
    b.balk((X0-.03,y(Z1)-.0,Z1+.018),(X1+.03,y(Z1)-.0,Z1+.018),.035,.24,FW2,krumm=.002)
    if bau: a=b.abschnitt;b.abschnitt='ziegel';f0=b.folge;b.folge=None
    dachziegel(b,v3(X0-.01,y(Z0-.05)+.055,Z0-.05),(1,0,0),einh((0,tn,1)),X1-X0+.02,(Z1-Z0+.06)/co,c=c,moos=moos,seg=seg,folge=0 if bau else None)
    f=lambda:1e4 if bau else None
    b.balk((X0-.03,y(Z1)+.115,Z1-.03),(X1+.03,y(Z1)+.115,Z1-.03),.20,.018,'#5d6062',mat='glatt',fase=.004,rauh=.5,met=.4,folge=f());b.balk((X0-.03,y(Z1)+.06,Z1+.045),(X1+.03,y(Z1)+.06,Z1+.045),.014,.12,'#5d6062',mat='glatt',fase=0,rauh=.5,met=.4,folge=f())
    if not bau: rinne(b,(X0,y(Z0)-.0,Z0-.08),(X1,y(Z0)-.0,Z0-.08))
    if bau: b.abschnitt=a;b.folge=f0
def traeger(b,p,q,h=.18,w=.1,c='#6c7276'):
    """Doppel-T-Träger"""
    p,q=np.asarray(p,float),np.asarray(q,float);k=dict(mat='glatt',fase=.003,rauh=.5,met=.45,teil=1.2)
    for s in (-1,1): b.balk(p+v3(0,s*h/2,0),q+v3(0,s*h/2,0),w,.014,c,**k)
    b.balk(p,q,.01,h,c,**k)
def kran(b,x,y,z0,z1,zh,gross=1.,stuetze=True):
    if stuetze:
        b.balk((x,0,z1-.12),(x,y-.09*gross,z1-.12),.14,.14,'#4c5256',mat='glatt',fase=.01,rauh=.5,met=.45);b.kiste(x,0,z1-.12,.32,.03,.32,'#4c5256',met=.45,rauh=.5);b.balk((x,y-.7,z1-.16),(x,y-.12,z1-.75),.06,.06,'#4c5256',mat='glatt',rauh=.5,met=.45)
    traeger(b,(x,y,z0),(x,y,z1),.18*gross,.11*gross)
    for s in (-1,1): b.kiste(x+s*.05,y-.2*gross,zh,.02,.2,.22,'#c08a1e',rauh=.45)
    b.kiste(x,y-.42*gross,zh,.16,.2,.2,'#c08a1e',fase=.03,rauh=.4);yk=y-.42*gross
    for i in range(12): q=yk-i*.05;b.balk((x,q,zh),(x,q-.055,zh),.014 if i%2 else .006,.006 if i%2 else .014,'#2c2c2e',mat='glatt',fase=0,oben=(0,0,1),met=.5,rauh=.5)
    q=yk-.6;b.kiste(x,q-.08,zh,.06,.09,.05,'#c08a1e',fase=.01,rauh=.4);b.rohr([(x,q-.08,zh),(x,q-.15,zh),(x+.045,q-.2,zh),(x+.04,q-.26,zh),(x-.01,q-.285,zh),(x-.055,q-.25,zh),(x-.06,q-.21,zh)],[.013,.015,.017,.017,.015,.011,.004],'#8d9294',n=7,met=.7,rauh=.35)
def bahn(b,W,y,aufh=(),yo=None,r=.022):
    """Rohrbahn"""
    b.rohr([(x,y,z) for x,z in W],r,'#a4a9ab',n=8,teil=1.0,met=.7,rauh=.3)
    for x,z in aufh: b.balk((x,y+.02,z),(x,yo(x,z) if callable(yo) else yo,z),.04,.012,'#5a5e60',mat='glatt',fase=0,oben=(0,0,1),met=.5,rauh=.5);b.rohr([(x,y,z-.045),(x,y+.05,z-.04),(x,y+.07,z)],.011,'#5a5e60',n=5,met=.5)
def bogen(x,z,r,a0,a1,n=6): return [(x+math.cos(a)*r,z+math.sin(a)*r) for a in np.linspace(a0,a1,n)]
def lager_tuer(b,w=1.1,h=2.1,name=None):
    """Kühlraumtür, Wand bei z=0, Blick +z"""
    b.kiste(0,0,.03,w+.22,h+.12,.07,STAHL,fase=.008,met=.5,rauh=.4);b.kiste(0,.03,.09,w,h,.1,'#f3f4f2',fase=.03,rauh=.35,teil=.5,st=.01);b.kiste(0,.03,.143,w-.02,.35,.004,STAHL,fase=0,met=.6,rauh=.35)
    for y in (.4,1.75): b.kiste(-w/2+.09,y,.155,.26,.07,.03,STAHL,met=.6,rauh=.3);b.stange((-w/2-.05,y-.04,.13),(-w/2-.05,y+.11,.13),.022,STAHL,mat='glatt',n=8,met=.6,rauh=.3)
    b.kiste(w/2-.12,.98,.155,.09,.2,.03,STAHL,met=.6,rauh=.3);b.rohr([(w/2-.12,1.08,.16),(w/2-.12,1.08,.22),(w/2-.2,1.12,.24),(w/2-.38,1.2,.24)],.016,STAHL,n=8,met=.7,rauh=.25)
    b.kiste(w/2+.3,1.45,.02,.16,.22,.05,'#e9e9e4',rauh=.4);b.netz('glatt',(w/2+.25,1.57,.0465),(.1,0,0),(0,.05,0),(0,0,1),'#7fe0ff',glut=.8);b.fels(w/2+.3,1.5,.05,.014,.014,.012,'#c0281e',mat='glatt',stufe=1,rau=0)
def schuerzen(b,n=3,c='#f1f1ec'):
    b.balk((-.2*n,1.78,.02),(.2*n,1.78,.02),.02,.1,'#8a6a48')
    for i in range(n):
        x=(i-(n-1)/2)*.36;b.rohr([(x,1.77,.03),(x,1.76,.09),(x,1.8,.11)],.008,STAHL,n=5,met=.6);b.rohr([(x,1.76,.085),(x,1.6,.09),(x,1.15,.09),(x,.72,.09)],[.03,.12,.155,.17],b.rs.choice([c,'#dfe3e4']),mat='stein',n=10,skala=(1,.32),rauh=.9)
def halle():
    b=Bau('schlachthaus',5);d=.30;ym=lambda z:3.70+(z+4)*.165;ya=lambda z:2.75+(z+4)*.14;ZV=3.2
    TOR=(.6,3.8,F+3.1);xk=1.0
    # ---- Halle: Vorderwand
    V=[(TOR[0],0,TOR[1],TOR[2]),(.85,3.72,1.95,4.55),(2.45,3.72,3.55,4.55),(5.4,1.35,6.5,2.75),(7.9,1.35,9.0,2.75)];HN=[(-2.4,2.3,-1.1,3.15),(-7.4,2.3,-6.1,3.15)]  # hinten gespiegelt
    FLh=('fliesen',(1,1,1),1.2);ib=(2.72,PU)
    with b.lage(0,0,4-d/2): b.wand(12,6,d,V,BR,FLh,kappe=[(0,1,ym(4)+.02)],xm=4,innen_bis=ib,laibung=PU,teil=.75)
    with b.lage(0,0,-4+d/2,math.pi): b.wand(12,6,d,[(-2.2,2.3,-1.0,3.15),(-7.2,2.3,-6.0,3.15)],BR,FLh,kappe=[(0,1,ym(-4)+.02)],xm=-4,innen_bis=ib,laibung=PU,teil=.75)
    k=lambda s:[(-.165*s,1,ym(0)+.02)] # lokales x = -z*s
    with b.lage(10-d/2,0,0,math.pi/2): b.wand(8,6,d,[(-.6,2.2,.8,3.2)],BR,FLh,kappe=[(.165,1,ym(0)+.02)],innen_bis=ib,laibung=PU,teil=.75)
    # Zwischenwand x=-2: unten innen, über dem Anbaudach außen Backstein. lokales x = +z
    with b.lage(-2+d/2,0,0,-math.pi/2):
        b.wand(8-.02,6,d,[(1.2,F,2.15,F+2.1)],PU,FLh,kappe=[(-.165,1,ym(0)+.02),(-.14,1,ya(0)+.03)],innen_bis=ib,laibung=PU,teil=.75)
        b.wand(8,6,d,[],BR,PU,kappe=[(-.165,1,ym(0)+.02),(.14,-1,-ya(0)-.03)],teil=.75);b.netz('ziegel',(ZV,0,d/2+.014),(4-ZV,0,0),(0,ya(ZV)+.1,0),(0,0,1),(1,1,1),uv='welt',skal=2)
    # Fachwerk Halle
    with b.lage(0,0,4-d/2):
        t=ym(4)-.12;fach(b,d,[(-1.9,.3,t),(.5,.3,t),(3.9,.3,t),(5.2,.3,3.42),(6.7,.3,3.42),(7.7,.3,3.42),(9.2,.3,3.42),(9.9,.3,t),(2.2,3.42,t),(.75,3.42,t),(3.65,3.42,t),(5.95,3.42,t),(7.95,3.42,t)],[(-2,10,t+.04),(-2,10,3.35),(-2,.42,1.75),(3.98,5.12,1.75),(6.78,7.62,1.75),(9.28,10,1.75),(-2,.42,.32),(3.98,10,.32),(5.28,6.62,1.24),(7.78,9.12,1.24),(5.28,6.62,2.85),(7.78,9.12,2.85)],[((-1.75,.42),(.1,1.65)),((4.05,1.65),(5.05,.42)),((6.85,1.86),(7.6,3.25))])
        for x0 in (.85,2.45):
            with b.lage(x0+.55,3.72,0): fenster(b,1.1,.83,1,1,FW2,tief=d,fluegel=1,innenbank=False)
        for x0 in (5.4,7.9):
            with b.lage(x0+.55,1.35,0): fenster(b,1.1,1.4,1,3,'#e6e0d0',tief=d,fluegel=2);b.oeffnung((-.5,.05,0),(1,0,0),(0,1.3,0))
        for x0 in (.85,2.45): b.oeffnung((x0+.1,3.8,0),(.9,0,0),(0,.7,0))
        b.oeffnung((.6,F,0),(3.2,0,0),(0,3.1,0))
    with b.lage(0,0,-4+d/2,math.pi):
        t=ym(-4)-.12;fach(b,d,[(x,.3,t) for x in (-9.9,-7.4,-5.8,-4,-2.4,-.8,1.9)],[(-10,2,t+.04),(-10,2,2.18),(-10,2,.32),(-7.3,-5.9,3.24),(-2.3,-.9,3.24)],[((-9.7,.42),(-7.6,2.05)),((-.6,2.05),(1.7,.42))])
        for x0 in (-2.2,-7.2):
            with b.lage(x0+.6,2.3,0): fenster(b,1.2,.85,1,1,'#e6e0d0',tief=d,fluegel=2);b.oeffnung((-.5,.05,0),(1,0,0),(0,.75,0))
    with b.lage(10-d/2,0,0,math.pi/2):   # lokales x = -z
        t=lambda x:ym(-x)-.12;fach(b,d,[(x,.3,t(x)) for x in (-3.9,-2.2,-.72,.92,2.4,3.9)],[(-4,4,.32),(-4,4,1.45),(-4,4,2.1),(-.62,.82,3.29)],[((-3.75,.42),(-2.4,1.35)),((3.75,.42),(2.6,1.35)),((-3.8,2.2),(-2.35,3.9)),((3.75,2.2),(2.55,3.3))]);b.balk((-4,t(-4)+.04,d/2-.01),(4,t(4)+.04,d/2-.01),.085,.19,FW,krumm=.003)
        with b.lage(.1,2.2,0): fenster(b,1.4,1.0,1,2,'#e6e0d0',tief=d,fluegel=2);b.oeffnung((-.6,.05,0),(1.2,0,0),(0,.9,0))
    with b.lage(-2,0,0,-math.pi/2): b.balk((-4,ym(-4)-.08,0),(4,ym(4)-.08,0),.085,.19,FW,krumm=.003);[b.balk((x,ya(x)+.2,.0),(x,ym(x)-.1,.0),.17,.085,FW,oben=(0,0,1)) for x in (-3.9,-1.3,1.3,3.9)]
    for x,z,h in ((10-.09,4-.09,ym(4)),(10-.09,-4+.09,ym(-4)),(-2+.09,4-.09,ym(4))): b.balk((x,.3,z),(x,h-.1,z),.2,.2,FW,oben=(0,0,1),fase=.015)
    # ---- Anbau
    dA=.24;OB=[(-8.6,2.93,-7.5,3.40),(-6.65,2.93,-5.55,3.40),(-4.7,2.93,-3.6,3.40)]
    with b.lage(0,0,ZV-dA/2): b.wand(8,5,dA,[(-8.3,0,-7.35,F+2.05),(-6.1,1.05,-4.7,2.35)]+OB,BR,PU,kappe=[(0,1,ya(ZV)+.02)],xm=-6,laibung=PU,teil=.8)
    with b.lage(0,0,-4+dA/2,math.pi): b.wand(8,5,dA,[],BR,PU,kappe=[(0,1,ya(-4)+.02)],xm=6,teil=.8)
    with b.lage(-10+dA/2,0,0,-math.pi/2): b.wand(4+ZV,5,dA,[(-1.6,1.2,-.4,2.3)],BR,PU,kappe=[(-.14,1,ya(0)+.02)],xm=(ZV-4)/2,laibung=PU,teil=.8)
    with b.lage(0,0,ZV-dA/2):
        t=ya(ZV)-.12;fach(b,dA,[(-9.9,.3,t),(-8.42,.3,2.8),(-7.23,.3,2.8),(-6.22,.3,2.8),(-4.58,.3,2.8),(-2.9,.3,2.8)],[(-10,-2,t+.04),(-10,-2,2.72),(-10,-8.5,.32),(-7.15,-2.1,.32),(-6.12,-4.68,.94),(-6.12,-4.68,2.46),(-10,-8.5,1.5),(-4.5,-2.1,1.5)],[((-4.4,.42),(-3.05,1.4)),((-9.75,1.6),(-8.6,2.6))])
        n=52  # Bretterband mit Oberlichtern
        for i in range(n):
            x=-9.85+7.8*(i+.5)/n
            for y0,y1 in ((2.81,2.90),(3.43,t-.05)) if any(o[0]-.06<x<o[2]+.06 for o in OB) else ((2.81,t-.05),): b.balk((x,y0,dA/2+.012),(x,y1,dA/2+.012),7.8/n-.006,.024,'#6d4a30',oben=(0,0,1),fase=.004,teil=2)
        for o in OB:
            with b.lage((o[0]+o[2])/2,o[1],.02): fenster(b,1.1,.47,1,1,FW2,tief=dA,fluegel=1,innenbank=False);b.oeffnung((-.5,.03,0),(1,0,0),(0,.4,0))
        with b.lage(-5.4,1.05,0): fenster(b,1.4,1.3,1,2,'#e6e0d0',tief=dA);b.oeffnung((-.6,.05,0),(1.2,0,0),(0,1.2,0))
    with b.lage(-10+dA/2,0,0,-math.pi/2):
        t=lambda x:ya(x)-.12;fach(b,dA,[(-3.9,.3,t(-3.9)),(-1.72,.3,t(-1.7)),(-.28,.3,t(-.28)),(1.4,.3,t(1.4)),(ZV-.1,.3,t(ZV))],[(-4,ZV,.32),(-1.6,-.4,1.09),(-1.6,-.4,2.41),(-4,-1.8,1.6),(-.2,ZV,1.6)],[((-3.75,1.7),(-1.9,2.55)),((-.15,.42),(1.3,1.5)),((3.0,.42),(1.55,1.5))]);b.balk((-4,t(-4)+.04,dA/2-.01),(ZV,t(ZV)+.04,dA/2-.01),.085,.19,FW,krumm=.003)
        with b.lage(-1.0,1.2,0): fenster(b,1.2,1.1,1,2,'#e6e0d0',tief=dA);b.oeffnung((-.5,.05,0),(1,0,0),(0,1,0))
    with b.lage(0,0,-4+dA/2,math.pi): t=ya(-4)-.12;fach(b,dA,[(x,.3,t) for x in (9.9,7.9,5.9,3.9)],[(2,10,t+.04),(2,10,.32),(2,10,1.5)],[((9.7,.42),(8.05,1.4)),((2.2,.42),(3.75,1.4))])
    for z in (ZV-.09,-4+.09): b.balk((-10+.09,.3,z),(-10+.09,ya(z)-.1,z),.2,.2,FW,oben=(0,0,1),fase=.015)
    # Sockel, Rampe, Boden
    for x0,x1,z,n in ((-2.04,.55,4,1),(3.85,10.04,4,1),(-10.04,-8.35,ZV,1),(-7.3,-2,ZV,1),(-10.04,10.04,-4,-1)): b.balk((x0,.11,z+n*.0),(x1,.11,z+n*.0),.10,.26,'#8f8b84',mat='stein',fase=.02,teil=.8)
    for x,z0,z1 in ((10,-4,4),(-10,-4,ZV)): b.balk((x,.11,z0),(x,.11,z1),.10,.26,'#8f8b84',mat='stein',fase=.02,teil=.8)
    b.brettform('stein',[(.5,F,3.98),(3.9,F,3.98),(3.9,.012,5.0),(.5,.012,5.0)],.05,einh((0,1,.106)),b.ton('#9a968e'));b.kiste(-7.82,0,ZV+.28,1.5,F-.005,.7,'#9a968e',mat='stein',fase=.02)
    b.netz('fliesen',(-2+.15,F,-4+d),(12-d-.0,0,0),(0,0,8-d-.0),(0,1,0),'#a89184',teil=.55,uv='welt',skal=1.2,rauh=.6);b.netz('fliesen',(-10+dA,F+.001,-4+dA),(8-dA-.0,0,0),(0,0,4+ZV-dA),(0,1,0),'#a89184',teil=.6,uv='welt',skal=1.2,rauh=.6)
    # Dächer
    pultdach(b,-2,10,-4,4,ym,waende=(-1.8,9.8,-3.8,3.8),ue_s=(.22,.4));pultdach(b,-10,-2.03,-4,ZV,ya,waende=(-9.85,-2.2,-3.85,ZV-.15),ue_s=(.4,-.03),sparren=1.15)
    b.balk((-2.03,ya(-4.4)+.14,-4.4),(-2.03,ya(ZV+.5)+.14,ZV+.5),.02,.16,'#5d6062',mat='glatt',fase=0,met=.4,rauh=.5)
    schornstein(b,-8.7,ya(-2.2)-.02,ya(-2.2)+1.55,-2.2,.62,.62)
    for x in (10.2,-10.15): z=-4.53;yy=(ym if x>0 else ya)(-4.45);b.rohr([(x,yy-.05,z),(x,yy-.2,z),(x-.1*np.sign(x),yy-.5,-4.09),(x-.1*np.sign(x),.25,-4.09),(x-.1*np.sign(x),.15,-4.2)],.04,'#6c6a66',n=8,met=.5,rauh=.45)
    # Tor, Türen, Kran, Schild
    zt=4+.03
    for n_,x,s in (('tor_links',TOR[0]+.01,1),('tor_rechts',TOR[1]-.01,-1)):
        with b.bewegt(n_,x,F+.02,zt,-s*math.radians(108)): tuerblatt(b,1.585,3.06,TORF,.08,9,FW2,streben=True,seite=s,klinke_h=1.15)
    with b.bewegt('anbau_tuer',-8.28,F+.02,ZV-.12,math.radians(95)): tuerblatt(b,.91,2.02,TORF,.05,6,FW2)
    with b.bewegt('innentuer',-2+.13,F+.01,1.22,math.radians(-92)):
        with b.lage(0,0,0,-math.pi/2):
            b.balk((.455,.01,0),(.455,2.06,0),.90,.045,'#e8e8e2',mat='holz',oben=(0,0,1),fase=.006,teil=.5,rauh=.45)
            for q in (1,-1): b.rohr([(.82,1.05,q*.02),(.82,1.05,q*.07),(.72,1.05,q*.075)],.01,STAHL,mat='holz',n=6,met=.6,rauh=.35);b.balk((.455,.03,q*.024),(.455,.25,q*.024),.86,.004,STAHL,mat='holz',oben=(0,0,1),fase=0,met=.5,rauh=.4)
    for zz in (-1,1):   # Zarge Innentür
        x=-2+d/2+zz*(d/2+.005)
        for z in (1.15,2.2): b.balk((x,F,z),(x,F+2.17,z),.1,.02,STAHL,mat='glatt',fase=.004,oben=(1,0,0),met=.4,rauh=.45)
        b.balk((x,F+2.15,1.2),(x,F+2.15,2.15),.02,.1,STAHL,mat='glatt',fase=.004,met=.4,rauh=.45)
    kran(b,xk,3.46,1.2,6.6,5.6)
    with b.lage(7.0,3.78,4.0): b.balk((-1.95,.42,.05),(1.95,.42,.05),.05,.84,'#2c3a2c',fase=.01,oben=(0,1,0));bild(b,'schlachterei',(-1.9,.02,.0765),(3.8,0,0),(0,.80,0),(0,0,1))
    for x in (4.35,9.6): laterne(b,x,2.75,4.24)
    laterne(b,-8.85,2.05,ZV+.22)
    # ---- Halle innen: Rohrbahn, Haken, Tische
    yb=2.92;yo=lambda x,z:ym(z)-.17
    for x in (-.4,2.2,4.8,7.4,9.3):
        traeger(b,(x,3.12,-3.7),(x,3.12,3.7),.14,.08)
        for z in (-2.4,2.2): b.stange((x,3.2,z),(x,yo(x,z),z),.014,'#5a5e60',mat='glatt',n=6,met=.5)
    ring=[(1.0,3.4)]+[(1.0,2.4)]+bogen(1.6,2.2,.6,math.pi,math.pi*1.5,5)[1:]+[(7.6,1.6)]+bogen(7.6,.4,1.2,math.pi/2,-math.pi/2,9)[1:]+[(0.6,-.8)]+bogen(.6,-1.6,.8,-math.pi*1.5,-math.pi,5)[1:]+[(-.2,-2.5)]+bogen(-1.,-2.5,.8,0,-.01,2)[1:]
    bahn(b,ring,yb,[(4.8,1.6),(7.4,1.6),(4.8,-.8),(7.4,-.8),(2.2,-.8),(-.2,-2.2)],3.06)
    for i,(x,z) in enumerate(((4.2,1.6),(5.3,1.6),(6.4,1.6),(7.4,1.6))): haken(b,x,yb+.02,z,1.15);b.stelle('haken%d'%(i+1),x,yb-.35,z,.4)
    for x in (1.4,1.7,2.6,3.6,5.6,6.6): haken(b,x,yb+.02,-.8,1.15)
    y=F
    edeltisch(b,4.9,.35,2.4,1.0,.88,y);edeltisch(b,7.9,-2.9,2.6,.85,.88,y);edeltisch(b,1.6,-3.2,1.9,.8,.88,y,platte='#c9a878')
    rkiste(b,4.2,y+.88,.35,.1);rkiste(b,5.6,y+.88,.45,-.2);messer(b,4.8,y+.89,.2,.5);messer(b,4.95,y+.89,.5,-.2);waage(b,8.6,y+.88,-2.95);rkiste(b,7.3,y+.88,-2.9,.05)
    for x,z,n_,r in ((9.3,2.6,4,1.55),(8.55,3.35,3,.05),(-1.3,-.9,3,1.6),(3.2,-3.35,2,.0)):
        for i in range(n_): rkiste(b,x+b.z(-.02,.02),y+.004+i*.196,z+b.z(-.02,.02),r+b.z(-.04,.04))
    with b.lage(5.0,0,-3.7): b.netz('glatt',(-.0,y+1.3,.012),(1.5,0,0),(0,.1,0),(0,0,1),'#33373a',met=.3);[messer(b,0,0,0) for _ in ()]
    waschbecken(b,5.0,-3.43,0,y);waschbecken(b,5.75,-3.43,0,y)
    # Bodenwaage, Maschine (Wolf), Säge
    b.kiste(8.9,y,.2,1.0,.07,1.0,STAHL,fase=.012,met=.6,rauh=.35,teil=.5);b.stange((8.9,y,-.36),(8.9,y+1.1,-.36),.025,STAHL,mat='glatt',met=.6,rauh=.3);b.balk((8.72,y+1.18,-.34),(9.08,y+1.18,-.34),.06,.2,'#d6d8d6',mat='glatt',fase=.012);bild(b,'waage',(8.76,y+1.10,-.306),(.28,0,0),(0,.15,0),(0,0,1),glut=.35)
    with b.lage(-1.25,y,1.6-2.4+3.6,math.pi/2):
        b.kiste(0,.1,0,.8,.75,.6,'#8d9496',fase=.05,rauh=.4,met=.45,teil=.4);b.kiste(0,.85,0,.7,.05,.5,STAHL,fase=.01,met=.6,rauh=.3);b.dreh(.0,.9,0,[(.06,0),(.09,.12),(.3,.2),(.31,.22)],STAHL,n=16,met=.6,rauh=.3);b.rohr([(.3,.62,.2),(.3,.62,.46)],.09,STAHL,n=14,met=.6,rauh=.3)
        b.rohr([(-.25+math.cos(a)*.16,.5+math.sin(a)*.16,.34) for a in np.linspace(0,2*math.pi,17)],.014,'#2c2e30',n=6,met=.5,kappen=False)
        for a in range(4): b.stange((-.25,.5,.33),(-.25+math.cos(a*1.57)*.16,.5+math.sin(a*1.57)*.16,.34),.009,'#2c2e30',mat='glatt',n=5)
        for q in (-.3,.3): b.kiste(q,0,0,.08,.1,.45,'#3a3d40')
    with b.lage(-2+d+.002,y,-2.5,math.pi/2): lager_tuer(b)
    with b.lage(10-d-.002,y,-1.9,-math.pi/2): schuerzen(b,3)
    with b.lage(10-d-.004,0,2.0,-math.pi/2): bild(b,'plan',(-.25,1.5,0),(.5,0,0),(0,.75,0),(0,0,1))
    with b.lage(3.9,2.75,-4+d+.004): b.dreh(0,0,0,[(0,0)],'#fff',n=3) if False else bild(b,'uhr',(-.2,0,0),(.4,0,0),(0,.4,0),(0,0,1))
    # Schlauchtrommel, Rinne im Boden, Rohre an der Wand
    with b.lage(3.2,1.35,-4+d+.12):
        for k in range(4): b.rohr([(math.cos(a)*(.2+k*.0),math.sin(a)*.2-.0,-.05+k*.035) for a in np.linspace(0,2*math.pi,15)],.017,'#b03a24',n=6,kappen=False)
        b.kiste(0,-.05,-.1,.1,.1,.05,STAHL,met=.5)
    b.balk((.8,F+.004,-1.9),(8.8,F+.004,-1.9),.22,.012,'#8d9294',mat='glatt',fase=0,met=.6,rauh=.4)
    for i in range(39): b.balk((1.0+i*.2,F+.011,-1.99),(1.0+i*.2,F+.011,-1.81),.03,.004,'#2e3234',mat='glatt',fase=0)
    b.rohr([(9.62,F+.3,-3.62),(9.62,3.3,-3.62),(6.5,3.3,-3.62)],.03,'#d6d3c8',n=8);b.rohr([(9.5,F+.3,-3.64),(9.5,3.2,-3.64),(6.5,3.2,-3.64)],.018,'#a86a42',n=8,met=.5)
    for x in (.9,4.3,7.2):
        for z in (-1.9,1.9): roehre(b,x,3.45,z,1.3,i=1.7);[b.stange((x+q,3.48,z),(x+q,ym(z)-.02,z),.006,'#5a5e60',mat='glatt',n=5) for q in (-.5,.5)]
    # ---- Anbau innen: Kühlraum-Wand, Theke, Büroecke
    with b.lage(-4.07,0,-.3): b.wand(4.16,5,.16,[],FL,None,kappe=[(0,1,ya(-.3)+.02)],xm=0,teil=.8)
    with b.lage(-6.07,0,-2.0,-math.pi/2): b.wand(3.5,5,.16,[],FL,None,kappe=[(-.14,1,ya(-2.0)+.02)],xm=0,teil=.8)
    with b.lage(-6.155,y,-2.2,-math.pi/2): lager_tuer(b,1.0,2.0)
    b.kiste(-5.2,y,1.05,3.2,.92,.7,'#f1efe8',mat='fliesen',fase=.01,teil=.5);b.balk((-6.85,y+.945,1.05),(-3.55,y+.945,1.05),.8,.05,'#8a5c36',fase=.012,teil=.5)
    b.netz('glas',(-6.3,y+.97,1.35),(1.9,0,0),(0,.42,0),(0,0,1),'#c4d8dc',teil=9,rauh=.08);b.balk((-6.32,y+1.40,1.33),(-4.38,y+1.40,1.33),.12,.014,STAHL,mat='glatt',fase=0,met=.6)
    for x in (-6.3,-4.4): b.stange((x,y+.97,1.35),(x,y+1.4,1.35),.012,STAHL,mat='glatt',n=6,met=.6)
    waage(b,-3.95,y+.97,1.0,math.pi);bild(b,'tafel',(-5.6,1.75,-.215),(1.5,0,0),(0,.95,0),(0,0,1))
    for q in (1.2,1.6): b.balk((-3.9,q,-.08),(-2.35,q,-.08),.26,.03,'#a9763f')
    for i in range(9): b.dreh(-3.8+i*.17,1.215 if i<9 else 0,-.06,[(0,0),(.045,0),(.045,.12),(.03,.14),(.032,.16),(0,.165)],b.rs.choice(['#8a3a2a','#c9b48a','#5a6a48','#b98a4a']),n=9,rauh=.35)
    for i in range(3): rkiste(b,-3.5+i*.65 if i<2 else -3.2,1.615 if i<2 else y,-.09+(.35 if i==2 else 0),0,w=.5,t=.24 if i<2 else .4,h=.16)
    tisch(b,-9.3,-1.0,.75,1.5,.75,y,c='#b98a58');stuhl(b,-8.6,-1.0,-math.pi/2,y);b.kiste(-9.45,y+.75,-1.1,.32,.03,.45,'#e9e6da',fase=.004);b.kiste(-9.5,y+.75,-.55,.2,.12,.25,'#3a4a3e',fase=.01)
    with b.lage(-10+dA+.18,y,1.3,math.pi/2):
        for q in (.3,.75,1.2,1.65): b.balk((-.6,q,0),(.6,q,0),.32,.025,'#b98a58')
        for q in (-.6,.6): b.kiste(q,0,0,.03,1.95,.32,'#b98a58',mat='holz',fase=.004)
        for q in (.31,.76): b.netz('bild',(-.55,q+.003,.09),(.62,0,0),(0,.30,0),(0,0,1),(1,1,1),uv=buv('buecher'),teil=9)
        for q in (1.215,1.665): b.kiste(.3,q,0,.4,.22,.26,'#a88a5c',fase=.006)
    b.kiste(-8.7,y,-2.2,.62,ya(-2.2)-y,.62,'#f2efe6',mat='stein',teil=.6,fase=.01);b.dreh(-8.7,y,-1.45,[(.0,.0),(.2,0),(.2,.08),(.22,.1),(.22,.85),(.24,.87),(.0,.95)],'#2f3133',n=16,rauh=.5,met=.4);b.rohr([(-8.7,y+.9,-1.45),(-8.7,y+1.5,-1.45),(-8.7,y+1.62,-1.55),(-8.7,y+1.62,-1.95)],.06,'#2f3133',n=10,met=.4,rauh=.5)
    for x,z in ((-7.8,.6),(-4.2,1.6)): roehre(b,x,ya(z)-.24,z,1.2,i=1.3)
    # Licht, Angaben
    b.raum(-2+.02,10-.02,F-.02,9,-3.98,3.98,[(0,1,-.165,ym(0)+.02)]);b.raum(-9.98,-1.98,F-.02,9,-3.98,ZV-.02,[(0,1,-.14,ya(0)+.02)])
    b.meta['start']=[2.6,9,0];bo=b.boden;bo(-2,-4,10,4.1,F);bo(-10,-4,-2,ZV+.65,F)
    for i in range(6): bo(.5,4.05+i*.15,3.9,4.25+i*.15,F*(1-i/6))
    h=b.hind;h(-2,3.7,.6,4.1,0,6);h(3.8,3.7,10.1,4.1,0,6);h(-2,-4.1,10.1,-3.7,0,6);h(9.7,-4,10.1,4,0,6);h(-2.05,-4,-1.65,1.2,0,6);h(-2.05,2.15,-1.65,4.05,0,6);h(-10.1,-4.1,-2,-3.75,0,5);h(-10.1,-4,-9.75,ZV+.05,0,5);h(-10,ZV-.25,-8.3,ZV+.06,0,5);h(-7.35,ZV-.25,-2,ZV+.06,0,5);h(-6.15,-4,-2,-.2,0,5)
    h(.6,3.95,3.8,4.1,0,3.3,tuer='tor_links,tor_rechts');h(.05,4.05,.6,5.6,0,3.2,tuer='tor_links,tor_rechts',offen=1);h(3.8,4.05,4.35,5.6,0,3.2,tuer='tor_links,tor_rechts',offen=1);h(-8.3,ZV-.2,-7.35,ZV,0,2.2,tuer='anbau_tuer');h(-1.95,1.2,-1.8,2.15,0,2.3,tuer='innentuer')
    h(3.7,-.15,6.1,.85,0,1.2);h(6.6,-3.7,9.2,-2.45,0,1.2);h(.6,-3.7,3.6,-2.8,0,1.2);h(4.6,-3.7,6.1,-3.15,0,1.2);h(9.0,2.2,9.7,3.7,0,1);h(8.2,3.1,9,3.7,0,1);h(-1.7,-1.3,-1.05,-.5,0,1);h(-1.7,2.35,-.85,3.3,0,1.3);h(8.4,-.45,9.4,.7,.1,1.3) if False else h(8.65,-.45,9.15,-.28,0,1.4)
    h(xk-.12,6.35,xk+.12,6.6,0,3.4);h(-6.85,.65,-3.55,1.45,0,1.2);h(-9.75,-1.8,-8.9,-.2,0,1);h(-8.85,-1.25,-8.35,-.75,0,1);h(-9.02,-2.55,-8.38,-1.2,0,3);h(-9.76,.65,-9.4,1.95,0,2)
    s=b.stelle;s('tor',2.2,1.4,4,1.2);s('anbau_tuer',-7.8,1.1,ZV,.7);s('innentuer',-1.85,1.1,1.7,.7);s('kuehlraum',-1.6,1.2,-2.5,.8);s('kuehlraum_verkauf',-6.3,1.2,-2.2,.8);s('zerlegetisch',4.9,1,.35,1);s('waage',8.9,1.1,-.3,.6);s('theke',-5.2,1.1,1.05,.9);s('kranhaken',xk,2.3,5.6,.6);s('ablage_kisten',9.2,.6,2.7,.7)
    return b
def halle_fern():
    b=Bau('schlachthaus_fern',5);ym=lambda z:3.70+(z+4)*.165;ya=lambda z:2.75+(z+4)*.14;Z=3.2
    P=lambda pts,n,c=(1,1,1),m='ziegel',u=2:b.vieleck(m,pts,n,farbe(c),uv=u)
    P([(-2,0,4),(10,0,4),(10,ym(4),4),(-2,ym(4),4)],(0,0,1));P([(-2,0,-4),(10,0,-4),(10,ym(-4),-4),(-2,ym(-4),-4)],(0,0,-1));P([(10,0,-4),(10,0,4),(10,ym(4),4),(10,ym(-4),-4)],(1,0,0));P([(-2,2,-4),(-2,2,4),(-2,ym(4),4),(-2,ym(-4),-4)],(-1,0,0))
    P([(-10,0,Z),(-2,0,Z),(-2,ya(Z),Z),(-10,ya(Z),Z)],(0,0,1));P([(-10,0,-4),(-2,0,-4),(-2,ya(-4),-4),(-10,ya(-4),-4)],(0,0,-1));P([(-10,0,-4),(-10,0,Z),(-10,ya(Z),Z),(-10,ya(-4),-4)],(-1,0,0))
    def q(x0,y0,x1,y1,z,c,m='holz',g=0): b.netz(m,(x0,y0,z),(x1-x0,0,0),(0,y1-y0,0),(0,0,1),c,teil=9,glut=g)
    for x in (-1.9,.5,3.9,5.2,6.7,7.7,9.2,9.9): q(x-.1,.2,x+.1,ym(4)-.1,4.03,FW)
    for y0 in (.25,3.27,4.8): q(-2,y0,10,y0+.18,4.035,FW)
    for x in (-9.9,-8.42,-7.23,-6.22,-4.58,-2.9): q(x-.1,.2,x+.1,2.8,Z+.03,FW)
    q(-10,2.65,-2,ya(Z)-.02,Z+.03,'#6d4a30');q(.6,.1,3.8,3.2,4.05,TORF);q(-8.3,.1,-7.35,2.15,Z+.05,TORF);bild(b,'schlachterei',(5.1,3.8,4.09),(3.8,0,0),(0,.8,0),(0,0,1))
    for x0,y0,x1,y1,z in ((.85,3.72,1.95,4.55,4.05),(2.45,3.72,3.55,4.55,4.05),(5.4,1.35,6.5,2.75,4.05),(7.9,1.35,9,2.75,4.05),(-6.1,1.05,-4.7,2.35,Z+.05),(-8.6,2.93,-7.5,3.4,Z+.05),(-6.65,2.93,-5.55,3.4,Z+.05),(-4.7,2.93,-3.6,3.4,Z+.05)): q(x0,y0,x1,y1,z,'#dfe4dc','glatt',.4)
    for z in (-3.9,-2.2,-.8,.9,2.4,3.9): b.balk((10.02,.2,z),(10.02,ym(z)-.1,z),.06,.2,FW,oben=(0,0,1),fase=0,teil=9)
    for y0 in (.3,2.1): b.balk((10.02,y0,-4),(10.02,y0,4),.06,.18,FW,fase=0,teil=9)
    for x0,x1,z1,y in ((-2.22,10.4,4.55,ym),(-10.4,-2.05,Z+.55,ya)):
        n=einh((0,1,-(y(1)-y(0))));o=v3(x0,y(-4.45)+.09,-4.45);b.netz('ton',o,(x1-x0,0,0),(0,y(z1)-y(-4.45),z1+4.45),n,'#83503f',teil=3,skal=.7);b.netz('holz',o-n*.16,(x1-x0,0,0),(0,y(z1)-y(-4.45),z1+4.45),-n,'#5d4636',teil=4)
        b.balk((x0,y(z1),z1),(x1,y(z1),z1),.05,.24,FW2,fase=0,teil=9);b.balk((x0,y(-4.45),-4.45),(x1,y(-4.45),-4.45),.05,.2,FW2,fase=0,teil=9)
        for x in (x0,x1): b.balk((x,y(-4.45),-4.45),(x,y(z1),z1),.05,.24,FW2,fase=0,teil=9)
    b.kiste(-8.7,2.5,-2.2,.62,2.1,.62,(1,1,1),mat='ziegel',fase=0,teil=9);b.balk((1.0,3.46,4),(1.0,3.46,6.6),.11,.18,'#4c5256',mat='glatt',fase=0,teil=9);b.balk((1.0,0,6.48),(1.0,3.4,6.48),.14,.14,'#4c5256',mat='glatt',fase=0,teil=9);return b
# ======== Eigenes Schlachthaus: 7 × 5 m, Abschnitte steine / holz / ziegel / fertig
def eigenes():
    b=Bau('eigenes',9);d=.26;ym=lambda z:2.78+(z+2.5)*.19;TO=(-2.0,.2,F+2.4);ib=(2.06,PU);FLh=('fliesen',(1,1,1),1.2);K=dict(reihen=True,teil=.62,zeilen=.25)
    b.abschnitt='steine'
    # Fundament
    b.folge=-3
    for x in (-3.5,3.5): b.balk((x,.09,-2.5),(x,.09,2.5),.36,.24,'#8f8b84',mat='stein',fase=.02,teil=.7)
    b.balk((-3.64,.09,-2.5),(3.64,.09,-2.5),.36,.24,'#8f8b84',mat='stein',fase=.02,teil=.7)
    for x0,x1 in ((-3.64,-2.03),(.23,3.64)): b.balk((x0,.09,2.5),(x1,.09,2.5),.36,.24,'#8f8b84',mat='stein',fase=.02,teil=.7)
    b.folge=-2;b.netz('stein',(-3.5,F-.005,-2.5),(7,0,0),(0,0,5),(0,1,0),'#98948c',teil=1);b.brettform('stein',[(-2.1,F,2.46),(.3,F,2.46),(.3,.012,3.35),(-2.1,.012,3.35)],.05,einh((0,1,.12)),b.ton('#9a968e'))
    n=8
    for i in range(n): b.folge=-1+i/n;b.netz('fliesen',(-3.5+d/2+.1,F+.001,-2.5+.1+4.8*i/n),(7-d-.2+.0,0,0),(0,0,4.8/n),(0,1,0),'#a89184',teil=.8,uv='welt',skal=1.2,rauh=.6)
    b.folge=None
    V=[(TO[0],0,TO[1],TO[2]),(-1.55,2.78,-.25,3.28),(1.25,1.1,2.45,2.25)]
    with b.lage(0,0,2.5-d/2): b.wand(7,4.2,d,V,BR,FLh,kappe=[(0,1,ym(2.5)+.02)],innen_bis=ib,laibung=PU,**K)
    with b.lage(0,0,-2.5+d/2,math.pi): b.wand(7,4,d,[(-1.9,1.85,-.7,2.45)],BR,FLh,kappe=[(0,1,ym(-2.5)+.02)],innen_bis=ib,laibung=PU,**K)
    with b.lage(3.5-d/2,0,0,math.pi/2): b.wand(5,4.2,d,[(-.6,1.5,.6,2.4)],BR,FLh,kappe=[(.19,1,ym(0)+.02)],innen_bis=ib,laibung=PU,**K)
    with b.lage(-3.5+d/2,0,0,-math.pi/2): b.wand(5,4.2,d,[],BR,FLh,kappe=[(-.19,1,ym(0)+.02)],innen_bis=ib,laibung=PU,**K)
    # Fachwerk
    b.abschnitt='holz';b.folge=0
    with b.lage(0,0,2.5-d/2):
        t=ym(2.5)-.1;fach(b,d,[(-3.4,.22,t),(-2.1,.22,t),(.3,.22,t),(1.12,.22,2.55),(2.58,.22,2.55),(3.4,.22,t),(-1.66,2.68,t),(-.14,2.68,t),(1.85,2.68,t)],[(-3.5,3.5,t+.03),(-3.5,3.5,2.61),(-3.4,-2.2,.3),(.4,3.4,.3),(-3.4,-2.2,1.5),(1.2,2.5,1.0),(1.2,2.5,2.34)],[((-3.3,.4),(-2.2,1.4)),((.38,.4),(1.04,1.5)),((3.3,.4),(2.68,1.5))],br=.17)
    with b.lage(3.5-d/2,0,0,math.pi/2):
        t=lambda x:ym(-x)-.1;fach(b,d,[(x,.22,t(x)) for x in (-2.4,-.72,.72,2.4)],[(-2.5,2.5,.3),(-2.5,2.5,1.4),(-.65,.65,2.5)],[((-2.3,.4),(-.82,1.3)),((2.3,.4),(.82,1.3)),((-2.3,1.5),(-.85,2.75))],br=.17);b.balk((-2.5,t(-2.5)+.03,d/2-.01),(2.5,t(2.5)+.03,d/2-.01),.085,.17,FW,krumm=.003);reihe(b)
    with b.lage(0,0,-2.5+d/2,math.pi): t=ym(-2.5)-.1;fach(b,d,[(x,.22,t) for x in (-3.4,-2.0,-.6,1.4,3.4)],[(-3.5,3.5,t+.03),(-3.5,3.5,.3),(-3.5,3.5,1.6)],[((3.3,.4),(1.5,1.5)),((-3.3,.4),(-2.1,1.5))],br=.17)
    with b.lage(-3.5+d/2,0,0,-math.pi/2): t=lambda x:ym(x)-.1;fach(b,d,[(x,.22,t(x)) for x in (-2.4,0,2.4)],[(-2.5,2.5,.3),(-2.5,2.5,1.5)],[((-2.3,.4),(-.1,1.4)),((2.3,.4),(.1,1.4))],br=.17);b.balk((-2.5,t(-2.5)+.03,d/2-.01),(2.5,t(2.5)+.03,d/2-.01),.085,.17,FW,krumm=.003);reihe(b)
    for x in (-3.41,3.41):
        for z in (-2.41,2.41): b.balk((x,.22,z),(x,ym(z)-.08,z),.19,.19,FW,oben=(0,0,1),fase=.015);reihe(b)
    pultdach(b,-3.5,3.5,-2.5,2.5,ym,ue_v=.6,ue_h=.4,ue_s=(.35,.35),waende=(-3.35,3.35,-2.35,2.35),sparren=1.0,seg=6,bau=True)
    f=b.folge
    with b.lage(0,0,2.5-d/2):
        with b.lage(-.9,2.78,0): fenster(b,1.3,.5,1,1,FW2,tief=d,fluegel=2,innenbank=False);b.oeffnung((-.6,.03,0),(1.2,0,0),(0,.44,0))
        reihe(b)
        with b.lage(1.85,1.1,0): fenster(b,1.2,1.15,1,2,'#e6e0d0',tief=d);b.oeffnung((-.5,.05,0),(1,0,0),(0,1.05,0))
        b.oeffnung((-2,F,0),(2.2,0,0),(0,2.4,0))
    reihe(b)
    with b.lage(-1.3+2.6 if False else 1.3,1.85,-2.5+d/2,math.pi): fenster(b,1.2,.6,1,1,'#e6e0d0',tief=d);b.oeffnung((-.5,.03,0),(1,0,0),(0,.52,0))
    reihe(b)
    with b.lage(3.5-d/2,1.5,0,math.pi/2): fenster(b,1.2,.9,1,2,'#e6e0d0',tief=d);b.oeffnung((-.5,.05,0),(1,0,0),(0,.8,0))
    reihe(b)
    # kleiner Kranbalken aus Holz mit Rolle
    kx=-.9;b.balk((kx,2.66,1.4),(kx,2.66,4.0),.14,.18,FW2,fase=.02);b.balk((kx,2.05,2.56),(kx,2.58,3.35),.10,.11,FW2);reihe(b)
    b.kiste(kx,2.52,3.8,.18,.07,.10,EISEN,mat='holz',met=.5,rauh=.5)
    for s in (-1,1): b.kiste(kx+s*.035,2.33,3.8,.012,.2,.07,EISEN,mat='holz',met=.5,rauh=.5)
    b.stange((kx-.025,2.41,3.8),(kx+.025,2.41,3.8),.07,'#5d5148',n=14)
    for q in (-.068,.068): b.stange((kx,2.41,3.8+q),(kx,1.55 if q>0 else 1.35,3.8+q),.009,'#b79a6a',n=5)
    b.rohr([(kx,1.55,3.868),(kx,1.48,3.868),(kx+.035,1.42,3.868),(kx+.02,1.37,3.868),(kx-.03,1.37,3.868),(kx-.04,1.42,3.868)],[.009,.011,.012,.012,.009,.003],EISEN,mat='holz',n=6,met=.5,rauh=.4);reihe(b)
    for n_,x,s in (('tor_links',TO[0]+.01,1),('tor_rechts',TO[1]-.01,-1)):
        with b.bewegt(n_,x,F+.02,2.52,-s*math.radians(108)): tuerblatt(b,1.085,2.36,TORF,.065,7,FW2,streben=True,seite=s,klinke_h=1.05)
    # Einrichtung
    b.abschnitt='fertig';b.folge=None;y=F;yb=2.3
    laterne(b,2.95-.05,2.0,2.72);yo=lambda x,z:ym(z)-.17
    bahn(b,[(-2.9,-.55),(1.6,-.55)],yb,[(-2.6,-.55),(-.6,-.55),(1.3,-.55)],yo)
    for i in range(4): x=-2.3+i*.95;haken(b,x,yb+.02,-.55,1.1);b.stelle('haken%d'%(i+1),x,yb-.33,-.55,.4)
    edeltisch(b,2.35,-.2,.8,1.9,.88,y);messer(b,2.3,y+.89,.3,1.2);messer(b,2.45,y+.89,.35,1.4);rkiste(b,2.35,y+.88,-.75,math.pi/2);waage(b,2.4,y+.88,-.15,-math.pi/2) if False else None
    with b.lage(-2.75,y,-1.97):   # Kühlschrank
        b.kiste(0,.06,0,.75,1.9,.68,STAHL,fase=.015,met=.5,rauh=.35,teil=.6);b.kiste(0,.1,.35,.73,1.55,.04,'#c6cbcd',fase=.012,met=.5,rauh=.3,teil=.6);b.kiste(0,1.69,.345,.73,.24,.03,'#2c3032',fase=.008,rauh=.4);b.rohr([(.28,.7,.37),(.28,.72,.42),(.28,1.2,.42),(.28,1.22,.37)],.013,STAHL,n=7,met=.7,rauh=.25);b.netz('glatt',(-.1,1.77,.3765),(.2,0,0),(0,.07,0),(0,0,1),'#7fe0ff',glut=.8)
        for a in (-.3,.3): b.kiste(a,0,.2,.05,.07,.05,'#2c3032')
    waschbecken(b,-1.75,-2.24+.25,0,y,w=.6)
    for i in range(2): rkiste(b,2.85,y+i*.196,1.75,.05*i)
    rkiste(b,-3.0,y,1.6,1.57)
    with b.lage(-3.5+d+.002,y,.35,math.pi/2): schuerzen(b,2)
    with b.lage(-3.5+d+.004,0,1.35,math.pi/2): bild(b,'plan',(-.2,1.4,0),(.4,0,0),(0,.6,0),(0,0,1))
    for x in (-1.5,1.4): roehre(b,x,ym(.7)-.24,.7,1.2,i=1.6)
    b.balk((-2.6,F+.004,-1.2),(1.6,F+.004,-1.2),.16,.012,'#8d9294',mat='glatt',fase=0,met=.6,rauh=.4)
    b.raum(-3.48,3.48,F-.02,9,-2.48,2.48,[(0,1,-.19,ym(0)+.02)])
    b.meta['start']=[-.9,6.8,0];bo=b.boden;bo(-3.5,-2.5,3.5,2.55,F)
    for i in range(6): bo(-2.1,2.5+i*.14,.3,2.68+i*.14,F*(1-i/6))
    h=b.hind;h(-3.6,2.2,-2.0,2.55,0,5);h(.2,2.2,3.6,2.55,0,5);h(-3.6,-2.6,3.6,-2.2,0,5);h(3.2,-2.5,3.6,2.5,0,5);h(-3.6,-2.5,-3.2,2.5,0,5);h(-2,2.4,.2,2.6,0,2.6,tuer='tor_links,tor_rechts');h(-2.4,2.55,-2.0,3.6,0,2.5,tuer='tor_links,tor_rechts',offen=1);h(.2,2.55,.6,3.6,0,2.5,tuer='tor_links,tor_rechts',offen=1)
    h(1.9,-1.2,2.8,.8,0,1.2);h(-3.2,-2.35,-2.35,-1.55,0,2);h(-2.1,-2.3,-1.4,-1.7,0,1.2);h(2.5,1.5,3.2,2.0,0,.7);h(-3.25,1.25,-2.75,1.95,0,.5)
    s=b.stelle;s('tor',-.9,1.3,2.5,1);s('zerlegetisch',2.35,1,-.2,.9);s('kuehlschrank',-2.75,1.1,-1.8,.6);s('waschbecken',-1.75,1,-2,.5);s('kranhaken',kx,1.5,3.8,.5)
    return b
def eigenes_fern():
    b=Bau('eigenes_fern',9);ym=lambda z:2.78+(z+2.5)*.19;P=lambda pts,n:b.vieleck('ziegel',pts,n,farbe((1,1,1)),uv=2)
    P([(-3.5,0,2.5),(3.5,0,2.5),(3.5,ym(2.5),2.5),(-3.5,ym(2.5),2.5)],(0,0,1));P([(-3.5,0,-2.5),(3.5,0,-2.5),(3.5,ym(-2.5),-2.5),(-3.5,ym(-2.5),-2.5)],(0,0,-1))
    for x,n in ((3.5,1),(-3.5,-1)):
        P([(x,0,-2.5),(x,0,2.5),(x,ym(2.5),2.5),(x,ym(-2.5),-2.5)],(n,0,0))
        for z in (-2.4,-.7,.7,2.4): b.balk((x+n*.02,.1,z),(x+n*.02,ym(z)-.08,z),.05,.17,FW,oben=(0,0,1),fase=0,teil=9)
        b.balk((x+n*.02,1.45,-2.5),(x+n*.02,1.45,2.5),.05,.17,FW,fase=0,teil=9)
    def q(x0,y0,x1,y1,z,c,m='holz',g=0): b.netz(m,(x0,y0,z),(x1-x0,0,0),(0,y1-y0,0),(0,0,1),c,teil=9,glut=g)
    for x in (-3.4,-2.1,.3,1.12,2.58,3.4): q(x-.09,.1,x+.09,ym(2.5),2.53,FW)
    for y in (.22,2.52,3.6): q(-3.5,y,3.5,y+.17,2.535,FW)
    q(-2,.1,.2,2.5,2.55,TORF);q(-1.55,2.78,-.25,3.28,2.55,'#dfe4dc','glatt',.4);q(1.25,1.1,2.45,2.25,2.55,'#dfe4dc','glatt',.4)
    n=einh((0,1,-.19));o=v3(-3.86,ym(-2.95)+.09,-2.95);v=(0,ym(3.1)-ym(-2.95),6.05);b.netz('ton',o,(7.72,0,0),v,n,'#83503f',teil=3,skal=.7);b.netz('holz',o-n*.16,(7.72,0,0),v,-n,'#5d4636',teil=4)
    for z in (3.1,-2.95): b.balk((-3.86,ym(z),z),(3.86,ym(z),z),.05,.22,FW2,fase=0,teil=9)
    for x in (-3.86,3.86): b.balk((x,ym(-2.95),-2.95),(x,ym(3.1),3.1),.05,.22,FW2,fase=0,teil=9)
    b.balk((-.9,2.66,2.5),(-.9,2.66,4),.14,.18,FW2,fase=0,teil=9);return b
if __name__=='__main__':
    q=int(os.environ.get('Q','256'));was=sys.argv[1:] or ['stadt','eigenes']
    if 'stadt' in was: halle().fertig(q,{'tor_links':1,'tor_rechts':1},.3);halle_fern().fertig(q,schmutz=.3)
    if 'eigenes' in was: eigenes().fertig(q,{'tor_links':1,'tor_rechts':1},.3);eigenes_fern().fertig(q,schmutz=.3)
