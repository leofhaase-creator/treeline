"""Alle Texturen selbst rechnen (kachelbar). python3 texturen.py <Ordner mit Schriften>"""
import numpy as np, os, sys, math, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
Z=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../../models/gebaeude/texturen'); os.makedirs(Z,exist_ok=True); N=1024; R=np.random.RandomState(7)
SCH=sys.argv[1]; F=lambda n:glob.glob(SCH+'/**/'+n,recursive=True)[0]; FRAK=F('unifrakturmaguntia-latin-400-normal.woff'); SERI=F('alegreya-latin-700-normal.woff')
def rausch(fx,fy,p=1.6,n=N,k=0):
    """kachelbares Rauschen: Grenzfrequenzen fx (Spalten), fy (Zeilen)"""
    f=np.fft.fft2(R.randn(n,n));y,x=np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n,indexing='ij');d=np.sqrt((x/fx)**2+(y/fy)**2);g=1/(1+d**(p*2))
    if k: g*=d>k
    g[0,0]=0;r=np.real(np.fft.ifft2(f*g));return r/r.std()
def holen(a,y,x):
    n=a.shape[0];y0=np.floor(y).astype(int);x0=np.floor(x).astype(int);fy=y-y0;fx=x-x0;g=lambda i,j:a[i%n,j%n]
    return (g(y0,x0)*(1-fx)+g(y0,x0+1)*fx)*(1-fy)+(g(y0+1,x0)*(1-fx)+g(y0+1,x0+1)*fx)*fy
def normal(h,st):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*st;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*st;l=np.sqrt(dx*dx+dy*dy+1)
    return np.stack([-dx/l,-dy/l,1/l],-1)*.5+.5   # Zeile wächst mit v (flipY aus)
def sichern(name,c,q=82,n=None):
    im=Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8))
    if n: im=im.resize((n,n),Image.LANCZOS)
    im.save(os.path.join(Z,name+'.jpg'),quality=q,optimize=True,subsampling=0 if name.endswith('_n') else 2)
Y,X=np.meshgrid(np.arange(N),np.arange(N),indexing='ij')
g01=lambda a:np.clip(a*.25+.5,0,1)
# ---- Holz: Faser entlang x (2 m), quer y (1 m)
warp=rausch(1.6,5)*6+rausch(5,14)*1.3;yy=Y+warp;xx=X.astype(float);dunkel=np.zeros((N,N));ast=np.zeros((N,N))
for i in range(34):
    kx,ky=R.rand(2)*N;r=R.uniform(4,11);dx=(X-kx+N/2)%N-N/2;dy=(Y-ky+N/2)%N-N/2;d=np.sqrt((dx/1.5)**2+dy**2)
    yy+=np.sign(dy)*r*1.6*np.exp(-np.abs(dy)/(r*2.2))*np.exp(-(dx/(r*4))**2);ast=np.maximum(ast,np.clip((r-d)/3,0,1));dunkel+=np.exp(-(np.maximum(d-r*.6,0)/(r*.9))**2)*.5
