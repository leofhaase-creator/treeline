# Mittellinien (Skelett) einer Stange aus dem Volumen: geodätische Wege im Inneren von der Rose zu den Enden.
# Ergebnis: Liste von Ästen {pfad (cm, Rose→Spitze bzw. Abzweig→Spitze), von (Index des Elternastes), bei (Index auf dem Elternast)}.
import numpy as np
from scipy import ndimage as ndi
from skimage.graph import MCP_Geometric
def skelett(F,lo,vox,step=2,min_ast=1.0,max_aeste=6,basis_y=0.35,min_y=1.3):
    G=F[::step,::step,::step];v=vox*step;innen=G<0
    lab,nl=ndi.label(innen)
    if nl>1:innen=lab==(1+int(np.argmax(ndi.sum(innen,lab,range(1,nl+1)))))   # nur das größte Stück
    # Kosten: im Inneren nahe der Mittellinie billiger (Abstand zum Rand) → Wege laufen mittig
    dist=ndi.distance_transform_edt(innen)*v
    cost=np.where(innen,1.0/(0.05+dist)**1.5,np.inf)
    yy=lo[1]+np.arange(G.shape[1])*v
    y_min=yy[np.nonzero(innen.any((0,2)))[0].min()]
    starts=np.argwhere(innen&(yy[None,:,None]<y_min+basis_y))
    # Start: nur die Mitte der Rosenunterseite (ein Punkt), damit die Rose selbst keine Äste bildet
    sm=starts.mean(0);s0=starts[np.argmin(np.linalg.norm(starts-sm,axis=1))]
    geo_innen=np.where(innen,1.0,np.inf)
    m=MCP_Geometric(geo_innen);D,_=m.find_costs([tuple(s0)]);D=D*v   # Weglänge in cm
    mc=MCP_Geometric(cost);mc.find_costs([tuple(s0)])
    aeste=[];belegt=np.zeros(G.shape,bool)
    def weg(e):
        try:return np.array(mc.traceback(tuple(e)))
        except ValueError:return np.array(m.traceback(tuple(e)))
    # 1. Ast: weitester Punkt
    hoch=(yy>=min_y)[None,:,None]   # Spitzen nur über der Rose
    D2=np.where(np.isfinite(D)&hoch,D,-1)
    for k in range(max_aeste):
        if k==0:e=np.unravel_index(np.argmax(D2),D2.shape);L=D2[e]
        else:
            # Abstand (geodätisch) zu den bisherigen Ästen
            mb=MCP_Geometric(geo_innen);Db,_=mb.find_costs([tuple(p) for p in np.argwhere(belegt)]);Db=np.where(np.isfinite(Db)&np.isfinite(D)&hoch,Db*v,-1)
            e=np.unravel_index(np.argmax(Db),Db.shape);L=Db[e]
            if L<min_ast:break
        p=weg(e)
        if k==0:von,bei,q=-1,0,p
        else:
            on=belegt[p[:,0],p[:,1],p[:,2]];i=np.argmax(~on[::-1]);   # p läuft Start→Ende: letzter belegter Punkt vor dem freien Teil
            j=len(p)-i-1 if i>0 else 0
            first_free=np.argmax(~on);j=max(first_free-1,0)
            mp=p[j];best=None
            for ai,A in enumerate(aeste):
                dd=np.linalg.norm(A['vox']-mp,axis=1);ii=int(np.argmin(dd))
                if best is None or dd[ii]<best[0]:best=(dd[ii],ai,ii)
            von,bei=best[1],best[2];q=p[j:]
        aeste.append(dict(vox=q,pfad=lo+q*v,von=von,bei=bei,laenge=float(L)))
        # belegen: Röhre um den Weg (Radius = lokaler Innenabstand), damit Perlen/Rose keine neuen Äste geben
        rad=dist[q[:,0],q[:,1],q[:,2]]
        idx=np.argwhere(innen);from scipy.spatial import cKDTree
        t=cKDTree(q);dd,ii=t.query(idx);mask=dd*v<=rad[ii]*1.15+v;belegt[tuple(idx[mask].T)]=True
    return aeste,dict(D=D,dist=dist,v=v)
def glatt(p,n=9):
    if len(p)<n:return p
    k=np.ones(n)/n;q=np.column_stack([np.convolve(np.pad(p[:,i],(n//2,n//2),mode='edge'),k,'valid') for i in range(3)]);q[0]=p[0];q[-1]=p[-1];return q
