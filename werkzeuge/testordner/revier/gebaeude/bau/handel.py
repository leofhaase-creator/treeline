"""Baustoffhandel (Hof 25 × 18 m), Paletten und Pakete, Holzschuppen."""
from bauteile import *
from schlachthaus import FW2,traeger,roehre
KIEFER='#d8ab6c'
def palette(b,x,y,z,ry=0,w=1.2,t=.8):
    """Europalette, Oberkante y+.144"""
    with b.lage(x,y,z,ry):
        c='#b08d62'
        for i,q in enumerate((-.3275,-.165,0,.165,.3275)): b.balk((-w/2,.133,q*t/.8),(w/2,.133,q*t/.8),.145 if i%2==0 else .10,.022,c,fase=0,teil=2,st=.12)
        for x_ in (-w/2+.0725,0,w/2-.0725):
            b.balk((x_,.111,-t/2),(x_,.111,t/2),.145,.022,c,fase=0,teil=2)
            for q in (-t/2+.05,0,t/2-.05): b.kiste(x_,.022,q,.145,.078,.10,c,mat='holz',fase=0)
        for q in (-t/2+.05,0,t/2-.05): b.balk((-w/2,.011,q),(w/2,.011,q),.10,.022,c,fase=0,teil=2)
def band(b,x,y0,y1,t,c='#2a4a86'):
    """Umreifungsband quer (Ebene x)"""
    for s in (-1,1): b.balk((x,y0,s*(t/2+.003)),(x,y1,s*(t/2+.003)),.016,.003,c,mat='glatt',fase=0,oben=(0,0,1),teil=2,rauh=.4)
    b.balk((x,y1+.003,-t/2-.003),(x,y1+.003,t/2+.003),.016,.003,c,mat='glatt',fase=0,teil=2,rauh=.4)
def holzstapel(b,voll=True,l=2.4,n=None,grob=False):
    """Kanthölzer/Bretter auf Palette, längs x"""
    y=.144;la=n or (6 if voll else 3)
    for k in range(la):
        dick=.06 if k%2 else .045;m=8 if k%2 else 6;br=.78/m
        if k: 
            for q in (-.8,0,.8): b.balk((q*l/2.4,y+.009,-.39),(q*l/2.4,y+.009,.39),.03,.018,'#b08d62',fase=0,teil=2)
            y+=.018
        for i in range(m):
            if not voll and k==la-1 and i>=m//2: continue
            d=b.z(-.02,.02);b.balk((-l/2+d,y+dick/2,-.39+br*(i+.5)),(l/2+d,y+dick/2,-.39+br*(i+.5)),br-.006,dick,KIEFER,fase=0 if grob else .004,teil=1.3,st=.1)
        y+=dick
    if voll:
        for q in (-.55,.55): band(b,q*l/2.4,.12,y,.80)
def ziegelstein(b,x,y,z,w,h,t,grob=False,ry=0): 
    f=b.ton('#9e5a46',.17)
    with b.lage(x,y,z,ry): b.balk((0,0,0),(0,h,0),w,t,f,mat='ton',fase=0 if grob else .004,oben=(0,0,1),teil=2,rauh=.92)
def steinstapel(b,lagen=9,rest=0,grob=False,y=.144,nx=5,nz=7,baender=True):
    """Mauersteine 24 × 11,5 × 7,1 in Lagen; innere (unsichtbare) Steine werden weggelassen"""
    w,h,t=.235,.071,.112;sx,sz=.24,.115;top=lagen+(1 if rest else 0)
    for k in range(top):
        m=nx*nz if k<lagen else rest;dr=k<top-1
        for i in range(m):
            a,c=i%nx,i//nx
            frei=(k==lagen-1 and i>=rest) or k==lagen
            if not frei and 0<a<nx-1 and 0<c<nz-1: continue
            ziegelstein(b,(a-(nx-1)/2)*sx+b.z(-.003,.003),y+k*.074,(c-(nz-1)/2)*sz+b.z(-.003,.003),w,h,t,grob)
    if baender:
        for q in (-.3,.3): band(b,q*nx/5,y-.02,y+lagen*.074,nz*sz-.002)
def pfanne(b,x,y,z,ry,grob=False,l=.40,w=.29):
    """Dachpfanne, hochkant stehend, Fläche zeigt nach ±z (lokal)"""
    n=3 if grob else 5;t=np.arange(n+1)/n;p=np.where(t<.4,np.sin(t/.4*math.pi),-np.sin((t-.4)/.6*math.pi)*.4)*.018;dp=np.gradient(p,t*w);f=b.ton('#a5553b',.12)
    with b.lage(x,y,z,ry):
        P=[];N=[];T=[];k=0
        for s in (1,-1):
            for yy in (0,l): P.append(np.stack([(t-.5)*w,np.full(n+1,yy),p+s*.006],1));N.append(np.stack([-dp*s,np.zeros(n+1),np.full(n+1,s)],1))
            for i in range(n): T+=[[k+i,k+i+1,k+n+1+i],[k+i+1,k+n+2+i,k+n+1+i]]
            k+=2*(n+1)
        P.append(np.stack([(t-.5)*w,np.full(n+1,l),p+.006],1));P.append(np.stack([(t-.5)*w,np.full(n+1,l),p-.006],1));N+=[np.tile((0,1,0),(n+1,1))]*2
        for i in range(n): T+=[[k+i,k+i+1,k+n+1+i],[k+i+1,k+n+2+i,k+n+1+i]]
        P.append([((-.5)*w,0,p[0]-.006),((-.5)*w,0,p[0]+.006),((-.5)*w,l,p[0]+.006),((-.5)*w,l,p[0]-.006),(.5*w,0,p[-1]-.006),(.5*w,0,p[-1]+.006),(.5*w,l,p[-1]+.006),(.5*w,l,p[-1]-.006)]);N.append([(-1,0,0)]*4+[(1,0,0)]*4);k+=2*(n+1)
        for q in (0,4): T+=[[k+q,k+q+1,k+q+2],[k+q,k+q+2,k+q+3]]
        P=np.concatenate(P);b.roh('ton',P,np.concatenate(N),P[:,:2]*1.4+b.rs.rand(2),T,f,rauh=.86)