jahr=holen(rausch(1.2,60,1.2),yy,xx);fein=holen(rausch(7,300,1.4,k=.1),yy,xx);breit=holen(rausch(1.5,16),yy,xx);riss=np.clip(holen(rausch(5,130,1.3),yy,xx)-1.7,0,1)
h=.5+.10*jahr+.09*fein-riss*.7-ast*.05+dunkel*.05
l=.80+.055*jahr+.045*fein+.035*breit-riss*.34-dunkel*.22-ast*.12;farb=np.stack([l*1.02,l*(1-.05*np.clip(dunkel,0,1))*.995,l*(1-.13*np.clip(dunkel,0,1))*.965],-1)
sichern('holz',farb,80);sichern('holz_n',normal(h,1.9),76)
# ---- Ziegel: 2 m × 2 m, 8 × 24 Steine, Läuferverband mit einzelnen Köpfen
bh=N/24;zei=np.floor(Y/bh).astype(int);vers=(zei%2)*64;wob=rausch(30,30)*.55;xb=(X+vers+wob)%N;spa=np.floor(xb/128).astype(int)%8;kopf=(R.rand(24,8)<.22)[zei,spa];lx=xb%128;halb=(lx>=64)&kopf;lx=np.where(kopf,lx%64,lx);br=np.where(kopf,64,128)
ly=(Y+wob*.8)%bh;rand=np.minimum(np.minimum(lx,br-lx),np.minimum(ly,bh-ly));stein=np.clip((rand-2.2+rausch(90,90)*.45)/2.4,0,1)
idx=(zei*8+spa)*2+halb;t1=R.randn(400)[idx];t2=R.rand(400)[idx];korn=rausch(200,200,1.1);fl=rausch(20,20)
bas=np.array([.60,.285,.215])+t1[...,None]*np.array([.055,.035,.026]);bas=np.where((t2<.13)[...,None],bas*.68,bas);bas=np.where((t2>.90)[...,None],bas*np.array([1.12,1.22,1.18]),bas)
bas=bas*(1+.07*korn+.06*fl)[...,None];fug=np.array([.66,.62,.56])*(1+.06*korn+.07*fl)[...,None];c=fug*(1-stein[...,None])+bas*stein[...,None];c*=(.86+.14*np.clip(rand/6,0,1))[...,None]
sichern('ziegel',c,82);sichern('ziegel_n',normal(stein*1.1+korn*.045+t1*.05*stein+fl*.05,1.5),78)
# ---- Ton (Dachziegel)
korn=rausch(170,170,1.1);fl=rausch(12,12);fl2=rausch(40,40);fle=np.clip(rausch(60,60)-1.35,0,1)
l=.82+.035*korn+.05*fl+.035*fl2;c=np.stack([l-fle*.18,l-fle*.10,l-fle*.12],-1);sichern('ton',c,78,512);sichern('ton_n',normal(korn*.05+fl2*.05-fle*.1,2.2),74,512)
# ---- Stein, Putz, Beton, Stoff
korn=rausch(230,230,1.1);fl=rausch(6,6);fl2=rausch(30,30);por=np.clip(rausch(120,120)-1.9,0,1);l=.84+.024*korn+.022*fl+.018*fl2-por*.25
sichern('stein',np.stack([l,l*.995,l*.985],-1),78,512);sichern('stein_n',normal(korn*.05+fl2*.12+fl*.1-por*.4,1.7),74,512)
# ---- Fliesen: 1,2 m, 8 × 8
k=N/8;lx,ly=X%k,Y%k;rand=np.minimum(np.minimum(lx,k-lx),np.minimum(ly,k-ly));f=np.clip((rand-2)/2,0,1);t=R.randn(64)[(Y//k*8+X//k).astype(int)];korn=rausch(200,200);fl=rausch(5,5)
l=.93+.012*t+.012*fl;c=np.stack([l,l*1.0,l*.985],-1)*f[...,None]+(np.array([.62,.61,.58])*(1+.05*korn)[...,None])*(1-f[...,None])
ti=np.stack([R.randn(64)[(Y//k*8+X//k).astype(int)] for _ in 'ab'],-1)*.012;n=normal(np.clip(rand/5,0,1)*1.2+rausch(14,14)*.05,1.1);n[...,:2]+=ti*f[...,None];sichern('fliesen',c,82,512);sichern('fliesen_n',n,80,512)
# ---- Bilder-Atlas (Schilder, Stoffe, Kacheln, Fernseher …), Plätze in BILD (kern: b.bild)
A=Image.new('RGB',(N,N),(120,120,120));D=ImageDraw.Draw(A)
def holzbild(w,h,c,s=1.):
    a=np.asarray(Image.open(os.path.join(Z,'holz.jpg')).convert('RGB').crop((0,0,int(w*s),int(h*s))).resize((w,h)),float)/255/.8;return Image.fromarray((np.clip(a*np.array(c),0,1)*255).astype(np.uint8))
def schrift(im,xy,t,font,gr,c,schatten=None,anker='mm'):
    f=ImageFont.truetype(font,gr);d=ImageDraw.Draw(im)
    if schatten: d.text((xy[0]+2,xy[1]+2),t,font=f,fill=schatten,anchor=anker)
    d.text(xy,t,font=f,fill=c,anchor=anker)
def rahmen(im,c,w,ab=6): ImageDraw.Draw(im).rectangle((ab,ab,im.width-ab-1,im.height-ab-1),outline=c,width=w)
s=holzbild(384,128,(.74,.55,.36));schrift(s,(192,62),'Jagdhütte',FRAK,86,(52,30,16),(214,170,120));A.paste(s,(0,0))
s=holzbild(640,128,(.17,.21,.16));rahmen(s,(206,178,112),4);schrift(s,(320,40),'Wildschlachterei',SERI,54,(232,210,150),(10,14,10));schrift(s,(320,90),'Haasenbrück',SERI,46,(232,210,150),(10,14,10));A.paste(s,(384,0))
s=Image.new('RGB',(640,128),(232,226,208));rahmen(s,(150,52,34),7,5);d=ImageDraw.Draw(s)
for i in range(3):
    for j in range(3-i): d.rectangle((30+j*26+i*13,88-i*19,53+j*26+i*13,104-i*19),fill=(168,70,46))
schrift(s,(370,40),'Werkstoffhof',SERI,54,(70,40,28));schrift(s,(370,90),'Haasenbrück',SERI,46,(70,40,28));A.paste(s,(384,128))
# Karo-Vorhang (0,128,192,192)
y,x=np.mgrid[0:192,0:192];k=lambda q:((q//16)%2)*.5+((q//4)%8==0)*.35;v=(k(x)+k(y))/1.7;c=np.array([.90,.86,.74])*(1-v[...,None])+np.array([.62,.24,.17])*v[...,None];c*=(1+.05*R.randn(192,192))[...,None];A.paste(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)),(0,128))
# Kissen blau (192,128,192,192)
s=Image.new('RGB',(192,192),(62,86,112));d=ImageDraw.Draw(s)
for i in range(6):
    for j in range(6):
        px,py=16+i*32+(j%2)*16,16+j*32;d.ellipse((px-3,py-3,px+3,py+3),fill=(196,206,208))
        for a in range(5): q=a/5*6.283;d.ellipse((px+7*math.cos(q)-2.4,py+7*math.sin(q)-2.4,px+7*math.cos(q)+2.4,py+7*math.sin(q)+2.4),fill=(150,172,186))
s=Image.fromarray(np.clip(np.asarray(s,float)*(1+.06*R.randn(192,192,1)),0,255).astype(np.uint8));A.paste(s,(192,128))
# Kachel grün (0,320,192,192)
y,x=np.mgrid[-1:1:192j,-1:1:192j];r=np.sqrt(x*x+y*y);a=np.arctan2(y,x);hh=.5*np.exp(-((r-.78)/.05)**2)+.45*np.exp(-((r-.55)/.03)**2)+.5*np.exp(-((r-.33*(1+.22*np.cos(8*a)))/.06)**2)+.6*np.exp(-(r/.1)**2)+.5*(np.maximum(abs(x),abs(y))>.9)
gx=np.gradient(hh,axis=1);gy=np.gradient(hh,axis=0);v=.55+hh*.4-(gx+gy)*6;c=np.array([.10,.30,.19])*np.clip(v,.15,1.9)[...,None]+np.clip(-(gx+gy)*8-.35,0,.6)[...,None];A.paste(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)),(0,320))
# Fernseherbild (192,320,320,192): Waldrand am Abend
s=Image.new('RGB',(320,192));d=ImageDraw.Draw(s)
for q in range(192): t=q/192;d.line((0,q,320,q),fill=(int(228-90*t),int(168-40*t),int(120+10*t)))
for lage,(c,hb) in enumerate((((112,116,108),96),((68,82,64),116),((38,52,36),140))):
    for px in range(-10,330,9-lage): hh=R.randint(26,46)+lage*8;d.polygon([(px-7-lage*2,hb+20),(px+7+lage*2,hb+20),(px,hb+10-hh)],fill=c)
    d.rectangle((0,hb+18,320,192),fill=c)
d.rectangle((0,158,320,192),fill=(96,104,52));A.paste(s,(192,320))
# Teppich (512,256,256,256)
y,x=np.mgrid[0:256,0:256];m=np.minimum(np.minimum(x,255-x),np.minimum(y,255-y));c=np.where((m<14)[...,None],[.33,.12,.10],np.where((m<22)[...,None],[.80,.70,.50],[.50,.17,.13]));zz=(np.abs((x%64)-32)+np.abs((y%64)-32));c=np.where(((zz>24)&(zz<30)&(m>24))[...,None],[.80,.70,.50],c);c=np.where(((zz<9)&(m>24))[...,None],[.18,.24,.20],c);c=c*(1+.09*R.randn(256,256))[...,None];A.paste(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)),(512,256))
# Hirnholz (768,256,128,128), Waage-Anzeige (896,256,128,64), Uhr (768,384,128,128), Plan (896,320,128,192)
y,x=np.mgrid[-1:1:128j,-1:1:128j];r=np.sqrt((x+.06)**2+y**2)+.02*np.sin(5*np.arctan2(y,x));v=.8+.09*np.sin(r*52+2*np.sin(r*9));sp=np.exp(-(np.abs(np.sin(np.arctan2(y,x)*3.5+.4))/.03)**2)*(r>.15);c=np.stack([v,v*.80,v*.56],-1)*(1-.35*sp)[...,None];c*=np.where(r>.9,.62,1)[...,None];A.paste(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)),(768,256))
s=Image.new('RGB',(128,64),(24,30,28));schrift(s,(64,30),'0.00 kg',SERI,30,(150,240,140));A.paste(s,(896,256))
s=Image.new('RGB',(128,128),(236,232,220));d=ImageDraw.Draw(s);d.ellipse((4,4,124,124),outline=(40,36,32),width=5)
for i in range(12): q=i/12*6.283;d.line((64+46*math.cos(q),64+46*math.sin(q),64+54*math.cos(q),64+54*math.sin(q)),fill=(40,36,32),width=4)
d.line((64,64,64,26),fill=(30,28,26),width=4);d.line((64,64,90,74),fill=(30,28,26),width=5);A.paste(s,(768,384))
s=Image.new('RGB',(128,192),(240,238,230));d=ImageDraw.Draw(s);d.rectangle((0,0,128,26),fill=(52,92,64));schrift(s,(64,13),'Hygiene',SERI,20,(240,240,230))
for i in range(9): d.line((12,44+i*16,12+R.randint(60,104),44+i*16),fill=(110,110,106),width=4)
A.paste(s,(896,320))
# Bücher (0,512,256,128), Flickenteppich (256,512,256,128), Wachstuch (512,512,256,256), Preistafel (768,512,256,192)
s=Image.new('RGB',(256,128),(30,22,16));d=ImageDraw.Draw(s);px=2
while px<250:
    w=R.randint(9,20);hh=R.randint(86,122);c=[(120,44,34),(44,70,54),(52,60,88),(158,122,68),(84,54,40),(180,170,146)][R.randint(6)];d.rectangle((px,128-hh,px+w-2,128),fill=c);d.rectangle((px,128-hh+14,px+w-2,128-hh+19),fill=(210,186,120));px+=w
A.paste(s,(0,512))
s=np.zeros((128,256,3));i=0
while i<128: w=R.randint(4,12);s[i:i+w]=[(.62,.24,.18),(.84,.78,.64),(.24,.34,.40),(.72,.56,.30),(.32,.40,.28)][R.randint(5)];i+=w
A.paste(Image.fromarray((np.clip(s*(1+.1*R.randn(128,256,1)),0,1)*255).astype(np.uint8)),(256,512))
y,x=np.mgrid[0:256,0:256];v=((x//24)%2)*.5+((y//24)%2)*.5;c=np.array([.94,.92,.86])*(1-v[...,None])+np.array([.26,.42,.30])*v[...,None];A.paste(Image.fromarray((np.clip(c*(1+.03*R.randn(256,256,1)),0,1)*255).astype(np.uint8)),(512,512))
s=Image.new('RGB',(256,192),(34,40,36));rahmen(s,(140,104,66),8,0);schrift(s,(128,32),'Heute',SERI,32,(236,232,214))
for i,t in enumerate(('Reh','Hirsch','Wildschwein','Damwild')): schrift(s,(24,68+i*30),t,SERI,25,(226,222,204),anker='lm');schrift(s,(232,68+i*30),'je kg',SERI,22,(200,196,170),anker='rm')
A.paste(s,(768,512))
A.save(os.path.join(Z,'bild.jpg'),quality=88,optimize=True)
os.system('ls -la '+Z)
