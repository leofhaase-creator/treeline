import numpy as np,json
m=json.load(open('meta.json'));f=open('scene.raw','rb');nv,nt,nl=np.fromfile(f,np.int32,3);f.seek(12+nl*20);v=np.fromfile(f,np.float32,nv*9).reshape(-1,9);ix=np.fromfile(f,np.uint32,nt*3);L=np.fromfile('light.raw',np.float32).reshape(-1,4)
SF=np.fromfile('stufe.raw',np.uint8)
uv=np.fromfile('uv.raw',np.float32).reshape(-1,5)
k=np.concatenate([np.round(v[:,:3]*300),np.round(v[:,3:6]*6)],1).astype(np.int32);h=(k*np.array([73856093,19349663,83492791,15485863,32452843,49979687])).sum(1)
_,inv,ct=np.unique(h,return_inverse=True,return_counts=True);L=np.stack([np.bincount(inv,L[:,c])/ct for c in range(4)],1)[inv]
out=[];off=0
def put(a):
    global off
    b=a.tobytes();b+=b'\0'*(-len(b)%4);out.append(b);o=off;off+=len(b);return o
teile=[]
# Raum je Dreieck: 0 außen, 1 Halle, 2 Flügel (Grenzen wie in fern.py; Dach und Dachbalken zählen zur Außenseite). Jeder Raum wird ein eigener Teil, damit das Spiel von draußen nur die Außenseite zeichnet
c=v[ix.reshape(-1,3),:3].mean(1);ax=np.abs(c[:,0]);az=np.abs(c[:,2]);RA=np.zeros(len(c),int)
RA[(ax<7.02)&(az<5.52)&(c[:,1]>.66)&(c[:,1]<11.7-ax*.78)]=1
RA[(((c[:,0]<-7)&(c[:,0]>-15.02)&(c[:,2]>-4.02)&(c[:,2]<3.62))|((c[:,0]>7)&(c[:,0]<14.42)&(c[:,2]>-4.42)&(c[:,2]<4.62)))&(c[:,1]>.66)&(c[:,1]<5.4-az*.55)]=2
# Kleine Teile nicht aufteilen, sonst steigen im Haus die Zeichenaufrufe: Flügel unter 8000 Dreiecken zur Halle, Innenteile unter 3000 zur Außenseite
for q in m['parts']:
    A=RA[q['i0']//3:(q['i0']+q['ni'])//3]
    if 0<(A==2).sum()<8000:A[A==2]=1
    if (A==0).any() and 0<(A==1).sum()<3000:A[A==1]=0
for q,raum in [(q,r) for q in m['parts'] for r in (0,1,2)]:
    a,b=q['i0']//3,(q['i0']+q['ni'])//3;w=(RA[a:b]==raum) if q['k'] not in('glas','gras') else np.full(b-a,raum==0)
    if not w.any():continue
    tri=ix[q['i0']:q['i0']+q['ni']].reshape(-1,3)[w];sf=SF[a:b][w];od=np.argsort(sf,kind='stable');tri=tri[od];sf=sf[od];st=0   # nach Baustufe sortiert
    while st<len(tri):
        e=min(len(tri),st+130000)
        while True:
            uq,iv=np.unique(tri[st:e],return_inverse=True)
            if len(uq)<=65500:break
            e=st+int((e-st)*.85)
        P=v[uq,:3];lo=P.min(0);ex=np.maximum(P.max(0)-lo,1e-3);o=dict(k=q['k'],r=raum,nv=len(uq),ni=(e-st)*3,lo=[round(float(x),5) for x in lo],ex=[round(float(x),5) for x in ex],w=2)
        o['p']=put(np.round((P-lo)/ex*65535).astype(np.uint16));o['n']=put(np.round(np.clip(v[uq,3:6],-1,1)*127).astype(np.int8))
        U=uv[uq,:2].copy();U-=np.floor(U.min(0));o['us']=float(max(1,U.max()));o['u']=put(np.round(U/o['us']*65535).astype(np.uint16))
        t=uv[uq,2:5];o['ts']=float(max(1,t.max()));o['t']=put(np.round(t/o['ts']*255).astype(np.uint8));l=L[uq]
        bb=np.concatenate([np.sqrt(np.clip(l[:,:3]/2.2,0,1)),np.sqrt(np.clip(l[:,3:]/5,0,1))],1);o['b']=put(np.round(bb*255).astype(np.uint8));o['i']=put(iv.reshape(-1).astype(np.uint16));o['st']=[int((sf[st:e]<=n).sum())*3 for n in(1,2,3,4)];teile.append(o);st=e   # st = Ende jeder Baustufe im Index
m['parts']=teile
open('site/haus.bin','wb').write(b''.join(out));m['size']=off;json.dump(m,open('site/haus.json','w'));print('haus.bin',off/1e6,'MB')
l=L;print('Tag pct',np.percentile(l[:,:3].mean(1),[5,25,50,75,95]),'Lampe',np.percentile(l[:,3],[5,25,50,75,95,99.5]))
