# Bilder zu einem Blatt zusammensetzen: blatt.py aus.jpg spalten bild1 bild2 …
import sys
from PIL import Image,ImageDraw
out,n,*f=sys.argv[1:];n=int(n);I=[Image.open(x).convert('RGB') for x in f];w,h=I[0].size
B=Image.new('RGB',(w*n,h*((len(I)+n-1)//n)),(20,20,20));d=ImageDraw.Draw(B)
for i,(im,x) in enumerate(zip(I,f)):
    B.paste(im,(i%n*w,i//n*h));d.text((i%n*w+6,i//n*h+4),x.split('/')[-1][:-4],fill=(255,255,255))
B.save(out,quality=82)
