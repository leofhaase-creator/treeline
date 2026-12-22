// Rechnet Licht je Eckpunkt vor (Wegverfolgung): Himmelslicht, Lampenlicht, weiche Sonnen-Sichtbarkeit.
// gcc -O3 -march=native -fopenmp backen.c -o backen -lm ; ./backen ein.bin aus.bin strahlen
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef struct{float x,y,z;}V;
static V v(float x,float y,float z){V r={x,y,z};return r;}
static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static V nrm(V a){float l=sqrtf(dot(a,a));return l>1e-12?mul(a,1/l):v(0,1,0);}
typedef struct{V a,e1,e2,n;float alb;}T;typedef struct{V lo,hi;int l,n;}N;
static T*tr;static int nt;static N*nd;static int nn=0;static int*ix;static V*ce;
static float ax(V a,int k){return k==0?a.x:k==1?a.y:a.z;}
static int kk;static int cmp(const void*a,const void*b){float d=ax(ce[*(int*)a],kk)-ax(ce[*(int*)b],kk);return d<0?-1:d>0;}
static void bnd(N*q,int s,int n){V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9);for(int i=s;i<s+n;i++){T*t=tr+ix[i];V p[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};
 for(int j=0;j<3;j++){lo=v(fminf(lo.x,p[j].x),fminf(lo.y,p[j].y),fminf(lo.z,p[j].z));hi=v(fmaxf(hi.x,p[j].x),fmaxf(hi.y,p[j].y),fmaxf(hi.z,p[j].z));}}
 float e=1e-5;q->lo=sub(lo,v(e,e,e));q->hi=add(hi,v(e,e,e));}
static void build(int me,int s,int n){bnd(nd+me,s,n);if(n<=4){nd[me].l=s;nd[me].n=n;return;}
 V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9);for(int i=s;i<s+n;i++){V p=ce[ix[i]];lo=v(fminf(lo.x,p.x),fminf(lo.y,p.y),fminf(lo.z,p.z));hi=v(fmaxf(hi.x,p.x),fmaxf(hi.y,p.y),fmaxf(hi.z,p.z));}
 V d=sub(hi,lo);kk=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);qsort(ix+s,n,sizeof(int),cmp);int l=nn;nn+=2;nd[me].l=l;nd[me].n=0;int h=n/2;build(l,s,h);build(l+1,s+h,n-h);}
static inline float box(N*q,V o,V i,float tm){float a=(q->lo.x-o.x)*i.x,b=(q->hi.x-o.x)*i.x,c=(q->lo.y-o.y)*i.y,d=(q->hi.y-o.y)*i.y,e=(q->lo.z-o.z)*i.z,f=(q->hi.z-o.z)*i.z;
 float n=fmaxf(fmaxf(fminf(a,b),fminf(c,d)),fminf(e,f)),x=fminf(fminf(fmaxf(a,b),fmaxf(c,d)),fmaxf(e,f));return (x>=fmaxf(n,0)&&n<tm)?fmaxf(n,0):1e30f;}
static int hit(V o,V d,float tm,int any,float*to){V i=v(1/(fabsf(d.x)<1e-9?1e-9f:d.x),1/(fabsf(d.y)<1e-9?1e-9f:d.y),1/(fabsf(d.z)<1e-9?1e-9f:d.z));int st[96],sp=0,best=-1;st[sp++]=0;
 while(sp){N*q=nd+st[--sp];if(box(q,o,i,tm)>=1e30f)continue;
  if(q->n){for(int k=q->l;k<q->l+q->n;k++){T*t=tr+ix[k];V p=cross(d,t->e2);float D=dot(t->e1,p);if(fabsf(D)<1e-12f)continue;float iD=1/D;V s=sub(o,t->a);float u=dot(s,p)*iD;if(u<0||u>1)continue;V w=cross(s,t->e1);float vv=dot(d,w)*iD;if(vv<0||u+vv>1)continue;float r=dot(t->e2,w)*iD;if(r>1e-4f&&r<tm){tm=r;best=ix[k];if(any)return best;}}}
  else{float a=box(nd+q->l,o,i,tm),b=box(nd+q->l+1,o,i,tm);if(a<b){if(b<1e30f)st[sp++]=q->l+1;if(a<1e30f)st[sp++]=q->l;}else{if(a<1e30f)st[sp++]=q->l;if(b<1e30f)st[sp++]=q->l+1;}}}
 *to=tm;return best;}
static inline float rn(uint32_t*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return (*s>>8)*(1.f/16777216.f);}
typedef struct{float x,y,z,i;}L;static L*la;static int nl;
static float lampe(V p,V n,uint32_t*s){if(!nl)return 0;float e=0;for(int k=0;k<nl;k++){V c=v(la[k].x+(rn(s)-.5f)*.12f,la[k].y+(rn(s)-.5f)*.12f,la[k].z+(rn(s)-.5f)*.12f);V d=sub(c,p);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);float co=dot(d,n);if(co<=0)continue;float g=co*la[k].i/fmaxf(r2,.09f);if(g<.0015f)continue;float t;if(hit(p,d,r-.09f,1,&t)<0)e+=g;}return e;}
// Innenräume (konvex, je 8 Ebenen) und Öffnungen (Rechtecke): Himmelslicht wird gezielt durch die Öffnungen gesucht
static float*ra,*po;static int nr,np;
static int drin(V p){for(int i=0;i<nr;i++){int ok=1;for(int k=0;k<8;k++){float*q=ra+32*i+4*k;if(q[0]*p.x+q[1]*p.y+q[2]*p.z>q[3]){ok=0;break;}}if(ok)return 1;}return 0;}
static float durch(V p,V n,uint32_t*s){int k=(int)(rn(s)*np);if(k>=np)k=np-1;float*q=po+9*k;float a=rn(s),b=rn(s);V e=v(q[3],q[4],q[5]),f=v(q[6],q[7],q[8]),c=v(q[0]+a*e.x+b*f.x,q[1]+a*e.y+b*f.y,q[2]+a*e.z+b*f.z),d=sub(c,p);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);
 float co=dot(d,n);if(co<=0||d.y<=0)return 0;V m=cross(e,f);float A=sqrtf(dot(m,m));float cp=fabsf(dot(m,d))/A,g=co*cp*A/(3.14159f*fmaxf(r2,.02f))*np;if(g>4)g=4;float t;return hit(p,d,1e9,1,&t)<0?g:0;}
