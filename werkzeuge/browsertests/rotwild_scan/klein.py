# JPGs eines Ordners unter 150 KB bringen (erst Qualität senken, dann verkleinern): python3 klein.py ordner
import sys,os
from PIL import Image
for n in sorted(os.listdir(sys.argv[1])):
    f=os.path.join(sys.argv[1],n)
    if not n.endswith('.jpg') or os.path.getsize(f)<150_000:continue
    im=Image.open(f).convert('RGB');q=68;s=1.0
    while True:
        j=im if s==1 else im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS);j.save(f,quality=q)
        if os.path.getsize(f)<150_000:break
        if q>50:q-=6
        else:s*=.9
    print(n,j.size,q,os.path.getsize(f)//1000,'KB')
