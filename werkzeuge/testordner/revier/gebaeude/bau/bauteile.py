"""Wiederkehrende Bauteile: Fenster, Türen, Dach, Möbel, Geräte."""
from kern import *
BILD={'jagdhuette':(0,0,384,128),'schlachterei':(384,0,640,128),'baustoffe':(384,128,640,128),'karo':(0,128,192,192),'kissen':(192,128,192,192),'kachel':(0,320,192,192),'tv':(192,320,320,192),
'teppich':(512,256,256,256),'hirn':(768,256,128,128),'waage':(896,256,128,64),'uhr':(768,384,128,128),'plan':(896,320,128,192),'buecher':(0,512,256,128),'flicken':(256,512,256,128),'wachs':(512,512,256,256),'tafel':(768,512,256,192)}
def buv(n,r=2): x,y,w,h=BILD[n];return ((x+r)/1024,(y+h-r)/1024,(x+w-r)/1024,(y+r)/1024)
def bild(b,n,o,a,h,nr,c=(1,1,1),teil=9,**k): b.netz('bild',o,a,h,nr,c,teil=teil,uv=buv(n),**k)
EISEN='#26272a';STAHL='#b9bfc2';MESSING='#a8843c'
def fenster(b,w,h,nx=2,ny=2,c='#c98f4e',tief=.24,fluegel=2,bank=True,rahmen=.07,glas='#c4d8dc',innenbank=True,vor=.0):
    """Sprossenfenster, Mitte unten bei 0, außen +z; Öffnung w × h, Wandtiefe tief"""
    r=rahmen;z=tief/2-.07+vor
    for x in (-w/2+r/2,w/2-r/2): b.balk((x,0,z),(x,h,z),r,.09,c,oben=(0,0,1))
    for y in (r/2,h-r/2): b.balk((-w/2+r,y,z),(w/2-r,y,z),.09,r,c)
    fw=(w-2*r)/fluegel;s=.05
    for f in range(fluegel):
        x0=-w/2+r+f*fw;x1=x0+fw;zf=z+.012
        for x in (x0+s/2+.003,x1-s/2-.003): b.balk((x,r,zf),(x,h-r,zf),s,.055,c,oben=(0,0,1),fase=.006,teil=2)
        for y in (r+s/2,h-r-s/2): b.balk((x0+s,y,zf),(x1-s,y,zf),.055,s,c,fase=.006,teil=2)
        for i in range(1,nx): x=x0+fw*i/nx;b.balk((x,r+s,zf),(x,h-r-s,zf),.024,.035,c,oben=(0,0,1),fase=0,teil=2)
        for i in range(1,ny): y=r+(h-2*r)*i/ny;b.balk((x0+s,y,zf),(x1-s,y,zf),.034,.024,c,fase=0,teil=2)
    b.netz('glas',(-w/2+r,r,z+.005),(w-2*r,0,0),(0,h-2*r,0),(0,0,1),glas,teil=9,rauh=.08)
    if bank: b.balk((-w/2-.05,-.02,tief/2+.03),(w/2+.05,-.02,tief/2+.03),.14,.04,c)
    if innenbank: b.balk((-w/2-.04,-.015,-tief/2-.03),(w/2+.04,-.015,-tief/2-.03),.18,.035,c)
def laden(b,x,y,w,h,z,c='#cf8d49',lam=True,seite=1):
    """Klappladen mit Lamellen, linke untere Ecke x,y, flach vor der Wand"""
    s=.075
    for q in (x+s/2,x+w-s/2): b.balk((q,y,z),(q,y+h,z),s,.04,c,oben=(0,0,1),fase=.008)
    for q in (y+s/2,y+h/2,y+h-s/2): b.balk((x+s,q,z),(x+w-s,q,z),.036,s,c,fase=.006)
    n=int((h/2-s*1.5)/.052)
    for k in (0,1):
        y0=y+s+k*(h/2-s/4);H=h/2-s*1.5
        for i in range(n): q=y0+(i+.5)*H/n+.01;b.balk((x+s-.01,q,z),(x+w-s+.01,q,z),.012,.058,c,oben=(0,1,-.55),fase=0,teil=2)
    for q in (y+h*.2,y+h*.8): b.kiste(x+w/2-seite*w/2,q,z+.022,.09,.03,.012,EISEN,mat='holz',fase=0,rauh=.5,met=.5)
