# Rotwild-Stufe → Spielnetze + Texturen + Datei TLH1. python3 -I export_rw.py <stufe> [nah_je_stange] [leicht_je_stange] [atlas_px]
# Liest arbeit/st_<stufe>R|L_sdf/_lo/_aeste.json. Schreibt arbeit/aus/rw_<stufe>.bin, _farbe.jpg, _normal.jpg.
# TLH1: Kopf 'TLH1', Anzahl Netze (4: R nah, L nah, R leicht, L leicht), Maßstab Ort (Einheiten je cm).
#   Je Netz: Punkte, Dreiecke, Rosenradius (cm), Anzahl Äste, Art (0 nah mit UV, 1 leicht mit Punktfarbe);
#   je Ast: Typ (0 Stange, 1 Augspross, 2 Eisspross, 3 Mittelspross, 4 Kronenende/Gabel), Ansatz J, Richtung d (Ansatz → Spitze), Länge L (entlang der Mittellinie), Richtung der Spitze dt, Spitze T;
#   Ort int16, Normale int8, [nah: UV uint16 | leicht: Farbe uint8×3], je Punkt 3 Byte (Ast, Gewicht, Abstand zur Mittellinie ·8/255 cm), Index uint16.
import sys,struct,time,json,os;sys.path.insert(0,'.')
from export import vereinfachen,glaetten_netz,uv_packen,texel_info,gradient,probe
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from bock import komponenten
from rw_lib import VOX
t0=time.time()
NAME=sys.argv[1];NAH=int(sys.argv[2]) if len(sys.argv)>2 else 12000;LEICHT=int(sys.argv[3]) if len(sys.argv)>3 else 2400;NPX=int(sys.argv[4]) if len(sys.argv)>4 else 1024
QS=200.0;RADS=8.0;GAIN=1.25
os.makedirs('arbeit/aus',exist_ok=True);AUS='arbeit/aus/rw_'+NAME
pal=np.load('arbeit/palette_cer.npy')
def sst(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def typen(A):
    st=np.array(A[0]['pfad']);sl=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(st,axis=0),axis=1))]);f=lambda a:sl[min(a['bei'],len(st)-1)]/sl[-1]
    T=[0]*len(A);an=sorted([n for n,a in enumerate(A) if n>0 and a['von']==0],key=lambda n:f(A[n]));frei=['aug','eis','mittel']
    for n in an:
        x=f(A[n])
        if frei and frei[0]=='aug' and x<.08:T[n]=1;frei.pop(0);continue
        if frei and frei[0]=='aug':frei.pop(0)
        if frei and frei[0]=='eis' and x<.2:T[n]=2;frei.pop(0);continue
        if frei and frei[0]=='eis':frei.pop(0)
        if frei and frei[0]=='mittel' and x<.55:T[n]=3;frei.pop(0);continue
        T[n]=4
    for n,a in enumerate(A):
        if n>0 and a['von']!=0:T[n]=4
    return T
def farbe_an(pos,F,lo,Fsm,tipb,tipd):
    """Farbe aus der cer-Palette: Abstand zur nächsten Spitze (hell gefegte Enden), Rillen dunkler (Krümmung aus geglättetem Feld)"""
    _,ix=tipb.query(pos);dist=tipd[ix];hb=np.clip(dist/4.0,0,9.999);i0=np.floor(hb).astype(int);fr=(hb-i0)[:,None];i1=np.minimum(i0+1,9)
    cx=probe(Fsm,lo,pos);sd=max(np.std(cx),1e-6);c01=.5+.5*np.tanh(cx/(1.1*sd))
    P15=pal[i0,0]*(1-fr)+pal[i1,0]*fr;P50=pal[i0,1]*(1-fr)+pal[i1,1]*fr;P88=pal[i0,2]*(1-fr)+pal[i1,2]*fr
    cc=np.where(c01[:,None]<.5,P15+(P50-P15)*(c01[:,None]*2),P50+(P88-P50)*(c01[:,None]*2-1))
    return cc
M=[]
for k in 'RL':
    F=np.load('arbeit/st_%s%s_sdf.npy'%(NAME,k));lo=np.load('arbeit/st_%s%s_lo.npy'%(NAME,k));A=json.load(open('arbeit/st_%s%s_aeste.json'%(NAME,k)))
    v,f,_,_=marching_cubes(F,0,spacing=(VOX,)*3);v=v+lo
    nk,lab=komponenten(len(v),f);big=np.argmax(np.bincount(lab[f[:,0]]));f=f[lab[f[:,0]]==big]
    Fsm=ndi.gaussian_filter(F,2.0)
    vn,fn=vereinfachen(v,f,NAH,F,lo);vl,fl=vereinfachen(v,f,LEICHT,F,lo)
    pts=[];rest=[]
    for a in A:
        p=np.array(a['pfad']);s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]);pts.append(p);rest.append(s[-1]-s)
    print(k,'Marching',len(f),'→ nah',len(fn),'leicht',len(fl),round(time.time()-t0,1),flush=True)
    M.append(dict(k=k,F=F,lo=lo,Fsm=Fsm,v=vn,f=fn,vl=vl,fl=fl,A=A,tipb=cKDTree(np.vstack(pts)),tipd=np.concatenate(rest)))
