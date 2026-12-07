import numpy as np,struct,sys,os
def lese(fn=os.path.join(os.path.dirname(__file__),'../../../models/trophaeen/hirsch_stufen.bin')):
  b=open(fn,'rb').read();mag,nV,nT,nS=struct.unpack('<4sIII',b[:16]);o=16
  U=np.frombuffer(b,np.uint16,nV*2,o).reshape(-1,2)/65535.;o+=nV*4
  T=np.frombuffer(b,np.uint16,nT*3,o).reshape(-1,3).astype(int);o+=nT*6
  side=np.frombuffer(b,np.uint8,nV,o);o+=nV
  if o%2:o+=1
  st=[]
  for k in range(nS):
    q=np.frombuffer(b,np.int16,nV*3,o).reshape(-1,3)/300.;o+=nV*6
    n=np.frombuffer(b,np.int8,nV*3,o).reshape(-1,3)/127.;o+=nV*3
    if o%2:o+=1
    st.append((q,n))
  fb=np.frombuffer(b,np.float32,6,o).reshape(2,3)
  return dict(U=U,T=T,side=side,st=st,bases=fb)
if __name__=='__main__':
  d=lese();print(len(d['U']),len(d['T']),d['bases'])
  for k,(q,n) in enumerate(d['st']):
    for s in (0,1):
      m=(d['side']==s)&(np.abs(q).sum(1)>0);print(k,s,m.sum(),q[m].min(0).round(2),q[m].max(0).round(2))
