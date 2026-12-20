# Stufe → Spielnetz + Texturen + Datei TLR2 (wie TLR1, dazu je Stange die Äste und je Punkt: Ast-Nummer, Gewicht, Radius für die Umformung im Browser).
# Aufruf: python3 -I stufen_export.py <name> <ziel_dreiecke_je_stange> <normal_px> <farbe_px>   (liest arbeit/<name>R|L_sdf/_lo/_aeste.json)
import sys,struct,time,json;sys.path.insert(0,'.')
from export import *
from skimage.measure import marching_cubes
t0=time.time()
NAME=sys.argv[1];ZIEL=int(sys.argv[2]);NPX=int(sys.argv[3]);CPX=int(sys.argv[4]);GAIN=1.3
AUS='arbeit/rb_'+NAME
pal=np.load('arbeit/palette_normand.npy')
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
M=[]
for k in 'RL':
    F=np.load('arbeit/%s%s_sdf.npy'%(NAME,k));lo=np.load('arbeit/%s%s_lo.npy'%(NAME,k));A=json.load(open('arbeit/%s%s_aeste.json'%(NAME,k)))
    v,f,_,_=marching_cubes(F,0,spacing=(VOX,)*3);v=v+lo
    # nur das größte zusammenhängende Stück
    from bock import komponenten
    nk,lab=komponenten(len(v),f);big=np.argmax(np.bincount(lab[f[:,0]]));f=f[lab[f[:,0]]==big]
    Fsm=ndi.gaussian_filter(F,6)
    v2,f2=vereinfachen(v,f,ZIEL,F,lo);print(k,'vereinfacht',len(f),'→',len(f2),round(time.time()-t0,1),flush=True)
    M.append(dict(k=k,F=F,lo=lo,Fsm=Fsm,v=v2,f=f2,A=A))