def pfannenstapel(b,lagen=2,rest=1.,grob=False,y=.144):
    """Dachziegel hochkant in 4 Reihen, je Lage; rest = Füllung der obersten Lage"""
    for k in range(lagen):
        for r in range(4):
            x=(r-1.5)*.298;m=26
            for i in range(m):
                if k==lagen-1 and (r*m+i)/(4*m)>=rest: continue
                z=-.375+.75*(i+.5)/m
                pfanne(b,x+b.z(-.002,.002),y+k*.42,z,0,grob)
        if k<lagen-1: b.balk((-.6,y+.41+k*.42,0),(.6,y+.41+k*.42,0),.78,.012,'#b9996a',fase=0,teil=.6)
    if rest>=1:
        for q in (-.447,-.149,.149,.447): band(b,q,.12,y+lagen*.42-.018,.765,'#e2e2dc')
def paket_steine(b): 
    steinstapel(b,4,0,y=0,nx=2,nz=4,baender=False);[band(b,q,.0,.294,.462) for q in (-.11,.11)]
def paket_ziegel(b):
    for i in range(12): pfanne(b,0,.022,-.17+i*.031,0)
    for q in (-.07,.07): b.balk((q,.011,-.2),(q,.011,.2),.05,.022,'#b08d62',fase=0);band(b,q,.0,.425,.385,'#e2e2dc')
def materialien(q):
    def eins(n,f):
        b=Bau(n,abs(hash(n))%1 +sum(map(ord,n)));f(b);a=np.concatenate([c['P'] for c in b.ch]);lo,hi=a.min(0),a.max(0);b.hind(lo[0],lo[2],hi[0],hi[2],0,hi[1]);b.stelle('greifen',0,hi[1]*.6,0,.8);b.fertig(q)
    pal=lambda b:palette(b,0,0,0)
    eins('palette_holz',lambda b:(palette(b,-.55,0,0),palette(b,.55,0,0)) and None or holzstapel(b)) if False else eins('palette_holz',lambda b:(pal(b),holzstapel(b,l=2.0)));eins('palette_holz_teil',lambda b:(pal(b),holzstapel(b,False,l=2.0)))
    eins('palette_steine',lambda b:(pal(b),steinstapel(b,9)));eins('palette_steine_teil',lambda b:(pal(b),steinstapel(b,4,19,baender=False)))
    eins('palette_ziegel',lambda b:(pal(b),pfannenstapel(b,2)));eins('palette_ziegel_teil',lambda b:(pal(b),pfannenstapel(b,1,.62)));eins('paket_steine',paket_steine);eins('paket_ziegel',paket_ziegel)
def trapezblech(b,x0,x1,z0,z1,y,c,cu,dick=.0,well=.25,h=.035):
    """Trapezblech-Dach, Wellen entlang z, von oben und unten"""
    n=round((x1-x0)/well);X=[];H=[];N=[]
    for i in range(n):
        a=x0+(x1-x0)*i/n;w=(x1-x0)/n
        for (u0,h0,u1,h1) in ((0,0,.38,0),(.38,0,.5,h),(.5,h,.88,h),(.88,h,1,0)):
            nn=einh((-(h1-h0),(u1-u0)*w,0));X+=[a+u0*w,a+u1*w];H+=[h0,h1];N+=[nn,nn]
    X=np.array(X);H=np.array(H);N=np.array(N);m=max(2,round((z1-z0)/1.6));tn=y(1)-y(0)
    for s in (1,-1):
        P=[];M_=[]
        for j in range(m+1): z=z0+(z1-z0)*j/m;P.append(np.stack([X,y(z)+H+s*.002,np.full(len(X),z)],1));q=N.copy();q[:,2]-=tn;M_.append(q*s)
        T=[]
        for j in range(m):
            for i in range(0,len(X),2): k=j*len(X)+i;T+=[[k,k+1,k+len(X)],[k+1,k+len(X)+1,k+len(X)]]
        P=np.concatenate(P);b.roh('glatt',P,np.concatenate(M_),P[:,[0,2]],T,b.ton(c if s>0 else cu),rauh=.5,met=.3)
def bretterwand(b,p,q,y0,y1,c,n_,seite=1,br=.16,fuge=.012,dick=.024,oben=None):
    """senkrechte Bretter von p nach q (x,z)"""
    p,q=v3(p[0],0,p[1]),v3(q[0],0,q[1]);L=np.linalg.norm(q-p);n=max(1,round(L/br));d=(q-p)/L;nn=v3(n_[0],0,n_[1])
    for i in range(n): m=p+d*L*(i+.5)/n+nn*b.z(-.003,.003);o=y1 if oben is None else oben(m);b.balk((m[0],y0+b.z(0,.01),m[2]),(m[0],o,m[2]),L/n-fuge,dick,c,oben=nn,fase=0,teil=2.2,st=.12)
def haufen(b,x,z,rx,rz,h,c,n=16,k=9):
    P=[(x,.06+h,z)];U=[(0,0)];T=[]
    for i in range(1,k+1):
        r=i/k
        for j in range(n): a=j/n*2*math.pi;hh=h*(1-r)**1.15*(1+.12*math.sin(a*3+i))+b.z(-.02,.02)*(1-r);P.append((x+math.cos(a)*rx*r,.06+max(0,hh),z+math.sin(a)*rz*r));U.append((math.cos(a)*rx*r,math.sin(a)*rz*r))
    for j in range(n):
        T.append([0,1+j,1+(j+1)%n])
        for i in range(k-1): a,e=1+i*n+j,1+i*n+(j+1)%n;T+=[[a,e,a+n],[e,e+n,a+n]]
    P=np.array(P);N=np.zeros_like(P)
    for t in T: g=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]);g*=np.sign(g[1]) or 1;N[t]+=g
    b.roh('stein',P,N,U,T,b.ton(c),rauh=.98)