def vorhang(b,x0,x1,y0,y1,z,n=None,bild_='karo',tiefe=.035,raff=None):
    """gefalteter Vorhang vor der Wand, Blick aus Richtung -z und +z"""
    n=n or max(10,int((x1-x0)/.022));t=np.arange(n+1)/n;zeil=7;u0,v0,u1,v1=buv(bild_)
    for s in (1,-1):
        P=[];N=[];U=[]
        for j in range(zeil+1):
            q=j/zeil;en=1-(raff*math.sin(q*math.pi)**2 if raff else 0);x=x0+(x1-x0)*t*en;a=t*(x1-x0)/.085*2*math.pi
            P.append(np.stack([x,np.full(n+1,y1+(y0-y1)*q),z+np.sin(a+q*.7)*tiefe*(.5+.5*q)+s*.003],1));dz=np.cos(a+q*.7)*tiefe*(.5+.5*q)*2*math.pi/.085
            m=np.stack([-dz,np.zeros(n+1),np.ones(n+1)],1)*s;N.append(m);U.append(np.stack([u0+(u1-u0)*((t*(x1-x0)/.45)%1.0*.999),np.full(n+1,v1+(v0-v1)*min(1,q*(y1-y0)/.9))],1))
        T=[]
        for j in range(zeil):
            for i in range(n):
                k=j*(n+1)+i
                if abs(U[0][i][0]-U[0][i+1][0])>.09: U[j][i+1]=U[j][i+1]
                T+=[[k,k+1,k+n+1],[k+1,k+n+2,k+n+1]]
        b.roh('bild',np.concatenate(P),np.concatenate(N),np.concatenate(U),T,(1,1,1),rauh=.95)
def stab_vorhang(b,x0,x1,y,z): b.stange((x0,y,z),(x1,y,z),.011,'#3a2c20',n=6)
def bretter(b,p,laengs,quer,n,dicke,c,nr,fuge=.004,mat='holz',teil=1.0,fase=.004,st=None,stoss=False,**k):
    """Fläche aus n Brettern: Ecke p, laengs = Brettrichtung, quer = Reihe, nr = Oberseite (Oberkante liegt in der Ebene)"""
    p,laengs,quer,nr=(np.asarray(q,float) for q in (p,laengs,quer,nr));q=einh(quer);B=np.linalg.norm(quer)/n
    for i in range(n):
        m=p+q*B*(i+.5)-nr*(dicke/2+b.z(0,.0015));T=[0,1]
        if stoss: s=b.z(.25,.75);T=[0,s,1]
        for a,e in zip(T[:-1],T[1:]): b.balk(m+laengs*a,m+laengs*e*(1 if e==1 else .9995),B-fuge,dicke,c,oben=nr,fase=fase,teil=teil,st=st,mat=mat,**k)
def dachziegel(b,o,du,dv,Lu,Lv,c='#a4553c',bu=.30,bv=.345,seg=6,moos=.0,hoehe=.028,st=.13,folge=None,kante=None):
    """einzelne Pfannen: o = Traufecke, du entlang Traufe, dv den Hang hinauf"""
    o,du,dv=map(lambda q:np.asarray(q,float),(o,du,dv));n=einh(np.cross(du,dv));n=n if n[1]>0 else -n;nu=max(1,round(Lu/bu));nv=max(1,round(Lv/bv));bu=Lu/nu;bv=Lv/nv
    t=np.arange(seg+1)/seg;prof=np.where(t<.36,np.sin(t/.36*math.pi)*1.0,-np.sin((t-.36)/.64*math.pi)*.35)*hoehe;dp=np.gradient(prof,t*bu*1.03);cc=farbe(c);mo=farbe('#6d7a35')
    flech=lambda x,y:math.sin(x*1.3+1)*math.sin(y*1.7+.5)+.6*math.sin(x*3.1+y*2.2)
    for j in range(nv):
        for i in range(nu):
            jx,jh=b.z(-.004,.004),b.z(-.002,.003);w=b.z(-.006,.006);e=o+du*(i*bu+jx)+dv*(j*bv)
            pu=e+t[:,None]*du*bu*1.03+(prof+jh+.034)[:,None]*n-dv*.03;po=e+t[:,None]*du*bu*1.03+(prof+jh+.008)[:,None]*n+dv*(bv+.015);pl=pu-n*.024+dv*.004
            pu=pu+dv*(t[:,None]-.5)*w
            N1=n-dp[:,None]*du;N1=N1+dv*-.06;N2=-dv+n*.15;f=b.ton(cc,st)
            if b.rs.rand()<.10: f=f*b.z(.62,.82)
            m=moos*max(0,min(1,.35+.6*flech(i*bu+o[2],j*bv+o[0])+b.z(-.3,.3)))
            C=np.concatenate([np.tile(f*(1-m*.9)+mo*m*.9,(seg+1,1)),np.tile(f*(1-m*.4)+mo*m*.4,(seg+1,1)),np.tile(f*.72*(1-m)+mo*m*.8,(seg+1,1)),np.tile(f*.5,(seg+1,1))])
            U=np.concatenate([np.stack([t*bu,np.zeros(seg+1)],1),np.stack([t*bu,np.full(seg+1,bv)],1),np.stack([t*bu,np.zeros(seg+1)],1),np.stack([t*bu,np.full(seg+1,.03)],1)])*1.4+b.rs.rand(2)
            T=[];s1=seg+1
            for q in range(seg): T+=[[q,q+1,s1+q],[q+1,s1+q+1,s1+q],[2*s1+q,3*s1+q,2*s1+q+1],[2*s1+q+1,3*s1+q,3*s1+q+1]]
            fo=None if folge is None else j+i/nu*.98
            b.roh('ton',np.concatenate([pu,po,pu,pl]),np.concatenate([N1,N1,np.tile(N2,(s1,1)),np.tile(N2,(s1,1))]),U,T,C,rauh=.86,folge=fo)
