import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def reeb(Pw,e,g,mask,bw=1.2):
  band=np.full(len(Pw),-1);band[mask]=np.floor(g[mask]/bw).astype(int)
  nb=band.max()+1
  same=(band[e[:,0]]==band[e[:,1]])&(band[e[:,0]]>=0)
  es=e[same];n=len(Pw)
  k,cl=connected_components(coo_matrix((np.ones(len(es)),(es[:,0],es[:,1])),shape=(n,n)),directed=False)
  cl[~mask]=-1
  # Komponenten je Band
  comps={} # cl -> band
  for c,b in zip(cl[mask],band[mask]):comps[c]=b
  # Verbindungen zwischen Nachbarbändern
  adj=(band[e[:,0]]>=0)&(band[e[:,1]]>=0)&(np.abs(band[e[:,0]]-band[e[:,1]])==1)
  ea=e[adj];lo=np.where(band[ea[:,0]]<band[ea[:,1]],ea[:,0],ea[:,1]);hi=np.where(band[ea[:,0]]<band[ea[:,1]],ea[:,1],ea[:,0])
  links=set(zip(cl[lo],cl[hi]))
  parents={};children={}
  for a,b in links:parents.setdefault(b,[]).append(a);children.setdefault(a,[]).append(b)
  # kleine Komponenten (Rauschen) ignorieren: Größe
  size=np.bincount(cl[mask])
  # Äste bilden
  branch={};bi=0;binfo=[]
  order=sorted(comps,key=lambda c:comps[c])
  for c in order:
    ps=parents.get(c,[])
    ps=[p for p in ps if p in branch]
    if not ps:
      branch[c]=bi;binfo.append({'parent':None,'att':comps[c],'comps':[c]});bi+=1;continue
    p=max(ps,key=lambda p:size[p])
    sib=[x for x in children.get(p,[]) if size[x]>=3]
    if len(sib)<=1: branch[c]=branch[p];binfo[branch[p]]['comps'].append(c)
    else: branch[c]=bi;binfo.append({'parent':branch[p],'att':comps[c],'comps':[c]});bi+=1
  vb=np.full(len(Pw),-1)
  for c,b in branch.items():vb[cl==c]=b
  for i,B in enumerate(binfo):
    B['rings']=[];
    for c in B['comps']:
      m=cl==c;cen=Pw[m].mean(0);r=np.linalg.norm(Pw[m]-cen,axis=1).mean();B['rings'].append((comps[c],cen,r,m.sum()))
    B['len']=len(B['comps']);B['n']=int(sum(r[3] for r in B['rings']))
  return vb,band,binfo
