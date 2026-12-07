import sys;from PIL import Image
# comp.py out w h img1 img2 ... (je Bild Mitte ausgeschnitten)
out,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ims=sys.argv[4:];n=len(ims);cols=min(n,3);rows=(n+cols-1)//cols
W=Image.new('RGB',(cols*w,rows*h))
for i,p in enumerate(ims):
  im=Image.open(p);sw,sh=im.size;k=min(sw/w,sh/h);cw,ch=int(w*k),int(h*k);im=im.crop(((sw-cw)//2,(sh-ch)//2,(sw-cw)//2+cw,(sh-ch)//2+ch)).resize((w,h))
  W.paste(im,((i%cols)*w,(i//cols)*h))
W.save(out)