def firstziegel(b,p,q,r=.12,c='#a4553c',l=.36,moos=0,folge=None):
    p,q=np.asarray(p,float),np.asarray(q,float);L=np.linalg.norm(q-p);n=round(L/l);d=(q-p)/L;s=einh(np.cross(d,(0,1,0)));w=np.linspace(-.25,math.pi+.25,9)
    for i in range(n):
        a=p+d*(L*i/n-.02);e=p+d*L*(i+1)/n;f=b.ton(c,.14);m=moos*b.rs.rand();f=f*(1-m)+farbe('#6d7a35')*m;P=[];N=[]
        for k,(z,rr) in enumerate(((a,r*1.09),(e,r*.96))):
            P.append(z+np.cos(w)[:,None]*s*rr+np.sin(w)[:,None]*v3(0,rr,0));N.append(np.cos(w)[:,None]*s+np.sin(w)[:,None]*v3(0,1,0))
        P.append(P[0]*1.0);P.append(a+np.cos(w)[:,None]*s*r*.9+np.sin(w)[:,None]*v3(0,r*.9,0));N+=[np.tile(-d,(9,1))]*2
        T=[]
        for k in range(8): T+=[[k,k+1,9+k],[k+1,9+k+1,9+k],[18+k,27+k,19+k],[19+k,27+k,28+k]]
        U=np.concatenate([np.stack([w/3,np.full(9,y)],1) for y in (0,.36,0,.03)])+b.rs.rand(2);b.roh('ton',np.concatenate(P),np.concatenate(N),U,T,f,rauh=.86,folge=folge)
def rinne(b,p,q,r=.065,c='#6c6a66',innen=1,met=.5):
    """halbrunde Dachrinne"""
    p,q=np.asarray(p,float),np.asarray(q,float);d=einh(q-p);s=np.cross(d,(0,1,0));w=np.linspace(math.pi,2*math.pi,9);L=np.linalg.norm(q-p);n=max(1,int(L/1.2))
    for v,rr in ((1,r),(-1,r-.006)):
        P=[];N=[]
        for i in range(n+1): m=np.cos(w)[:,None]*s+np.sin(w)[:,None]*v3(0,1,0);P.append(p+d*L*i/n+m*rr);N.append(m*v)
        T=[]
        for i in range(n):
            for k in range(8): a=i*9+k;T+=[[a,a+1,a+9],[a+1,a+10,a+9]]
        P=np.concatenate(P);b.roh('glatt',P,np.concatenate(N),P[:,:2],T,b.ton(c),rauh=.45,met=met)
    for e in (p,q): b.vieleck('glatt',e+(np.cos(w)[:,None]*s+np.sin(w)[:,None]*v3(0,1,0))*r,d if e is q else -d,b.ton(c),rauh=.45,met=met)
