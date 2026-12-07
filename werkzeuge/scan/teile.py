import numpy as np,pickle
from scipy.spatial import cKDTree
d=np.load('skel_in.npz');Pw=d['Pw'];S=pickle.load(open('spitzen.pkl','rb'))
def centerline(path,g,cand,step=1.0,r0=3.0):
  gp=g[path];o=np.argsort(gp);path=path[o];gp=gp[o]
  pts=[];rs=[];r=r0;tree=cKDTree(Pw[cand])
  for gk in np.arange(gp[0],gp[-1]+1e-6,step):
    j=np.argmin(np.abs(gp-gk));p=Pw[path[j]]
    idx=np.array(tree.query_ball_point(p,max(2.5*r,2.0)),int)
    if len(idx)==0:continue
    vv=cand[idx];vv=vv[np.abs(g[vv]-gk)<.7]
    if len(vv)<4:continue
    c=Pw[vv].mean(0);rr=np.linalg.norm(Pw[vv]-c,axis=1);r=.6*r+.4*np.median(rr);pts.append(c);rs.append(np.median(rr))
  return np.array(pts),np.array(rs)
OUT=[]
for side in range(2):
  g,pred,paths,info,mask=S[side];g=g.copy();allv=np.where(mask)[0]
  lab=np.zeros(len(Pw),int)-1;lab[allv]=0
  for it in range(2):
    cls=[];rss=[]
    for i,p in enumerate(paths):
      cand=allv[lab[allv]==i] if it else allv
      c,r=centerline(p,g,cand);cls.append(c);rss.append(r)
    # Zuordnung: nächster Mittellinien-Punkt (Sprosse erst ab 1,5 cm hinter dem Ansatz)
    best=np.full(len(allv),np.inf);bl=np.zeros(len(allv),int)
    for i,c in enumerate(cls):
      cc=c if i==0 else c[2:]
      if len(cc)==0:continue
      dd,_=cKDTree(cc).query(Pw[allv]);m=dd<best;best[m]=dd[m];bl[m]=i
    lab[allv]=bl
  cnt=np.bincount(lab[allv]);print('Seite',side,'Punkte je Teil',cnt,'Radien Stange',np.round(rss[0][::8],1))
  OUT.append({'lab':lab,'cls':cls,'rss':rss,'info':info,'g':g,'allv':allv})
pickle.dump(OUT,open('teile.pkl','wb'))
# Bild
from PIL import Image,ImageDraw
cols=[(200,200,200),(255,80,60),(80,200,255),(120,255,120),(255,220,60),(230,120,255),(255,160,40)]
for ax,nm in [((0,1),'front'),((2,1),'seite')]:
  img=Image.new('RGB',(900,800),'black');dr=ImageDraw.Draw(img);x=Pw[:,ax[0]];y=Pw[:,ax[1]];s=min(860/(x.max()-x.min()),760/(y.max()-y.min()))
  for side in range(2):
    O=OUT[side]
    for v in O['allv'][::2]:dr.point((int((x[v]-x.min())*s)+20,int((y.max()-y[v])*s)+20),fill=cols[O['lab'][v]%7])
    for c in O['cls']:
      for q in c:dr.point((int((q[ax[0]]-x.min())*s)+20,int((y.max()-q[ax[1]])*s)+20),fill=(255,255,255))
  img.save('teile_'+nm+'.png')