def sack(b,x,y,z,ry,c='#cfc7b4'):
    from huette import kissenform
    with b.lage(x,y,z,ry): kissenform(b,(0,.055,0),.58,.38,.125,c);b.balk((-.1,.112,0),(.1,.112,0),.24,.012,'#a8442f',mat='glatt',fase=0,teil=2)
def handel():
    b=Bau('handel',11);b.aussen_k=.2;y0=.06;yh=lambda z:4.75+(z+.2)*.075;hx0,hx1,hz0,hz1=-11.6,4.4,-8.3,-.3
    # Hof aus Betonplatten
    for i in range(10):
        for j in range(7):
            w,t=25/10,18/7;x,z=-12.5+w*(i+.5),-9+t*(j+.5);f=b.ton('#a7a39a',.07);b.netz('stein',(x-w/2+.008,y0,z-t/2+.008),(w-.016,0,0),(0,0,t-.016),(0,1,0),f,teil=.9,uv='welt',skal=1.5)
    b.netz('stein',(-12.5,y0-.012,-9),(25,0,0),(0,0,18),(0,1,0),'#5e5a52',teil=5)
    for o,a,n in (((-12.5,0,9),(25,0,0),(0,0,1)),((-12.5,0,-9),(25,0,0),(0,0,-1)),((-12.5,0,-9),(0,0,18),(-1,0,0)),((12.5,0,-9),(0,0,18),(1,0,0))): b.netz('stein',o,a,(0,y0,0),n,'#8d897f',teil=3)
    # ---- offene Halle: Leimholz-Rahmen, Trapezblech, Bretterwände
    XS=np.linspace(hx0+.15,hx1-.15,5)
    for x in XS:
        for z in (hz0+.15,hz1-.15):
            b.kiste(x,y0,z,.44,.22,.44,'#98948a',mat='stein',fase=.03);b.balk((x,y0+.22,z),(x,yh(z)-.36,z),.22,.26,'#a87a4a',oben=(0,0,1),fase=.02,krumm=.003);b.kiste(x,y0+.2,z,.26,.26,.012 if False else .29,'#6c7276',fase=.004,met=.45,rauh=.5)
        b.balk((x,yh(hz0-.5)-.20,hz0-.5),(x,yh(hz1+1.1)-.20,hz1+1.1),.18,.34,'#a87a4a',fase=.02)
        b.balk((x,yh(hz1)-1.25,hz1-.2),(x,yh(hz1-1)-.36,hz1-1.05),.12,.16,'#a87a4a')
    for i in range(8): z=hz0-.35+(hz1-hz0+1.3)*i/7;b.balk((hx0-.35,yh(z)+.02,z),(hx1+.35,yh(z)+.02,z),.10,.12,'#b98a58',fase=.008,krumm=.002)
    for x0,x1 in zip(XS[:-1],XS[1:]):
        for s in (-1,1): b.balk((x0+(.6 if s>0 else .0),yh(hz1)-.55 if s<0 else yh(hz1)-.55,hz1-.15),(x0+.6,yh(hz1)-.55,hz1-.15),.01,.01,'#a87a4a') if False else None
        b.balk((x0,yh(hz1)-.52,hz1-.15),(x1,yh(hz1)-.52,hz1-.15),.10,.22,'#a87a4a');b.balk((x0,yh(hz0)-1.4,hz0+.15),(x1,yh(hz0)-1.4,hz0+.15),.10,.16,'#a87a4a');b.balk((x0,1.0,hz0+.15),(x1,1.0,hz0+.15),.10,.16,'#a87a4a')
    trapezblech(b,hx0-.45,hx1+.45,hz0-.6,hz1+1.2,lambda z:yh(z)+.085,'#7d3a30','#b9bab6')
    b.balk((hx0-.46,yh(hz1+1.2)+.02,hz1+1.21),(hx1+.46,yh(hz1+1.2)+.02,hz1+1.21),.03,.30,'#6e4a30');rinne(b,(hx0-.45,yh(hz0-.6)+.06,hz0-.68),(hx1+.45,yh(hz0-.6)+.06,hz0-.68))
    for x in (hx0-.44,hx1+.44): b.balk((x,yh(hz0-.6)+.02,hz0-.6),(x,yh(hz1+1.2)+.02,hz1+1.2),.03,.28,'#6e4a30')
    BW='#9c6b42';bretterwand(b,(hx0,hz0),(hx1,hz0),.18,yh(hz0)-.12,BW,(0,-1),br=.19,fuge=.005)
    for x in (hx0,hx1): bretterwand(b,(x,hz0),(x,hz1-.3),.18,0,BW,(-1 if x<0 else 1,0),br=.19,fuge=.005,oben=lambda m:yh(m[2])-.12);b.balk((x*.988,2.2,hz0+.2),(x*.988,2.2,hz1-.3),.09,.16,'#a87a4a')
    with b.lage(-3.6,yh(hz1+1.2)-.50,hz1+1.25): b.balk((-3.1,0,0),(3.1,0,0),.05,1.22,'#8a5638',fase=.012,oben=(0,1,0));bild(b,'baustoffe',(-3.02,-.55,.0265),(6.04,0,0),(0,1.10,0),(0,0,1))
    for x in (-8.5,-3.6,1.4): roehre(b,x,yh(-4)-.42,-4.2,1.4,i=3.2)
    # Kragarmregal mit Holz an der Rückwand
    for x in (-10.9,-9.3,-7.7,-6.1):
        traeger(b,(x,y0+.0,-7.75),(x,3.5,-7.75),.16,.1,'#2f5a86') if False else b.kiste(x,y0,-7.75,.12,3.4,.18,'#35608c',fase=.006,met=.3,rauh=.5);b.kiste(x,y0,-7.2,.12,.12,1.3,'#35608c',fase=.006,met=.3,rauh=.5)
        for q in (1.05,1.95,2.85): b.balk((x,q,-7.7),(x,q+.03,-6.65),.07,.10,'#c8772a',mat='glatt',fase=.004,rauh=.5,met=.3)
    for k,(q,d_,m,c) in enumerate(((.20,.10,9,KIEFER),(1.12,.05,7,'#c9975a'),(2.02,.12,6,'#e0b87c'),(2.92,.04,6,'#b98a58'))):
        for r in range(4 if d_<.06 else 2):
            for i in range(m): s=b.z(-.12,.12);b.balk((-11.2+s,q+d_/2+r*(d_+.004),-7.58+(i+.5)*.98/m),(-5.7+s,q+d_/2+r*(d_+.004),-7.58+(i+.5)*.98/m),.98/m-.006,d_,c,fase=0,teil=2.8,st=.12)
    # Paletten in der Halle und im Hof
    def pal(x,z,ry,f,y=y0):
        with b.lage(x,y,z,ry): palette(b,0,0,0);f()
        r=.75 if abs(math.sin(ry))<.3 else .5;r2=.5 if r>.7 else .75;b.hind(x-r,z-r2,x+r,z+r2,0,1.2)
    steine=lambda n=9,r=0:(lambda:steinstapel(b,n,r,True))
    pal(-3.9,-7.0,0,steine());pal(-2.4,-7.0,0,steine(7,12));pal(-3.9,-5.7,0,steine(5));pal(-2.4,-5.7,0,steine())
    pal(-.6,-7.0,0,lambda:pfannenstapel(b,2,1.,True));pal(.9,-7.0,0,lambda:pfannenstapel(b,1,1.,True));pal(-.6,-5.7,0,lambda:pfannenstapel(b,1,.6,True))
    def saecke(n):
        def f():
            for k in range(n):
                for i in range(2):
                    for j in range(2): sack(b,(-.3 if i else .3)+b.z(-.01,.01),.144+k*.112,(-.2 if j else .2),b.z(-.03,.03),b.rs.choice(['#cfc7b4','#d6cfbe']))
        return f
    pal(3.2,-7.0,math.pi/2,saecke(6));pal(3.2,-5.3,math.pi/2,saecke(3))
    pal(8.6,1.2,math.pi/2,lambda:holzstapel(b,l=2.4,grob=True));pal(10.4,1.2,math.pi/2,lambda:holzstapel(b,False,l=2.4,grob=True));pal(8.6,4.4,0,steine());pal(10.6,4.4,0,steine(4,10));b.meta['stellen']['abholplatz']=dict(x=9.5,y=.6,z=2.8,r=2)
    # Schüttgutboxen vorne links aus Betonsteinen
    for i in range(3): x=-11.9+i*3.0;[b.kiste(x,y0+k*.6,6.0+j*1.22-(.0),.6,.594,1.21,'#a5a198',mat='stein',fase=.03,teil=1.3) for j in range(2) for k in range(2 if j==0 else 1)]
    for i in range(5): [b.kiste(-11.6+i*1.22+.6-.3,y0+k*.6,5.1,1.21,.594,.6,'#a5a198',mat='stein',fase=.03,teil=1.3) for k in range(2)]
    haufen(b,-10.4,6.55,1.15,1.15,.85,'#d0b07c');haufen(b,-7.4,6.55,1.15,1.15,.75,'#8f8d88')
    b.hind(-12.2,4.8,-5.6,7.9,0,1.3)
    # Rohre, Mischer, Hubwagen
    for r,m in ((0,5),(1,4),(2,3)):
        for i in range(m):
            z=3.0+(i-(m-1)/2)*.17;b.rohr([(-11.9,.17+r*.147,z),(-8.9,.17+r*.147,z)],.08,'#b5622e',n=10,kappen=False,rauh=.45);b.rohr([(-8.9,.17+r*.147,z),(-11.9,.17+r*.147,z)],.07,'#5a3018',n=10,kappen=False,rauh=.6,skala=(1,-1)) if False else None
            for e in (-11.895,-8.905): b.dreh(0,0,0,[(0,0)],'#fff',n=3) if False else b.stange((e,.17+r*.147,z),(e+(.004 if e>-10 else -.004),.17+r*.147,z),.066,'#24140c',mat='glatt',n=10)
    b.hind(-12,2.5,-8.8,3.5,0,.7)
    with b.lage(2.6,y0,-2.4,.5):   # Hubwagen
        for s in (-1,1): b.balk((s*.19,.09,-.55),(s*.19,.09,.6),.16,.05,'#c8301f',mat='glatt',fase=.01,rauh=.45);b.stange((s*.19-.04,.045,.5),(s*.19+.04,.045,.5),.04,'#2a2a2a',mat='glatt',n=10)
        b.kiste(0,.06,-.62,.5,.38,.16,'#c8301f',fase=.02,rauh=.45);b.stange((-.07,.09,-.75),(.07,.09,-.75),.09,'#2a2a2a',mat='glatt',n=12);b.rohr([(0,.4,-.68),(0,1.05,-1.0),(0,1.15,-1.05)],.018,'#2c2e30',n=7);b.rohr([(-.12,1.15,-1.05),(-.1,1.3,-1.12),(.1,1.3,-1.12),(.12,1.15,-1.05),(-.12,1.15,-1.05)],.015,'#2c2e30',n=6)
    b.hind(2.0,-3.4,3.2,-1.7,0,1.2)
    # ---- kleines Büro mit Holzschalung
    x0,x1,z0,z1=6.6,11.8,-8.2,-3.8;f=.22;yb=lambda z:2.75+(z-z0)*.12;mx,mz=(x0+x1)/2,(z0+z1)/2;IN=('glatt','#e9dfc9',1.5);AU=('holz','#7f8a72',1.5);d=.16
    b.kiste(mx,y0,mz,x1-x0+.1,f-y0,z1-z0+.1,'#98948a',mat='stein',fase=.02,teil=1)
    vt=[(7.0-mx,0,7.95-mx,2.05),(8.9-mx,.85,11.0-mx,2.0)]
    for (x,z,ry,L,lo,kp) in ((mx,z1-d/2,0,x1-x0,vt,[(0,1,yb(z1)-f+.02)]),(mx,z0+d/2,math.pi,x1-x0,[],[(0,1,yb(z0)-f+.02)]),(x1-d/2,mz,math.pi/2,z1-z0,[(-.6,.85,.6,1.85)],[(.12,1,yb(mz)-f+.02)]),(x0+d/2,mz,-math.pi/2,z1-z0,[(-.8,.85,.8,1.95)],[(-.12,1,yb(mz)-f+.02)])):
        with b.lage(x,f,z,ry):
            b.wand(L,3.4,d,lo,('holz','#6d7862',1.5),IN,kappe=kp,laibung=IN,teil=.8);n=round(L/.17)
            for i in range(n):   # senkrechte Schalung mit Lücken an Öffnungen
                q=-L/2+L*(i+.5)/n;S=[(-.02,min((k[2]-k[0]*q)/k[1] for k in kp)-.02)]
                for a in lo:
                    if a[0]-.05<q<a[2]+.05: S=[z_ for p_,q_ in S for z_ in ((p_,min(q_,a[1]-.04)),(max(p_,a[3]+.04),q_)) if z_[1]-z_[0]>.05]
                for p_,q_ in S: b.balk((q,p_,d/2+.012),(q,q_,d/2+.012),L/n-.008,.022,'#87927a',oben=(0,0,1),fase=0,teil=1.6)
            for a in lo:
                w,h_=a[2]-a[0],a[3]-a[1]
                for s in (a[0]-.045,a[2]+.045): b.balk((s,a[1]-.05 if a[1] else 0,d/2+.03),(s,a[3]+.09,d/2+.03),.09,.03,'#efece2',oben=(0,0,1),fase=.005)
                b.balk((a[0],a[3]+.045,d/2+.03),(a[2],a[3]+.045,d/2+.03),.03,.09,'#efece2',fase=.005)
                if a[1]:
                    with b.lage((a[0]+a[2])/2,a[1],0): fenster(b,w,h_,1,2,'#efece2',tief=d)
                b.oeffnung((a[0]+.05,a[1]+.05,0),(w-.1,0,0),(0,h_-.1,0))
    for x in (x0,x1):
        for z in (z0,z1): b.balk((x,f,z),(x,yb(z)-.05,z),.13,.13,'#efece2',oben=(0,0,1),fase=.01)
    bretter(b,(x0+d,f+.012,z0+d),(x1-x0-2*d,0,0),(0,0,z1-z0-2*d),24,.02,'#b08a58',(0,1,0),fuge=.003,fase=0,teil=1.1,stoss=True,rauh=.6)
    for i in range(6): x=x0-.2+(x1-x0+.4)*i/5;b.balk((x,yb(z0-.4)+.03,z0-.4),(x,yb(z1+.8)+.03,z1+.8),.08,.14,'#b98a58')
    b.netz('holz',(x0-.35,yb(z0-.45)+.10,z0-.45),(x1-x0+.7,0,0),(0,yb(z1+.85)-yb(z0-.45),z1-z0+1.3),(0,-1,.12),'#d6bd92',teil=.8,uv='welt',skal=1.6)
    trapezblech(b,x0-.38,x1+.38,z0-.48,z1+.9,lambda z:yb(z)+.115,'#7d3a30','#b9bab6',well=.2,h=.028)
    for q,z in ((yb(z1+.9),z1+.9),(yb(z0-.48),z0-.48)): b.balk((x0-.4,q+.05,z),(x1+.4,q+.05,z),.03,.20,'#efece2')
    for x in (x0-.39,x1+.39): b.balk((x,yb(z0-.48)+.05,z0-.48),(x,yb(z1+.9)+.05,z1+.9),.03,.20,'#efece2')
    with b.bewegt('buero_tuer',7.02,f+.01,z1-d/2-.0,math.radians(95)):
        for x in (.05,.86): b.balk((x,0,0),(x,2.02,0),.10,.045,'#5c7a5a',oben=(0,0,1),fase=.006)
        for q,h_ in ((.12,.24),(.95,.12),(1.97,.10)): b.balk((.1,q,0),(.81,q,0),.045,h_,'#5c7a5a',fase=.006)
        b.balk((.1,.57,0),(.81,.57,0),.024,.66,'#55724f',fase=0,teil=.4);b.netz('glas',(.1,1.01,0),(.71,0,0),(0,.91,0),(0,0,1),'#c4d8dc',teil=9,rauh=.08)
        for q in (1,-1): b.rohr([(.86,1.05,q*.02),(.86,1.05,q*.07),(.76,1.05,q*.075)],.01,STAHL,mat='holz',n=6,met=.6,rauh=.35)
    b.kiste(7.48,0,z1+.35,1.3,.14,.66,'#98948a',mat='stein',fase=.02)
    tisch(b,10.2,-5.3,1.7,.75,.75,f,c='#b98a58');stuhl(b,10.2,-5.95,0,f);b.kiste(10.6,f+.75,-5.35,.42,.02,.3,'#e9e6da',fase=.003);b.kiste(9.8,f+.75,-5.3,.05,.12,.05,'#26282a');b.kiste(9.8,f+.85,-5.3,.5,.32,.03,'#26282a',fase=.008,rauh=.4);b.netz('glatt',(9.57,f+.875,-5.3175),(.46,0,0),(0,.27,0),(0,0,-1),'#9fc0d8',glut=.4)
    for k in range(5): q=f+.25+k*.42;b.balk((7.2,q,-7.87),(9.6,q,-7.87),.30,.025,'#b98a58')
    for x in (7.2,8.4,9.6): b.kiste(x,f,-7.87,.03,2.0,.30,'#b98a58',mat='holz',fase=.004)
    for k,x in ((1,7.25),(2,8.45),(3,7.25)): b.netz('bild',(x,f+.265+k*.42,-7.76),(1.1,0,0),(0,.32,0),(0,0,1),(1,1,1),uv=buv('buecher'),teil=9)
    for k,x in ((0,7.6),(0,8.8),(2,7.6),(3,8.9)): b.kiste(x,f+.265+k*.42,-7.87,.45,.26,.24,'#b08a58',fase=.006)
    with b.lage(x1-d-.004,f,-7.2,-math.pi/2): bild(b,'uhr',(-.17,1.75,0),(.34,0,0),(0,.34,0),(0,0,1))
    roehre(b,mx,yb(mz)-.12,mz,1.2,i=1.6);laterne(b,8.35,2.05,z1+.24);b.raum(x0+.02,x1-.02,f-.02,9,z0+.02,z1-.02,[(0,1,-.12,yb(0)+.16)])
    with b.lage(6.55,1.55,-3.5): pass
    # ---- Bretterzaun mit Pfosten, Einfahrt vorne in der Mitte (Schiebetor offen)
    def zaun(p,q,h_=1.75):
        p,q=np.array(p,float),np.array(q,float);L=np.linalg.norm(q-p);n=max(1,round(L/2.5));d_=(q-p)/L;nn=(-d_[1],d_[0])
        for i in range(n+1): m=p+(q-p)*i/n;b.balk((m[0],0,m[1]),(m[0],h_+.12,m[1]),.11,.11,'#7d6a52',oben=(0,0,1),fase=.012,teil=2);b.kiste(m[0],h_+.12,m[1],.15,.03,.15,'#6a5844',mat='holz',fase=.008)
        for i in range(n):
            for yy in (.45,1.4): a,e=p+(q-p)*i/n,p+(q-p)*(i+1)/n;b.balk((a[0],yy,a[1]),(e[0],yy,e[1]),.04,.09,'#8c765c',fase=0,teil=3)
        s=1 if (nn[0]*(p+q)[0]+nn[1]*(p+q)[1])>0 else -1
        bretterwand(b,(p[0]+nn[0]*s*.035,p[1]+nn[1]*s*.035),(q[0]+nn[0]*s*.035,q[1]+nn[1]*s*.035),.14,h_,'#9a8265',nn,br=.17,fuge=.018,dick=.02);b.hind(min(p[0],q[0])-.08,min(p[1],q[1])-.08,max(p[0],q[0])+.08,max(p[1],q[1])+.08,0,1.8)
    e=8.9;zaun((-12.4,e),(-3.4,e));zaun((3.4,e),(12.4,e));zaun((-12.4,-8.9),(-12.4,e));zaun((12.4,-8.9),(12.4,e));zaun((-12.4,-8.9),(12.4,-8.9))
    for x in (-3.4,3.4): b.balk((x,0,e),(x,3.35,e),.2,.2,'#6a5844',oben=(0,0,1),fase=.02)
    b.balk((-3.5,3.3,e),(3.5,3.3,e),.18,.22,'#6a5844',krumm=.004)
    for s in (-1,1): b.balk((s*3.35,2.6,e),(s*2.7,3.2,e),.10,.12,'#6a5844')
    with b.lage(6.75,0,e-.22):   # Schiebetor, offen hinter dem Zaun
        for yy in (.2,.95,1.7): b.balk((-3.2,yy,0),(3.2,yy,0),.05,.07,'#4c5a50',mat='glatt',fase=.004,rauh=.5,met=.3)
        for i in range(27): b.balk((-3.2+i*6.4/26,.2,0),(-3.2+i*6.4/26,1.7,0),.025,.025,'#4c5a50',mat='glatt',fase=0,oben=(0,0,1),rauh=.5,met=.3,teil=2)
    b.hind(3.5,e-.3,10,e-.1,0,1.8)
    for x,z in ((-3.4,e+.26),): laterne(b,x,2.2,z)
    # Angaben
    b.meta['start']=[0,12.5,0];b.meta['grundflaeche']=dict(x0=-12.5,z0=-9,x1=12.5,z1=9);b.boden(-12.5,-9,12.5,9,y0);b.boden(x0,z0,x1,z1+.02,f);b.boden(6.83,z1,8.13,z1+.68,.14)
    h=b.hind
    for x in XS:
        for z in (hz0+.15,hz1-.15): h(x-.22,z-.22,x+.22,z+.22,0,4)
    h(hx0-.05,hz0-.1,hx1+.05,hz0+.12,0,4);h(hx0-.1,hz0,hx0+.1,hz1-.3,0,4);h(hx1-.1,hz0,hx1+.1,hz1-.3,0,4);h(-11.4,-7.9,-5.6,-6.5,0,3.5)
    h(x0-.05,z0-.05,x1+.05,z0+d,0,3);h(x0-.05,z0,x0+d,z1,0,3);h(x1-d,z0,x1+.05,z1,0,3);h(x0,z1-d,7.0,z1+.05,0,3);h(7.95,z1-d,x1,z1+.05,0,3);h(7.0,z1-d,7.95,z1,0,2.3,tuer='buero_tuer');h(9.3,-5.75,11.1,-4.9,0,1);h(9.95,-6.2,10.45,-5.75,0,1);h(7.1,-8.1,9.7,-7.7,0,2.2)
    s=b.stelle;s('verkauf',10.2,1.1,-5.3,1);s('buero_tuer',7.5,1.2,z1,.8);s('holz',-8.4,1.4,-7,1.5);s('steine',-3.1,.8,-6.3,1.2);s('ziegel',.1,.8,-6.3,1.2);s('einfahrt',0,0,8.9,2.5)
    return b
