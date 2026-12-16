# Nahbilder aus nah.js zu einem Blatt je Stufe zusammenfassen: python3 blatt.py <Ordner> <Präfix> [Stufen,…]
import sys,json,os
from PIL import Image,ImageDraw
D,PRE=sys.argv[1],sys.argv[2];NA=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'naehte.json')))
for id in (sys.argv[3].split(',') if len(sys.argv)>3 else NA):
    fs=[f'{PRE}_{id}_{n}_{x}.png' for n,_ in NA[id] for x in 'ab']+[f'{PRE}_{id}_rose.png',f'{PRE}_{id}_rose_b.png']
    fs=[f for f in fs if os.path.exists(os.path.join(D,f))];ims=[]
    for f in fs:
        im=Image.open(os.path.join(D,f));w,h=im.size;im=im.crop((int(w*.2),int(h*.17),int(w*.8),int(h*.85))).resize((420,int(420*(h*.68)/(w*.6))));d=ImageDraw.Draw(im);d.text((6,6),f[len(PRE)+1:-4],fill=(255,255,0));ims.append(im)
    c=3;r=(len(ims)+c-1)//c;ih=ims[0].height;o=Image.new('RGB',(420*c,ih*r),(40,40,40))
    for i,im in enumerate(ims):o.paste(im,((i%c)*420,(i//c)*ih))
    o.save(os.path.join(D,f'nb_{PRE}_{id}.jpg'),quality=80)
