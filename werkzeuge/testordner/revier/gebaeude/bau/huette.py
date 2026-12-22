"""Jagdhütte 9 × 7 m plus Veranda. Boden F=.45, Firstrichtung z, Giebel und Veranda vorne (+z)."""
from bauteile import *
W,T,F=4.5,3.5,.45; VT=2.3; NEIG=.51; TR=2.95+F     # TR: Unterkante Dachschalung über der Seitenwand
yd=lambda x:TR+(W-abs(x))*NEIG                      # Unterkante Schalung
D_AUS='#6b4c36';D_FL='#543a2b';HELL='#f0b878';HELL2='#e2a866';HONIG='#dc9a55'
AU,VO,HI=1.0,T+VT+.75,-T-.7                          # Dachüberstand Seite, vorne, hinten
def stamm(b,A,B,y,r,aussen,ca,ci,ende=None,teil=1.15,ta=True,ti=True,seg=5):
    """halbrund außen / halbrund innen, von A nach B (x,z); ende: Schräge im Giebel"""
    A,B=v3(A[0],y,A[1]),v3(B[0],y,B[1]);L=np.linalg.norm(B-A)
    if L<.05: return
    d=(B-A)/L;a=v3(*aussen);n=max(1,math.ceil(L/teil-.01))
    for q,c,an in ((1,ca,ta),(-1,ci,ti)):
        if not an: continue
        w=np.linspace(-math.pi/2,math.pi/2,seg+1);m=np.cos(w)[:,None]*a*q+np.sin(w)[:,None]*v3(0,1,0);P=[];N=[];U=[];u=b.rs.rand(2);f=b.ton(c,.09)
        TS=sorted({0,1}|({.17/L,1-.17/L} if L>.7 else set())|{i/n for i in range(1,n) if .3<L*i/n<L-.3});nn=len(TS)-1
        for i,t in enumerate(TS):
            rr=r*(1+(b.z(-.035,.035) if 0<i<nn else 0));p=np.tile(A+d*L*t,(seg+1,1))+m*np.array([1,1.0,1])*rr
            if ende and i in (0,nn): p[:,0]=np.sign(p[:,0])*np.minimum(np.abs(p[:,0]),np.maximum(0,W+(TR+.02-p[:,1])/NEIG))
            P.append(p);N.append(m);U.append(np.stack([np.full(seg+1,u[0]+L*t/2),u[1]+w*r/1.0],1))
        TT=[]
        for i in range(nn):
            for j in range(seg): k=i*(seg+1)+j;TT+=[[k,k+1,k+seg+1],[k+1,k+seg+2,k+seg+1]]
        b.roh('holz',np.concatenate(P),np.concatenate(N),np.concatenate(U),TT,f,rauh=.9 if q>0 else .7)
def abzug(x0,x1,loch,y):
    R=[(x0,x1)]
    for a,u,e,o in loch:
        if u<y<o: R=[z for p,q in R for z in ((p,min(q,a)),(max(p,e),q)) if z[1]-z[0]>.03]
    return R
