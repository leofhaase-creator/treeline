import sys,numpy as np,damschaufel as D
from zeig import zeig
D.BIB=D.spitzen_bib()
t=int(sys.argv[1]);var=int(sys.argv[2]) if len(sys.argv)>2 else 0
v,g,f,hl,meta=D.baue(t,var,dbg=True)
zeig(v,g,hl,f'/tmp/p{t}_{var}.png')
