# Scan der Abwurfstange lesen (ohne Ständer), in Meter umrechnen, als npz speichern
import json,struct,sys,numpy as np
b=open(sys.argv[1],'rb').read()
L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);off=20+L;bl=struct.unpack('<I',b[off:off+4])[0];BIN=b[off+8:off+8+bl]
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
  a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=CT[a['componentType']];nc=NC[a['type']]
  o=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0);isz=np.dtype(dt).itemsize*nc
  if st and st!=isz:
    raw=np.frombuffer(BIN,np.uint8,count=st*a['count'],offset=o).reshape(a['count'],st)[:,:isz].copy();arr=raw.view(dt).reshape(a['count'],nc)
  else: arr=np.frombuffer(BIN,dt,count=a['count']*nc,offset=o).reshape(a['count'],nc)
  if a.get('normalized') and dt!=np.float32: arr=arr.astype(np.float32)/np.iinfo(dt).max
  return arr
# Knoten-Matrizen
def M(n):
  if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
  return np.eye(4)
par={}
for i,n in enumerate(j['nodes']):
  for c in n.get('children',[]): par[c]=i
def world(i):
  m=M(j['nodes'][i])
  while i in par: i=par[i];m=M(j['nodes'][i])@m
  return m
P=[];C=[];I=[];base=0
for ni,n in enumerate(j['nodes']):
  if 'mesh' not in n: continue
  me=j['meshes'][n['mesh']]
  for p in me['primitives']:
    if p.get('material')!=0: continue
    pos=acc(p['attributes']['POSITION']).astype(np.float64);col=acc(p['attributes']['COLOR_0'])[:,:3].astype(np.float32);idx=acc(p['indices']).astype(np.int64).reshape(-1)
    W=world(ni);pos=(np.c_[pos,np.ones(len(pos))]@W.T)[:,:3]
    P.append(pos);C.append(col);I.append(idx+base);base+=len(pos)
P=np.vstack(P);C=np.vstack(C);I=np.concatenate(I).reshape(-1,3)
print('Punkte',len(P),'Dreiecke',len(I),'min',P.min(0),'max',P.max(0),'Farbe max',C.max())
np.savez('/home/claude/werk/scan.npz',P=P,C=C,I=I)
