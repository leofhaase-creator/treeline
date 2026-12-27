"""Baukasten für die Gebäude: Formen, Licht vorrechnen, Datei schreiben. Maße in Metern, y = oben, +z = vorne."""
import numpy as np, json, gzip, os, subprocess, struct, math, sys
HIER=os.path.dirname(os.path.abspath(__file__)); DATEN=os.path.join(HIER,'../../../../../models/gebaeude/daten')
BACK=os.environ.get('BACKEN','/tmp/backen')
# mittlere Helligkeit der Texturen (für das Streulicht)
ALB={'holz':.8,'ziegel':.45,'ton':.8,'stein':.82,'glatt':1,'fliesen':.9,'bild':.45,'glas':0}
v3=lambda *a:np.array(a,float)
def einh(a): a=np.asarray(a,float); return a/max(1e-12,np.linalg.norm(a))
def farbe(c):
    if isinstance(c,str): c=c.lstrip('#'); return np.array([int(c[i:i+2],16)/255 for i in (0,2,4)])
    return np.array(c,float)
def M(x=0,y=0,z=0,ry=0,rx=0,rz=0):
    cy,sy,cx,sx,cz,sz=math.cos(ry),math.sin(ry),math.cos(rx),math.sin(rx),math.cos(rz),math.sin(rz)
    R=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    m=np.eye(4); m[:3,:3]=R; m[:3,3]=(x,y,z); return m
