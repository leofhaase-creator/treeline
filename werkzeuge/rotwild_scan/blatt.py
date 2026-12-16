# Bilder nebeneinander: python3 blatt.py ausgabe.png bild1 bild2 ...  (alle gleich groß)
import sys
from PIL import Image
ims=[Image.open(f) for f in sys.argv[2:]];W,H=ims[0].size;n=len(ims);cols=min(n,4);rows=(n+cols-1)//cols
o=Image.new('RGB',(W*cols,H*rows))
for i,im in enumerate(ims):o.paste(im,((i%cols)*W,(i//cols)*H))
o.save(sys.argv[1])