def schornstein(b,x,y0,y1,z,w=.55,t=.55,haube=True,mat='ziegel',c=(1,1,1),blech_y=None):
    H=y1-y0
    for n,o,a in (((0,0,1),(x-w/2,y0,z+t/2),(w,0,0)),((0,0,-1),(x-w/2,y0,z-t/2),(w,0,0)),((1,0,0),(x+w/2,y0,z-t/2),(0,0,t)),((-1,0,0),(x-w/2,y0,z-t/2),(0,0,t))): b.netz(mat,o,a,(0,H,0),n,c,teil=.4,uv='welt',skal=2)
    b.kiste(x,y1-.16,z,w+.07,.08,t+.07,'#8b4a38',mat='stein',teil=.5);b.kiste(x,y1,z,w+.12,.08,t+.12,'#8d8a84',mat='stein',fase=.02)
    if haube:
        for a in (-1,1):
            for e in (-1,1): b.kiste(x+a*w*.32,y1+.08,z+e*t*.32,.08,.18,.08,'#8d8a84',mat='stein',fase=.008)
        b.kiste(x,y1+.26,z,w+.06,.05,t+.06,'#6d6a66',mat='stein',fase=.015)
def leuchte(b,x,y,z,an=.9):
    """Hängelampe wie im Foto: Metallschirm, Glas, Kette; Aufhängung bei y"""
    b.dreh(x,y-.03,z,[(.0,.03),(.05,.03),(.055,0),(0,0)],'#2c2622',met=.4,rauh=.5)
    for i in range(12): q=y-.03-i*.045;b.balk((x,q,z),(x,q-.05,z),.014 if i%2 else .006,.006 if i%2 else .014,'#2c2622',mat='glatt',fase=0,oben=(0,0,1),met=.5,rauh=.5)
    q=y-.57;b.dreh(x,q-.17,z,[(.25,0),(.255,.012),(.17,.055),(.09,.095),(.045,.16),(.02,.19)],'#7a2f22',n=20,rauh=.4,met=.2);b.dreh(x,q-.165,z,[(.245,0),(.16,.045),(.04,.12)],'#e8dcc0',n=20,rauh=.5)
    b.dreh(x,q-.33,z,[(.0,0),(.045,.01),(.075,.06),(.07,.11),(.04,.16),(.032,.2)],'#fff0cc',n=12,glut=an,rauh=.3);b.dreh(x,q-.44,z,[(0,0),(.03,.01),(.05,.05),(.045,.08),(.02,.115)],'#e9e4d8',n=12,rauh=.3);b.lampe(x,q-.24,z,1.5)
def roehre(b,x,y,z,l=1.2,laengs='x',an=.95,i=1.6):
    d=v3(1,0,0) if laengs=='x' else v3(0,0,1);p=v3(x,y,z);b.balk(p-d*l/2,p+d*l/2,.13,.05,'#d8dad8',mat='glatt',fase=.01);b.rohr([p-d*(l/2-.05)-v3(0,.045,0),p+d*(l/2-.05)-v3(0,.045,0)],.018,'#f4f8ff',n=6,glut=an,st=0)
    for k in (-.3,.3): q=p+d*l*k-v3(0,.1,0);b.lampe(*q,i/2)
def laterne(b,x,y,z,an=1):
    """Wandlaterne, Wand bei z-.2"""
    b.rohr([(x,y+.30,z-.2),(x,y+.36,z-.12),(x,y+.35,z-.02),(x,y+.29,z)],.011,EISEN,n=6,met=.5,rauh=.5);b.kiste(x,y+.22,z-.19,.07,.16,.02,EISEN,met=.5,rauh=.5)
    b.dreh(x,y+.17,z,[(.11,0),(.115,.015),(.05,.085),(.015,.11),(.02,.125),(0,.14)],EISEN,n=6,met=.5,rauh=.5);b.dreh(x,y-.02,z,[(0,0),(.075,0),(.08,.02),(.065,.03)],EISEN,n=6,met=.5,rauh=.5)
    for i in range(6): a=i/6*2*math.pi;b.balk((x+math.cos(a)*.074,y,z+math.sin(a)*.074),(x+math.cos(a)*.098,y+.18,z+math.sin(a)*.098),.01,.01,EISEN,mat='glatt',fase=0,oben=(0,0,1))
    b.dreh(x,y+.01,z,[(.066,0),(.088,.16)],'#ffdf9c',n=6,glut=an*.75,rauh=.2);b.lampe(x,y+.02,z+.16,.9)
