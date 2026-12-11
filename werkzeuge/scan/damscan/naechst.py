import numpy as np
def closest(P,A,B,C,chunk=400):
  """nächster Punkt auf Dreiecken (A,B,C: (m,3)) für Punkte P (n,3); gibt (Dreieck, Baryzentrik (n,3))"""
  ab=B-A;ac=C-A;out_t=np.empty(len(P),int);out_b=np.empty((len(P),3))
  for s in range(0,len(P),chunk):
    p=P[s:s+chunk,None,:]
    ap=p-A;bp=p-B;cp=p-C
    d1=(ab*ap).sum(-1);d2=(ac*ap).sum(-1);d3=(ab*bp).sum(-1);d4=(ac*bp).sum(-1);d5=(ab*cp).sum(-1);d6=(ac*cp).sum(-1)
    va=d3*d6-d5*d4;vb=d5*d2-d1*d6;vc=d1*d4-d3*d2
    den=va+vb+vc;den=np.where(np.abs(den)<1e-20,1e-20,den)
    v=vb/den;w=vc/den
    def put(m,vv,ww):
      nonlocal v,w;v=np.where(m,vv,v);w=np.where(m,ww,w)
    done=np.zeros_like(v,bool)
    m=(d1<=0)&(d2<=0);put(m,0,0);done|=m
    m=(d3>=0)&(d4<=d3)&~done;put(m,1,0);done|=m
    m=(d6>=0)&(d5<=d6)&~done;put(m,0,1);done|=m
    t=d1/np.where(np.abs(d1-d3)<1e-20,1e-20,d1-d3);m=(vc<=0)&(d1>=0)&(d3<=0)&~done;put(m,t,0);done|=m
    t=d2/np.where(np.abs(d2-d6)<1e-20,1e-20,d2-d6);m=(vb<=0)&(d2>=0)&(d6<=0)&~done;put(m,0,t);done|=m
    t=(d4-d3)/np.where(np.abs((d4-d3)+(d5-d6))<1e-20,1e-20,(d4-d3)+(d5-d6));m=(va<=0)&((d4-d3)>=0)&((d5-d6)>=0)&~done;put(m,1-t,t);done|=m
    Q=A+v[...,None]*ab+w[...,None]*ac;dd=((p-Q)**2).sum(-1);i=dd.argmin(1);r=np.arange(len(i))
    out_t[s:s+chunk]=i;vv=v[r,i];ww=w[r,i];out_b[s:s+chunk]=np.stack([1-vv-ww,vv,ww],1)
  return out_t,out_b
