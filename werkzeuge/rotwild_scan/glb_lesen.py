# GLB lesen: alle Teilnetze in Weltkoordinaten (Knoten-Matrizen angewandt) zu EINEM Netz; Texturbilder als jpg mitspeichern.
# Aufruf: python3 -I glb_lesen.py quelle/xyz.glb arbeit/xyz.npz   (Ausgabe: P N UV C I M = Punkte, Normalen, UV, Farben, Dreiecke, Material je Dreieck)
import json,struct,sys,numpy as np,io
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8,5120:np.int8,5122:np.int16}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def lesen(pfad):
    b=open(pfad,'rb').read()
    L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);off=20+L;bl=struct.unpack('<I',b[off:off+4])[0];BIN=b[off+8:off+8+bl]
    def acc(i):
        a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];dt=CT[a['componentType']];nc=NC[a['type']]
        o=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0);isz=np.dtype(dt).itemsize*nc
        if st and st!=isz:
            raw=np.frombuffer(BIN,np.uint8,count=st*a['count'],offset=o).reshape(a['count'],st)[:,:isz].copy();arr=raw.view(dt).reshape(a['count'],nc)
        else: arr=np.frombuffer(BIN,dt,count=a['count']*nc,offset=o).reshape(a['count'],nc)
        if a.get('normalized') and dt!=np.float32: arr=arr.astype(np.float32)/np.iinfo(dt).max
        return arr
    def M(n):
        if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
        m=np.eye(4)
        if 'scale' in n: m=m@np.diag(list(n['scale'])+[1])
        return m
    par={}
    for i,n in enumerate(j['nodes']):
        for c in n.get('children',[]): par[c]=i
    def world(i):
        m=M(j['nodes'][i])
        while i in par: i=par[i];m=M(j['nodes'][i])@m
        return m
    P=[];N=[];UV=[];C=[];I=[];MT=[];base=0
    for ni,n in enumerate(j['nodes']):
        if 'mesh' not in n: continue
        W=world(ni);R=W[:3,:3]
        for p in j['meshes'][n['mesh']]['primitives']:
            at=p['attributes'];pos=acc(at['POSITION']).astype(np.float64);k=len(pos)
            P.append(pos@R.T+W[:3,3]);N.append((acc(at['NORMAL']).astype(np.float64)@R.T) if 'NORMAL' in at else np.zeros((k,3)))
            UV.append(acc(at['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in at else np.zeros((k,2)))
            C.append(acc(at['COLOR_0'])[:,:3].astype(np.float32) if 'COLOR_0' in at else np.ones((k,3),np.float32))
            idx=acc(p['indices']).reshape(-1,3).astype(np.int64)+base;I.append(idx);MT.append(np.full(len(idx),p.get('material',0)));base+=k
    out=dict(P=np.vstack(P),N=np.vstack(N),UV=np.vstack(UV),C=np.vstack(C),I=np.vstack(I),M=np.concatenate(MT))
    # Texturen je Material (baseColorTexture)
    tex={}
    for mi,m in enumerate(j.get('materials',[])):
        t=m.get('pbrMetallicRoughness',{}).get('baseColorTexture')
        if t is None: t=m.get('extensions',{}).get('KHR_materials_unlit',{}).get('baseColorTexture')
        if t is None: t=m.get('extensions',{}).get('KHR_materials_pbrSpecularGlossiness',{}).get('diffuseTexture')
        if t is not None:
            im=j['images'][j['textures'][t['index']]['source']];bv=j['bufferViews'][im['bufferView']]
            tex[mi]=BIN[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    return out,tex,j
if __name__=='__main__':
    o,tex,j=lesen(sys.argv[1]);np.savez(sys.argv[2],**o)
    for k,v in tex.items(): open(sys.argv[2].replace('.npz','_tex%d.jpg'%k),'wb').write(v)
    print(sys.argv[1],'Punkte',len(o['P']),'Dreiecke',len(o['I']),'Texturen',list(tex))
