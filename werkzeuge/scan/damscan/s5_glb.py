# Schritt 5: Scan-Hirsch als GLB: Körper, Original-Schaufeln (L, R), Augen getrennt; Rahmen der Stangen in extras
import numpy as np,sys,json,struct,trimesh
from scipy.ndimage import map_coordinates
src,dst=sys.argv[1],sys.argv[2]
b=open(src,'rb').read();jl=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+jl]);B0=20+jl;bl=struct.unpack('<I',b[B0:B0+4])[0];BIN=b[B0+8:B0+8+bl]
CT={5126:np.float32,5125:np.uint32,5123:np.uint16};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
  a=J['accessors'][i];bv=J['bufferViews'][a['bufferView']];dt=CT[a['componentType']];n=NC[a['type']];st=bv.get('byteStride',0)
  off=bv.get('byteOffset',0)+a.get('byteOffset',0);isz=np.dtype(dt).itemsize*n
  if st and st!=isz:
    raw=np.frombuffer(BIN,np.uint8,a['count']*st,off).reshape(a['count'],st)[:,:isz].copy();return raw.view(dt).reshape(a['count'],n)
  return np.frombuffer(BIN,dt,a['count']*n,off).reshape(a['count'],n).copy()
def img(i):bv=J['bufferViews'][J['images'][i]['bufferView']];return BIN[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
s=trimesh.load(src)
def welt(node,mesh):
  T,_=s.graph[node];p=J['meshes'][mesh]['primitives'][0];A=p['attributes']
  P=acc(A['POSITION']);N=acc(A['NORMAL']);UV=acc(A['TEXCOORD_0']);I=acc(p['indices']).ravel().reshape(-1,3)
  P=(np.c_[P,np.ones(len(P))]@T.T)[:,:3];R=T[:3,:3];Nn=N@R.T;Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
  return P.astype(np.float32),Nn.astype(np.float32),UV.astype(np.float32),I.astype(np.uint32)
P,N,UV,I=welt('Object_4',0)
RA=json.load(open('out/rahmen.json'))
# Dreiecke den Stangen zuordnen (Schwerpunkt im Feld der freigestellten Stange)
cen=P[I].mean(1)*100
_m=trimesh.Trimesh(P,I,process=False);komp=trimesh.graph.connected_component_labels(_m.face_adjacency,node_count=len(I))
# je Dreieck ein Punkt knapp im Innern (Seite mit negativem Abstand), dort das Voxel-Teil nachsehen:
# Stange (eines der 2 größten Rest-Teile), sonst Kopf/Ohr -> Körper; am Fuß zählt das Feld der freigestellten Stange
FD=np.load('out/feld2.npz');SDg=FD['SD'];Hg=float(FD['H']);log=FD['lo'];TL=np.load('out/teile.npz');labv=TL['lab'];ov=TL['o']
fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
def vox(q):i=np.clip(np.round((q-log)/Hg).astype(int),0,np.array(SDg.shape)-1);return tuple(i.T)
best=np.zeros(len(I),int);
for eps in (0.12,0.25,0.4):
  for sg in (1,-1):
    q=cen-sg*eps*fn;ii=vox(q);ins=SDg[ii]<0;L_=labv[ii]
    for k,st in enumerate(RA['stangen']):
      z=np.load('out/stange_%s.npz'%st['seite']);fz=map_coordinates(z['f'],((q-z['lo'])/float(z['H'])).T,order=1,cval=1.)
      hit=ins&((L_==ov[k])|(fz<-0.02))&(best==0)
      best[hit]=1 if st['seite']=='L' else 2
    best[ins&(best==0)&(L_!=ov[0])&(L_!=ov[1])]=-1   # sicher Körper (Kopf, Ohr …)
# dünne Stellen ohne Treffer: Mehrheit des zusammenhängenden Netz-Teils
for c in np.unique(komp[best==0]):
  sel=komp==c;cnt=[(best[sel]==1).sum(),(best[sel]==2).sum(),(best[sel]==-1).sum()]
  w=int(np.argmax(cnt))
  if w<2 and cnt[w]>0:best[sel&(best==0)]=w+1
lab=np.maximum(best,0)
print('Dreiecke Körper/L/R',np.bincount(lab,minlength=3))
meshes=[];nodes=[];bufs=bytearray();views=[];accs=[]
def add(arr,target=None,mm=False):
  global bufs
  while len(bufs)%4:bufs+=b'\0'
  off=len(bufs);bufs+=arr.tobytes();v={'buffer':0,'byteOffset':off,'byteLength':arr.nbytes}
  if target:v['target']=target
  views.append(v);a={'bufferView':len(views)-1,'componentType':{np.float32:5126,np.uint32:5125}[arr.dtype.type],'count':len(arr),'type':{1:'SCALAR',2:'VEC2',3:'VEC3'}[arr.shape[1] if arr.ndim>1 else 1]}
  if mm:a['min']=arr.min(0).tolist();a['max']=arr.max(0).tolist()
  accs.append(a);return len(accs)-1
def teil(name,P,N,UV,I,mat):
  used=np.unique(I);re=-np.ones(len(P),int);re[used]=np.arange(len(used))
  prim={'attributes':{'POSITION':add(P[used],34962,True),'NORMAL':add(N[used],34962)},'indices':add(re[I].astype(np.uint32).ravel(),34963),'material':mat}
  if UV is not None:prim['attributes']['TEXCOORD_0']=add(UV[used],34962)
  meshes.append({'name':name,'primitives':[prim]});nodes.append({'name':name,'mesh':len(meshes)-1})
teil('koerper',P,N,UV,I[lab==0],0)
teil('schaufel_L',P,N,UV,I[lab==1],0)
teil('schaufel_R',P,N,UV,I[lab==2],0)
for nm,me,lb in (('Object_6',1,'auge_L'),('Object_8',2,'auge_R')):
  p,n,uv,ii=welt(nm,me);teil(lb,p,n,None,ii,1)
imgs=[];
for i in range(2):
  data=img(i)
  while len(bufs)%4:bufs+=b'\0'
  off=len(bufs);bufs+=data;views.append({'buffer':0,'byteOffset':off,'byteLength':len(data)});imgs.append({'bufferView':len(views)-1,'mimeType':'image/jpeg'})
# Rahmen: lokale Stangen-Koordinaten (cm, x außen, y oben, z vorn) -> Welt (m)
rahmen=[]
for st in RA['stangen']:
  Rot=np.array(st['Rot']);org=np.array(st['org'])/100
  M=np.eye(4);M[:3,:3]=Rot.T/100;M[:3,3]=org
  rahmen.append({'seite':st['seite'],'var':0 if st['seite']=='L' else 1,'gespiegelt':bool(np.linalg.det(Rot)<0),'ursprung':org.round(5).tolist(),
    'achsen':Rot.round(5).tolist(),'matrix':M.T.ravel().round(6).tolist(),'ansatz':np.round(st['ansatz'],4).tolist()})
A=J['asset']['extras']
G={'asset':{'version':'2.0','generator':'Treeline werkzeuge/scan/damscan','extras':{'title':A['title'],'author':A['author'],'license':A['license'],'source':A['source'],
  'bearbeitung':'Treeline: in Körper, Schaufeln und Augen geteilt, in Meter, Rahmen der Stangen ergänzt'}},
  'scene':0,'scenes':[{'name':'damhirsch_scan','nodes':list(range(len(nodes))),'extras':{'stangen':rahmen,'einheit':'Meter; Stangen-Rahmen in cm'}}],
  'nodes':nodes,'meshes':meshes,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(bufs)}],
  'materials':[{'name':'damhirsch','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0.0,'roughnessFactor':.85},'normalTexture':{'index':1}},
     {'name':'auge','pbrMetallicRoughness':{'baseColorFactor':[0.02,0.02,0.02,1],'metallicFactor':0.0,'roughnessFactor':0.12}}],
  'textures':[{'sampler':0,'source':0},{'sampler':0,'source':1}],'images':imgs,'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}]}
js=json.dumps(G,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
while len(bufs)%4:bufs+=b'\0'
out=b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(bufs))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(bufs))+b'BIN\0'+bytes(bufs)
open(dst,'wb').write(out);print('GLB',len(out))
json.dump(rahmen,open('out/rahmen_glb.json','w'),indent=1)