def bau():
    b=Bau('huette',3);r=.125;dy=.21
    vorn=[(-.5,F,.5,F+2.08),(-2.85,F+.95,-1.65,F+2.05),(1.65,F+.95,2.85,F+2.05)];hint=[(3.0,F,3.92,F+2.03)]
    links=[(-2.9,F+1.0,-1.8,F+2.0),(.6,F+1.0,1.6,F+2.0)];rechts=[(-1.35,F+1.0,-.35,F+2.0),(1.7,F+1.05,2.7,F+1.95)]
    # Wände: Blockstämme
    y=F-.02+r*.8;k=0
    while y<yd(0)-.02:
        hx=min(W,W+(TR+.06-y)/NEIG)
        if y<TR-.02:
            v=.24 if k%2 else .0   # Stämme überkreuzen sich an den Ecken
            for s,lo in ((-1,links),(1,rechts)):
                for a,e in abzug(-T,T,lo,y): stamm(b,(s*W,a),(s*W,e),y,r,(s,0,0),D_AUS,HELL)
        v0=y>=TR-.02
        for a,e in abzug(-hx,hx,hint,y): stamm(b,(a,-T),(e,-T),y,r,(0,0,-1),D_AUS,HELL,ende=v0)
        for a,e in abzug(-hx,hx,vorn,y): stamm(b,(a,T),(e,T),y,r,(0,0,1),D_AUS,HELL,ende=v0,ta=False)
        if y<TR-.1:   # Balkenköpfe hinten und seitlich vorne
            for s in (-1,1):
                b.stange((s*(W-.05),y+(0 if k%2 else .0),-T-.02),(s*(W-.05),y,-T-.30),r*.96,D_AUS,n=9,krumm=.03)
                b.stange((s*W+s*.02,y+dy/2 if y+dy/2<TR-.1 else y,-T+.02),(s*(W+.30),y+dy/2 if y+dy/2<TR-.1 else y,-T+.02),r*.9,D_AUS,n=9,krumm=.03)
        y+=dy;k+=1
    # Vorderwand unter der Veranda: flache dunkle Bohlen, Giebel mit senkrechten Brettern
    n=13;h=(TR-.12-F+.05)/n
    for i in range(n):
        ym=F-.05+h*(i+.5)
        for a,e in abzug(-W,W,vorn,ym): b.balk((a,ym,T+.09),(e,ym,T+.09),.075,h-.006,D_FL,fase=.014,krumm=.002,rauh=.85)
    for i in range(1,n):   # Leisten hinter den Fugen, sonst scheint das Zimmer durch
        ym=F-.05+h*i
        for a,e in abzug(-W,W,vorn,ym): b.netz('holz',(a,ym-.03,T+.085),(e-a,0,0),(0,.06,0),(0,0,1),'#2a1c14',teil=1.2)
    b.balk((-W-.02,TR-.06,T+.12),(W+.02,TR-.06,T+.12),.10,.17,'#4a3325')
    n=50;B=2*W/n
    for i in range(n):
        x0=-W+i*B;x1=x0+B;ym=TR+.02;o0,o1=yd(x0)+.01,yd(x1)+.01
        c=b.ton('#50392b',.16);z=T+.115+b.z(0,.012)
        P=[(x0+.0245,ym,z),(x1-.0245,ym,z),(x1-.0245,max(ym+.01,o1),z),(x0+.0245,max(ym+.01,o0),z)];u=b.rs.rand(2)
        q=max(1,round((o0-ym)/.5));
        for j in range(q):
            t0,t1=j/q,(j+1)/q;pk=lambda s,t:np.array(P[0 if s==0 else 1])*(1-t)+np.array(P[3 if s==0 else 2])*t;Q=[pk(0,t0),(pk(0,t0)+pk(1,t0))/2,pk(1,t0),pk(0,t1),(pk(0,t1)+pk(1,t1))/2,pk(1,t1)]
            b.roh('holz',Q,[(-.18,0,1),(0,0,1),(.18,0,1)]*2,[(u[0]+p[1]/2,u[1]+p[0]) for p in Q],[[0,1,3],[1,4,3],[1,2,4],[2,5,4]],c)
        if i: b.balk((x0,ym,z+.012),(x0,yd(x0)-.0,z+.012),.052,.034,'#46301f',fase=0,oben=(0,0,1),teil=1)
    for s in (-1,1): b.balk((s*(W+.02),F-.05,T+.06),(s*(W+.02),TR-.05,T+.06),.30,.24,'#8a6a48',oben=(0,0,1),fase=.018)
    # Rahmen um Öffnungen
    def zarge(lo,wand,y0tuer=False,ca='#6b4527',ci=HONIG,mit=None):
        x0,u,x1,o=lo;m=(x0+x1)/2
        ry={'v':0,'h':math.pi,'l':-math.pi/2,'r':math.pi/2}[wand]
        pos={'v':(m,u,T),'h':(m,u,-T),'l':(-W,u,m),'r':(W,u,m)}[wand];w=x1-x0;H=o-u
        with b.lage(*pos,ry=ry):
            for s in (-1,1): b.balk((s*(w/2-.015),0,0),(s*(w/2-.015),H,0),.05,.30,ci,oben=(0,0,1),fase=.006)
            b.balk((-w/2,H-.015,0),(w/2,H-.015,0),.30,.05,ci,fase=.006)
            if not y0tuer: b.balk((-w/2,.015,0),(w/2,.015,0),.30,.05,ci,fase=.006)
            for zz,c in ((.145,ca),(-.145,ci)):
                for s in (-1,1): b.balk((s*(w/2+.04),-.0 if y0tuer else -.07,zz),(s*(w/2+.04),H+.09,zz),.10,.035,c,oben=(0,0,1),fase=.008)
                b.balk((-w/2,H+.045,zz),(w/2,H+.045,zz),.035,.09,c,fase=.008)
                if not y0tuer: b.balk((-w/2,-.035,zz),(w/2,-.035,zz),.035,.07,c,fase=.008)
            if wand!='h': b.oeffnung((-w/2+.05,.05,.02),(w-.1,0,0),(0,H-.1,0))
            if mit: mit(w,H)
    def fe(laeden=(1,1),vh=True):
        def f(w,H):
            with b.lage(0,.04,0): fenster(b,w-.08,H-.08,1,2,c='#cf9450',tief=.26,bank=True,innenbank=True)
            lw=w*.56
            for s,an in zip((-1,1),laeden):
                if an: laden(b,(-w/2-.1-lw) if s<0 else w/2+.1,-.05,lw,H+.1,.20,seite=-s)
            if vh:
                stab_vorhang(b,-w/2-.12,w/2+.12,H+.02,-.22)
                for s in (-1,1): vorhang(b,s*(w/2+.08),s*(w/2-.20),-.1,H+.01,-.22,raff=.25)
        return f
    zarge(vorn[0],'v',True);zarge(hint[0],'h',True)
    zarge(vorn[1],'v',mit=fe((1,0)));zarge(vorn[2],'v',mit=fe((0,1)))
    for l in links: zarge(l,'l',mit=fe())
    for l in rechts: zarge(l,'r',mit=fe())
    b.balk((-.45,F+.012,T),(.45,F+.012,T),.34,.03,'#6b4527');b.balk((3.03,F+.012,-T),(3.89,F+.012,-T),.34,.03,'#6b4527')
    # Haustür mit Glas (offen) und zweite Tür
    with b.bewegt('haustuer',-.46,F+.03,T-.05,math.radians(105)):
        c='#cf8f35';w,h=.92,2.0
        for x in (.055,w-.055): b.balk((x,0,0),(x,h,0),.11,.045,c,oben=(0,0,1),fase=.008)
        for y,q in ((.09,.18),(.95,.12),(h-.06,.12)): b.balk((.11,y,0),(w-.11,y,0),.045,q,c,fase=.008)
        b.balk((.11,.53,0),(w-.11,.53,0),.022,.74,c,fase=0,teil=.4);b.balk((.18,.53,0),(w-.18,.53,0),.034,.60,c,fase=.012,teil=.4)
        b.netz('glas',(.11,1.01,0),(w-.22,0,0),(0,h-.12-1.01,0),(0,0,1),'#c4d8dc',teil=9,rauh=.08)
        for q in (1,-1): b.kiste(w-.06,.98,q*.026,.035,.2,.008,MESSING,mat='holz',fase=.002,met=.6,rauh=.35);b.rohr([(w-.06,1.1,q*.02),(w-.06,1.1,q*.07),(w-.09,1.1,q*.078),(w-.18,1.095,q*.075)],.009,MESSING,mat='holz',n=6,met=.6,rauh=.35)
    with b.bewegt('hintertuer',3.04,F+.03,-T+.05,math.radians(-100)): tuerblatt(b,.85,1.97,c='#b87a40',innen='#a96d36',bret=6,klinke_h=1.0)
    # Boden: Dielen, Veranda, Unterbau
    bretter(b,(-W+.1,F,-T+.05),(0,0,2*T-.1),(2*W-.2,0,0),52,.03,'#c08a50',(0,1,0),stoss=True,rauh=.55,teil=1.0,fuge=.003)
    bretter(b,(-W-.05,F-.03,T+.14),(2*W+.1,0,0),(0,0,VT-.14),15,.04,'#6f5a45',(0,1,0),fuge=.012,teil=.8,stoss=True)
    for z in (-T,0,T,T+VT-.1): b.balk((-W-.02,F-.17,z),(W+.02,F-.17,z),.18,.2,'#64503c',krumm=.004)
    for x in (-W,W): b.balk((x,F-.17,-T),(x,F-.17,T+VT-.1),.18,.2,'#64503c',krumm=.004)
    for x in (-W,-1.5,1.5,W):
        for z in (-T,0,T,T+VT-.12):
            if abs(x)<4 and z in (0,): continue
            for j in range(2): b.balk((x-.21,.09+j*.13-.05,z),(x+.21,.09+j*.13-.05,z),.40-j*.03,.135,'#9d978a',mat='stein',fase=.035,krumm=.012,teil=.2)
    for x0,x1,z in ((-W,W,-T-.02),):
        for i in range(24): x=x0+(x1-x0)*(i+.5)/24;b.fels(x,.08,z+b.z(-.03,.03),.2,.16,.13,'#8f8a80',stufe=1)
    for s in (-1,1):
        for i in range(17): b.fels(s*W,.08,-T+(i+.5)*2*T/17,.13,.16,.21,'#8f8a80',stufe=1)
    # Stufen links vor der Veranda
    for i in range(2): y=(F-.03)*(i+1)/3;z=T+VT+.50-i*.27;bretter(b,(-4.15,y,z-.15),(1.3,0,0),(0,0,.3),2,.05,'#7a634b',(0,1,0),fuge=.01)
    for x in (-4.05,-2.95): b.balk((x,.0,T+VT+.62),(x,F-.12,T+VT-.02),.05,.2,'#5e4a38')
    # Veranda: Pfosten, Geländer, Brüstung
    zv=T+VT-.12
    for x in (-W+.05,-2.72,1.0,W-.05):
        oben=TR-.17 if abs(x)>4 else F+.98
        b.balk((x,F-.05,zv),(x,oben,zv),.17,.17,'#6a5038' if abs(x)<4 else '#8a6a48',oben=(0,0,1),fase=.018,krumm=.004)
    for y in (.17,.42,.67): b.balk((-2.80,F+y,zv+.10),(W+.03,F+y,zv+.10),.06,.135,'#8d6a45',krumm=.006,fase=.02)
    b.balk((-2.85,F+.99,zv+.03),(W+.05,F+.99,zv+.03),.26,.045,'#94704a')
    for s in (-1,1):
        for y in (.17,.42,.67): b.balk((s*W,F+y,T+.12),(s*W,F+y,zv-.05),.06,.135,'#8d6a45',krumm=.006,fase=.02)
        b.balk((s*W,F+.99,T+.12),(s*W,F+.99,zv+.05),.18,.045,'#94704a')
        b.balk((s*(W-.05),TR-.75,zv),(s*(W-.75),TR-.12,zv),.10,.12,'#5e4632');b.balk((s*W,TR-.75,zv-.05),(s*W,TR-.12,zv-.7),.10,.12,'#5e4632')
    # Dachstuhl
    for s in (-1,1): b.balk((s*W,TR-.09,HI+.15),(s*W,TR-.09,VO-.12),.16,.18,'#7a5a3a',krumm=.004)
    b.balk((-W,TR-.10,zv),(W,TR-.10,zv),.15,.2,'#65492f',krumm=.004)
    for z0,z1,c in ((HI+.1,-T,'#65492f'),(-T,T,HELL2),(T,VO-.1,'#65492f')):
        b.stange((0,yd(0)-.27,z0),(0,yd(0)-.27,z1),.13,c,n=12,krumm=.02)
        for s in (-1,1): b.balk((s*2.3,yd(2.3)-.24,z0),(s*2.3,yd(2.3)-.24,z1),.14,.18,c)
    co=1/math.hypot(1,NEIG);sl=(W+AU)/co
    for s in (-1,1):
        for i in range(13):
            z=HI+.12+(VO-HI-.24)*i/12;inn=-T<z<T;c=HELL2 if inn else '#634628'
            hh=.15;dx=NEIG*co*hh/2;b.balk((s*(W+AU-.08),yd(W+AU-.08)-hh/2/co,z),(0,yd(0)-hh/2/co,z),.10,hh,c)
        for z0,z1,c in ((HI,-T+.0,'#6d5038'),(-T,T,'#e6b474'),(T,VO,'#6d5038')):
            n=30 if c=='#e6b474' else 20;u=v3(s*-1,NEIG,0)*(sl*co)
            bretter(b,(s*(W+AU),yd(W+AU),z0),(0,0,z1-z0),u,n,.028,c,-v3(s*-NEIG*-1*-1,1,0)*0+einh(v3(-s*NEIG,-1,0)),fuge=.004,fase=0,teil=1.5)
        e=v3(s*(W+AU+.05),yd(W+AU+.05)+.045,HI-.02);dachziegel(b,e,(0,0,1),einh(v3(-s,NEIG,0)),VO-HI+.04,sl+.0,c='#83503f',moos=.5,seg=5)
        for q in (1,-1): b.netz('stein',v3(s*(W+AU),yd(W+AU)+.040+q*.004,HI+.01),(0,0,VO-HI-.02),u,v3(s*NEIG,1,0)*q,'#3a3634',teil=1.5)
        rinne(b,(s*(W+AU+.07),yd(W+AU)-.03,HI),(s*(W+AU+.07),yd(W+AU)-.03,VO))
        zz=T-.6;b.rohr([(s*(W+AU+.07),yd(W+AU)-.09,-T-.45),(s*(W+AU+.0),yd(W+AU)-.2,-T-.45),(s*(W+.12),yd(W+AU)-.5,-T-.36),(s*(W+.12),.25,-T-.36),(s*(W+.2),.15,-T-.36)],.036,'#6c6a66',n=8,met=.5,rauh=.45)
        for z,q in ((VO+.02,1),(HI-.02,-1)):   # Windbretter
            a=v3(s*(W+AU+.06),yd(W+AU+.06)-.03,z);o=v3(0,yd(0)-.03,z);b.balk(a,o,.04,.24,'#5a4433' if q<0 else '#6e543c',oben=(0,1,0),krumm=.003);b.balk(a+v3(0,.13,q*.025),o+v3(0,.13,q*.025),.035,.09,'#8a6d4e',krumm=.003)
    firstziegel(b,(0,yd(0)+.07,HI-.03),(0,yd(0)+.07,VO+.03),r=.13,c='#83503f',moos=.5)
    for i in range(46):  # Moospolster
        s=b.rs.choice([-1,1]);x=b.z(.15,W+AU)*s;z=b.z(HI+.1,VO-.1);b.fels(x,yd(x)+.075,z,b.z(.04,.11),b.z(.018,.035),b.z(.04,.10),'#65732f',stufe=1,rau=.3)
    b.balk((-.09,yd(0)-.34,VO+.045),(.09,yd(0)-.34,VO+.045),.05,.3,'#5a4433')
    # Schornstein über dem Kachelofen
    ox,oz=1.75,-.35;schornstein(b,ox,yd(ox)-.05,yd(0)+.95,oz,.56,.56)
    for s in (-1,1): b.balk((ox-.30,yd(ox-.30)+.09,oz+s*.30),(ox+.32,yd(ox+.32)+.09,oz+s*.30),.05,.06,'#77787a',mat='glatt',met=.4,rauh=.5)
    # Schild, Laterne (die Hirsch-Trophäe am Giebel hängt das Spiel auf: revier_haus.js)
    with b.lage(2.05,TR+.62,T+.17,0): b.brettform('holz',[(-.56,-.13,0),(-.6,.02,0),(-.55,.16,0),(-.2,.19,0),(.3,.17,0),(.58,.18,0),(.62,.0,0),(.57,-.15,0),(.1,-.18,0)],.035,(0,0,1),b.ton('#c9996a'));bild(b,'jagdhuette',(-.5,-.135,.004),(1.0,0,0),(0,.29,0),(0,0,1))
    laterne(b,0,F+2.33,T+.36)
    # Veranda: Bank, Tischchen, Stiefel, Holz
    bank(b,2.25,T+.52,1.9,0,F-.03,c='#7a5a3c')
    with b.lage(-2.2,F-.03,T+.5): scheite(b,-.55,.55,0,0,.62,.3,.055)
    for s in (0,.14):
        b.rohr([(3.75+s,F+.02,T+.42),(3.75+s,F+.10,T+.42),(3.75+s,F+.36,T+.40)],[.045,.05,.055],'#3d4630',n=8,rauh=.6);b.balk((3.75+s,F+.025,T+.36),(3.75+s,F+.025,T+.62),.09,.09,'#3d4630',mat='glatt',fase=.035,rauh=.6)
    # Feuerkorb mit Feldsteinen
    fx,fz=-.4,T+VT+2.3
    for i in range(11): a=i/11*2*math.pi;b.fels(fx+math.cos(a)*.62,.1,fz+math.sin(a)*.62,b.z(.15,.21),b.z(.12,.17),b.z(.14,.19),b.rs.choice(['#aaa496','#8f8b84','#b5a893','#9a9a98']),rau=.12)
    for i in range(12): a=i/12*2*math.pi;b.rohr([(fx+math.cos(a)*.13,.12,fz+math.sin(a)*.13),(fx+math.cos(a)*.2,.2,fz+math.sin(a)*.2),(fx+math.cos(a)*.27,.62,fz+math.sin(a)*.27)],.011,'#3b2a22',n=5,met=.4,rauh=.7)
    for y,r_ in ((.2,.2),(.42,.24),(.6,.268)): b.rohr([(fx+math.cos(a)*r_,y,fz+math.sin(a)*r_) for a in np.linspace(0,2*math.pi,17)],.012,'#3b2a22',n=5,met=.4,rauh=.7,kappen=False)
    for i in range(9): a=b.z(0,6.28);q=b.z(.02,.1);b.stange((fx+math.cos(a)*q,.17,fz+math.sin(a)*q),(fx+math.cos(a+2.6)*.15,.42+b.z(0,.1),fz+math.sin(a+2.6)*.15),.03,'#2c2420',n=6)
    b.fels(fx,.2,fz,.14,.05,.14,'#ff7a2a',mat='glatt',stufe=1,rau=.3,glut=.55);b.lampe(fx,.5,fz,.7)
    b.dreh(fx,.0,fz,[(0,.012),(.5,.012),(.52,0)],'#4a4238',mat='stein',n=14)
    innen(b)
    b.raum(-W-.03,W+.03,F-.02,9,-T-.03,T+.03,[(NEIG,1,0,yd(0)+.03),(-NEIG,1,0,yd(0)+.03)])
    # Angaben fürs Spiel
    d=.16
    b.boden(-W,-T-.17,W,T+.17,F);b.boden(-W-.05,T,W+.05,T+VT,F-.03)
    for i in range(2): b.boden(-4.15,T+VT-.02+(1-i)*.27,-2.85,T+VT+.25+(1-i)*.27+.12,(F-.03)*(i+1)/3)
    b.boden(3.0,-T-.6,3.92,-T-.1,.22);bretter(b,(2.95,.22,-T-.6),(1.02,0,0),(0,0,.42),3,.05,'#7a634b',(0,1,0),fuge=.01)
    for x in (3.05,3.85): b.balk((x,0,-T-.4),(x,.17,-T-.4),.12,.34,'#8f8a80',mat='stein',oben=(0,0,1))
    for s in (-1,1): b.hind(s*W-d,-T-d,s*W+d,T+d,0,5);b.hind(s*W-.12,T,s*W+.12,zv+.12,0,1.5)
    b.hind(-W,T-d,-.46,T+d,0,5);b.hind(.46,T-d,W,T+d,0,5);b.hind(-W,-T-d,3.03,-T+d,0,5);b.hind(3.89,-T-d,W,-T+d,0,5)
    b.hind(-2.82,zv-.1,W+.1,zv+.16,0,1.5);b.hind(-W-.1,zv-.1,-W+.16,zv+.1,0,3);b.hind(1.3,T+.25,3.2,T+.75,0,1.4);b.hind(-2.8,T+.3,-1.6,T+.68,0,1.2);b.hind(fx-.75,fz-.75,fx+.75,fz+.75,0,.9)
    b.hind(-.46,T-.1,.46,T+.05,F,F+2.1,tuer='haustuer');b.hind(3.04,-T-.05,3.89,-T+.1,F,F+2.1,tuer='hintertuer')
    b.stelle('haustuer',0,F+1.05,T,.7);b.stelle('hintertuer',3.46,F+1.05,-T,.7);b.stelle('feuerkorb',fx,.4,fz,.6);b.stelle('bank_draussen',2.25,F+.5,T+.5,.8)
    return b
