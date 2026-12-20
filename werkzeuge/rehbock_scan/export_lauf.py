import sys,struct,time,json;sys.path.insert(0,'.')
from export import *
t0=time.time()
QUELLE=sys.argv[1] if len(sys.argv)>1 else 'cap'          # Dateiname-Präfix der hochauflösenden Stangen (…R / …L)
AUS=sys.argv[2] if len(sys.argv)>2 else 'arbeit/rehbock_scan'
ZIEL=int(sys.argv[3]) if len(sys.argv)>3 else 7000
GAIN=float(sys.argv[4]) if len(sys.argv)>4 else 1.3
pal=np.load('arbeit/palette_normand.npy')
M=[]
for k in 'RL':
    v,f,F,lo=lade(QUELLE+k);Fsm=ndi.gaussian_filter(F,6)
    v2,f2=vereinfachen(v,f,ZIEL,F,lo);print(k,'vereinfacht',len(v),len(f),'→',len(v2),len(f2),time.time()-t0,flush=True)
    M.append(dict(k=k,F=F,lo=lo,Fsm=Fsm,v=v2,f=f2))
res,W,H=uv_packen([(glaetten_netz(m['v'],m['f']),m['f']) for m in M],1024,5);print('Atlas',W,H,time.time()-t0,flush=True)
col=np.zeros((H,W,3),np.float32);nor=np.zeros((H,W,3),np.float32);gv=np.zeros((H,W),bool)
rng=np.random.RandomState(7)
for m,(vm,idx,uvs) in zip(M,res):
    v=m['v'][vm];F=m['F'];lo=m['lo'];idx=idx.astype(np.int64)
    nv=gradient(F,lo,v)                      # Vertexnormalen aus dem Feld
    # Orientierung der UV prüfen (soll mit der Fläche gleichlaufen)
    ID,_,_=texel_info(uvs,idx,W,H)
    ys,xs=np.nonzero(ID>=0);tr=ID[ys,xs]
    P0=v[idx[tr,0]];P1=v[idx[tr,1]];P2=v[idx[tr,2]]
    U=uvs[idx[tr]]*np.array([W,H]);x=xs+.5;y=ys+.5
    # baryzentrisch
    a=U[:,0];b=U[:,1];c=U[:,2];den=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);den=np.where(np.abs(den)<1e-9,1e-9,den)
    l1=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/den;l2=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/den;l3=1-l1-l2;l1=np.clip(l1,-.5,1.5);l2=np.clip(l2,-.5,1.5);l3=np.clip(l3,-.5,1.5)
    pos=l1[:,None]*P0+l2[:,None]*P1+l3[:,None]*P2
    Nn=l1[:,None]*nv[idx[tr,0]]+l2[:,None]*nv[idx[tr,1]]+l3[:,None]*nv[idx[tr,2]];Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
    # Tangenten je Dreieck (UV in 0..1, v nach unten)
    uvn=uvs[idx];e1=v[idx[:,1]]-v[idx[:,0]];e2=v[idx[:,2]]-v[idx[:,0]];d1=uvn[:,1]-uvn[:,0];d2=uvn[:,2]-uvn[:,0]
    r=1/np.where(np.abs(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1])<1e-12,1e-12,(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]))
    Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])*r[:,None];Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])*r[:,None]
    Gn=np.cross(e1,e2);sgn=np.sign(np.einsum('ij,ij->i',np.cross(Tt,Bt),Gn));ar=np.linalg.norm(Gn,axis=1);print(m['k'],'UV-Orientierung (+1 gleich), flächengewichtet:',(sgn*ar).sum()/ar.sum(),'Anteil negativ',(sgn<0).mean(),flush=True)
    T=Tt[tr];B=Bt[tr]
    T=T-Nn*np.einsum('ij,ij->i',T,Nn)[:,None];tn=np.linalg.norm(T,axis=1,keepdims=True);alt=np.cross(Nn,np.array([0,1.,0]));alt/=np.maximum(np.linalg.norm(alt,axis=1,keepdims=True),1e-9);T=np.where(tn<1e-9,alt,T/np.maximum(tn,1e-12))
    B2=np.cross(Nn,T);sg=np.sign(np.einsum('ij,ij->i',B2,B));B2*=sg[:,None]
    Nh=gradient(F,lo,pos)                    # feines Gelände aus dem Hochnetz
    nts=np.stack([np.einsum('ij,ij->i',Nh,T),np.einsum('ij,ij->i',Nh,B2),np.einsum('ij,ij->i',Nh,Nn)],1)
    nor[ys,xs]=np.nan_to_num(nts*.5+.5,nan=.5)
    # Farbe
    cx=probe(m['Fsm'],lo,pos);sd=np.std(cx);c01=.5+.5*np.tanh(cx/(1.1*sd))
    yh=pos[:,1]/m['v'][:,1].max();hb=np.clip(yh,0,.9999)*(len(pal)-1);i0=np.floor(hb).astype(int);fr=(hb-i0)[:,None]
    P15=pal[i0,0]*(1-fr)+pal[np.minimum(i0+1,len(pal)-1),0]*fr;P88=pal[i0,2]*(1-fr)+pal[np.minimum(i0+1,len(pal)-1),2]*fr
    cc=P15*(1-c01[:,None])+P88*c01[:,None]
    # sanfte Schwankung (Grobmuster), 3D-Rauschen aus gefilterten Zufallsfeldern
    nz=ndi.gaussian_filter(rng.randn(*m['F'].shape).astype(np.float32),10);nz/=nz.std();k_=probe(nz,lo,pos)
    cc=cc*(1+.10*k_[:,None])*GAIN
    col[ys,xs]=np.clip(cc,0,1);gv[ys,xs]=True
# Ränder auffüllen (Nahtschutz)
ind=ndi.distance_transform_edt(~gv,return_distances=False,return_indices=True)
col=col[ind[0],ind[1]];nor=nor[ind[0],ind[1]]
Image.fromarray((col*255).astype(np.uint8)).save(AUS+'_farbe.jpg',quality=88)
Image.fromarray((np.clip(nor,0,1)*255).astype(np.uint8)).save(AUS+'_normal.jpg',quality=92)
# Binärdatei TLR1
out=struct.pack('<4sII',b'TLR1',len(M),0);dat=b''
for m,(vm,idx,uvs) in zip(M,res):
    v=m['v'][vm];nv=gradient(m['F'],m['lo'],v)
    q=np.round(v*300).astype(np.int16);n8=np.round(nv*127).astype(np.int8);u16=np.round(np.clip(uvs,0,1)*65535).astype(np.uint16);ix=idx.astype(np.uint16)
    rose=float(np.linalg.norm(v[v[:,1]<.12][:,[0,2]],axis=1).max())
    blk=struct.pack('<IIf',len(v),len(idx),rose)+q.tobytes()+n8.tobytes()
    if len(blk)%2:blk+=b'\0'
    blk+=u16.tobytes()+ix.tobytes();dat+=blk
open(AUS+'.bin','wb').write(out+dat)
import os;print('Dateien:',{e:os.path.getsize(AUS+e) for e in ('.bin','_farbe.jpg','_normal.jpg')},'Dreiecke',[len(r[1]) for r in res],time.time()-t0)
