# Prüft jede Stange in damhirsch_schaufeln.bin: geschlossen (jede Kante genau 2 Dreiecke), Teile, Euler-Zahl
import gzip,json,struct,sys,numpy as np
b=gzip.decompress(open(sys.argv[1],'rb').read());jl=struct.unpack('<I',b[4:8])[0];H=json.loads(b[8:8+jl]);o=8+jl
for h in H:
  nv,nt=h['nv'],h['nt'];p=o+nv*10;p+=(4-(p-o)%4)%4
  f=np.frombuffer(b,np.uint32 if h['big'] else np.uint16,nt*3,p).reshape(-1,3).astype(np.int64)
  e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True)
  deg=(f[:,0]==f[:,1])|(f[:,1]==f[:,2])|(f[:,0]==f[:,2])
  chi=nv-len(u)+nt
  print(f"Stufe {h['tier']}/{h['var']}: {nv} Punkte {nt} Dreiecke · offene Kanten {int((c==1).sum())} · mehrfach {int((c>2).sum())} · entartet {int(deg.sum())} · Euler {chi} (2 = geschlossen, ohne Loch) · Krümel entfernt {h.get('kruemel',0)}")
  o+=h['bytes']
