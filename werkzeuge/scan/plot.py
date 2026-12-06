import numpy as np
from PIL import Image,ImageDraw
def plot(P,mask,name,ax=(2,1),W=700,H=760):
  a,b=ax;x=P[:,a];y=P[:,b];s=min((W-40)/(x.max()-x.min()),(H-40)/(y.max()-y.min()))
  img=Image.new('RGB',(W,H),'black');d=ImageDraw.Draw(img)
  for i in range(0,len(P),2):
    d.point((int((x[i]-x.min())*s)+20,int((y.max()-y[i])*s)+20),fill=(255,120,40) if mask[i] else (90,90,110))
  img.save(name)