def geweih(b,s=1.,c='#c9b48c',ends='#eee3c8',schaedel=True,brett=True):
    """Rothirsch-Schädel mit Stangen auf Brett; Rückseite bei z=0, Mitte Schädel bei 0"""
    if brett: b.brettform('holz',[(-.1*s,.05*s,.03),(-.12*s,-.12*s,.03),(-.07*s,-.3*s,.03),(0,-.36*s,.03),(.07*s,-.3*s,.03),(.12*s,-.12*s,.03),(.1*s,.05*s,.03),(0,.1*s,.03)],.03,(0,0,1),b.ton('#5a3a22'))
    if schaedel:
        b.rohr([(0,.03*s,.07),(0,-.02*s,.11*s+.02),(0,-.12*s,.12*s+.02),(0,-.22*s,.10*s+.02),(0,-.31*s,.075*s+.01)],[.045*s,.075*s,.062*s,.036*s,.022*s],'#e6dcc4',n=9,skala=(.85,1.05),rauh=.7)
        for q in (-1,1): b.fels(q*.055*s,-.05*s,.125*s,.02*s,.024*s,.016*s,'#3a3026',mat='glatt',stufe=1,rau=0)
    for q in (-1,1):
        W=[(.045,.04,.09),(.10,.16,.10),(.22,.34,.14),(.32,.55,.20),(.33,.75,.25),(.28,.92,.26)];W=[(q*x*s,y*s,z*s) for x,y,z in W];b.rohr(W,[.024*s,.021*s,.018*s,.016*s,.013*s,.004*s],c,n=7,teil=.1,krumm=.05,rauh=.75)
        b.dreh(q*.047*s,.045*s,.09*s,[(.036*s,-.008*s),(.04*s,.004*s),(.03*s,.014*s)],c,n=8,rauh=.8)
        for A in ([(.06,.08,.09),(.10,.10,.20),(.13,.17,.30),(.13,.25,.35)],[(.10,.16,.10),(.17,.17,.20),(.21,.23,.29)],[(.26,.42,.16),(.36,.45,.26),(.40,.55,.32)],[(.33,.74,.25),(.42,.84,.29),(.46,.95,.29)],[(.33,.70,.24),(.30,.84,.34),(.30,.94,.37)]):
            b.rohr([(q*x*s,y*s,z*s) for x,y,z in A],list(np.linspace(.015,.003,len(A))*s),c,n=6,teil=.12,rauh=.75);
def kerze(b,x,y,z): b.dreh(x,y,z,[(.0,0),(.04,0),(.045,.01),(.012,.02)],MESSING,n=10,met=.5,rauh=.4);b.dreh(x,y+.02,z,[(.011,0),(.011,.13),(0,.135)],'#efe6cf',n=8)
def stuhl(b,x,z,ry,y=0,c='#b9713a',polster='#d9d2c0'):
    with b.lage(x,y,z,ry):   # Lehne bei -z
        for a in (-1,1):
            b.balk((a*.185,0,.19),(a*.185,.44,.18),.04,.04,c,oben=(0,0,1),fase=.008,teil=2);b.balk((a*.185,0,-.21),(a*.18,.46,-.18),.04,.045,c,oben=(0,0,1),fase=.008,teil=2);b.balk((a*.18,.46,-.18),(a*.17,.94,-.26),.04,.032,c,oben=(0,0,1),fase=.008,teil=2)
            b.balk((a*.185,.38,-.18),(a*.185,.38,.18),.022,.06,c,fase=0,teil=2);b.balk((a*.165,.55,-.195),(-a*.165,.84,-.243),.012,.045,c,oben=(0,1,.1),fase=0,teil=2)
        for q in (.19,-.19): b.balk((-.18,.38,q*.95),(.18,.38,q*.95),.022,.06,c,fase=0,teil=2)
        b.balk((-.20,.455,0),(.20,.455,0),.42,.025,c,fase=.01,teil=2);b.balk((-.19,.485,.005),(.19,.485,.005),.38,.045,polster,mat='stein',fase=.02,teil=2,rauh=.95)
        b.balk((-.19,.90,-.254),(.19,.90,-.254),.024,.10,c,oben=(0,1,-.15),fase=.01,teil=.2);b.balk((-.165,.55,-.195),(.165,.55,-.195),.02,.045,c,fase=0,teil=2)