def innen(b):
    # Deckenbalken (Zangen)
    for z in (-1.75,1.55): b.balk((-W+.1,TR-.12,z),(W-.1,TR-.12,z),.16,.2,HELL2,krumm=.004);b.balk((0,TR-.02,z),(0,yd(0)-.38,z),.14,.14,HELL2,oben=(0,0,1))
    # ---- Eckbank hinten links mit Tisch
    y=F;xl,zh=-W+.15,-T+.15;ti='#b87838'
    def bk(x,z,l,ry):
        with b.lage(x,y,z,ry):   # Wand bei -z, Sitz bis +.46
            b.balk((-l/2,.44,.25),(l/2,.44,.25),.46,.035,ti,fase=.012,teil=.4)
            bretter(b,(-l/2,.02,.44),(0,.40,0),(l,0,0),max(3,round(l/.13)),.02,ti,(0,0,1),fuge=.004,fase=0)
            b.balk((-l/2,.98,.05),(l/2,.98,.05),.06,.05,ti);bretter(b,(-l/2,.5,.05),(l,0,0),(0,.46,0),4,.02,ti,(0,0,1),fuge=.003,fase=0,teil=.5)
            n=max(1,int(l/.52))
            for i in range(n):
                q=-l/2+(i+.5)*l/n;w=l/n-.05
                for (o,a,h_,nr) in (((q-w/2,.56,.14),(w,0,0),(0,.34,-.03),(0,.1,1)),): kissen(b,(q,.74,.10),w,.36,.07,(0,0,1))
                kissen(b,(q,.485,.27),w,.40,.055,(0,1,0))
    bk(xl+1.45,zh,2.9,0)
    bk(xl,zh+1.36+.24,1.76,math.pi/2)
    tx,tz=-3.0,-2.13;tisch(b,tx,tz,1.65,.92,.75,y,c='#c4823f',bein=.09)
    # Läufer, Krug mit Blumen, Teller, Gläser
    b.netz('bild',(tx-.55,y+.754,tz-.18),(1.1,0,0),(0,0,.36),(0,1,0),(1,1,1),uv=buv('flicken'),teil=.3)
    b.dreh(tx-.15,y+.755,tz,[(0,0),(.05,0),(.065,.05),(.06,.11),(.035,.16),(.045,.2)],'#e8e4da',n=14,rauh=.3)
    for i in range(16):
        a=b.z(0,6.28);q=b.z(.03,.14);t=v3(tx-.15+math.cos(a)*q,y+1.02+b.z(0,.16)-q*.4,tz+math.sin(a)*q);b.rohr([(tx-.15,y+.93,tz),t],.003,'#4c6a34',n=3,kappen=False);b.fels(*t,.026,.02,.026,b.rs.choice(['#e8b62c','#f0cf4a','#7a4aa0','#e6e0f0','#d06a2a']),mat='glatt',stufe=1,rau=.3)
    for dx,dz in ((-.5,.25),(.3,.26),(.5,-.2)): b.dreh(tx+dx,y+.752,tz+dz,[(0,.002),(.075,.004),(.12,.02),(.115,.022),(.07,.009),(0,.008)],'#efeee8',n=16,rauh=.25);b.dreh(tx+dx+.17,y+.752,tz+dz,[(0,0),(.03,0),(.034,.1),(.031,.1),(.027,.01),(0,.01)],'#b9cfcf',n=10,rauh=.1)
    stuhl(b,tx-.38,tz+.72,math.pi,y);stuhl(b,tx+.42,tz+.76,math.pi+.12,y);stuhl(b,tx+1.14,tz+.02,-math.pi/2-.08,y)
    leuchte(b,tx,yd(tx)-.0 if False else TR-.0+.62,tz)
    b.balk((tx,TR+.62,tz-.4),(tx,TR+.62,tz+.4),.05,.05,HELL2) if False else None
    # ---- Kachelofen frei im Raum mit Ofenbank zur Sitzecke
    ox,oz=1.75,-.35;w,t,h=1.05,1.5,1.78
    b.kiste(ox,y,oz,w+.06,.14,t+.06,'#6d6a64',mat='stein',fase=.02,teil=.3);b.kiste(ox,y+.14,oz,w,h-.14,t,'#fbf4e6',mat='glatt',rauh=.85,fase=.03,teil=.3,st=.01);b.kiste(ox,y+h,oz,w+.10,.085,t+.10,'#17382a',fase=.022,rauh=.22,teil=.4)
    for i in range(11): b.kiste(ox-w/2-.052,y+h+.002,oz-t/2+(i+.5)*(t)/11,.006,.08,.008,'#0c1f17',fase=0) if i else None
    b.kiste(ox,y+h+.085,oz,.60,yd(ox)-y-h-.06,.60,'#fbf4e6',mat='glatt',rauh=.85,fase=.02,teil=.4,st=.01)
    def kach(p,a,n):
        p,a,n=map(lambda q:np.asarray(q,float),(p,a,n));c=.25;b.balk(p-a*(c/2+.012)+n*.006,p+a*(c/2+.012)+n*.006,.03,c+.024,'#10291d',mat='glatt',fase=.008,oben=(0,1,0),rauh=.25);b.netz('bild',p-a*c/2-v3(0,c/2,0)+n*.022,a*c,(0,c,0),n,(1,1,1),uv=buv('kachel'),rauh=.18,teil=.13)
    for i in range(3): kach((ox-w/2,y+1.33,oz+(i-1)*.45),(0,0,1),(-1,0,0));kach((ox+w/2,y+1.33,oz+(i-1)*.45),(0,0,-1),(1,0,0))
    for q in (-.24,.24): kach((ox+q,y+1.33,oz+t/2),(1,0,0),(0,0,1))
    # Ofentür vorne
    b.kiste(ox,y+.34,oz+t/2+.008,.42,.44,.03,'#2a2a2b',fase=.008,met=.4,rauh=.55);b.kiste(ox,y+.39,oz+t/2+.028,.34,.30,.016,'#1c1c1d',fase=.006,met=.4,rauh=.5);b.netz('glatt',(ox-.13,y+.43,oz+t/2+.0385),(.26,0,0),(0,.21,0),(0,0,1),'#ff9438',glut=.42,rauh=.2,teil=.1);b.kiste(ox,y+.20,oz+t/2+.012,.30,.09,.024,'#2a2a2b',fase=.006,met=.4)
    b.rohr([(ox+.15,y+.6,oz+t/2+.03),(ox+.15,y+.6,oz+t/2+.07),(ox+.15,y+.5,oz+t/2+.07)],.008,MESSING,n=6,met=.6);b.lampe(ox,y+.5,oz+t/2+.3,.25);b.kiste(ox,y+.002,oz+t/2+.3,.9,.006,.5,'#6a6c6c',fase=0,met=.5,rauh=.5)
    # Ofenbank mit geschwungener Lehne (Seite zur Sitzecke, -x)
    with b.lage(ox-w/2,y,oz,-math.pi/2):
        l=t+.1;b.balk((-l/2,.44,.25),(l/2,.44,.25),.40,.04,HONIG,fase=.014,teil=.4)
        for s in (-1,1): b.balk((s*(l/2-.12),0,.24),(s*(l/2-.12),.42,.24),.05,.32,HONIG,oben=(0,0,1));b.balk((s*(l/2-.05),.44,.055),(s*(l/2-.05),.90,.03),.07,.045,HONIG,oben=(0,0,1))
        b.balk((-l/2,.52,.045),(l/2,.52,.045),.03,.07,HONIG);n=14
        for i in range(n):
            x0,x1=-l/2+l*i/n,-l/2+l*(i+1)/n;f=lambda x:.90+.045*math.cos(x/l*4*math.pi)+.05*math.exp(-(x/.12)**2);b.brettform('holz',[(x0,.78,.05),(x1,.78,.05),(x1,f(x1),.05),(x0,f(x0),.05)],.03,(0,0,1),farbe(HONIG))
        for i in range(9): q=-l/2+.15+i*(l-.3)/8;b.dreh(q,.55,.035,[(.02,0),(.034,.05),(.02,.1),(.03,.15),(.018,.24)],HONIG,mat='holz',n=8)
        b.balk((-.25,.21,.26),(.25,.21,.26),.03,.08,HONIG);kissen(b,(-.35,.49,.26),.42,.36,.07,(0,1,0),'#4f6a4a')
    # Brennholzkorb
    kx,kz=.55,.75
    b.dreh(kx,y,kz,[(0,.02),(.20,.02),(.20,0),(.235,.14),(.265,.30),(.28,.36),(.262,.36),(.25,.30),(.215,.1),(0,.06)],'#5d3f28',mat='holz',n=18)
    for q in np.linspace(.03,.33,8): b.rohr([(kx+math.cos(a)*(.212+q*.19),y+q,kz+math.sin(a)*(.212+q*.19)) for a in np.linspace(0,2*math.pi,19)],.012,b.rs.choice(['#6a482d','#553720','#7a5636']),mat='holz',n=4,kappen=False)
    for s in (-1,1): b.rohr([(kx+s*.28,y+.34,kz-.08),(kx+s*.31,y+.42,kz-.05),(kx+s*.31,y+.42,kz+.05),(kx+s*.28,y+.34,kz+.08)],.012,'#553720',mat='holz',n=5)
    for i in range(10): a=b.z(0,6.28);b.balk((kx+math.cos(a)*.10-.05,y+.12,kz+math.sin(a)*.10),(kx+math.cos(a)*.15+b.z(-.06,.1),y+.50+b.z(-.04,.06),kz+math.sin(a)*.14),.07,.06,b.rs.choice(['#c79a62','#b5854e','#8a6a48']),fase=.012)
    # ---- Holzherd an der Rückwand mit Ofenrohr
    hx,hz=2.05,-T+.50;b.kiste(hx,y+.004,hz+.05,1.2,.008,.95,'#8f9494',fase=0,met=.5,rauh=.5)
    b.kiste(hx,y+.06,hz,.95,.74,.6,'#ecebe4',fase=.015,rauh=.3,teil=.4,st=.01)
    for a in (-1,1):
        for e in (-1,1): b.kiste(hx+a*.42,y,hz+e*.25,.05,.07,.05,'#333436',fase=.004)
    b.kiste(hx,y+.80,hz,1.0,.045,.64,'#2b2c2e',fase=.012,rauh=.4,met=.5)
    for q in (-.2,.12): b.dreh(hx+q,y+.845,hz+.02,[(0,.004),(.09,.004),(.095,0)],'#3b3c3f',n=18,met=.5,rauh=.35);b.dreh(hx+q,y+.848,hz+.02,[(.045,.001),(.05,.003),(.055,.001)],'#1f2022',n=18)
    b.rohr([(hx-.48,y+.79,hz+.36),(hx+.48,y+.79,hz+.36)],.011,STAHL,n=7,met=.7,rauh=.3)
    for a in (-.45,.45): b.stange((hx+a,y+.79,hz+.3),(hx+a,y+.79,hz+.36),.009,STAHL,mat='glatt',n=6,met=.7)
    b.kiste(hx-.22,y+.46,hz+.306,.38,.24,.016,'#ddd9cc',fase=.006,rauh=.3);b.kiste(hx+.22,y+.30,hz+.306,.38,.40,.016,'#ddd9cc',fase=.006,rauh=.3);b.kiste(hx-.22,y+.16,hz+.306,.38,.24,.016,'#ddd9cc',fase=.006,rauh=.3)
    for dx,dy in ((-.22,.64),(.22,.65),(-.22,.34)): b.rohr([(hx+dx-.06,y+dy,hz+.31),(hx+dx-.06,y+dy,hz+.34),(hx+dx+.06,y+dy,hz+.34),(hx+dx+.06,y+dy,hz+.31)],.006,'#3a3a3a',n=5)
    b.netz('glatt',(hx-.62,y+.72,-T+.155),(1.24,0,0),(0,.62,0),(0,0,1),'#c3c8c8',rauh=.35,met=.5)
    rx=hx+.33;rz=-T+.38;yk=y+2.45
    for q in (0,.62,1.24): b.dreh(rx,y+.845+q,rz,[(.066,0),(.066,.03)],'#8f9698',n=14,met=.7,rauh=.3)
    b.rohr([(rx,y+.84,rz),(rx,yk-.12,rz),(rx,yk-.03,rz-.03),(rx,yk,rz-.12),(rx,yk,-T-.2),(rx,yk,-T-.28),(rx,yk+.06,-T-.36),(rx,yk+.2,-T-.38),(rx,yk+1.1,-T-.38)],.062,'#a9b0b2',n=14,met=.7,rauh=.28)
    b.kiste(rx,yk-.17,-T+.15,.34,.34,.012,'#8d9294',fase=.002,met=.6,rauh=.4);b.kiste(rx,yk-.17,-T-.15,.34,.34,.012,'#8d9294',fase=.002,met=.6,rauh=.4);b.dreh(rx,yk+1.12,-T-.38,[(.03,0),(.11,.02),(0,.09)],'#8d9294',n=12,met=.6)
    # Topf, Kessel, Handtuch, Regal
    b.dreh(hx-.2,y+.85,hz+.02,[(0,.0),(.105,0),(.11,.13),(.118,.135),(.10,.14),(.03,.165),(.022,.19),(0,.19)],'#7d2a22',n=16,rauh=.25);vorhang(b,hx-.30,hx-.06,y+.42,y+.79,hz+.375,n=8,bild_='wachs',tiefe=.006)
    # ---- Kommode mit Fernseher an der linken Wand vorne, Sessel
    with b.lage(-W+.42,y,2.55,math.pi/2):
        for a in (-1,1): b.kiste(a*.59,0,0,.04,.62,.44,ti,mat='holz',fase=.006)
        b.balk((-.64,.635,0),(.64,.635,0),.48,.035,ti,fase=.01,teil=.5);b.balk((-.58,.06,0),(.58,.06,0),.42,.03,ti,fase=0);b.balk((-.58,.33,-.2),(.58,.33,-.2),.02,.56,'#9a622e',fase=0,teil=.5)
        for s in (-1,1):
            x=s*.29
            for q in (-.24,.24): b.kiste(x+q,.08,.215,.07,.52,.022,ti,mat='holz',fase=.005)
            for q in (.115,.565): b.balk((x-.205,q,.215),(x+.205,q,.215),.022,.07,ti,fase=.005)
            b.kiste(x,.15,.208,.41,.38,.014,'#a96c33',mat='holz',fase=.004);b.fels(x-s*.24,.35,.235,.014,.014,.014,MESSING,mat='glatt',stufe=1,rau=0,met=.6)
        b.kiste(0,.655,-.02,.34,.018,.2,'#1b1c1e',rauh=.4);b.kiste(0,.67,-.04,.05,.08,.03,'#1b1c1e');b.kiste(0,.74,-.03,.98,.58,.045,'#17181a',fase=.01,rauh=.35);bild(b,'tv',(-.47,.762,-.0055),(.94,0,0),(0,.535,0),(0,0,1),rauh=.15,glut=.5);b.lampe(0,1.0,.35,.12)
    # ---- Bettnische vorne rechts
    bx0,bz0=2.45,1.35;hh=2.15
    n=8
    for i in range(n): x=bx0+(W-.13-bx0)*(i+.5)/n;b.balk((x,y,bz0),(x,y+hh,bz0),(W-.13-bx0)/n-.004,.03,'#c98f4e',oben=(0,0,1),fase=.004)
    b.kiste(bx0-.0,y,bz0,.10,hh,.10,HONIG,mat='holz');b.kiste(bx0,y,T-.19,.10,hh,.10,HONIG,mat='holz')
    b.balk((bx0,y+hh,bz0-.05),(bx0,y+hh,T-.14),.12,.12,HONIG);b.balk((bx0-.06,y+hh+.0,bz0),(W-.13,y+hh+.0,bz0),.10,.12,HONIG)
    n=9
    for i in range(n):  # geschwungene Blende
        z0,z1=bz0+.05+(T-.24-bz0-.05)*i/n,bz0+.05+(T-.24-bz0-.05)*(i+1)/n;f=lambda z:y+hh-.13-.08*abs(math.cos((z-bz0)/(T-bz0)*3*math.pi));b.brettform('holz',[(bx0-.02,f(z0),z0),(bx0-.02,f(z1),z1),(bx0-.02,y+hh-.05,z1),(bx0-.02,y+hh-.05,z0)],.025,(-1,0,0),farbe(HONIG))
    b.kiste((bx0+W-.13)/2+.02,y,(bz0+T-.14)/2,W-.13-bx0-.06,.32,T-.14-bz0-.06,'#b87838',mat='holz',fase=.012,teil=.4)
    mx,mz=(bx0+W-.13)/2+.03,(bz0+T-.14)/2
    b.balk((bx0+.07,y+.41,mz),(W-.16,y+.41,mz),T-bz0-.26,.18,'#e9e4d6',mat='stein',fase=.05,teil=.3);kissenform(b,(mx-.25,y+.545,mz),1.35,T-bz0-.22,.16,'#9b3a2c');kissenform(b,(W-.45,y+.58,mz),.48,1.25,.17,'#f1ede2')
    b.balk((bx0-.01,y+.25,bz0+.05),(bx0-.01,y+.25,T-.24),.03,.38,HONIG,fase=.01)
    with b.lage(bx0+.02,0,bz0+.08,-math.pi/2): vorhang(b,.0,.34,y+.35,y+hh-.1,0.03)
    b.dreh(W-.24,y+1.55,bz0+.28,[(.05,0),(.09,.0),(.06,.12),(.035,.13)],'#f2ddb0',n=12,glut=.7);b.balk((W-.14,y+1.6,bz0+.28),(W-.24,y+1.6,bz0+.28),.02,.02,MESSING,mat='glatt',met=.5);b.lampe(W-.4,y+1.5,bz0+.35,.35)
    # ---- Waffenschrank an der rechten Wand
    wx,wz=W-.36,.72;
    with b.lage(wx,y,wz,-math.pi/2):
        w,h,t=.95,1.95,.40;c='#8a5429'
        for a in (-1,1): b.kiste(a*(w/2-.025),.08,0,.05,h-.08,t,c,mat='holz',fase=.008)
        b.kiste(0,0,-.01,w,.09,t-.03,c,mat='holz',fase=.01);b.balk((-w/2-.03,h+.02,0),(w/2+.03,h+.02,0),t+.06,.05,c,fase=.016);b.balk((-w/2-.015,h-.02,0),(w/2+.015,h-.02,0),t+.02,.03,c,fase=.008);b.balk((-w/2+.05,h/2,-t/2+.02),(w/2-.05,h/2,-t/2+.02),.02,h-.1,'#6e4220',fase=0,teil=.5);b.balk((-w/2+.05,.62,0),(w/2-.05,.62,0),t-.04,.03,c,fase=0)
        for s in (-1,1):   # Türen: oben Glas, unten Füllung
            x=s*(w/4-.012);q=w/2-.05
            for a in (-1,1): b.kiste(x+a*(q/2-.03),.10,t/2-.012,.06,h-.15,.024,c,mat='holz',fase=.006)
            for yy,hq in ((.14,.08),(.63,.08),(h-.09,.08)): b.balk((x-q/2+.06,yy,t/2-.012),(x+q/2-.06,yy,t/2-.012),.024,hq,c,fase=.006)
            b.kiste(x,.18,t/2-.02,q-.12,.41,.014,'#7a4824',mat='holz',fase=.004);b.netz('glas',(x-q/2+.06,.67,t/2-.012),(q-.12,0,0),(0,h-.80,0),(0,0,1),'#c4d8dc',teil=9,rauh=.08)
        b.kiste(.0,.98,t/2+.004,.03,.09,.01,MESSING,met=.6,rauh=.35)
        b.balk((-w/2+.06,1.35,-.06),(w/2-.06,1.35,-.06),.05,.03,c,fase=0)
        for i in range(4): gewehr(b,-w/2+.16+i*.205,.64,-.03)
    # ---- Kleinkram: Teppich, Garderobe, Regal, Uhr, Fensterlicht
    b.netz('bild',(-1.45,y+.006,1.35),(2.1,0,0),(0,0,1.35),(0,1,0),(1,1,1),uv=buv('teppich'),teil=.5,rauh=.98)
    b.balk((.72,y+1.72,T-.155),(1.42,y+1.72,T-.155),.03,.14,HONIG)
    for i in range(4): q=.80+i*.18;b.rohr([(q,y+1.71,T-.17),(q,y+1.70,T-.24),(q,y+1.76,T-.27)],.01,EISEN,n=5,met=.5)
    b.rohr([(.98,y+1.69,T-.235),(.98,y+1.55,T-.24),(.98,y+1.2,T-.25),(.98,y+.88,T-.25)],[.05,.17,.19,.23],'#4d5a3a',mat='stein',n=10,skala=(1,.42),rauh=.98)   # Lodenmantel
    b.dreh(1.34,y+1.72,T-.26,[(.15,0),(.15,.012),(.085,.02),(.08,.09),(.05,.115),(0,.11)],'#4a4a30',mat='stein',n=14,rauh=.95)
    bild(b,'uhr',(-.95,y+2.12,T-.158+.0),(-.0-.26,0,0),(0,.26,0),(0,0,-1))
    with b.lage(3.6,y,-1.9): pass
    for q in (1.35,1.68):  # Wandregal überm Herd links
        b.balk((.72,y+q,-T+.22),(1.38,y+q,-T+.22),.18,.025,HONIG)
        for i in range(5): xx=.80+i*.125;b.dreh(xx,y+q+.013,-T+.22,[(0,0),(.04,0),(.043,.11),(.03,.13),(.032,.15),(0,.155)],b.rs.choice(['#c9b48a','#8a3a2a','#dfe0da','#5a6a48','#b98a4a']),n=10,rauh=.35)
    for x in (.76,1.34): b.balk((x,y+1.22,-T+.15),(x,y+1.72,-T+.15),.025,.03,HONIG,oben=(0,0,1),fase=0)
    # Angaben
    h=b.hind
    h(xl,zh,xl+2.9,zh+.5,y,y+1);h(xl,zh,xl+.5,zh+2.5,y,y+1);h(tx-.83,tz-.46,tx+.83,tz+.46,y,y+.8);h(tx-.62,tz+.46,tx+.66,tz+1.0,y,y+1);h(tx+.86,tz-.25,tx+1.38,tz+.25,y,y+1)
    h(ox-w/2-.46-.03,oz-.8,ox+.58,oz+.8,y,y+2);h(kx-.28,kz-.28,kx+.28,kz+.28,y,y+.5);h(hx-.6,-T,hx+.6,hz+.36,y,y+1);h(-W,1.88,-W+.68,3.22,y,y+1.3);h(bx0-.05,bz0-.05,W,T,y,y+2.2);h(wx-.22,wz-.5,W,wz+.5,y,y+2)
    s=b.stelle
    s('bett',mx,y+.6,mz,.9);s('schrank',wx,y+1.1,wz,.6);s('fernseher',-W+.4,y+1.0,2.55,.6);s('tisch',tx,y+.8,tz,.8);s('kachelofen',ox,y+1,oz+.4,.8);s('herd',hx,y+.9,hz,.6)
    s('trophaeenwand',-1.9,y+2.1,-T+.14,1.2,breite=4.6,hoehe=1.9,blick=[0,0,1]);s('trophaeenwand_links',-W+.14,y+2.6,-.6,1,breite=3.4,hoehe=.8,blick=[1,0,0])
