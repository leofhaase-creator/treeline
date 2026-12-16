# Alle Rehbock-Stufen aus den vier Scans bauen (je rechts + links). python3 -I stufen_bau.py [stufe …]
# Stufen: spiesser vg hg s_cap s_men s_nor achter   (alter Bock = Sechser, im Browser umgeformt)
# Ablauf je Stufe: Volumen der Quellstange(n) (vol0.py) → auf Zielgröße bringen → Teile anschweißen (glatt vereinigt) → Spitze abstumpfen → speichern + Äste.
import sys,json,time;sys.path.insert(0,'.')
from stufen_lib import *
def lade_v0(n):
    F,lo=lade('v0_'+n);A=json.load(open('arbeit/v0_%s_aeste.json'%n))
    for a in A:a['pfad']=np.array(a['pfad']);a['J']=np.array(a['J'])
    return F,lo,A
def G(y,sy,y0=.9,y1=2.8):
    yy=np.linspace(0,60,6001);uu=np.clip((yy-y0)/(y1-y0),0,1);uu=uu*uu*(3-2*uu);Gc=np.concatenate([[0],np.cumsum((uu[1:]+uu[:-1])/2*np.diff(yy))])
    return y+(sy-1)*np.interp(np.maximum(y,0),yy,Gc)
def abb(p,su,sy):p=np.array(p,float);q=p.copy();q[...,1]=G(p[...,1],sy);return q*su
def skalieren(F,lo,A,su,sy):
    """Volumen + Äste: einheitlich su, dazu Längung sy oberhalb der Rose (wie bau.strecken). Neues Gitter, Feld neu abgetastet."""
    hi=lo+(np.array(F.shape)-1)*VOX;lo2=abb(lo,su,sy);hi2=abb(hi,su,sy);sh=np.ceil((hi2-lo2)/VOX).astype(int)+1
    yy=np.linspace(lo[1],hi[1],4000);Yn=G(yy,sy)*su
    gx=lo2[0]+np.arange(sh[0])*VOX;gy=lo2[1]+np.arange(sh[1])*VOX;gz=lo2[2]+np.arange(sh[2])*VOX
    ix=(gx/su-lo[0])/VOX;iy=(np.interp(gy,Yn,yy)-lo[1])/VOX;iz=(gz/su-lo[2])/VOX
    out=np.empty(sh,np.float32)
    for i in range(sh[0]):
        c=np.stack(np.meshgrid(np.full(1,ix[i]),iy,iz,indexing='ij'),0).reshape(3,-1)
        out[i]=ndi.map_coordinates(F,c,order=1,mode='nearest').reshape(sh[1],sh[2])*su
    A2=[dict(a,pfad=abb(a['pfad'],su,sy),J=abb(a['J'],su,sy),L=bogen(abb(a['pfad'],su,sy))) for a in A]
    return out,lo2,A2
def auf_laenge(n,L,anteil_y=.6):
    F0,lo0,A0=lade_v0(n);L0=A0[0]['L'];s=L/L0
    for it in range(3):
        sy=s**anteil_y;su=s/sy;F,lo,A=skalieren(F0,lo0,A0,su,sy)
        if abs(A[0]['L']-L)<.15:break
        s*=L/A[0]['L']
    print(' ',n,'Länge',round(L0,1),'→',round(A[0]['L'],1),'su',round(su,3),'sy',round(sy,3),flush=True);return F,lo,A
def ast(A,typ):
    c=[a for a in A if a['typ']==typ];return max(c,key=lambda a:a['L']) if c else None
def speichern(name,F,lo,A,extra=None):
    # Äste neu aus dem fertigen Volumen (die angeschweißten Sprosse sind jetzt echte Äste)
    B=aeste(F,lo,min_ast=1.0)
    for b in B:
        b['r_eltern']=float(-probe(F,lo,b['J'])[0]) if b['typ']!='stange' else 0.0
    speichere(name,F,lo)
    json.dump([dict(typ=b['typ'],pfad=b['pfad'].round(3).tolist(),J=np.asarray(b['J']).round(3).tolist(),von=b['von'],bei=b['bei'],L=b['L'],r_eltern=b['r_eltern']) for b in B],open('arbeit/%s_aeste.json'%name,'w'))
    print(' gespeichert',name,'Äste',[(b['typ'],round(b['L'],1)) for b in B],'Höhe',round(float(lo[1]+np.nonzero((F<0).any((0,2)))[0].max()*VOX),1),extra or '',flush=True)