res,W,H=uv_packen([(glaetten_netz(m['v'],m['f']),m['f']) for m in M],NPX,4);print('Atlas',W,H,flush=True)
col=np.zeros((H,W,3),np.float32);nor=np.zeros((H,W,3),np.float32);gv=np.zeros((H,W),bool)
rng=np.random.RandomState(7)
ymax=max(float(m['v'][:,1].max()) for m in M)
for m,(vm,idx,uvs) in zip(M,res):
    v=m['v'][vm];F=m['F'];lo=m['lo'];idx=idx.astype(np.int64);nv=gradient(F,lo,v)
    ID,_,_=texel_info(uvs,idx,W,H);ys,xs=np.nonzero(ID>=0);tr=ID[ys,xs]
    P0=v[idx[tr,0]];P1=v[idx[tr,1]];P2=v[idx[tr,2]];U=uvs[idx[tr]]*np.array([W,H]);x=xs+.5;y=ys+.5
    a=U[:,0];b=U[:,1];c=U[:,2];den=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);den=np.where(np.abs(den)<1e-9,1e-9,den)
    l1=((b[:,1]-c[:,1])*(x-c[:,0])+(c[:,0]-b[:,0])*(y-c[:,1]))/den;l2=((c[:,1]-a[:,1])*(x-c[:,0])+(a[:,0]-c[:,0])*(y-c[:,1]))/den;l3=1-l1-l2;l1=np.clip(l1,-.5,1.5);l2=np.clip(l2,-.5,1.5);l3=np.clip(l3,-.5,1.5)
    pos=l1[:,None]*P0+l2[:,None]*P1+l3[:,None]*P2
    Nn=l1[:,None]*nv[idx[tr,0]]+l2[:,None]*nv[idx[tr,1]]+l3[:,None]*nv[idx[tr,2]];Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
    uvn=uvs[idx];e1=v[idx[:,1]]-v[idx[:,0]];e2=v[idx[:,2]]-v[idx[:,0]];d1=uvn[:,1]-uvn[:,0];d2=uvn[:,2]-uvn[:,0]
    r=1/np.where(np.abs(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1])<1e-12,1e-12,(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1]))
    Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])*r[:,None];Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])*r[:,None]
    T=Tt[tr];B=Bt[tr]
    T=T-Nn*np.einsum('ij,ij->i',T,Nn)[:,None];tn=np.linalg.norm(T,axis=1,keepdims=True);alt=np.cross(Nn,np.array([0,1.,0]));alt/=np.maximum(np.linalg.norm(alt,axis=1,keepdims=True),1e-9);T=np.where(tn<1e-9,alt,T/np.maximum(tn,1e-12))
    B2=np.cross(Nn,T);sg=np.sign(np.einsum('ij,ij->i',B2,B));B2*=sg[:,None]
    Nh=gradient(F,lo,pos)
    nts=np.stack([np.einsum('ij,ij->i',Nh,T),np.einsum('ij,ij->i',Nh,B2),np.einsum('ij,ij->i',Nh,Nn)],1)
    nor[ys,xs]=np.nan_to_num(nts*.5+.5,nan=.5)
    cx=probe(m['Fsm'],lo,pos);sd=np.std(cx);c01=.5+.5*np.tanh(cx/(1.1*sd))
    yh=pos[:,1]/ymax;hb=np.clip(yh,0,.9999)*(len(pal)-1);i0=np.floor(hb).astype(int);fr=(hb-i0)[:,None]
    P15=pal[i0,0]*(1-fr)+pal[np.minimum(i0+1,len(pal)-1),0]*fr;P88=pal[i0,2]*(1-fr)+pal[np.minimum(i0+1,len(pal)-1),2]*fr
    cc=P15*(1-c01[:,None])+P88*c01[:,None]
    nz=ndi.gaussian_filter(rng.randn(*[max(8,s//2) for s in F.shape]).astype(np.float32),5);nz/=nz.std();k_=ndi.map_coordinates(nz,((pos-lo)/VOX/2).T,order=1,mode='nearest')
    cc=cc*(1+.10*k_[:,None])*GAIN
    col[ys,xs]=np.clip(cc,0,1);gv[ys,xs]=True
ind=ndi.distance_transform_edt(~gv,return_distances=False,return_indices=True)
col=col[ind[0],ind[1]];nor=nor[ind[0],ind[1]]
from PIL import Image
im=Image.fromarray((col*255).astype(np.uint8))
if CPX!=W:im=im.resize((CPX,CPX*H//W),Image.LANCZOS)
im.save(AUS+'_farbe.jpg',quality=85)
Image.fromarray((np.clip(nor,0,1)*255).astype(np.uint8)).save(AUS+'_normal.jpg',quality=82)
# Datei TLR2
TYP={'stange':0,'vorn':1,'hinten':2,'gabel':3}
out=struct.pack('<4sII',b'TLR2',len(M),0);dat=b''
for m,(vm,idx,uvs) in zip(M,res):
    v=m['v'][vm];nv=gradient(m['F'],m['lo'],v);A=m['A']
    # Äste: Ansatz J, Richtung d (Sehne Ansatz→Spitze), Länge L (entlang d), Spitze T, Richtung der Spitze dt
    rows=[];paths=[]
    for a in A:
        p=np.array(a['pfad']);J=np.array(a['J']) if a['typ']!='stange' else p[0];T=p[-1];d=T-J;L=float(np.linalg.norm(d));d/=L
        n3=max(2,len(p)//4);dt=p[-1]-p[-n3];dt/=np.linalg.norm(dt)
        rows.append(struct.pack('<I10f',TYP[a['typ']],*J,*d,L,*dt)+struct.pack('<3f',*T));paths.append(p)
    # Punkt → Ast: nächster Pfadpunkt; Gewicht: 0 am Ansatz (bis Elternradius), 1 ab Elternradius + 1 cm
    from scipy.spatial import cKDTree
    allp=np.vstack(paths);owner=np.concatenate([np.full(len(p),i) for i,p in enumerate(paths)]);dd,ii=cKDTree(allp).query(v);seg=owner[ii]
    w=np.zeros(len(v))
    for i,a in enumerate(A):
        if i==0:continue
        mm=seg==i;J=np.array(a['J']);T=np.array(paths[i][-1]);d=(T-J)/np.linalg.norm(T-J);rp=float(a.get('r_eltern',.6))
        s=(v[mm]-J)@d;w[mm]=sst(rp*.8,rp*.8+1.0,s)
    seg=np.where((seg>0)&(w<=0),0,seg)
    rad=np.clip(-probe(m['F'],m['lo'],v-nv*0.0)*0+dd,0,2.5)   # Abstand zur Mittellinie ≈ Radius
    u=v[v[:,1]<.35][:,[0,2]];rose=float(np.quantile(np.linalg.norm(u-u.mean(0),axis=1),.85))   # robuster Rosenradius (nicht der weiteste Perlen-Zacken)
    q=np.round(v*300).astype(np.int16);n8=np.round(nv*127).astype(np.int8);u16=np.round(np.clip(uvs,0,1)*65535).astype(np.uint16);ix=idx.astype(np.uint16)
    at=np.column_stack([seg,np.round(w*255),np.round(rad/2.5*255)]).astype(np.uint8)
    blk=struct.pack('<IIfI',len(v),len(idx),rose,len(A))+b''.join(rows)+q.tobytes()+n8.tobytes()
    if len(blk)%2:blk+=b'\0'
    blk+=u16.tobytes()+at.tobytes()
    if len(blk)%2:blk+=b'\0'
    blk+=ix.tobytes();dat+=blk
open(AUS+'.bin','wb').write(out+dat)
import os;print('Dateien:',{e:os.path.getsize(AUS+e) for e in ('.bin','_farbe.jpg','_normal.jpg')},'Dreiecke',[len(r[1]) for r in res],round(time.time()-t0,1))
