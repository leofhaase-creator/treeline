#!/usr/bin/env python3
# Erzeugt karten.jpg: 14 nahtlose Kacheln (512×512, untereinander). Rot/Grün = Normale, Blau = Abweichung (Farbe/Rauheit).
# Alles gerechnet, kein Fremdbild. Aufruf: python3 bau/karten.py   (Reihenfolge = LAGE in stoff.js)
import numpy as np, os
from PIL import Image
N=512; rg=np.random.default_rng(1986); Y,X=np.mgrid[0:N,0:N]/N
def fbm(b,lo=1,hi=256,ax=1.,ay=1.):   # nahtloses Rauschen, Spektrum 1/f^b
    f=np.fft.fftfreq(N)*N; fy,fx=np.meshgrid(f,f,indexing='ij'); r=np.hypot(fx*ax,fy*ay); s=np.where((r>=lo)&(r<=hi),1/np.maximum(r,1e-6)**b,0)
    n=np.fft.ifft2(np.fft.fft2(rg.standard_normal((N,N)))*s).real; return (n-n.mean())/n.std()
def zellen(n,k=1):   # Abstand zu verstreuten Punkten (nahtlos)
    P=rg.random((n,2)); d=np.full((2,N,N),9.)
    for px,py in P:
        q=np.hypot((X-px+.5)%1-.5,(Y-py+.5)%1-.5); m=q<d[0]; d[1]=np.where(m,d[0],np.minimum(d[1],q)); d[0]=np.where(m,q,d[0])
    return d
def kratzer(n,l0,l1,winkel=None,streu=.2):   # feine Linien
    from PIL import ImageDraw
    im=Image.new('F',(N*3,N*3),0); D=ImageDraw.Draw(im)
    for _ in range(n):
        w=rg.random()*np.pi if winkel is None else winkel+rg.normal()*streu; l=N*(l0+(l1-l0)*rg.random()**2); x,y=rg.random(2)*N; t=.25+.75*rg.random()
        for a in range(3):
            for b in range(3): D.line([(x+a*N,y+b*N),(x+a*N+np.cos(w)*l,y+b*N+np.sin(w)*l)],fill=float(t))
    return np.asarray(im)[N:2*N,N:2*N].copy()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lage(h,st,var):   # Höhe (in Pixeln) → Normale
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*st; gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2*st; l=np.sqrt(gx*gx+gy*gy+1)
    return np.dstack([-gx/l*.5+.5,-gy/l*.5+.5,np.clip(var,0,1)])
L=[]
# 0 Lack: feine Orangenhaut, winzige Poren
o=fbm(.6,10,46); L.append(lage(o,.020,.5+.10*fbm(1.2,2,40)-.35*sm(2.6,3.2,fbm(0,60,200))))
# 1 grober Kunststoff: Narbung aus Zellen
d=zellen(1500); n=np.sqrt(np.clip((d[1]-d[0])*36,0,1)); L.append(lage(n*2.2+fbm(.5,30,200)*.12,.55,.5+.16*(n-.6)+.06*fbm(1,2,30)))
# 2 Gummi: feine Rauheit, leichte Risse
L.append(lage(fbm(.9,8,220)*.5-kratzer(60,.02,.1)*1.0,.42,.5+.13*fbm(1.3,2,90)))
# 3 Stahl: Walzhaut mit Kratzern
k=kratzer(220,.03,.5); L.append(lage(fbm(1.1,4,120)*.7-k*.9,.26,.5+.12*fbm(1.4,2,60)+.30*k))
# 4 Aluminium: gebürstet entlang u
b=fbm(.25,2,250,ax=9,ay=1); L.append(lage(b*.35-kratzer(50,.05,.6,0,.25)*.8,.20,.5+.09*b+.22*kratzer(70,.05,.6,0,.3)))
# 5 Siebdruckholz: Rutschmuster aus kleinen Sechsecken, Laufspuren
s=14; gy=s/np.sqrt(3); a=X*s; c=Y*16; r=np.floor(c); u=(a+.5*(r%2))%1-.5; v=c%1-.5; hexd=np.maximum(np.abs(v)*1.0,np.abs(u)*.866+np.abs(v)*.5); h=sm(.33,.44,hexd)
ks=kratzer(120,.05,.7,.0,.5); L.append(lage(h*2.4-ks*1.2+fbm(1,8,120)*.2,.42,.5-.12*(1-h)+.10*fbm(1.5,1,30)+.33*ks))
# 6 Stoff: Köper, eigenes Muster aus versetzten Winkeln
t=64; kx=np.sin((X*t+Y*t)*2*np.pi)*.5+.5; ky=np.sin((X*t-Y*t)*2*np.pi)*.5+.5; w=np.where((np.floor(X*8)+np.floor(Y*8))%2==0,kx,ky)
mu=(np.abs(((X*4)%1)-.5)*2+Y*4)%1; ms=sm(.40,.44,mu)*(1-sm(.56,.60,mu)); L.append(lage(w*1.6+fbm(.4,60,250)*.25,.5,.42+.12*(w-.5)+.34*ms+.05*fbm(1,2,40)))
# 7 Riffelblech: abwechselnd gedrehte Linsen
h=np.zeros((N,N))
for i in range(8):
    for j in range(8):
        cx,cy=(i+.5)/8,(j+.5)/8; dx=(X-cx+.5)%1-.5; dy=(Y-cy+.5)%1-.5; w=np.pi/4*(1 if (i+j)%2 else -1); p=dx*np.cos(w)+dy*np.sin(w); q=-dx*np.sin(w)+dy*np.cos(w); h=np.maximum(h,np.sqrt(np.clip(1-(p/.062)**2-(q/.017)**2,0,1)))