def handel_fern():
    b=Bau('handel_fern',11);b.netz('stein',(-12.5,.05,-9),(25,0,0),(0,0,18),(0,1,0),'#a7a39a',teil=3,skal=1.5);yh=lambda z:4.75+(z+.2)*.075;yb=lambda z:2.75+(z+8.2)*.12
    def kasten_(x0,x1,z0,z1,y,c,offen=False):
        for (a,e,n) in (((x0,z0),(x1,z0),(0,0,-1)),((x0,z0),(x0,z1),(-1,0,0)),((x1,z0),(x1,z1),(1,0,0)))+(() if offen else (((x0,z1),(x1,z1),(0,0,1)),)):
            for s in ((1,-1) if offen else (1,)): b.vieleck('holz',[(a[0]-n[0]*.02*(s<0),.1,a[1]-n[2]*.02*(s<0)),(e[0]-n[0]*.02*(s<0),.1,e[1]-n[2]*.02*(s<0)),(e[0]-n[0]*.02*(s<0),y(e[1]),e[1]-n[2]*.02*(s<0)),(a[0]-n[0]*.02*(s<0),y(a[1]),a[1]-n[2]*.02*(s<0))],np.array(n)*s,farbe(c))
    kasten_(-11.6,4.4,-8.3,-.6,yh,'#9c6b42',True);kasten_(6.6,11.8,-8.2,-3.8,yb,'#87927a')
    for x0,x1,z0,z1,y in ((-12.05,4.85,-8.9,.9,yh),(6.2,12.2,-8.7,-2.9,yb)):
        n=einh((0,1,-(y(1)-y(0))));o=v3(x0,y(z0)+.1,z0);v=(0,y(z1)-y(z0),z1-z0);b.netz('glatt',o,(x1-x0,0,0),v,n,'#7d3a30',teil=4,rauh=.5,met=.3);b.netz('glatt',o-n*.1,(x1-x0,0,0),v,-n,'#b9bab6',teil=4);b.balk((x0,y(z1),z1),(x1,y(z1),z1),.04,.3,'#6e4a30',fase=0,teil=9)
    for x in np.linspace(-11.45,4.25,5): b.kiste(x,.05,-.45,.22,4.4,.26,'#a87a4a',mat='holz',fase=0,teil=9)
    for x,z,w,h_,t,c in ((-8.4,-7.1,5.5,3,1,'#c9975a'),(-3.1,-6.3,2.6,.85,2,'#a4533c'),(.1,-6.3,2.6,.9,2,'#a5553b'),(3.2,-6.2,.9,.8,2.6,'#cfc7b4'),(9.5,1.2,2.6,.5,2.4,KIEFER),(9.6,4.4,3.1,.7,.8,'#a4533c')): b.kiste(x,.06,z,w,h_,t,c,mat='holz' if c in (KIEFER,'#c9975a') else 'ton' if c.startswith('#a') else 'stein',fase=0,teil=9)
    for p,q in (((-12.4,8.9),(-3.4,8.9)),((3.4,8.9),(12.4,8.9)),((-12.4,-8.9),(-12.4,8.9)),((12.4,-8.9),(12.4,8.9)),((-12.4,-8.9),(12.4,-8.9))): b.balk((p[0],.94,p[1]),(q[0],.94,q[1]),.06,1.65,'#9a8265',fase=0,teil=5)
    for x in (-3.4,3.4): b.kiste(x,0,8.9,.2,3.35,.2,'#6a5844',mat='holz',fase=0,teil=9)
    b.balk((-3.5,3.3,8.9),(3.5,3.3,8.9),.18,.22,'#6a5844',fase=0,teil=9);bild(b,'baustoffe',(-6.6,3.75,.97),(6.04,0,0),(0,1.1,0),(0,0,1))
    b.netz('glatt',(8.9,1.07,-3.78),(2.1,0,0),(0,1.15,0),(0,0,1),'#dfe4dc',teil=9,glut=.4);b.netz('glatt',(7.0,.22,-3.78),(.95,0,0),(0,2.05,0),(0,0,1),'#5c7a5a',teil=9);return b
