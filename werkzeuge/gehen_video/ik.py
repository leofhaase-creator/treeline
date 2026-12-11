import numpy as np, json
from numpy import sin,cos,arctan2,degrees as deg,radians as rad
J=json.load(open('an/kurven.json'));NS=72;PH=np.arange(NS)/NS
M={'f':dict(S=(30.6,103.8),J=(40.5,82.8),E=(26.5,64.2),C=(27.4,33.4),A=(28.1,10.4),D=(31.1,2.9),T=(31.5,1.96)),
   'h':dict(S=(-42.2,96.0),J=(-38.3,63.9),E=(-59.8,44.6),A=(-64.4,12.0),D=(-61.3,3.6),T=(-60.9,2.7))}
u=lambda t:np.array([sin(rad(t)),-cos(rad(t))])
an=lambda a,b:deg(arctan2(b[0]-a[0],-(b[1]-a[1])))
L=lambda a,b:np.hypot(b[0]-a[0],b[1]-a[1])
def smooth(v,K):
    v=np.array(v);A=[np.ones(NS)]
    for kk in range(1,K+1):A+=[cos(2*np.pi*kk*PH),sin(2*np.pi*kk*PH)]
    A=np.array(A).T;return A@np.linalg.lstsq(A,v,rcond=None)[0]
def interp(arr,u_):x=np.linspace(0,1,len(arr));return np.interp(u_,x,arr)
MINB=20.
def ik2(S,E,l1,l2,side):
    d=E-S;dd=np.hypot(*d);mx=np.sqrt(l1*l1+l2*l2+2*l1*l2*cos(rad(MINB)));dd_c=np.clip(dd,abs(l1-l2)+1e-3,mx)
    a=(l1*l1-l2*l2+dd_c*dd_c)/(2*dd_c);h=np.sqrt(max(l1*l1-a*a,0));e=d/dd;n=np.array([-e[1],e[0]])
    # side=+1: Gelenk vor der Linie (x größer)
    P=S+e*a+n*h;Q=S+e*a-n*h;Jt=P if (P[0]-Q[0])*side>0 else Q
    return Jt,dd-dd_c
def run(xc_f=31.1,xc_h=-61.3,dy=0.0,pitchF=1.0,verbose=False,kf=1.0):
    T=J['TIM'];stride=J['stride']*kf;B=J['BODY'];bad=[];res={'f':[],'h':[]};maxmiss=0
    for l in 'fh':
        m=M[l];td=T[l]['td_ph'];duty=T[l]['duty'];sweep=stride*duty;xc=xc_f if l=='f' else xc_h
        C=J['CURV'][l]
        past=smooth(C['fessel'],4);hoof=smooth(C['huf'],2)
        st=np.array([((p-td)%1)<duty for p in PH])
        pr=past-past[st].mean()+an(m['A'],m['D']);hr=hoof-hoof[st].mean()+an(m['D'],m['T'])
        for i,p in enumerate(PH):
            q=(p-td)%1
            if q<duty:x=xc+sweep/2-sweep*q/duty;y=m['D'][1]
            else:
                uu=(q-duty)/(1-duty);x=(xc-sweep/2)+stride*interp(J['SW'][l]['s'],uu)-stride*(1-duty)*uu;y=m['D'][1]+interp(J['SW'][l]['h'],uu)*kf
            D=np.array([x,y])
            # Rumpf
            pt=rad(B['nicken'][i]*pitchF);hv=B['heben'][i]+dy;piv=np.array([-5.,95.])
            rot=lambda P:piv+np.array([[cos(pt),-sin(pt)],[sin(pt),cos(pt)]])@(np.array(P)-piv)+np.array([0,hv])
            S=rot(m['S'])
            A=D-L(m['A'],m['D'])*u(pr[i])
            if l=='f':
                Cc=A-L(m['C'],m['A'])*u(C['roehre'][i]);E=Cc-L(m['E'],m['C'])*u(C['unterarm'][i])
                Jt,miss=ik2(S,E,L(m['S'],m['J']),L(m['J'],m['E']),+1)
                th=[an(S,Jt),an(Jt,E),C['unterarm'][i],C['roehre'][i],pr[i]]
                bends={'Schulter':th[1]-th[0],'Ellbogen':th[2]-th[1],'Vorderfußwurzel':th[3]-th[2],'Fessel':th[4]-th[3]}
                rule={'Schulter':bends['Schulter']<0,'Ellbogen':bends['Ellbogen']>0,'Vorderfußwurzel':bends['Vorderfußwurzel']<=2.5,'Fessel':-110<bends['Fessel']<65}
                pts_=[S,Jt,E,Cc,A,D]
            else:
                E=A-L(m['E'],m['A'])*u(C['roehre'][i])
                Jt,miss=ik2(S,E,L(m['S'],m['J']),L(m['J'],m['E']),+1)
                th=[an(S,Jt),an(Jt,E),C['roehre'][i],pr[i]]
                bends={'Knie':th[1]-th[0],'Sprunggelenk':th[2]-th[1],'Fessel':th[3]-th[2]}
                rule={'Knie':bends['Knie']<0,'Sprunggelenk':bends['Sprunggelenk']>0,'Fessel':-110<bends['Fessel']<65}
                pts_=[S,Jt,E,A,D]
            maxmiss=max(maxmiss,abs(miss))
            for n,ok in rule.items():
                if not ok:bad.append((l,i,n,round(bends[n],1)))
            res[l].append({'b':bends,'miss':miss,'pts':[list(map(float,p)) for p in pts_],'th':th})
    return res,bad,maxmiss
if __name__=='__main__':
    res,bad,mm=run()
    print('Regelverstöße:',len(bad),bad[:12]);print('max Reichweitenfehler %.2f'%mm)
    for l in 'fh':
        b=res[l];ks=list(b[0]['b'])
        for kk in ks:v=[r['b'][kk] for r in b];print(l,'%-16s %6.1f .. %6.1f'%(kk,min(v),max(v)))
        print(l,'Reichweite fehlt max %.1f / zu kurz min %.1f'%(max(r['miss'] for r in b),min(r['miss'] for r in b)))