def tisch(b,x,z,w,t,h=.75,y=0,ry=0,c='#c07c3c',bein=.085):
    with b.lage(x,y,z,ry):
        bretter(b,(-w/2,h,-t/2),(w,0,0),(0,0,t),max(4,round(t/.14)),.04,c,(0,1,0),fuge=.001,teil=.5)
        for a in (-1,1):
            for e in (-1,1): b.kiste(a*(w/2-.09),0,e*(t/2-.09),bein,h-.04,bein,c,mat='holz',fase=.012)
            b.balk((a*(w/2-.09),h-.09,-t/2+.12),(a*(w/2-.09),h-.09,t/2-.12),.025,.1,c,fase=0);b.balk((-w/2+.12,h-.09,a*(t/2-.09)),(w/2-.12,h-.09,a*(t/2-.09)),.025,.1,c,fase=0)
def bank(b,x,z,l,ry,y=0,c='#6a5038',lehne=True,t=.38):
    with b.lage(x,y,z,ry):
        for i in range(3): b.balk((-l/2,.45,-t/2+.065+i*.125),(l/2,.45,-t/2+.065+i*.125),.115,.04,c,krumm=.003)
        for a in (-1,1):
            b.balk((a*(l/2-.25),0,0),(a*(l/2-.25),.43,0),.09,t-.06,c,oben=(0,0,1),fase=.02)
            if lehne: b.balk((a*(l/2-.25),.2,-t/2+.0),(a*(l/2-.25),.92,-t/2-.12),.07,.05,c,oben=(0,0,1))
        b.balk((-l/2+.25,.2,0),(l/2-.25,.2,0),.04,.09,c)
        if lehne:
            for q in (.66,.83): b.balk((-l/2,q,-t/2-.045-(q-.66)*.17),(l/2,q,-t/2-.045-(q-.66)*.17),.035,.13,c,oben=(0,1,-.17),krumm=.004)
def scheite(b,x0,x1,y0,z,hoehe,l=.33,r=.06,c='#a9794a',voll=.97,wild=.012):
    """Holzstapel, Stirnseiten zeigen nach +z"""
    zeile=0;y=y0+r
    while y+r*.6<y0+hoehe:
        x=x0+r+(zeile%2)*r
        while x<x1-r*.5:
            if b.rs.rand()<voll:
                q=r*b.z(.78,1.08);n=int(b.rs.choice([5,6,7]));f=b.z(0,6);zz=z+b.z(-wild,wild)*2;w=f+np.arange(n)/n*2*math.pi;dr=b.rs.uniform(.86,1.1,n);px=x+np.cos(w)*q*dr;py=y+np.sin(w)*q*dr
                k=buv('hirn',14);mu,mv,su,sv=(k[0]+k[2])/2,(k[1]+k[3])/2,(k[2]-k[0])/2,(k[3]-k[1])/2;h=b.z(.68,1.0);c0=np.array([h,h*b.z(.93,1),h*b.z(.86,1)])
                spalt=b.rs.rand()<.55;ou,ov=(.45*su*math.cos(f),.45*sv*math.sin(f)) if spalt else (0,0);s_=.5 if spalt else .95
                b.roh('bild',np.stack([px,py,np.full(n,zz+l/2)],1),[(0,0,1)]*n,np.stack([mu+ou+np.cos(w)*dr*su*s_*.9,mv+ov+np.sin(w)*dr*sv*s_*.9],1),[[0,i,i+1] for i in range(1,n-1)],c0,rauh=.95)
                P=[];N=[];U=[];T=[];u=b.rs.rand(2);ri=b.ton('#5c4633' if b.rs.rand()<.5 else c,.2)
                for i in range(n):
                    j=(i+1)%n;nn=(math.cos((w[i]+w[i]+2*math.pi/n)/2),math.sin((w[i]+w[i]+2*math.pi/n)/2),0);P+=[(px[i],py[i],zz+l/2),(px[j],py[j],zz+l/2),(px[j],py[j],zz-l/2),(px[i],py[i],zz-l/2)];N+=[nn]*4;U+=[(u[0],u[1]+i*.07),(u[0],u[1]+i*.07+.07),(u[0]+l/2,u[1]+i*.07+.07),(u[0]+l/2,u[1]+i*.07)];T+=[[4*i,4*i+1,4*i+2],[4*i,4*i+2,4*i+3]]
                b.roh('holz',P,N,U,T,ri,rauh=.95)
            x+=2*r*.99
        y+=r*1.74;zeile+=1