res,W,H=uv_packen([(glaetten_netz(m['v'],m['f']),m['f']) for m in M],NPX,4);print('Atlas',W,H,flush=True)
col=np.zeros((H,W,3),np.float32);nor=np.zeros((H,W,3),np.float32);gv=np.zeros((H,W),bool);rng=np.random.RandomState(7)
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
    Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])*r[:,None];Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])*r[:,None];T=Tt[tr];B=Bt[tr]
    T=T-Nn*np.einsum('ij,ij->i',T,Nn)[:,None];tn=np.linalg.norm(T,axis=1,keepdims=True);alt=np.cross(Nn,np.array([0,1.,0]));alt/=np.maximum(np.linalg.norm(alt,axis=1,keepdims=True),1e-9);T=np.where(tn<1e-9,alt,T/np.maximum(tn,1e-12))
    B2=np.cross(Nn,T);sg=np.sign(np.einsum('ij,ij->i',B2,B));B2*=sg[:,None];Nh=gradient(F,lo,pos)
    nts=np.stack([np.einsum('ij,ij->i',Nh,T),np.einsum('ij,ij->i',Nh,B2),np.einsum('ij,ij->i',Nh,Nn)],1);nor[ys,xs]=np.nan_to_num(nts*.5+.5,nan=.5)
    cc=farbe_an(pos,F,lo,m['Fsm'],m['tipb'],m['tipd'])
    nz=ndi.gaussian_filter(rng.randn(*[max(8,s//2) for s in F.shape]).astype(np.float32),4);nz/=nz.std();k_=ndi.map_coordinates(nz,((pos-lo)/VOX/2).T,order=1,mode='nearest')
    col[ys,xs]=np.clip(cc*(1+.08*k_[:,None])*GAIN,0,1);gv[ys,xs]=True
ind=ndi.distance_transform_edt(~gv,return_distances=False,return_indices=True);col=col[ind[0],ind[1]];nor=nor[ind[0],ind[1]]
from PIL import Image
CPX=NPX//2
Image.fromarray((col*255).astype(np.uint8)).resize((CPX,max(1,CPX*H//W)),Image.LANCZOS).save(AUS+'_farbe.jpg',quality=82)
Image.fromarray((np.clip(nor,0,1)*255).astype(np.uint8)).save(AUS+'_normal.jpg',quality=78)
def attribute(v,nv,A):
    paths=[np.array(a['pfad']) for a in A];allp=np.vstack(paths);owner=np.concatenate([np.full(len(p),i) for i,p in enumerate(paths)]);dd,ii=cKDTree(allp).query(v);seg=owner[ii];w=np.zeros(len(v))
    for i,a in enumerate(A):
        if i==0:continue
        mm=seg==i;J=np.array(a['J']);T=paths[i][-1];d=(T-J)/np.linalg.norm(T-J);rp=float(a.get('r_eltern',1.5))
        w[mm]=sst(rp*.8,rp*.8+2.5,(v[mm]-J)@d)
    seg=np.where((seg>0)&(w<=0),0,seg);rad=np.clip(dd,0,RADS)
    return np.column_stack([seg,np.round(w*255),np.round(rad/RADS*255)]).astype(np.uint8)
def aeste_blk(A,TY):
    rows=[]
    for n,a in enumerate(A):
        p=np.array(a['pfad']);J=np.array(a['J']) if n>0 else p[0];T=p[-1];d=T-J;d/=float(np.linalg.norm(d));L=float(np.linalg.norm(np.diff(p,axis=0),axis=1).sum());n3=max(2,len(p)//4);dt=p[-1]-p[-n3];dt/=np.linalg.norm(dt)
        rows.append(struct.pack('<I10f',TY[n],*J,*d,L,*dt)+struct.pack('<3f',*T))
    return b''.join(rows)
def rose(v):
    u=v[v[:,1]<1.0][:,[0,2]];return float(np.quantile(np.linalg.norm(u-u.mean(0),axis=1),.85))
def netz_blk(v,nv,idx,A,TY,uv=None,farbe=None):
    assert np.abs(v).max()*QS<32767 and len(v)<65536
    q=np.round(v*QS).astype(np.int16);n8=np.round(nv*127).astype(np.int8);at=attribute(v,nv,A)
    blk=struct.pack('<IIfII',len(v),len(idx),rose(v),len(A),0 if uv is not None else 1)+aeste_blk(A,TY)+q.tobytes()+n8.tobytes()
    if len(blk)%2:blk+=b'\0'
    blk+=(np.round(np.clip(uv,0,1)*65535).astype(np.uint16).tobytes() if uv is not None else np.round(np.clip(farbe,0,1)*255).astype(np.uint8).tobytes())
    blk+=at.tobytes()
    if len(blk)%2:blk+=b'\0'
    return blk+idx.astype(np.uint16).tobytes()
dat=b'';info=[]
for m,(vm,idx,uvs) in zip(M,res):
    v=m['v'][vm];TY=typen(m['A']);dat+=netz_blk(v,gradient(m['F'],m['lo'],v),idx,m['A'],TY,uv=uvs);info.append((m['k'],'nah',len(idx),len(v),TY))
for m in M:
    v=m['vl'];TY=typen(m['A']);cc=np.clip(farbe_an(v,m['F'],m['lo'],m['Fsm'],m['tipb'],m['tipd'])*GAIN,0,1)
    dat+=netz_blk(v,gradient(m['F'],m['lo'],v),m['fl'],m['A'],TY,farbe=cc);info.append((m['k'],'leicht',len(m['fl']),len(v)))
open(AUS+'.bin','wb').write(struct.pack('<4sIf',b'TLH1',4,QS)+dat)
print('Dateien',{e:os.path.getsize(AUS+e) for e in ('.bin','_farbe.jpg','_normal.jpg')},info,round(time.time()-t0,1))