def kissenform(b,p,w,t,h,c,mat='stein',bild_=None,nr=(0,1,0)):
    """weiches Kissen/Decke: gewölbt"""
    n=8;g=np.linspace(-1,1,n+1);i,j=np.meshgrid(g,g,indexing='ij');f=lambda q:np.sign(q)*(1-(1-np.abs(q))**1.6)
    X=f(i);Y=f(j);Z=np.power(np.clip((1-X**6)*(1-Y**6),0,1),.45);nr=einh(nr);a=v3(1,0,0);q=np.cross(nr,a)
    for s in (1,-1):
        P=np.asarray(p,float)+(X*w/2)[...,None]*a+(Y*t/2)[...,None]*q+(s*Z*h/2)[...,None]*nr;dx=np.gradient(P,axis=0);dy=np.gradient(P,axis=1);N=np.cross(dx,dy);N*=np.sign((N*nr).sum(-1)*s+1e-9)[...,None];N+=nr*s*1e-3
        T=[]
        for x in range(n):
            for y in range(n): k=x*(n+1)+y;T+=[[k,k+n+1,k+1],[k+1,k+n+1,k+n+2]]
        if bild_: u=buv(bild_);U=np.stack([u[0]+(X+1)/2*(u[2]-u[0]),u[1]+(Y+1)/2*(u[3]-u[1])],-1)
        else: U=np.stack([X*w,Y*t],-1)
        b.roh(mat,P.reshape(-1,3),N.reshape(-1,3),U.reshape(-1,2),T,(1,1,1) if bild_ else b.ton(c),rauh=.96)
