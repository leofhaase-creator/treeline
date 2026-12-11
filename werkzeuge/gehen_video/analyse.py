import numpy as np, json, sys
sys.path.insert(0,'an');import pts
from numpy import sin,cos,arctan2,degrees as deg,radians as rad
from scipy.interpolate import PchipInterpolator
P0=16;PER=70.;FPS=60.
SL={'f':-0.0588,'h':-0.04}; GY={'f':(728,1373),'h':(1343,1318)}
def ground(x,l):x0,y0=GY[l];return y0+SL[l]*(x-x0)
def ang(a,b,l):
    dx=b[0]-a[0];dy=b[1]-a[1]-SL[l]*dx;return deg(arctan2(-dx,dy))
def ff(ph,val,K):
    A=[np.ones_like(ph)]
    for k in range(1,K+1):A+=[cos(2*np.pi*k*ph),sin(2*np.pi*k*ph)]
    return np.linalg.lstsq(np.array(A).T,val,rcond=None)[0]
def fe(c,ph):
    K=(len(c)-1)//2;r=c[0]+0*np.asarray(ph,float)
    for k in range(1,K+1):r=r+c[2*k-1]*cos(2*np.pi*k*ph)+c[2*k]*sin(2*np.pi*k*ph)
    return r
ph_of=lambda f:((f-P0)/PER)%1
out={}
# ---------- Timing: Hufhöhe (Kronrand H über Bodenlinie) ----------
for l,D in (('f',pts.FORE),('h',pts.HIND)):
    print('Bein',l)
    for f in sorted(D):
        H=D[f][-2];T=D[f][-1];print('  F%d  H-Höhe %5.0f  Spitze %5.0f  x=%d'%(f,ground(H[0],l)-H[1],ground(T[0],l)-T[1],T[0]))
# ---------- Phasen (aus Hufhöhen oben) ----------
TIM={'f':{'td':62.5,'lo':37.0},'h':{'td':45.0,'lo':26.0}}
for l in TIM:
    t=TIM[l];t['td_ph']=ph_of(t['td']);t['lo_ph']=ph_of(t['lo']);t['duty']=((t['lo']-t['td'])%PER)/PER
# ---------- Stand-Tempo der Hufe im Bild ----------
V={}
for l,D in (('f',pts.FORE),('h',pts.HIND)):
    td,lo=TIM[l]['td'],TIM[l]['lo'];X=[];Y=[]
    for f in sorted(D):
        ff_=f if f>=td else f+PER
        if td+1<=ff_<=lo+PER-1:X.append(ff_);Y.append(D[f][-1][0])
    c=np.polyfit(X,Y,1);V[l]=c[0];print('Stand-Tempo',l,'%.2f px/Bild'%c[0],'Rest %.1f'%np.std(np.polyval(c,X)-Y))
# ---------- Maßstab: Widerrist/Kruppe Video ↔ Modell ----------
B=json.load(open('an/body.json'));B=np.array(B,float)
wm=B[:,1].mean();cm=B[:,2].mean()
hv_w=ground(1175,'f')-wm;hv_c=ground(1625,'h')-cm
MW,MC=110.3,105.4   # Modell: Widerrist-/Kruppenhöhe (Einheiten, Bindepose)
kf,kh=MW/hv_w,MC/hv_c;k=(kf+kh)/2
print('Videohöhen Widerrist %.0f px, Kruppe %.0f px -> k %.4f / %.4f'%(hv_w,hv_c,kf,kh))
stride_px=(V['f']+V['h'])/2*PER;stride=stride_px*k
print('Schrittlänge Video %.0f px = %.1f Modell-Einheiten; Verhältnis zur Widerristhöhe %.2f'%(stride_px,stride,stride_px/hv_w))
# Hirsch: Maßstab 0,011 m je Einheit; Reh im Video mit 0,70 m Widerrist angenommen
LH=MW*.011;LR=.70;T_r=PER/FPS;T_h=T_r*np.sqrt(LH/LR)
v_h=stride*.011/T_h;v_r=stride_px/hv_w*LR/T_r
print('Reh: Zyklus %.2f s, %.2f m/s | Rothirsch: Widerrist %.2f m, Zyklus %.2f s, Schritt %.2f m, %.2f m/s'%(T_r,v_r,LH,T_h,stride*.011,v_h))
# ---------- Winkel je Bild, geglättet (Fourier, 4 Oberwellen) ----------
K=4;NS=72;PH=np.arange(NS)/NS
CURV={}
for l,D in (('f',pts.FORE),('h',pts.HIND)):
    fr=sorted(D);ph=np.array([ph_of(f) for f in fr])
    if l=='f':seg=lambda p:[ang(p[0],p[1],l),ang(p[1],p[2],l),ang(p[2],p[3],l),ang(p[3],p[4],l)];names=['unterarm','roehre','fessel','huf']
    else:seg=lambda p:[ang(p[0],p[1],l),ang(p[1],p[2],l),ang(p[2],p[3],l)];names=['roehre','fessel','huf']
    A=np.array([seg(D[f]) for f in fr])
    CURV[l]={}
    for i,n in enumerate(names):
        c=ff(ph,A[:,i],K);res=A[:,i]-fe(c,ph);CURV[l][n]=fe(c,PH)
        print('Glättung %s %-8s Abweichung %.1f° (max %.1f°)'%(l,n,np.sqrt(np.mean(res**2)),np.abs(res).max()))
    # Vorderfußwurzel direkt im Video prüfen (Rohwerte und geglättet)
    if l=='f':
        bend=A[:,1]-A[:,0];bs=CURV[l]['roehre']-CURV[l]['unterarm']
        print('Vorderfußwurzel Video: max Beugung zur falschen Seite roh %.1f°, geglättet %.1f°'%(bend.max(),bs.max()))
        CURV[l]['_vfw_roh']=[(f,float(b)) for f,b in zip(fr,bend)]