class Bau:
    def __init__(s,name,saat=1):
        s.name=name; s.st=[np.eye(4)]; s.rs=np.random.RandomState(saat); s.teil='haus'; s.abschnitt=''; s.folge=None
        s.ch=[]; s.teile={}; s.lampen=[];s.raeume=[];s.oeffn=[]; s.meta={'hindernisse':[],'boeden':[],'stellen':{}}; s.streu=.07;s.aussen_k=.31
    # Lage-Stapel: with b.lage(x,y,z,ry): ...
    def lage(s,*a,**k):
        m=M(*a,**k); b=s
        class C:
            def __enter__(q): b.st.append(b.st[-1]@m)
            def __exit__(q,*e): b.st.pop()
        return C()
    def bewegt(s,name,x,y,z,winkel):
        """Teil mit eigenem Drehpunkt (Tür, Torflügel); winkel = Drehung bei ganz offen"""
        b=s; s.teile[name]={'dreh':[x,y,z],'winkel':winkel}
        class C:
            def __enter__(q): q.a=b.teil; b.teil=name; b.st.append(M(x,y,z))
            def __exit__(q,*e): b.teil=q.a; b.st.pop()
        return C()
    def z(s,a,b): return s.rs.uniform(a,b)
    def ton(s,c,st=None):
        c=farbe(c); st=s.streu if st is None else st
        return np.clip(c*(1+s.rs.uniform(-st,st))*(1+s.rs.uniform(-st*.25,st*.25,3)),0,1)
    def roh(s,mat,P,N,U,T,c,rauh=.85,met=0,glut=0,folge=None):
        P=np.asarray(P,float).reshape(-1,3);N=np.asarray(N,float).reshape(-1,3);U=np.asarray(U,float).reshape(-1,2);T=np.asarray(T,int).reshape(-1,3)
        m=s.st[-1];P=P@m[:3,:3].T+m[:3,3];N=N@m[:3,:3].T;N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None]
        g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ok=np.linalg.norm(g,axis=1)>1e-9;T=T[ok];g=g[ok]
        if not len(T): return
        f=(g*(N[T].sum(1))).sum(1)<0;T[f]=T[f][:,[0,2,1]]
        c=farbe(c);C=np.broadcast_to(c,(len(P),3)).copy() if c.ndim==1 else c
        o=folge if folge is not None else s.folge; o=P[:,1].mean() if o is None else o
        s.ch.append(dict(mat=mat,teil=s.teil,ab=s.abschnitt,P=P,N=N,U=U,T=T,C=np.clip(C,0,1),r=rauh,m=met,g=glut,o=o))
    # ---- Formen
    def netz(s,mat,o,a,b,n,c,teil=.7,uv=None,skal=1,**k):
        """ebenes Rechteck: Ecke o, Kanten a und b, Normale n"""
        o,a,b=map(np.asarray,(o,a,b));la,lb=np.linalg.norm(a),np.linalg.norm(b);na,nb=max(1,math.ceil(la/teil-.01)),max(1,math.ceil(lb/teil-.01))
        i,j=np.meshgrid(np.arange(na+1)/na,np.arange(nb+1)/nb,indexing='ij');i=i.ravel();j=j.ravel()
        P=o+i[:,None]*a+j[:,None]*b
        if uv is None: u0=s.rs.rand(2) if mat=='holz' else (0,0);U=np.stack([i*la/skal+u0[0],j*lb/skal+u0[1]],1)
        elif uv=='welt': U=s.weltuv(P,n,skal)
        else: x0,y0,x1,y1=uv;U=np.stack([x0+i*(x1-x0),y0+j*(y1-y0)],1)
        T=[];W=nb+1
        for x in range(na):
            for y in range(nb): q=x*W+y;T+=[[q,q+W,q+1],[q+1,q+W,q+W+1]]
        s.roh(mat,P,np.broadcast_to(np.asarray(n,float),P.shape),U,T,c,**k)
    def weltuv(s,P,n,skal=1):
        m=s.st[-1];Q=P@m[:3,:3].T+m[:3,3];w=np.abs(m[:3,:3]@np.asarray(n,float))
        if w[1]>.8: return np.stack([Q[:,0],Q[:,2]],1)/skal
        return np.stack([Q[:,0] if w[2]>w[0] else Q[:,2],Q[:,1]],1)/skal
    def balk(s,p,q,b,h,c='#8a6a48',mat='holz',fase=.012,oben=(0,1,0),teil=.9,krumm=0,kappen=True,st=None,verj=1,**k):
        """Balken/Brett von p nach q, b = Breite, h = Höhe (Richtung oben), Kanten gebrochen"""
        p=np.asarray(p,float);q=np.asarray(q,float);L=np.linalg.norm(q-p)
        if L<1e-6: return
        d=(q-p)/L;o=np.asarray(oben,float)
        if abs(np.dot(d,o))>.98: o=v3(0,0,1) if abs(d[2])<.9 else v3(1,0,0)
        r=einh(np.cross(d,o));o=np.cross(r,d);c=s.ton(c,st) if not isinstance(c,np.ndarray) or c.ndim==1 else c
        B,H=b/2,h/2;f=min(fase,B*.6,H*.6)
        if f>0:
            X=[B,B,B-f,-B+f,-B,-B,-B+f,B-f];Y=[-H+f,H-f,H,H,H-f,-H+f,-H,-H];NN=[(1,0),(1,0),(0,1),(0,1),(-1,0),(-1,0),(0,-1),(0,-1)];paar=[(i,(i+1)%8) for i in range(8)]
        else:
            X=[B,B,B,-B,-B,-B,-B,B];Y=[-H,H,H,H,H,-H,-H,-H];NN=[(1,0),(1,0),(0,1),(0,1),(-1,0),(-1,0),(0,-1),(0,-1)];paar=[(0,1),(2,3),(4,5),(6,7)]
        X=np.array(X);Y=np.array(Y);nn=np.array([r*a+o*e for a,e in NN]);n=max(1,math.ceil(L/teil-.01));per=np.concatenate([[0],np.cumsum(np.hypot(np.diff(X),np.diff(Y)))])
        u0,w0=s.rs.rand(2) if mat=='holz' else (0,0);sk=2 if mat=='holz' else 1;P=[];U=[];N=[]
        for i in range(n+1):
            t=i/n;jx,jy=(s.rs.uniform(-krumm,krumm,2) if 0<i<n else (0,0));z=1+(verj-1)*t
            P.append(p+d*L*t+(X*z+jx)[:,None]*r+(Y*z+jy)[:,None]*o);N.append(nn);U.append(np.stack([np.full(8,u0+t*L/sk),w0+per/(sk/2)],1))
        T=[]
        for i in range(n):
            for a,e in paar:
                a1,e1,a2,e2=i*8+a,i*8+e,i*8+8+a,i*8+8+e;T+=[[a1,a2,e1],[e1,a2,e2]]
        if kappen:
            for e,dd in ((0,-d),(n,d)):
                k0=len(P)*8;P.append(P[e]);N.append(np.broadcast_to(dd,(8,3)));U.append(np.stack([u0+X/4,w0+Y],1));T+=[[k0,k0+i,k0+i+1] for i in range(1,7)]
        s.roh(mat,np.concatenate(P),np.concatenate(N),np.concatenate(U),T,c,**k)
    def kiste(s,x,y,z,b,h,t,c,mat='glatt',fase=.01,**k):
        """Quader, Mitte unten bei (x,y,z)"""
        s.balk((x,y,z),(x,y+h,z),b,t,c,mat=mat,fase=fase,oben=(0,0,1),**k)
    def stange(s,p,q,r,c,mat='holz',n=8,teil=.9,r2=None,krumm=0,kappen=True,st=None,**k):
        s.rohr([p,q],[r,r if r2 is None else r2],c,mat,n,teil=teil,krumm=krumm,kappen=kappen,st=st,**k)
    def rohr(s,W,r,c,mat='glatt',n=8,teil=None,krumm=0,kappen=True,st=None,skala=(1,1),**k):
        """Rohr entlang der Punkte W, Radius r (Zahl oder Liste)"""
        W=[np.asarray(w,float) for w in W];r=[r]*len(W) if np.isscalar(r) else list(r)
        if teil:
            A=[W[0]];R=[r[0]]
            for i in range(1,len(W)):
                m=max(1,math.ceil(np.linalg.norm(W[i]-W[i-1])/teil-.01))
                for j in range(1,m+1): t=j/m;A.append(W[i-1]*(1-t)+W[i]*t);R.append(r[i-1]*(1-t)+r[i]*t)
            W,r=A,R
        W=np.array(W);D=np.gradient(W,axis=0);D/=np.maximum(1e-9,np.linalg.norm(D,axis=1))[:,None]
        a=v3(0,1,0) if abs(D[0][1])<.9 else v3(1,0,0);a=einh(np.cross(D[0],a));c=s.ton(c,st);w=np.arange(n+1)/n*2*math.pi;P=[];N=[];U=[];u0,w0=s.rs.rand(2);l=0;sk=2 if mat=='holz' else 1
        for i in range(len(W)):
            a=einh(a-D[i]*np.dot(a,D[i]));b=np.cross(D[i],a);q=(np.cos(w)*skala[0])[:,None]*a+(np.sin(w)*skala[1])[:,None]*b
            j=1+(s.rs.uniform(-krumm,krumm) if krumm else 0)
            P.append(W[i]+q*r[i]*j);N.append(q);l+=np.linalg.norm(W[i]-W[i-1]) if i else 0;U.append(np.stack([np.full(n+1,u0+l/sk),w0+w/(2*math.pi)*max(1,round(2*math.pi*max(r)*2/sk*2))/2*1.0],1))
        T=[]
        for i in range(len(W)-1):
            for j in range(n): q=i*(n+1)+j;T+=[[q,q+n+1,q+1],[q+1,q+n+1,q+n+2]]
        if kappen:
            for e,dd in ((0,-D[0]),(len(W)-1,D[-1])):
                if r[e]<.004: continue
                k0=sum(map(len,P));P.append(P[e][:n]);N.append(np.broadcast_to(dd,(n,3)));U.append(np.stack([u0+np.cos(w[:n])*r[e]/2,w0+np.sin(w[:n])*r[e]],1));T+=[[k0,k0+i,k0+i+1] for i in range(1,n-1)]
        s.roh(mat,np.concatenate(P),np.concatenate(N),np.concatenate(U),T,c,**k)
    def dreh(s,x,y,z,prof,c,mat='glatt',n=16,st=None,**k):
        """Drehkörper: prof = [(r,y),…] von unten nach oben; scharfe Knicke bleiben scharf"""
        c=s.ton(c,st);w=np.arange(n+1)/n*2*math.pi;P=[];N=[];U=[];T=[];kk=0
        for (r0,y0),(r1,y1) in zip(prof[:-1],prof[1:]):
            nx,ny=y1-y0,r0-r1;l=math.hypot(nx,ny) or 1
            for r,yy in ((r0,y0),(r1,y1)):
                P.append(np.stack([x+np.cos(w)*r,np.full(n+1,y+yy),z+np.sin(w)*r],1));N.append(np.stack([np.cos(w)*nx/l,np.full(n+1,ny/l),np.sin(w)*nx/l],1));U.append(np.stack([w/3,np.full(n+1,yy)],1))
            for j in range(n): q=kk+j;T+=[[q,q+n+1,q+1],[q+1,q+n+1,q+n+2]]
            kk+=2*(n+1)
        # Normale weich, wo der Knick klein ist
        for i in range(1,len(prof)-1):
            a,b=N[2*i-1],N[2*i]
            if (a[0]*b[0]).sum()>.6: m=a+b;N[2*i-1]=m;N[2*i]=m
        s.roh(mat,np.concatenate(P),np.concatenate(N),np.concatenate(U),T,c,**k)
    def fels(s,x,y,z,rx,ry,rz,c,mat='stein',stufe=2,rau=.16,st=None,**k):
        P,T=ikos(stufe);h=s.rs.uniform(-1,1,(5,3))*1.6;ph=s.rs.uniform(0,6,5);d=1+rau*sum(np.sin(P@h[i]*1.7+ph[i]) for i in range(5))/2.2
        Q=P*d[:,None]*v3(rx,ry,rz);N=np.zeros_like(Q);g=np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]])
        for i in range(3): np.add.at(N,T[:,i],g)
        N*=np.sign((N*P).sum(1))[:,None];a=s.z(0,6);R=M(ry=a)[:3,:3];U=np.stack([np.arctan2(P[:,2],P[:,0])/3,P[:,1]],1)
        s.roh(mat,Q@R.T+v3(x,y,z),N@R.T,U,T,s.ton(c,st),**k)
    def vieleck(s,mat,P,n,c,uv=1,**k):
        """ebenes konvexes Vieleck"""
        P=np.asarray(P,float);s.roh(mat,P,np.broadcast_to(np.asarray(n,float),P.shape),s.weltuv(P,n,uv),[[0,i,i+1] for i in range(1,len(P)-1)],c,**k)
    def brettform(s,mat,P,dicke,n,c,**k):
        """Vieleck P (konvex) mit Dicke in Richtung n (nach hinten)"""
        P=np.asarray(P,float);n=np.asarray(n,float);s.vieleck(mat,P,n,c,**k);s.vieleck(mat,P-n*dicke,-n,c,**k);m=P.mean(0)
        for i in range(len(P)):
            a,b=P[i],P[(i+1)%len(P)];w=einh(np.cross(b-a,n));w=w if np.dot(w,(a+b)/2-m)>0 else -w
            s.roh(mat,[a,b,b-n*dicke,a-n*dicke],[w]*4,[[0,0],[np.linalg.norm(b-a),0],[np.linalg.norm(b-a),dicke],[0,dicke]],[[0,1,2],[0,2,3]],c,**k)
    def wand(s,L,H,d,loecher,aussen,innen,kappe=None,teil=.6,zeilen=None,laibung=None,reihen=False,xm=0,innen_bis=None,enden=False):
        """Wand entlang x (Mitte xm), Fuß y=0, außen +z. loecher=[(x0,y0,x1,y1)], kappe=[(a,b,c)] mit a*x+b*y<=c. aussen/innen=(mat,farbe,skal)
        reihen=True: Schichten mit Deckfläche (zum schrittweisen Hochmauern)"""
        X={xm-L/2,xm+L/2};Y={0.,float(H)}
        for a in loecher: X|={a[0],a[2]};Y|={a[1],a[3]}
        if innen_bis: Y.add(innen_bis[0])
        def fein(S,t):
            S=sorted(S);R=[S[0]]
            for a,b in zip(S[:-1],S[1:]):
                if b-a<1e-6: continue
                n=max(1,math.ceil((b-a)/t-.01));R+=[a+(b-a)*i/n for i in range(1,n+1)]
            return R
        X=fein(X,teil);Y=fein(Y,zeilen or teil)
        lo=lambda x,y:any(a[0]<x<a[2] and a[1]<y<a[3] for a in loecher)
        def poly(x0,y0,x1,y1):
            Q=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
            for a,b,c in kappe or []:
                R=[]
                for i in range(len(Q)):
                    p,q=Q[i],Q[(i+1)%len(Q)];fp,fq=a*p[0]+b*p[1]-c,a*q[0]+b*q[1]-c
                    if fp<=1e-9: R.append(p)
                    if (fp<-1e-9 and fq>1e-9) or (fp>1e-9 and fq<-1e-9): t=fp/(fp-fq);R.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
                Q=R
                if len(Q)<3: return None
            return Q
        for yi,(y0,y1) in enumerate(zip(Y[:-1],Y[1:])):
            for xi,(x0,x1) in enumerate(zip(X[:-1],X[1:])):
                if lo((x0+x1)/2,(y0+y1)/2): continue
                Q=poly(x0,y0,x1,y1)
                if not Q: continue
                f=(y0+(x0-X[0])/(X[-1]-X[0])*(y1-y0)*.98) if reihen else None
                inn=innen_bis[1] if innen_bis and y0>=innen_bis[0]-1e-6 else innen
                s.vieleck(aussen[0],[(a,b,d/2) for a,b in Q],(0,0,1),aussen[1],uv=aussen[2],folge=f)
                if inn: s.vieleck(inn[0],[(a,b,-d/2) for a,b in Q],(0,0,-1),inn[1],uv=inn[2],folge=f)
                if reihen:   # Stirn- und Deckflächen: eigenes Netz, nur während des Bauens sichtbar
                    s.abschnitt+='_rand'
                    o=[q for q in Q if q[1]>y0+1e-6];o.sort()
                    if len(o)>=2: s.roh('stein',[(o[0][0]+.004,o[0][1]-.006,d/2-.035),(o[-1][0]-.004,o[-1][1]-.006,d/2-.035),(o[-1][0]-.004,o[-1][1]-.006,-d/2+.035),(o[0][0]+.004,o[0][1]-.006,-d/2+.035)],[(0,1,0)]*4,[(0,0),(.5,0),(.5,.3),(0,.3)],[[0,1,2],[0,2,3]],'#a39a8c',folge=f)
                    xe=x1-.012;ho=min(y1,max(q[1] for q in Q if q[0]>x1-1e-6))-.007 if any(q[0]>x1-1e-6 for q in Q) else y0+.001;s.roh('stein',[(xe,y0,d/2-.035),(xe,ho,d/2-.035),(xe,ho,-d/2+.035),(xe,y0,-d/2+.035)],[(1,0,0)]*4,[(0,0),(0,.125),(.12,.125),(.12,0)],[[0,1,2],[0,2,3]],'#96604c',folge=f)
                    s.abschnitt=s.abschnitt[:-5]
        l=laibung or aussen
        for a in loecher:
            x0,y0,x1,y1=a;f=y1+.01 if reihen else None;t=.7
            for o,e,n in (((x0,y0,-d/2),(0,y1-y0,0),(1,0,0)),((x1,y0,-d/2),(0,y1-y0,0),(-1,0,0)),((x0,y1,-d/2),(x1-x0,0,0),(0,-1,0)),((x0,y0,-d/2),(x1-x0,0,0),(0,1,0))):
                if y0<=.001 and n==(0,1,0): continue
                s.netz(l[0],o,e,(0,0,d),n,l[1],teil=t,uv='welt',skal=l[2],folge=f)
        if enden:
            for x,n in ((xm-L/2,(-1,0,0)),(xm+L/2,(1,0,0))): s.netz(aussen[0],(x,0,-d/2),(0,H,0),(0,0,d),n,aussen[1],uv='welt',skal=aussen[2])
    # ---- Angaben fürs Spiel (im Koordinatensystem des Gebäudes)
    def hind(s,x0,z0,x1,z1,y0=0,y1=3,**k): s.meta['hindernisse'].append(dict(x0=min(x0,x1),z0=min(z0,z1),x1=max(x0,x1),z1=max(z0,z1),y0=y0,y1=y1,**k))
    def boden(s,x0,z0,x1,z1,y): s.meta['boeden'].append(dict(x0=x0,z0=z0,x1=x1,z1=z1,y=y))
    def stelle(s,name,x,y,z,r=.6,**k): s.meta['stellen'][name]=dict(x=x,y=y,z=z,r=r,**k)
    def lampe(s,x,y,z,i): m=s.st[-1];p=m[:3,:3]@v3(x,y,z)+m[:3,3];s.lampen.append((*p,i))
    def raum(s,x0,x1,y0,y1,z0,z1,schraeg=()):
        """Innenraum fürs Licht; schraeg=[(a,b,c,d)]: a*x+b*y+c*z<=d (Dachschräge)"""
        E=[(-1,0,0,-x0),(1,0,0,x1),(0,-1,0,-y0),(0,1,0,y1),(0,0,-1,-z0),(0,0,1,z1)]+list(schraeg);E+=[(0,0,0,1)]*(8-len(E));s.raeume.append(E)
    def oeffnung(s,o,a,b): m=s.st[-1];R=m[:3,:3];s.oeffn.append([*(R@v3(*o)+m[:3,3]),*(R@v3(*a)),*(R@v3(*b))])
    def drin(s,P,N=None,rand=0):
        r=np.zeros(len(P),bool)
        if N is not None:   # auch Flächen in der Laibung, die nach innen zeigen
            for E in s.raeume: E=np.array(E,float);q=P@E[:,:3].T;ok=(q<=E[:,3])|((q<=E[:,3]+rand)&(N@E[:,:3].T<-.3));ok[:,2]=q[:,2]<=E[2,3];r|=ok.all(1)
            return r
        for E in s.raeume: E=np.array(E,float);r|=(P@E[:,:3].T<=E[:,3]).all(1)
        return r
    # ---- Licht vorrechnen und schreiben
    def fertig(s,strahlen=320,offen=None,schmutz=0):
        """offen={teil:Anteil} Stellung der Türen beim Backen; in Innenräumen wird heller gerechnet (Auge gewöhnt sich)"""
        offen=offen or {};innen=s.drin if s.raeume else None
        TT=[];VV=[];off=0
        for c in s.ch:
            P,N=c['P'],c['N']
            if c['teil'] in s.teile:
                t=s.teile[c['teil']];w=t['winkel']*offen.get(c['teil'],0);R=M(ry=w)[:3,:3];o=np.array(t['dreh'])
                P=(P-o)@R.T+o;N=N@R.T
            VV.append(np.concatenate([P,N],1));al=np.power(np.clip(c['C']@[.3,.6,.1]*ALB[c['mat']],0,1),1.35).mean()
            if c['mat']!='glas' and c['g']<.5: TT.append(np.concatenate([P[c['T']].reshape(-1,9),np.full((len(c['T']),1),min(.8,al))],1))
        TT=np.concatenate(TT).astype('<f4');VV=np.concatenate(VV).astype('<f4')
        A=s.rechnen(TT,VV,strahlen)
        # 2. Durchgang: Eckpunkte, die in Nachbarteilen stecken, ein Stück ins eigene Dreieck rücken und neu rechnen
        roh=A[:,6].copy();k=0;ID=[];V2=[]
        for c in s.ch:
            n=len(c['P']);inv=np.where(A[k:k+n,6]>=.3)[0]
            if len(inv):
                T=c['T'];w=np.full(n,-1);gut=(A[k:k+n,6]<.3)
                for e in range(3): w[T[:,e]]=np.arange(len(T))
                for e in range(3): m=gut[T].any(1);w[T[m,e]]=np.where(m)[0]
                inv=inv[w[inv]>=0];P=VV[k:k+n,:3];N=VV[k:k+n,3:];z=P[T[w[inv]]].mean(1)
                for f in (.35,.7): ID.append(k+inv);V2.append(np.concatenate([P[inv]*(1-f)+z*f,N[inv]],1))
            k+=n
        if ID:
            ID=np.concatenate(ID);B=s.rechnen(TT,np.concatenate(V2).astype('<f4'),max(48,strahlen//2));m=B[:,6]<.3
            for i,b_ in zip(ID[m][::-1],B[m][::-1]): A[i,:6]=b_[:6]*.93;A[i,6]=.2
        # gleiche Stelle, gleiche Richtung → gleicher Wert (keine Kanten zwischen Teilflächen)
        K=np.concatenate([np.round(VV[:,:3]/.004),np.round(VV[:,3:]*6)],1).astype(np.int64);K=(K*np.array([73856093,19349663,83492791,15485863,32452843,49979687])).sum(1);_,iv=np.unique(K,return_inverse=True);iv=iv.ravel();g=A[:,6]<.3
        W=np.bincount(iv[g],minlength=iv.max()+1);MI=np.stack([np.bincount(iv[g],A[g,q],minlength=iv.max()+1) for q in range(6)],1)/np.maximum(W,1)[:,None];m=W[iv]>0;A[m,:6]=MI[iv[m]];A[m,6]=np.minimum(A[m,6],.2);k=0
        for c in s.ch:
            n=len(c['P']);a=A[k:k+n].astype(float);k+=n;gut=a[:,6]<.3;T=c['T'];E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]])
            for _ in range(12):
                if gut.all() or not gut.any(): break
                S=np.zeros((n,6));W=np.zeros(n);g=gut[E[:,1]];np.add.at(S,E[g,0],a[E[g,1],:6]);np.add.at(W,E[g,0],1);m=(~gut)&(W>0);a[m,:6]=S[m]/W[m][:,None]*.8;gut=gut|m
                if not m.any(): break
            c['L']=a;c['bk']=roh[k-n:k]
        s.verdecktes_weg(TT)
        s.schreiben(innen,schmutz)
    def rechnen(s,TT,VV,n):
        t='/tmp/bk_'+s.name
        with open(t+'.e','wb') as f: f.write(struct.pack('<5i',len(TT),len(VV),len(s.lampen),len(s.raeume),len(s.oeffn)));f.write(TT.tobytes());f.write(VV.tobytes());f.write(np.array(s.lampen,'<f4').tobytes());f.write(np.array(s.raeume,'<f4').tobytes());f.write(np.array(s.oeffn,'<f4').tobytes())
        subprocess.check_call([BACK,t+'.e',t+'.a',str(n)]);A=np.fromfile(t+'.a','<f4').reshape(-1,7).copy();os.remove(t+'.e');os.remove(t+'.a');return A
    def verdecktes_weg(s,TT):
        """Dreiecke, die ganz in anderen Bauteilen stecken, weglassen"""
        K=[];Q=[]
        for c in s.ch:
            if c['teil'] in s.teile or c['ab']: continue
            m=(c['bk'][c['T']]>.93).all(1)
            if not m.any(): continue
            i=np.where(m)[0];P=c['P'][c['T'][i]];n=c['N'][c['T'][i]].mean(1);p=np.concatenate([P.mean(1),(P[:,0]+P[:,1])/2,(P[:,1]+P[:,2])/2,(P[:,2]+P[:,0])/2]);K.append((c,i));Q.append(np.concatenate([p,np.tile(n,(4,1))],1))
        if not K: return
        V=np.concatenate(Q).astype('<f4');t='/tmp/bw_'+s.name
        with open(t+'.e','wb') as f: f.write(struct.pack('<5i',len(TT),len(V),0,0,0));f.write(TT.tobytes());f.write(V.tobytes())
        subprocess.check_call([BACK,t+'.e',t+'.a','24']);B=np.fromfile(t+'.a','<f4').reshape(-1,7)[:,6]>.93;os.remove(t+'.e');os.remove(t+'.a');k=0;w=0
        for c,i in K:
            n=len(i);z=B[k:k+4*n].reshape(4,n).all(0);k+=4*n;w+=z.sum();T=np.delete(c['T'],i[z],0);nu=np.unique(T);um=np.zeros(len(c['P']),int);um[nu]=np.arange(len(nu));c['T']=um[T]
            for q in 'PNUCL': c[q]=c[q][nu]
        s.ch=[c for c in s.ch if len(c['T'])];print('  verdeckt: %d Dreiecke weg'%w)
    def schreiben(s,innen,schmutz):
        G={};s.innen_k=1
        if innen:
            q=np.concatenate([c['L'][innen(c['P']),0] for c in s.ch]);q=q[q>1e-3]
            if len(q): s.innen_k=-math.log(1-.72)/np.median(q);print('  Innenlicht x%.0f'%s.innen_k)
        for c in s.ch: G.setdefault((c['teil'],c['ab'],c['mat']),[]).append(c)
        netze=[];D=[];laenge=0;stat={}
        def ab(x):
            nonlocal laenge
            x=x.tobytes();D.append(x);laenge+=len(x)
        def pack16(x):  # Differenz + getrennte Bytes, damit gzip gut packt
            x=x.astype(np.int64);d=np.diff(x,axis=0,prepend=np.zeros((1,)+x.shape[1:],np.int64)).T.ravel();d=((d+32768)%65536-32768);z=((d<<1)^(d>>63)).astype(np.uint16);ab((z&255).astype(np.uint8));ab((z>>8).astype(np.uint8))
        def pack8(x): x=np.round(x).astype(np.int64);d=np.diff(x,axis=0,prepend=np.zeros((1,)+x.shape[1:],np.int64)).T.ravel();ab((d&255).astype(np.uint8))
        FR={}
        for a in {c['ab'] for c in s.ch if c['ab']}:   # Baureihenfolge über alle Netze eines Abschnitts
            O=np.unique(np.round([c['o'] for c in s.ch if c['ab']==a],4));FR[a]=O
        for (teil,abs_,mat),L in sorted(G.items()):
            L.sort(key=lambda c:c['o']) if abs_ else None
            P=np.concatenate([c['P'] for c in L]);N=np.concatenate([c['N'] for c in L]);C=np.concatenate([c['C'] for c in L]);A=np.concatenate([c['L'] for c in L]);k=0;T=[];U=[];R=[]
            for c in L: T.append(c['T']+k);k+=len(c['P']);u=c['U'];U.append(u-np.floor(u.mean(0)) if mat!='bild' else u);R.append(np.broadcast_to([c['r'],c['m'],c['g']],(len(c['P']),3)))
            T=np.concatenate(T);U=np.concatenate(U);R=np.concatenate(R);sk=np.clip(A[:,0],0,1.05);im=s.drin(P,N,.16) if innen else np.zeros(len(P),bool)
            sk=np.where(im,1-np.exp(-sk*s.innen_k),sk);sk=np.power(np.clip(sk,0,1),np.where(im,.42,s.aussen_k))*np.where(im,1.12+.3*(1-np.abs(N[:,1]))+.75*np.clip(-N[:,1],0,1),1);lp=np.power(np.clip(A[:,1]/2.2,0,1),.5)
            C=np.where(im[:,None],np.clip(C*[1.07,.98,.96],0,1),C)
            if schmutz: C=C*(1-schmutz*np.exp(-np.maximum(P[:,1],0)/.35)*(~im))[:,None]
            G2=np.round(np.round(P,5)*2048).astype(np.int64);lo=G2.min(0);assert (G2.max(0)-lo).max()<65536   # festes Raster 1/2048 m: gleiche Punkte treffen sich auch in verschiedenen Netzen
            t=s.teile.get(teil)
            pack16(G2-lo);pack8(np.round(N*127));pack16(np.round(np.clip(U,-15.9,15.9)*2048));pack8(np.round(np.concatenate([C,R[:,2:]],1)*255))
            pack8(np.clip(np.stack([sk*127,lp*255,R[:,0]*255,R[:,1]*255],1),0,255));pack8(np.clip(np.stack([(A[:,2]+1)/3,(A[:,3]+2)/4,(A[:,4]+2)/4,(A[:,5]+2)/4],1)*255,0,255))
            ti=T.ravel().astype(np.int64);d=np.diff(ti,prepend=0);z=((d<<1)^(d>>63)).astype(np.uint32)
            for b in range(3): ab(((z>>(8*b))&255).astype(np.uint8))
            netze.append(dict(mat=mat,teil=teil,ab=abs_,nv=len(P),ni=len(ti),lo=lo.tolist()))
            if abs_:
                O=FR[abs_.split('_')[0]];fr=np.concatenate([np.full(len(c['T']),(np.searchsorted(O,round(c['o'],4))+1)/len(O)) for c in L]);netze[-1]['stufen']=[int((fr<=q/80+1e-9).sum()) for q in range(81)]
            stat[teil]=stat.get(teil,0)+len(T)
        alle=np.concatenate([c['P'] for c in s.ch]);s.meta['box']=[alle.min(0).round(2).tolist(),alle.max(0).round(2).tolist()]
        s.meta['lampen']=[dict(x=round(a,2),y=round(b,2),z=round(c,2),i=i) for a,b,c,i in s.lampen]
        def rund(o): return {k:rund(x) for k,x in o.items()} if isinstance(o,dict) else [rund(x) for x in o] if isinstance(o,list) else round(float(o),4) if isinstance(o,(float,np.floating)) else o
        k=json.dumps(rund(dict(name=s.name,netze=netze,teile=s.teile,**s.meta)),ensure_ascii=False).encode();roh=struct.pack('<I',len(k))+k+b''.join(D)
        os.makedirs(DATEN,exist_ok=True)
        with open(os.path.join(DATEN,s.name+'.bin'),'wb') as f: f.write(gzip.compress(roh,9,mtime=0))
        print('%-22s Dreiecke %6d  Ecken %6d  Netze %2d  %5d KB'%(s.name,sum(stat.values()),len(alle),len(netze),os.path.getsize(os.path.join(DATEN,s.name+'.bin'))//1024),{k:v for k,v in stat.items() if k!='haus'},flush=True)
_ik={}
def ikos(st):
    if st in _ik: return _ik[st]
    if st==0:
        t=(1+5**.5)/2;P=np.array([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],float);P/=np.linalg.norm(P[0])
        T=np.array([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])
    else:
        P,T=ikos(st-1);P=list(P);D={};N=[]
        def mi(a,b):
            k=(min(a,b),max(a,b))
            if k not in D: D[k]=len(P);P.append(einh(P[a]+P[b]))
            return D[k]
        for a,b,c in T: x,y,z=mi(a,b),mi(b,c),mi(c,a);N+=[[a,x,z],[b,y,x],[c,z,y],[x,y,z]]
        P=np.array(P);T=np.array(N)
    _ik[st]=(P,T);return P,T
