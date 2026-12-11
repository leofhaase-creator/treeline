import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage
bg=np.asarray(Image.open('v/f/f_089.png').convert('RGB')).astype(int)
F=lambda f:np.asarray(Image.open('v/f/f_%03d.png'%(f+1)).convert('RGB'))
tmpl=cv2.cvtColor(F(16)[400:640,430:720],cv2.COLOR_RGB2GRAY)
out=[]
for f in range(16,86):
    a=F(f).astype(int);d=np.abs(a-bg).sum(2)[:1050];m=ndimage.binary_opening(d>40,iterations=3)
    lab,n=ndimage.label(m);sz=ndimage.sum(m,lab,range(1,n+1));m=lab==(np.argmax(sz)+1)
    top=lambda xs:float(np.mean([np.where(m[:,x])[0].min() for x in xs]))
    w=top(range(1100,1251,10));c=top(range(1550,1701,10))
    g=cv2.cvtColor(F(f)[300:760,380:820].astype(np.uint8),cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g,tmpl,cv2.TM_CCOEFF_NORMED);_,mx,_,loc=cv2.minMaxLoc(r)
    out.append([f,w,c,loc[0]+380-430,loc[1]+300-400,round(mx,3)])
for o in out[::2]:print(o)
json.dump(out,open('an/body.json','w'))
