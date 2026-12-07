import numpy as np,struct,sys
def lese(fn):
  b=open(fn,'rb').read();magic=b[:4];nV,nT,nS=struct.unpack('<III',b[4:16]);o=16
  uv=np.frombuffer(b,np.uint16,nV*2,o).reshape(-1,2)/65535;o+=nV*4
  ix=np.frombuffer(b,np.uint16,nT*3,o).reshape(-1,3);o+=nT*6
  side=np.frombuffer(b,np.uint8,nV,o);o+=nV;o+=o%2
  st=[]
  for k in range(nS):
    q=np.frombuffer(b,np.int16,nV*3,o).reshape(-1,3)/300.;o+=nV*6
    nn=np.frombuffer(b,np.int8,nV*3,o).reshape(-1,3)/127.;o+=nV*3;o+=o%2
    st.append((q,nn))
  fb=np.frombuffer(b,np.float32,6,o)
  return dict(magic=magic,nV=nV,nT=nT,uv=uv,ix=ix,side=side,st=st,bases=fb.reshape(2,3))
if __name__=='__main__':
  G=lese(sys.argv[1]);print(G['magic'],G['nV'],G['nT'],G['bases'])
  for k,(q,n) in enumerate(G['st']):
    live=~np.all(q==0,1)
    for s in (0,1):
      m=live&(G['side']==s);P=q[m];print(k,s,m.sum(),P.min(0).round(1),P.max(0).round(1))