def haken(b,x,y,z,s=1.,c='#c8ccce'):
    """S-Haken unter der Rohrbahn, Rolle bei y"""
    b.rohr([(x,y+.02*s,z-.03),(x,y+.02*s,z+.03)],.035*s,'#5a5e60',n=8,met=.6,rauh=.4);b.balk((x,y+.02*s,z+.026),(x,y-.09*s,z+.026),.03*s,.006,'#5a5e60',mat='glatt',fase=0,oben=(0,0,1),met=.6,rauh=.4)
    a=np.linspace(0,1,12);W=[(x,y-.07*s,z+.026)]+[(x+math.sin(q)*.03*s,y-(.09+.02*(1-math.cos(q)))*s,z+.02) for q in (.8,1.6)]+[(x,y-.17*s,z+.01),(x-.01*s,y-.27*s,z+.01),(x+.015*s,y-.33*s,z+.01),(x+.05*s,y-.345*s,z+.01),(x+.075*s,y-.31*s,z+.01),(x+.078*s,y-.27*s,z+.01)]
    b.rohr(W,[.007*s]*(len(W)-1)+[.002*s],c,n=6,met=.7,rauh=.3)
def rkiste(b,x,y,z,ry=0,c='#a8261f',w=.6,h=.2,t=.4):
    """rote Kunststoffkiste, oben offen"""
    with b.lage(x,y,z,ry):
        d=.018
        b.balk((-w/2,.012,0),(w/2,.012,0),t,.024,c,mat='glatt',fase=0,rauh=.5,teil=2)
        for a in (-1,1):
            b.balk((-w/2,h/2,a*(t/2-d/2)),(w/2,h/2,a*(t/2-d/2)),d,h,c,mat='glatt',fase=0,rauh=.5,teil=2,st=0);b.balk((a*(w/2-d/2),h/2,-t/2+d),(a*(w/2-d/2),h/2,t/2-d),d,h,c,mat='glatt',fase=0,rauh=.5,teil=2,st=0)
            b.balk((-w/2-.012,h-.015,a*(t/2+.002)),(w/2+.012,h-.015,a*(t/2+.002)),.03,.03,c,mat='glatt',fase=.006,rauh=.5,teil=2);b.balk((a*(w/2+.002),h-.015,-t/2),(a*(w/2+.002),h-.015,t/2),.03,.03,c,mat='glatt',fase=.006,rauh=.5,teil=2)
            for q in (-.3,-.1,.1,.3): b.balk((q*w,.01,a*(t/2+.004)),(q*w,h-.03,a*(t/2+.004)),.018,.012,c,mat='glatt',fase=0,rauh=.5,oben=(0,0,1),teil=2)
            b.balk((a*(w/2+.001),h*.62,-.06),(a*(w/2+.001),h*.62,.06),.012,.03,'#3a1210',mat='glatt',fase=0,teil=2)
def edeltisch(b,x,z,w,t,h=.88,y=0,ry=0,platte='#e8e6de'):
    """Zerlegetisch: Edelstahlgestell, helle Platte"""
    with b.lage(x,y,z,ry):
        b.balk((-w/2,h-.03,0),(w/2,h-.03,0),t,.06,platte,mat='glatt',fase=.012,rauh=.6,teil=.35);b.balk((-w/2+.02,h-.085,0),(w/2-.02,h-.085,0),t-.06,.05,STAHL,mat='glatt',fase=.004,rauh=.35,met=.6)
        for a in (-1,1):
            for e in (-1,1): b.stange((a*(w/2-.07),0,e*(t/2-.07)),(a*(w/2-.07),h-.1,e*(t/2-.07)),.022,STAHL,mat='glatt',n=8,rauh=.35,met=.6)
        b.balk((-w/2+.06,.24,0),(w/2-.06,.24,0),t-.1,.02,STAHL,mat='glatt',fase=0,rauh=.35,met=.6,teil=.4)
def messer(b,x,y,z,ry=0):
    with b.lage(x,y,z,ry): b.balk((-.08,.012,0),(.05,.012,0),.026,.02,'#23211f',mat='glatt',fase=.006);b.vieleck('glatt',[(.05,.013,-.014),(.24,.013,-.004),(.25,.013,.006),(.05,.013,.018)],(0,1,0),'#d5dadd',rauh=.25,met=.6)