# ---------- Schwungweg der Hufe (Kronrand) im Bodenrahmen ----------
SW={}
for l,D in (('f',pts.FORE),('h',pts.HIND)):
    td,lo=TIM[l]['td'],TIM[l]['lo'];sw=(td-lo)%PER
    st=[ground(D[f][-2][0],l)-D[f][-2][1] for f in D if not (lo<f<td)];h0=np.mean(st)
    # Huf-x beim Abheben (aus Standgerade)
    X=[];Y=[]
    for f in sorted(D):
        ff_=f if f>=td else f+PER
        if td+1<=ff_<=lo+PER-1:X.append(ff_);Y.append(D[f][-2][0])
    c=np.polyfit(X,Y,1);xlo=np.polyval(c,lo+PER)
    U=[0.];S=[0.];Hh=[0.]
    for f in sorted(D):
        if lo<f<td:
            u=(f-lo)/sw;xg=(xlo-D[f][-2][0])+V[l]*(f-lo)
            U.append(u);S.append(xg/stride_px);Hh.append((ground(D[f][-2][0],l)-D[f][-2][1]-h0)*k)
    U.append(1.);S.append(1.);Hh.append(0.)
    o=np.argsort(U);U=np.array(U)[o];S=np.array(S)[o];Hh=np.array(Hh)[o]
    S=np.maximum.accumulate(np.clip(S,0,1.02))
    print('Schwung',l,' u:',np.round(U,2),'\n   s:',np.round(S,2),'\n   h:',np.round(Hh,1))
    uu=np.linspace(0,1,25);SW[l]={'s':np.clip(PchipInterpolator(U,S)(uu),0,1.02).tolist(),'h':np.maximum(0,PchipInterpolator(U,Hh)(uu)).tolist()}
# ---------- Rumpf: Nicken + Heben, Kopf ----------
ph=np.array([ph_of(f) for f in B[:,0]])
pitch=deg(arctan2(B[:,2]-B[:,1],450.));pitch-=pitch.mean()
heave=-((B[:,1]+B[:,2])/2-(wm+cm)/2)*k
hdy=-(B[:,4]-B[:,4].mean())*k - (-(B[:,1]-wm)*k)   # Kopf relativ zum Widerrist, + = hoch
hdx=-(B[:,3]-B[:,3].mean())*k                     # + = vor
BODY={n:fe(ff(ph,v,4),PH).tolist() for n,v in (('nicken',pitch),('heben',heave),('kopf_hoch',hdy),('kopf_vor',hdx))}
for n in BODY:print('Rumpf %-9s %.2f .. %.2f'%(n,min(BODY[n]),max(BODY[n])))
json.dump({'TIM':TIM,'V':V,'k':k,'stride':stride,'T_h':T_h,'v_h':v_h,'CURV':{l:{n:list(map(float,v)) for n,v in CURV[l].items() if not n.startswith('_')} for l in CURV},
  'vfw_roh':CURV['f']['_vfw_roh'],'SW':SW,'BODY':BODY},open('an/kurven.json','w'))
