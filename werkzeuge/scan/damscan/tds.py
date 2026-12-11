import gzip,struct,json,numpy as np
def lesen(fn):
  b=gzip.open(fn).read();mag=b[:4];jl=struct.unpack('<I',b[4:8])[0];H=json.loads(b[8:8+jl]);o=8+jl;out=[]
  for h in H:
    nv,nt=h['nv'],h['nt'];p=o
    q=np.frombuffer(b,np.int16,nv*3,p).reshape(-1,3)/100;p+=nv*6
    n=np.frombuffer(b,np.int8,nv*3,p).reshape(-1,3)/127;p+=nv*3
    hl=np.frombuffer(b,np.uint8,nv,p)/255;p+=nv
    rgb=None
    if mag==b'TDS2':rgb=np.frombuffer(b,np.uint8,nv*3,p).reshape(-1,3);p+=nv*3
    p+=(4-(p-o)%4)%4
    ix=np.frombuffer(b,np.uint32 if h['big'] else np.uint16,nt*3,p).reshape(-1,3).astype(np.int64)
    out.append(dict(h=h,v=q,n=n,hell=hl,rgb=rgb,f=ix));o+=h['bytes']
  return mag,out
