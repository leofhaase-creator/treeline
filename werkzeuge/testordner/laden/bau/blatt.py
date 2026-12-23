import sys,glob,os,math
from PIL import Image,ImageDraw
d=sys.argv[1];f=sorted(x for x in glob.glob(d+'/*.webp') if not x.endswith('_d.webp'))
n=6;w,h=300,170;S=Image.new('RGB',(n*w,math.ceil(len(f)/n)*h),(40,34,30));D=ImageDraw.Draw(S)
for i,p in enumerate(f):
  im=Image.open(p).convert('RGBA');im.thumbnail((w-6,h-18));S.paste(im,((i%n)*w+3,(i//n)*h+3),im);D.text(((i%n)*w+6,(i//n)*h+h-14),os.path.basename(p)[:-5],fill=(255,255,255))
S.save(sys.argv[2],quality=82)