def schuppen():
    """offener Holzschuppen 3,2 × 2 m, Pultdach nach hinten"""
    b=Bau('schuppen',4);W,T=1.6,1.0;y=lambda z:2.0+(z+1)*.2;P='#7a5c42';BR='#8d6b4c'
    for x in (-W,.35,W):
        for z in (-T,T):
            if x==.35 and z>0: pass
            b.balk((x,.10,z),(x,y(z)-.12,z),.12,.12,P,oben=(0,0,1),fase=.015,krumm=.006);b.fels(x,.05,z,.17,.10,.16,'#8f8a80',stufe=1)
    for z in (-T,T): b.balk((-W-.25,y(z)-.10,z),(W+.25,y(z)-.10,z),.12,.14,P,krumm=.006)
    for x in (-W-.1,-.6,.45,W+.1): b.balk((x,y(-T-.35)+.03,-T-.35),(x,y(T+.5)+.03,T+.5),.09,.11,P,krumm=.006)
    for s in (-1,1):
        b.balk((s*W,y(T)-.6,T),(s*(W-.5),y(T)-.14,T),.08,.09,P)
        n=9
        for i in range(n):   # Seiten: waagrechte Schwartenbretter
            q=.16+i*.205;zt=T-.07 if q<1.75 else -T+(q-1.72)*3
            if q+.1>y(-T)-.1: zz0=(q+.2-2.0)/.2-1;a=max(-T,zz0)
            else: a=-T
            b.balk((s*(W+.07),q,a-.06),(s*(W+.07),q+b.z(-.01,.01),T-.02),.028,.185,BR,oben=(0,1,0),fase=.006,krumm=.006,st=.16)
    for i in range(8): b.balk((-W-.08,.16+i*.215,-T-.075),(W+.08,.16+i*.215+b.z(-.012,.012),-T-.075),.028,.19,BR,fase=.006,krumm=.006,st=.16)
    for i in range(11): x=-W-.28+(2*W+.56)*(i+.5)/11;b.balk((x,y(-T-.45)+.10,-T-.45),(x,y(T+.6)+.10,T+.6),.335,.024,'#80624a',fase=.004,st=.14)
    dachziegel(b,v3(-W-.33,y(-T-.5)+.125,-T-.5),(1,0,0),einh((0,.2,1)),2*W+.66,(2*T+1.15)*1.02,c='#83503f',moos=.7,seg=6)
    for x in (-W-.34,W+.34): b.balk((x,y(-T-.48)+.12,-T-.48),(x,y(T+.62)+.12,T+.62),.03,.17,P)
    b.balk((-W-.36,y(T+.62)+.12,T+.635),(W+.36,y(T+.62)+.12,T+.635),.03,.17,P)
    # Brennholz links, Werkzeug rechts
    for z in (-.62,-.24): scheite(b,-W+.08,.27,.09,z,1.45 if z<-.5 else 1.2,.34,.066)
    for z in (-.75,-.1): b.balk((-W+.05,.06,z),(.28,.06,z),.09,.07,P)
    b.dreh(1.0,0,.35,[(.23,0),(.22,.42),(.215,.43)],'#7a5b3e',mat='holz',n=14);k=buv('hirn',4);a=np.arange(14)/14*2*math.pi;b.roh('bild',np.stack([1.0+np.cos(a)*.215,np.full(14,.431),.35+np.sin(a)*.215],1),[(0,1,0)]*14,np.stack([(k[0]+k[2])/2+np.cos(a)*(k[2]-k[0])/2,(k[1]+k[3])/2+np.sin(a)*(k[3]-k[1])/2],1),[[0,i,i+1] for i in range(1,13)],(.95,.93,.9))
    b.rohr([(1.04,.50,.36),(1.16,.70,.40),(1.30,.92,.46)],[.017,.015,.019],'#b98a52',mat='holz',n=7);b.brettform('glatt',[(.93,.41,.35),(1.0,.55,.35),(1.09,.53,.35),(1.05,.43,.35)],.025,(0,0,1),b.ton('#7d8488'),rauh=.4,met=.5)
    for x,h_ in ((1.3,1.5),(1.05,1.42)): b.stange((x,.12,-.86),(x,h_,-.93),.016,'#b98a52',n=7)
    b.brettform('glatt',[(1.19,.03,-.83),(1.41,.03,-.83),(1.40,.28,-.85),(1.2,.28,-.85)],.008,(0,0,1),b.ton('#5e6468'),rauh=.45,met=.5);b.balk((.86,.10,-.86),(1.24,.10,-.86),.03,.03,'#5e6468',mat='glatt');[b.balk((.88+i*.038,.10,-.86),(.88+i*.038,.04,-.80),.008,.008,'#5e6468',mat='glatt',fase=0) for i in range(10)]
    b.balk((.45,1.3,-.88),(1.52,1.3,-.88),.22,.03,BR);b.dreh(.75,1.315,-.88,[(0,0),(.085,0),(.095,.2),(.10,.205),(.09,.2),(.08,.02),(0,.02)],'#8f9698',n=14,met=.5,rauh=.4);b.kiste(1.2,1.315,-.88,.34,.16,.17,'#6a4a30',mat='holz',fase=.006)
    for i in range(26): x=b.z(.5,1.6);z=b.z(.1,1.5);b.balk((x,.008,z),(x+b.z(-.07,.07),.012,z+b.z(-.07,.07)),.022,.008,'#c79a62',fase=0)
    b.balk((.35,1.75,.94),(.35,1.75,.86),.02,.02,EISEN);b.netz('glatt',(-W+.05,.012,-T),(2*W-.1,0,0),(0,0,2*T+.2),(0,1,0),'#6a5a44',teil=.5,rauh=.98)
    b.hind(-W-.1,-T-.1,.35,.0,0,2);b.hind(-W-.12,-T-.1,-W+.08,T+.06,0,2);b.hind(W-.08,-T-.1,W+.12,T+.06,0,2);b.hind(-W,-T-.12,W,-T+.1,0,2);b.hind(.75,.1,1.25,.6,0,.7);b.hind(.29,T-.06,.41,T+.06,0,2);b.stelle('brennholz',-.6,.8,.1,.8);b.stelle('hackklotz',1,.5,.35,.6);b.meta['start']=[.6,4,0]
    return b