L.append(lage(h*4.5+fbm(1,6,100)*.2,.5,.42+.42*h+.07*fbm(1.2,2,60)))
# 8 Rost
f=fbm(1.2,3,200); L.append(lage(f*1.3+fbm(.3,60,250)*.35,.5,.5+.2*f))
# 9 Nieten: vier Köpfe je Kachel in zwei Reihen, dazwischen Walzhaut
h=np.zeros((N,N)); ring=np.zeros((N,N))
for cx in (.25,.75):
    for cy in (.2,.8):
        q=np.hypot(X-cx,Y-cy); h=np.maximum(h,np.sqrt(np.clip(1-(q/.062)**2,0,1))); ring=np.maximum(ring,sm(.095,.066,q)*(q>.058))
L.append(lage(h*13+fbm(1.1,4,120)*.5,.42,.5+.10*fbm(1.3,2,60)+.16*(h>0)-.30*ring))
# 10 Rauschen für Schmutz: groß, mittel, Spritzer
L.append(np.dstack([np.clip(.5+.2*fbm(1.8,1,40),0,1),np.clip(.5+.2*fbm(1.1,4,150),0,1),np.clip(1-zellen(260)[0]*30+.10*fbm(.8,20,200),0,1)]))
# 11 Netz: Rautengitter (Blau: 1 = Draht, 0 = Loch)
a=np.abs(((X+Y)*12)%1-.5)*2; b=np.abs(((X-Y)*12)%1-.5)*2; dr=np.maximum(sm(.66,.80,a),sm(.66,.80,b)); L.append(lage(dr*4,.5,dr))
# 12 Rippen entlang u (16 je Kachel)
r=np.abs(((Y*16)%1)-.5)*2; h=sm(.25,.6,r); L.append(lage(h*5+fbm(.8,10,200)*.3,.35,.40+.2*h+.06*fbm(1.2,2,60)))
# 13 Schweißraupe: Schuppen entlang u, gewölbt in v
ph=(X*20+np.abs(Y-.5)*2.4)%1; h=np.sqrt(np.clip(1-((Y-.5)/.42)**2,0,1))*(6+2.6*np.sqrt(np.clip(1-ph,0,1))); L.append(lage(h,.45,.45+.2*(ph-.5)+.08*fbm(1,4,100)))
A=np.vstack(L); ziel=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','karten.jpg')
Image.fromarray((np.clip(A,0,1)*255+.5).astype(np.uint8)).save(ziel,quality=90,subsampling=0,optimize=True); print(A.shape,os.path.getsize(ziel)//1024,'KB')