def schweiss(Fh,loh,Ah,pos_anteil,ziel,spender,spender_typ,eltern_typ='stange',ast_anteil=None,fac=1.0,tief=.15,glatt=2.2,glatt_s=4.0):
    Fd,lod,Ad=lade_v0(spender);a=ast(Ad,spender_typ);el=ast(Ad,'stange') if a['von']==0 else Ad[a['von']]
    host=ast(Ah,eltern_typ);p=host['pfad']
    f=pos_anteil if pos_anteil is not None else anteil(el['pfad'],min(a['bei'],len(el['pfad'])-1))
    i=bei_anteil(p,f);M=p[i];b=tangente(p,i)
    Fh,info=anschweissen(Fh,loh,M,b,np.array(ziel,float),Fd,lod,a,el['pfad'],fac=fac,tief=tief)
    loh[:]=info['lo']
    if glatt:Fh=verschleifen(Fh,loh,np.array(info['M_h'])+np.array(info['d_h'])*info['r_h'],glatt*max(info['r_h'],info['r_b']*info['sq']),glatt_s)
    print('  angeschweißt',spender,spender_typ,'an',eltern_typ,'bei',round(f,2),'σ',round(info['sigma'],2),'Spross',round(info['L_spross'],1),'cm',flush=True);return Fh,info
def verschleifen(F,lo,m,r,s):
    i0=np.maximum(np.floor((m-r-lo)/VOX).astype(int),0);i1=np.minimum(np.ceil((m+r-lo)/VOX).astype(int)+1,np.array(F.shape))
    sl=tuple(slice(i0[i],i1[i]) for i in range(3));F=F.copy();F[sl]=abstumpfen(F[sl],lo+i0*VOX,m,r,s,1.0);return F
def stumpf(F,lo,A,typ='stange',r=1.6,s=3.0,k=1.0):
    p=ast(A,typ)['pfad'];m=p[-1]-(p[-1]-p[-4])/np.linalg.norm(p[-1]-p[-4])*0.4
    i0=np.maximum(np.floor((m-r-lo)/VOX).astype(int),0);i1=np.minimum(np.ceil((m+r-lo)/VOX).astype(int)+1,np.array(F.shape))
    sl=tuple(slice(i0[i],i1[i]) for i in range(3));F=F.copy();F[sl]=abstumpfen(F[sl],lo+i0*VOX,m,r,s,k);return F
ZIEL=dict(spiesser=11.5,gabler=17.0,sechser=23.0,achter=24.5)
def bau(stufe):
    for k in 'RL':
        t=time.time();print(stufe,k,flush=True)
        if stufe=='spiesser':
            F,lo,A=auf_laenge('p1'+k,ZIEL['spiesser']);F=stumpf(F,lo,A,r=1.8,s=3.5)
        elif stufe=='vg':
            F,lo,A=auf_laenge('p1'+k,ZIEL['gabler']);F,_=schweiss(F,lo,A,None,[0,.25,1],'men'+k,'vorn',fac=.8)
        elif stufe=='hg':
            F,lo,A=auf_laenge('p1'+k,ZIEL['gabler']);F,_=schweiss(F,lo,A,None,[0,.1,-1],'nor'+k,'hinten',fac=1.6)
        elif stufe in ('s_cap','s_men','s_nor'):
            q=stufe[2:];F,lo,A=auf_laenge(q+k,ZIEL['sechser'])
        elif stufe=='achter':
            F,lo,A=auf_laenge('men'+k,ZIEL['achter']);F,_=schweiss(F,lo,A,.62,[0,.6,1],'nor'+k,'vorn',eltern_typ='vorn',fac={'R':3.4,'L':4.6}[k])
        F=ndi.gaussian_filter(F,0.5).astype(np.float32)
        speichern(stufe+k,F,lo,A,'%.0fs'%(time.time()-t))
if __name__=='__main__':
    for s in sys.argv[1:]:bau(s)
