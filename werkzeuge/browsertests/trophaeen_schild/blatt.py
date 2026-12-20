# python3 blatt.py <vorname> <arten...>  → Blätter (Front | Seite | Schräg) je Art aus /var/tmp/tlpg/bilder/<vorname>_<art>_<ansicht>.jpg
import sys
from PIL import Image
D='/var/tmp/tlpg/bilder/'
pre=sys.argv[1]
for a in sys.argv[2:]:
    ims=[Image.open(f'{D}{pre}_{a}_{v}.jpg') for v in ['front','seite','schraeg']]
    w,h=ims[0].size; sheet=Image.new('RGB',(w*3//2,h//2))
    for i,im in enumerate(ims): sheet.paste(im.resize((w//2,h//2)),(i*w//2,0))
    sheet.save(f'{D}{pre}_{a}_blatt.jpg',quality=85)