static float lampe1(V p,V n,uint32_t*s){if(!nl)return 0;L*l=la;const int nn_=nl;int k=(int)(rn(s)*nl);if(k>=nl)k=nl-1;V c=v(l[k].x,l[k].y,l[k].z),d=sub(c,p);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);float co=dot(d,n);if(co<=0)return 0;float g=co*l[k].i/fmaxf(r2,.09f),t;if(g<.002f)return 0;return hit(p,d,r-.09f,1,&t)<0?g*nn_:0;}
static V hemi(V n,float a,float b){float r=sqrtf(a),f=6.2831853f*b;V t=fabsf(n.y)<.9f?nrm(cross(n,v(0,1,0))):nrm(cross(n,v(1,0,0))),q=cross(n,t);return nrm(add(add(mul(t,r*cosf(f)),mul(q,r*sinf(f))),mul(n,sqrtf(fmaxf(0,1-a)))));}
static void solve4(double A[4][4],double b[4]){for(int i=0;i<4;i++){for(int j=i+1;j<4;j++){double f=A[j][i]/A[i][i];for(int k=i;k<4;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i];}}for(int i=3;i>=0;i--){for(int k=i+1;k<4;k++)b[i]-=A[i][k]*b[k];b[i]/=A[i][i];}}
int main(int c,char**g){FILE*f=fopen(g[1],"rb");int h[5];fread(h,4,5,f);nr=h[3];np=h[4];nt=h[0];int nv=h[1];nl=h[2];float*td=malloc(nt*40ul);fread(td,40,nt,f);float*vd=malloc(nv*24ul);fread(vd,24,nv,f);la=malloc(16*nl+16);fread(la,16,nl,f);ra=malloc(128*nr+4);fread(ra,128,nr,f);po=malloc(36*np+4);fread(po,36,np,f);fclose(f);
 tr=malloc(sizeof(T)*nt);ix=malloc(4*nt);ce=malloc(sizeof(V)*nt);nd=malloc(sizeof(N)*(2*nt+4));
 for(int i=0;i<nt;i++){float*p=td+10*i;V a=v(p[0],p[1],p[2]),b=v(p[3],p[4],p[5]),d=v(p[6],p[7],p[8]);tr[i].a=a;tr[i].e1=sub(b,a);tr[i].e2=sub(d,a);tr[i].n=nrm(cross(tr[i].e1,tr[i].e2));tr[i].alb=p[9];ix[i]=i;ce[i]=mul(add(add(a,b),d),1/3.f);}
 nn=1;build(0,0,nt);int S=atoi(g[3]);float*o=malloc(nv*28ul);
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<nv;i++){uint32_t s=2654435761u*(i+1)|1;for(int k=0;k<4;k++)rn(&s);V n=nrm(v(vd[6*i+3],vd[6*i+4],vd[6*i+5])),p=add(v(vd[6*i],vd[6*i+1],vd[6*i+2]),mul(n,.005f));
  double A[4][4]={{0}},B[4]={0};float sk=0,lp=0;int bk=0;float r1=rn(&s),r2=rn(&s);for(int k=0;k<4;k++)A[k][k]=k?.02*S:.004*S;B[0]=.002*S;
  for(int q=0;q<8;q++)lp+=lampe(p,n,&s)/8*S;
  for(int q=0;q<S;q++){float a=(q+r1)/S,b=fmodf(q*.61803399f+r2,1.f);V d=hemi(n,a,b),x=p;float w=1;int frei=0,ip=np&&drin(x);if(ip)sk+=durch(x,n,&s);
   for(int t=0;t<6;t++){float tm=1e9;int y=hit(x,d,1e9,0,&tm);V hn;float al;
    if(y<0){if(d.y>=0){if(!ip)sk+=w;if(!t)frei=1;break;}tm=-x.y/d.y;if(tm<0)break;hn=v(0,1,0);al=.2f;}
    else{hn=tr[y].n;al=tr[y].alb;if(dot(hn,d)>0){if(!t){bk++;break;}hn=mul(hn,-1);}}
    x=add(add(x,mul(d,tm)),mul(hn,.002f));w*=al;if(w<.02f)break;lp+=w*lampe1(x,hn,&s);ip=np&&drin(x);if(ip)sk+=w*durch(x,hn,&s);d=hemi(hn,rn(&s),rn(&s));if(t==5)break;}
   {V d0=hemi(n,a,b);if(d0.y>0){float e[4]={1,d0.x,d0.y,d0.z};for(int u=0;u<4;u++){for(int z=0;z<4;z++)A[u][z]+=e[u]*e[z];B[u]+=e[u]*frei;}}}}
  solve4(A,B);float un=(1+n.y)/2+(1-n.y)/2*.2f;o[7*i]=sk/S/un;o[7*i+1]=lp/S;for(int k=0;k<4;k++)o[7*i+2+k]=B[k];o[7*i+6]=(float)bk/S;}
 f=fopen(g[2],"wb");fwrite(o,28,nv,f);fclose(f);return 0;}
