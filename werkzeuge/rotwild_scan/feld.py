# Netz → Volumen (Signed-Distance-Feld) → Netz. Alles in cm.
import numpy as np
from scipy import ndimage as ndi
def ebene_kappen(P,I,punkt,n):
    """Dreiecke an der Ebene (Punkt, Normale n) abschneiden: behalten wird die Seite (p-punkt)·n > 0. Liefert neues Netz + Kappe (Fächer um den Schwerpunkt)."""
    s=(P-punkt)@n;Pn=[P];idx=[];new={}
    def schnitt(a,b):
        k=(a,b) if a<b else (b,a)
        if k not in new:
            sa,sb=s[k[0]],s[k[1]];t=sa/(sa-sb);Pn.append(((P[k[0]]+t*(P[k[1]]-P[k[0]]))[None]));new[k]=sum(len(x) for x in Pn)-1
        return new[k]
    tris=[];kante=[]
    for tri in I:
        sv=s[tri];pos=sv>0;k=pos.sum()
        if k==3:tris.append(tri)
        elif k==0:continue
        elif k==1:
            i=np.argmax(pos);a=tri[i];b=tri[(i+1)%3];c=tri[(i+2)%3]
            p=schnitt(a,b);q=schnitt(a,c);tris.append([a,p,q]);kante.append((p,q))
        else:
            i=np.argmin(pos);a=tri[i];b=tri[(i+1)%3];c=tri[(i+2)%3]   # a negativ
            p=schnitt(a,b);q=schnitt(a,c);tris.append([p,b,c]);tris.append([p,c,q]);kante.append((q,p))
    Pall=np.vstack(Pn);tris=np.array(tris);kante=np.array(kante,dtype=np.int64)
    if len(kante)==0:
        u=np.unique(tris);rm=-np.ones(len(Pall),np.int64);rm[u]=np.arange(len(u));return Pall[u],rm[tris]
    # Kappe
    cen=Pall[np.unique(kante)].mean(0);Pall=np.vstack([Pall,cen]);ci=len(Pall)-1
    cap=np.column_stack([np.full(len(kante),ci),kante[:,0],kante[:,1]])
    allt=np.vstack([tris,cap])
    u=np.unique(allt);rm=-np.ones(len(Pall),np.int64);rm[u]=np.arange(len(u))
    return Pall[u],rm[allt]
def dichte(P,I,max_kante):
    """Punkte auf den Dreiecken, dicht genug für die Rasterung (je Unterteilungsstufe k ein festes Baryzentrik-Gitter, vektorisiert)"""
    A=P[I[:,0]];B=P[I[:,1]];C=P[I[:,2]]
    e=np.maximum(np.maximum(np.linalg.norm(A-B,axis=1),np.linalg.norm(B-C,axis=1)),np.linalg.norm(C-A,axis=1))
    k=np.maximum(1,np.ceil(e/max_kante).astype(int));out=[P]
    for n in np.unique(k):
        if n==1:continue
        m=k==n;g=np.array([(i/n,j/n) for i in range(n+1) for j in range(n+1-i)]);u=g[:,0];v=g[:,1]
        out.append((A[m][:,None]*(1-u-v)[None,:,None]+B[m][:,None]*u[None,:,None]+C[m][:,None]*v[None,:,None]).reshape(-1,3))
    return np.vstack(out)
def volumen(P,I,vox,rand=1.2):
    """Gefülltes Volumen aus geschlossenem (oder fast geschlossenem) Netz. Rückgabe: sdf (positiv außen, cm), Ursprung"""
    lo=P.min(0)-rand;hi=P.max(0)+rand;shape=np.ceil((hi-lo)/vox).astype(int)+1
    S=dichte(P,I,vox*.6);ij=np.floor((S-lo)/vox).astype(int);shell=np.zeros(shape,bool);shell[ij[:,0],ij[:,1],ij[:,2]]=True
    sh0=shell.copy();shell=ndi.binary_dilation(shell,iterations=1)
    lab,n=ndi.label(~shell);ext=lab==lab[0,0,0];inside=~ext
    lab0,n0=ndi.label(~sh0);inside0=(lab0!=lab0[0,0,0])&~sh0|sh0   # ohne Verdickung: Innenraum samt Hülle
    print('Volumen innen (mit/ohne Verdickung):',int(inside.sum()),int(inside0.sum()))
    dout=ndi.distance_transform_edt(~inside)*vox;din=ndi.distance_transform_edt(inside)*vox
    sdf=(dout-din+vox*1.0).astype(np.float32)   # Ausdehnung der Hülle um 1 Zelle zurückrechnen
    # Randband genau nachrechnen (Abstand zu dichten Oberflächenpunkten): glatte Fläche statt Stufen
    from scipy.spatial import cKDTree
    S2=dichte(P,I,vox*.45);tree=cKDTree(S2);band=np.argwhere(np.abs(sdf)<vox*2.2)
    pos=lo+band*vox;dd,_=tree.query(pos,workers=-1);sg=np.where(inside0[band[:,0],band[:,1],band[:,2]],-1.0,1.0)
    sdf[band[:,0],band[:,1],band[:,2]]=(sg*dd).astype(np.float32)
    return sdf,lo
