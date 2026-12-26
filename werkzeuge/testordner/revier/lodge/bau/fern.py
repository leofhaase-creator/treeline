# Einfache Fernansicht der Jagdlodge: python3 ../../werkzeuge/testordner/revier/lodge/bau/fern.py (im Ordner models/lodge/, braucht numpy, pillow, fast-simplification)
# Nimmt aus daten/haus.bin nur, was man von außen sieht (Stufen 1–3 und die Fenster), rechnet die Formen klein und mischt die Farben der Texturen in die Eckpunkte.
# Ergebnis daten/fern.bin: Kopf (Uint32 Länge, JSON), dann je Teil Lage Float32, Farbe Uint8 x4, Index Uint16; nach Baustufen sortiert.
import json,struct,numpy as np,fast_simplification as fs
from PIL import Image
H=json.load(open('daten/haus.json'));B=open('daten/haus.bin','rb').read()
TEX={'stamm':'stamm','eiche':'eiche','dielen':'dielen','fels':'fels','putz':'putz','hirn':'hirn','erde':'erde'};F={'eisen':(.14,.14,.16)}
farbe={}
for k,f in TEX.items():
    a=np.asarray(Image.open('daten/'+f+'.jpg').convert('RGB'),float)/255;farbe[k]=(a**2.2).mean((0,1))
def innen(c):
    x,y,z=c.T
    hoehe=np.where(np.abs(x)<7.2,12.4-np.abs(x)*.78,6.1-np.abs(z)*.55)      # grob unter dem Dach
    raum=((np.abs(x)<7.2)&(np.abs(z)<5.62))|((x<-7)&(x>-15.12)&(z>-4.12)&(z<3.72))|((x>7)&(x<14.52)&(z>-4.52)&(z<4.72))
    return raum&(y>.62)&(y<hoehe-.55)
out=[]
for stufe in range(3):
    P=[];I=[];C=[];n=0
    for p in H['parts']:
        a,b=(p['st'][stufe-1] if stufe else 0),p['st'][stufe]
        if b<=a or p['k'] not in {**TEX,**F}:continue
        V=np.frombuffer(B,'<u2',p['nv']*3,p['p']).reshape(-1,3)/65535*np.array(p['ex'])+np.array(p['lo'])
        ix=np.frombuffer(B,'<u4' if p['w']==4 else '<u2',p['ni'],p['i'])[a:b].reshape(-1,3).astype(np.int64)
        T=np.frombuffer(B,'u1',p['nv']*3,p['t']).reshape(-1,3)/255*p['ts'];L=np.frombuffer(B,'u1',p['nv']*4,p['b']).reshape(-1,4)[:,:3].mean(1)/255
        ix=ix[~innen(V[ix].mean(1))]
        if stufe==0:ix=ix[~((V[ix].mean(1)[:,1]>.66)&(np.abs(V[ix].mean(1)[:,0])<7)&(V[ix].mean(1)[:,2]<5.5))]
        u,j=np.unique(ix,return_inverse=True)
        P.append(V[u]);I.append(j.reshape(-1,3)+n);n+=len(u)
        col=(farbe[p['k']] if p['k'] in farbe else np.array(F[p['k']]))*T[u];C.append(np.clip(col*np.clip(.45+L[u]**2*1.6,.45,1.15)[:,None],0,1))
    P=np.vstack(P);I=np.vstack(I);C=np.vstack(C)
    # doppelte Ecken an den Nähten zusammenlegen, damit das Verkleinern greift
    k=np.round(P/.03).astype(np.int64);_,erst,um=np.unique(k,axis=0,return_index=True,return_inverse=True);um=um.ravel();Q=P[erst];I=um[I];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
    if stufe==2:
        # Das Dach besteht aus vielen einzelnen Schindeln, das Verkleinern reißt Löcher. Deshalb: höchste Dachpunkte in ein Raster (0,1 m), daraus eine geschlossene Fläche mit 0,4-m-Feldern
        r=.1;x0,z0=Q[:,0].min()-r,Q[:,2].min()-r;nx,nz=int((Q[:,0].max()-x0)/r)+2,int((Q[:,2].max()-z0)/r)+2;Y=np.full((nx,nz),-1.)
        T3=Q[I];oben=np.abs(np.cross(T3[:,1]-T3[:,0],T3[:,2]-T3[:,0])[:,1])>1e-5
        for t3 in T3[oben]:
            w=np.linalg.norm(t3-t3.mean(0),axis=1).max();m=max(2,int(w/r*2)+1);uv=np.array([(i/m,j/m) for i in range(m+1) for j in range(m+1-i)])
            pt=t3[0]+uv[:,:1]*(t3[1]-t3[0])+uv[:,1:]*(t3[2]-t3[0]);np.maximum.at(Y,(((pt[:,0]-x0)/r).astype(int),((pt[:,2]-z0)/r).astype(int)),pt[:,1])
        s=4;ax,az=np.arange(0,nx,s),np.arange(0,nz,s);H2=np.full((len(ax)+1,len(az)+1),-1.);
        for i in range(len(ax)+1):
            for j in range(len(az)+1):
                a=Y[max(0,i*s-2):i*s+2,max(0,j*s-2):j*s+2];a=a[a>0]
                if a.size:H2[i,j]=np.median(a)
        nr=np.full(H2.shape,-1);q=[];t=[]
        for i,j in np.argwhere(H2>0):nr[i,j]=len(q);q.append((x0+i*s*r,H2[i,j],z0+j*s*r))
        for i in range(len(ax)):
            for j in range(len(az)):
                e=[nr[i,j],nr[i+1,j],nr[i+1,j+1],nr[i,j+1]]
                if min(e)>=0:t+=[(e[0],e[2],e[1]),(e[0],e[3],e[2])]
        q=np.array(q);t=np.array(t)
    else:q,t=fs.simplify(Q.astype(np.float32),I.astype(np.int32),target_count=[1200,4200][stufe],agg=6)
    from numpy.linalg import norm
    fc=[]
    for i in range(0,len(q),256):
        d=((q[i:i+256,None,:]-P[None,::7,:])**2).sum(2);nn=np.argsort(d,1)[:,:12];fc.append(C[::7][nn].mean(1))
    fc=np.vstack(fc)**(1/2.2);print('Stufe',stufe+1,len(I),'->',len(t),'Ecken',len(q),fc.mean(0).round(2))
    out.append((q,(np.clip(fc,0,1)*255).astype('u1'),t.astype('<u2'),stufe+1,'fest'))
g=[p for p in H['parts'] if p['k']=='glas'][0];V=np.frombuffer(B,'<u2',g['nv']*3,g['p']).reshape(-1,3)/65535*np.array(g['ex'])+np.array(g['lo']);ix=np.frombuffer(B,'<u4' if g['w']==4 else '<u2',g['ni'],g['i']).reshape(-1,3)
out.append((V.astype('f4'),np.full((len(V),3),90,'u1'),ix.astype('<u2'),2,'glas'))
kopf=[];roh=b''
for q,c,t,s,k in out:
    e={'nv':len(q),'ni':t.size,'stufe':s,'k':k};e['p']=len(roh);roh+=q.astype('<f4').tobytes();e['c']=len(roh);roh+=np.hstack([c,np.full((len(c),1),255,'u1')]).tobytes();e['i']=len(roh);roh+=t.tobytes();roh+=b'\0'*(-len(roh)%4);kopf.append(e)
j=json.dumps(kopf).encode();j+=b' '*(-len(j)%4);open('daten/fern.bin','wb').write(struct.pack('<I',len(j))+j+roh);print(len(roh))
