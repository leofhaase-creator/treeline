import json,struct,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
b=open('skull.glb','rb').read()
L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);off=20+L;bl=struct.unpack('<I',b[off:off+4])[0];BIN=b[off+8:off+8+bl]
CT={5126:np.float32,5123:np.uint16,5125:np.uint32};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def acc(i):
  a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=CT[a['componentType']];nc=NC[a['type']];o=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0);isz=np.dtype(dt).itemsize*nc
  if st and st!=isz: return np.frombuffer(BIN,np.uint8,count=st*a['count'],offset=o).reshape(a['count'],st)[:,:isz].copy().view(dt).reshape(a['count'],nc)
  return np.frombuffer(BIN,dt,count=a['count']*nc,offset=o).reshape(a['count'],nc)
p=j['meshes'][0]['primitives'][0]
P=acc(p['attributes']['POSITION']).astype(np.float64);N=acc(p['attributes']['NORMAL']);UV=acc(p['attributes']['TEXCOORD_0']);I=acc(p['indices']).reshape(-1,3).astype(np.int64)
W=np.array(j['nodes'][0]['matrix']).reshape(4,4).T;PW=(np.c_[P,np.ones(len(P))]@W.T)[:,:3]
print('Welt min',PW.min(0).round(3),'max',PW.max(0).round(3))
n=len(P);e=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n))
k,lab=connected_components(A,directed=False);cnt=np.bincount(lab);order=np.argsort(-cnt)
print('Teile',k,'größte',cnt[order[:8]])
for c in order[:6]:
  m=lab==c;print(c,cnt[c],PW[m].min(0).round(3),PW[m].max(0).round(3))
mat=j['materials'][0];print(json.dumps(mat))
for i,im in enumerate(j['images']):
  bv=j['bufferViews'][im['bufferView']];open(f'img{i}.'+('jpg' if 'jpeg' in im['mimeType'] else 'png'),'wb').write(BIN[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])
print(j.get('textures'),j.get('samplers'))
np.savez('roh.npz',P=PW,N=N,UV=UV,I=I,lab=lab)