def glaetten(sdf,s):return ndi.gaussian_filter(sdf,s) if s>0 else sdf
def zu_netz(sdf,lo,vox,level=0.0):
    from skimage.measure import marching_cubes
    v,f,nrm,_=marching_cubes(sdf,level,spacing=(vox,vox,vox))
    return v+lo,f,nrm

def loecher_fuellen(P,I,eps=1e-4,max_len=60):
    """Kleine Löcher (Scan-Lücken) schließen: Punkte verschweißen, offene Randschleifen mit Fächer um den Schwerpunkt füllen."""
    from bock import schweissen
    inv,Pw=schweissen(P,I,eps);T=inv[I];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);es=np.sort(e,1);u,cn=np.unique(es,axis=0,return_counts=True)
    ob=u[cn==1];nxt={}
    for a,b in ob:nxt.setdefault(a,[]).append(b);nxt.setdefault(b,[]).append(a)
    seen=set();new=[];Pn=[Pw];n=len(Pw);anz=0;gross=0
    for s in list(nxt):
        if s in seen:continue
        # Schleife verfolgen
        loop=[s];seen.add(s);cur=s;prev=-1
        while True:
            c=[x for x in nxt[cur] if x!=prev and x not in seen]
            if not c:break
            prev=cur;cur=c[0];loop.append(cur);seen.add(cur)
            if len(loop)>5000:break
        if len(loop)<3:continue
        if len(loop)>max_len and not (Pw[loop][:,1].mean()<1.5 and len(loop)<3000):gross+=1;continue   # unten (Bodenrand) auch große Löcher schließen
        cen=Pw[loop].mean(0);Pn.append(cen[None]);ci=n;n+=1
        for i in range(len(loop)):new.append([ci,loop[i],loop[(i+1)%len(loop)]])
        anz+=1
    Pw=np.vstack(Pn);T2=np.vstack([T,np.array(new)]) if new else T
    print('Löcher gefüllt:',anz,'zu groß:',gross)
    return Pw,T2

def zylinder(r,y0,y1,n=48):
    """Geschlossener Zylinder (Achse y) als Dreiecksnetz – Bodenverschluss unter der Rose (liegt unter der Haut)."""
    th=np.linspace(0,2*np.pi,n,endpoint=False);ring=np.column_stack([np.cos(th)*r,np.zeros(n),np.sin(th)*r])
    P=np.vstack([ring+[0,y0,0],ring+[0,y1,0],[[0,y0,0],[0,y1,0]]]);I=[]
    for i in range(n):
        j=(i+1)%n;I+= [[i,j,n+i],[j,n+j,n+i],[2*n,j,i],[2*n+1,n+i,n+j]]
    return P,np.array(I)
def volumen2(P,I,vox,k=4,rand=1.2):
    """Wie volumen(), aber robust gegen Löcher und lose Flächen: Hülle um k Zellen verdicken, Außenraum fluten, Außenraum um k Zellen zurückwachsen.
    Offene Flächen (z. B. Schädelreste) verschwinden dabei, Löcher bis ca. 2k Zellen werden glatt überbrückt."""
    lo=P.min(0)-rand;hi=P.max(0)+rand;shape=np.ceil((hi-lo)/vox).astype(int)+1
    S=dichte(P,I,vox*.6);ij=np.floor((S-lo)/vox).astype(int);shell=np.zeros(shape,bool);shell[ij[:,0],ij[:,1],ij[:,2]]=True
    st=ndi.generate_binary_structure(3,1)
    shk=ndi.binary_dilation(shell,st,iterations=k);lab,n=ndi.label(~shk);ext=lab==lab[0,0,0]
    ext=ndi.binary_dilation(ext,st,iterations=k)
    inside=~ext
    lab2,n2=ndi.label(inside);
    if n2>1:sz=ndi.sum(inside,lab2,range(1,n2+1));inside=lab2==(1+int(np.argmax(sz)))   # nur das größte Stück
    print('Volumen innen:',int(inside.sum()),'Teile:',n2,flush=True)
    dout=ndi.distance_transform_edt(~inside)*vox;din=ndi.distance_transform_edt(inside)*vox
    sdf=(dout-din+np.where(inside,vox*.5,-vox*.5)).astype(np.float32)
    from scipy.spatial import cKDTree
    S2=dichte(P,I,vox*.45);tree=cKDTree(S2);band=np.argwhere(np.abs(sdf)<vox*2.2)
    pos=lo+band*vox;dd,_=tree.query(pos,workers=-1);ok=dd<vox*2.5   # nur wo wirklich Fläche liegt (nicht über Löchern)
    b=band[ok];sg=np.where(inside[b[:,0],b[:,1],b[:,2]],-1.0,1.0)
    sdf[b[:,0],b[:,1],b[:,2]]=(sg*dd[ok]).astype(np.float32)
    return sdf,lo