def schuppen_fern():
    b=Bau('schuppen_fern',4);W,T=1.6,1.0;y=lambda z:2.0+(z+1)*.2
    for s in (-1,1):
        for q in (1,-1): b.vieleck('holz',[(s*(W+.07-(q<0)*.02),.05,-T),(s*(W+.07-(q<0)*.02),.05,T),(s*(W+.07-(q<0)*.02),y(T),T),(s*(W+.07-(q<0)*.02),y(-T),-T)],(s*q,0,0),farbe('#8d6b4c'))
        b.netz('holz',(-W,.05,-T-.07-(s<0)*0+(s>0)*.02),(2*W,0,0),(0,1.9,0),(0,0,s),'#8d6b4c',teil=9)
    n=einh((0,1,-.2));o=v3(-W-.34,y(-T-.5)+.15,-T-.5);v=(0,.2*(2*T+1.12),2*T+1.12);b.netz('ton',o,(2*W+.68,0,0),v,n,'#83503f',teil=2,skal=.7);b.netz('holz',o-n*.08,(2*W+.68,0,0),v,-n,'#80624a',teil=3)
    for x in (-W,.35,W): b.kiste(x,0,T,.12,2.3,.12,'#7a5c42',mat='holz',fase=0,teil=9)
    b.kiste(-.65,.05,-.43,1.8,1.3,.7,'#b08a5c',mat='holz',fase=0,teil=9);return b
if __name__=='__main__':
    q=int(os.environ.get('Q','256'));was=sys.argv[1:] or ['handel','material','schuppen']
    if 'material' in was: materialien(q)
    if 'schuppen' in was: schuppen().fertig(q,schmutz=.3);schuppen_fern().fertig(q)
    if 'handel' in was: handel().fertig(q,{'buero_tuer':0});handel_fern().fertig(q)