def waschbecken(b,x,z,ry,y=0,h=.88,w=.6,t=.5):
    with b.lage(x,y,z,ry):   # Wand bei -t/2
        for a in (-1,1): b.balk((a*(w/2-.02),h-.13,-t/2),(a*(w/2-.02),h-.13,t/2),.04,.26,STAHL,mat='glatt',fase=.006,rauh=.35,met=.6);b.balk((-w/2+.04,h-.13,a*(t/2-.02)),(w/2-.04,h-.13,a*(t/2-.02)),.04,.26,STAHL,mat='glatt',fase=.006,rauh=.35,met=.6)
        b.balk((-w/2,h-.25,0),(w/2,h-.25,0),t,.02,STAHL,mat='glatt',fase=0,rauh=.35,met=.6);b.rohr([(0,h-.26,0),(0,.3,0),(0,.25,-.05),(0,.25,-t/2)],.022,'#d8d8d4',n=7);b.rohr([(0,h,-t/2+.03),(0,h+.22,-t/2+.03),(0,h+.27,-t/2+.08),(0,h+.25,-t/2+.2),(0,h+.21,-t/2+.21)],.013,STAHL,n=7,met=.8,rauh=.2)
        for a in (-1,1): b.dreh(a*.07,h+.02,-t/2+.03,[(.012,0),(.012,.05),(.026,.055),(.026,.07),(0,.075)],STAHL,n=8,met=.8,rauh=.2)
def waage(b,x,y,z,ry=0):
    with b.lage(x,y,z,ry):
        b.kiste(0,.0,0,.38,.07,.34,'#d6d8d6',fase=.015,rauh=.4);b.kiste(0,.085,-.01,.34,.012,.28,STAHL,rauh=.25,met=.7,fase=.004);b.kiste(0,.07,-.01,.2,.02,.2,'#44484a')
        b.stange((0,.02,-.19),(0,.42,-.19),.016,STAHL,mat='glatt',met=.6,rauh=.3);b.balk((-.13,.48,-.18),(.13,.48,-.18),.05,.13,'#d6d8d6',mat='glatt',fase=.012);bild(b,'waage',(-.1,.43,-.152),(.2,0,0),(0,.1,0),(0,0,1),glut=.35)
def tuerblatt(b,w,h,c='#9a6b3c',dick=.05,bret=6,innen='#9a6b3c',beschlag=True,streben=False,griff=True,seite=1,z=0,klinke_h=1.05):
    """Brettertür, Angel bei x=0, geht nach +x*seite, Bretter außen (+z)"""
    n=bret;B=w/n
    for i in range(n): x=seite*(B*(i+.5));b.balk((x,.01,z),(x,h-.01,z),B-.006,dick*.55,c,oben=(0,0,1),fase=.006,teil=.7)
    for y in (h*.12,h*.5,h*.88): b.balk((seite*.04,y,z-dick*.5),(seite*(w-.04),y,z-dick*.5),dick*.5,.13,innen,fase=.008)
    if streben:
        for a in (.12,.5): b.balk((seite*.1,h*(a+.045),z-dick*.5),(seite*(w-.1),h*(a+.335),z-dick*.5),dick*.45,.11,innen,fase=.008)
    if beschlag:
        for y in (h*.12,h*.88):
            zz=z+dick*.3+.006;b.brettform('holz',[(seite*-.02,y-.035,zz),(seite*w*.6,y-.03,zz),(seite*w*.68,y-.055,zz),(seite*w*.78,y,zz),(seite*w*.68,y+.055,zz),(seite*w*.6,y+.03,zz),(seite*-.02,y+.035,zz)],.01,(0,0,1),b.ton(EISEN),rauh=.5,met=.5)
            for q in (.08,.3,.52): b.fels(seite*w*q,y,zz,.014,.014,.008,EISEN,mat='holz',stufe=0,rau=0,rauh=.5,met=.5)
            b.stange((0,y-.05,z+.01),(0,y+.05,z+.01),.018,EISEN,n=6,rauh=.5,met=.5)
    if griff:
        x=seite*(w-.09)
        for q in (1,-1):
            zz=z+(dick*.3 if q>0 else -dick*.75);b.kiste(x,klinke_h-.1,zz+q*.005,.04,.2,.01,EISEN,mat='holz',fase=.003,rauh=.45,met=.5);b.rohr([(x,klinke_h+.02,zz),(x,klinke_h+.02,zz+q*.05),(x-seite*.03,klinke_h+.02,zz+q*.058),(x-seite*.12,klinke_h+.015,zz+q*.055)],.009,EISEN,mat='holz',n=6,rauh=.45,met=.5)