def kissen(b,p,w,t,h,nr,c=None): kissenform(b,p,w,t,h,c or '#ffffff','stein' if c else 'bild',None if c else 'kissen',nr)
def gewehr(b,x,y,z):
    b.balk((x,y,z+.03),(x,y+.30,z),.035,.11,'#6b3f20',oben=(0,0,1),fase=.012,verj=.55);b.balk((x,y+.30,z),(x,y+.68,z-.02),.032,.045,'#6b3f20',oben=(0,0,1),fase=.01);b.stange((x,y+.36,z+.0),(x,y+1.08,z-.04),.0095,'#1f2123',mat='glatt',n=7,met=.6,rauh=.35);b.stange((x,y+.38,z+.05),(x,y+.66,z+.035),.018,'#1b1c1e',mat='glatt',n=8,met=.4,rauh=.4)
def fern():
    b=Bau('huette_fern',3);A=D_AUS;ck=[(NEIG,1,yd(0)),(-NEIG,1,yd(0))]
    wa=lambda L,x,z,ry,lo,c,kappe:None
    for ry,L,d,lo,k,c in ((0,2*W,T,[(-.5,F,.5,F+2.08),(-2.85,F+.95,-1.65,F+2.05),(1.65,F+.95,2.85,F+2.05)],1,'#3b2a20'),(math.pi,2*W,T,[(-3.92,F,-3.0,F+2.03)],1,A),(math.pi/2,2*T,W,[(-2.7,F+1.05,-1.7,F+1.95),(.35,F+1,1.35,F+2)],0,A),(-math.pi/2,2*T,W,[(-2.9,F+1,-1.8,F+2),(.6,F+1,1.6,F+2)],0,A)):
        with b.lage(0,0,0,ry):
            P=[(-L/2,.2),(L/2,.2),(L/2,TR)]+([(0,yd(0))] if k else [])+[(-L/2,TR)];b.vieleck('holz',[(x,y,d+.1) for x,y in P],(0,0,1),farbe(c))
            for x0,y0,x1,y1 in lo:
                tuer=y0<F+.1;b.netz('glatt',(x0,y0,d+.115),(x1-x0,0,0),(0,y1-y0,0),(0,0,1),'#c98f3c' if tuer else '#ffd79a',teil=9,glut=0 if tuer else .5)
                if not tuer:
                    for s in (-1,1): b.netz('holz',((x0-.65) if s<0 else x1+.05,y0,d+.14),(.6,0,0),(0,y1-y0,0),(0,0,1),'#cf8d49',teil=9)
    for s in (-1,1):
        o=v3(s*(W+AU+.05),yd(W+AU+.05)+.06,HI);u=v3(0,0,VO-HI);v=v3(-s*(W+AU+.05),(W+AU+.05)*NEIG,0);n=einh(v3(s*NEIG,1,0));b.netz('ton',o,u,v,n,'#74402f',teil=2.5,skal=.7);b.netz('holz',o-n*.09,u,v,-n,'#634628',teil=4)
        for z in (VO+.02,HI-.02): b.balk((s*(W+AU),yd(W+AU),z),(0,yd(0),z),.05,.24,'#6e543c',fase=0,teil=9)
        b.kiste(s*(W-.05),0,T+VT-.12,.17,TR,.17,'#6a5038',mat='holz',fase=0,teil=9)
    b.kiste(0,.2,T+VT/2,2*W+.1,F-.23,VT,'#6f5a45',mat='holz',fase=0,teil=9);b.kiste(0,.0,0,2*W,.22,2*T,'#8f8a80',mat='stein',fase=0,teil=9);b.kiste(.9,F+.1,T+VT-.02,7.2,.75,.06,'#8d6a45',mat='holz',fase=0,teil=9);b.kiste(1.75,yd(1.75),-.35,.56,1.75,.56,(1,1,1),mat='ziegel',fase=0,teil=9);return b
if __name__=='__main__':
    q=int(os.environ.get('Q','384'));b=bau();b.fertig(q,{'haustuer':1},.35);f=fern();f.fertig(q,schmutz=.3)
