# Gras aus „Grass.glb“ (vom Auftraggeber geliefert) für Treeline: ausgewählte Sommer-Büschel, Texturen verkleinert.
# Ausgabe: models/gras2.bin (gzip, „TGR1“) + models/gras2/*.jpg
# Aufruf: python3 -I gras_export.py GRASS.glb OUTDIR
import json,struct,sys,gzip,io,os,numpy as np
from PIL import Image
src,out=sys.argv[1],sys.argv[2];os.makedirs(out+'/gras2',exist_ok=True)
b=open(src,'rb').read();L=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+L]);o=20+L
BL=struct.unpack('<I',b[o:o+4])[0];BIN=b[o+8:o+8+BL]
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
  a=J['accessors'][i];bv=J['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']]
  off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0);isz=np.dtype(t).itemsize
  if st and st!=n*isz:
    raw=np.frombuffer(BIN,np.uint8,a['count']*st,off).reshape(a['count'],st)[:,:n*isz].copy();return raw.view(t).reshape(a['count'],n)
  return np.frombuffer(BIN,t,a['count']*n,off).reshape(a['count'],n).copy() if n>1 else np.frombuffer(BIN,t,a['count'],off).copy()
def img(ti):
  tex=J['textures'][ti];im=J['images'][tex['source']];bv=J['bufferViews'][im['bufferView']]
  return Image.open(io.BytesIO(BIN[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
# Auswahl: (Mesh-Index, Name im Spiel, Gewicht beim Verteilen, Maßstab)
WAHL=[(31,'wiese_gross',3.0,1.0),(23,'buschel',3.0,1.0),(42,'gras',2.5,1.0),(37,'gras_klein',2.5,1.0),(38,'gras_duo',2.0,1.0),
      (27,'trocken',1.0,1.0),(30,'trocken_hoch',.8,1.0),(24,'klee',1.2,1.0),(26,'klee_rot',.6,1.0),(28,'margeriten',.5,1.0),(29,'loewenzahn',.6,1.0),(33,'kraut',.8,1.0)]
FARBE={'Sc Stem 01':[.32,.42,.18],'Sc Clover red flower 01':[.72,.26,.42],'Sc Flowers 01 petal':[.93,.92,.88],'Sc Flowers 01 pollen':[.85,.62,.10],
       'Sc Dandelion 01 pollen':[.20,.15,.05],'Sc Dandelion 01 head white':[.93,.80,.18]}
texN={};heads=[];blobs=[]
def texture(ti,name,size=512):
  if ti in texN:return texN[ti]
  tex=J['textures'][ti];imj=J['images'][tex['source']];bv=J['bufferViews'][imj['bufferView']]
  im=Image.open(io.BytesIO(BIN[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]));alpha=im.mode=='RGBA' and im.getextrema()[-1][0]<250
  s=min(size,max(im.size));im=im.resize((s,s),Image.LANCZOS)
  if alpha:fn=f'{name}_{ti}.png';im.save(out+'/gras2/'+fn,optimize=True)
  else:fn=f'{name}_{ti}.jpg';im.convert('RGB').save(out+'/gras2/'+fn,quality=82)
  texN[ti]=fn;return fn
for mi,name,w,sc in WAHL:
  m=J['meshes'][mi];prims=[]
  allP=np.concatenate([acc(p['attributes']['POSITION']) for p in m['primitives']]);y0=allP[:,1].min();ymax=allP[:,1].max()-y0
  for p in m['primitives']:
    P=acc(p['attributes']['POSITION']).astype(np.float32);N=acc(p['attributes']['NORMAL']).astype(np.float32);UV=acc(p['attributes']['TEXCOORD_0']).astype(np.float32);I=acc(p['indices']).astype(np.uint32)
    P[:,1]-=y0;P*=sc;mat=J['materials'][p['material']];pb=mat.get('pbrMetallicRoughness',{})
    tx=texture(pb['baseColorTexture']['index'],name) if 'baseColorTexture' in pb else None
    col=pb.get('baseColorFactor',FARBE.get(mat['name'],[.8,.8,.8]))[:3] if not tx else [1,1,1]
    if mat['name'] in FARBE and not tx:col=FARBE[mat['name']]
    if name.startswith('trocken') and tx:col=[1.35,1.08,.62]   # gleiche Halm-Textur, trocken getönt
    tr=(pb.get('baseColorTexture',{}).get('extensions',{}) or {}).get('KHR_texture_transform')
    if tr:UV=UV*np.array(tr.get('scale',[1,1]),np.float32)+np.array(tr.get('offset',[0,0]),np.float32)
    nv=len(P);blob=(P.astype(np.float32).tobytes()+np.clip(np.round(N*127),-127,127).astype(np.int8).tobytes())
    blob+=b'\0'*((4-len(blob)%4)%4);blob+=UV.astype(np.float32).tobytes()+I.astype(np.uint16 if nv<65536 else np.uint32).tobytes();blob+=b'\0'*((4-len(blob)%4)%4)
    prims.append(dict(nv=nv,ni=len(I),tex=tx,col=[round(float(c),3) for c in col],mat=mat['name'],bytes=len(blob)));blobs.append(blob)
  heads.append(dict(name=name,w=w,h=round(float(ymax*sc),3),r=round(float(np.abs(allP[:,[0,2]]).max()*sc),3),prims=prims))
  print(name,round(float(ymax),2),'m hoch',sum(q['nv'] for q in prims),'Punkte',[q['tex'] or q['col'] for q in prims])
js=json.dumps(heads,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
raw=b'TGR1'+struct.pack('<I',len(js))+js+b''.join(blobs);open(out+'/gras2.bin','wb').write(gzip.compress(raw,9))
print('gras2.bin',len(raw)//1024,'KB roh',os.path.getsize(out+'/gras2.bin')//1024,'KB gzip; Texturen',sum(os.path.getsize(out+'/gras2/'+f) for f in os.listdir(out+'/gras2'))//1024,'KB')
