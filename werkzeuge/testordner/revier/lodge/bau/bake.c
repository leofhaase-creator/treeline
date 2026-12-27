// Lichtberechnung je Eckpunkt: Tag (Himmel + Sonnenabpraller, RGB) und Lampen (1 Kanal)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef struct{float x,y,z;}V;typedef struct{V lo,hi;int l,n;}N;
static V sb(V a,V b){return(V){a.x-b.x,a.y-b.y,a.z-b.z};}static V ad(V a,V b,float s){return(V){a.x+b.x*s,a.y+b.y*s,a.z+b.z*s};}static float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cr(V a,V b){return(V){a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static V nm(V a){float l=1/sqrtf(dt(a,a)+1e-20f);return(V){a.x*l,a.y*l,a.z*l};}
int nv,nt,nl;V*P,*Nn,*Al;int*I,*MB;float*L;N*T;int nn;int*O;V*C;
typedef struct{V a,e1,e2;}Tr;Tr*TR;
static void bb(int s,int e,V*lo,V*hi){*lo=(V){1e9,1e9,1e9};*hi=(V){-1e9,-1e9,-1e9};for(int i=s;i<e;i++)for(int k=0;k<3;k++){V p=P[I[O[i]*3+k]];lo->x=fminf(lo->x,p.x);lo->y=fminf(lo->y,p.y);lo->z=fminf(lo->z,p.z);hi->x=fmaxf(hi->x,p.x);hi->y=fmaxf(hi->y,p.y);hi->z=fmaxf(hi->z,p.z);}}
static float ar(V a,V b){V d=sb(b,a);return d.x*d.y+d.y*d.z+d.z*d.x;}
static void build(int me,int s,int e){N*n=&T[me];bb(s,e,&n->lo,&n->hi);if(e-s<=4){n->l=s;n->n=e-s;return;}V cl={1e9,1e9,1e9},ch={-1e9,-1e9,-1e9};for(int i=s;i<e;i++){V c=C[O[i]];cl.x=fminf(cl.x,c.x);cl.y=fminf(cl.y,c.y);cl.z=fminf(cl.z,c.z);ch.x=fmaxf(ch.x,c.x);ch.y=fmaxf(ch.y,c.y);ch.z=fmaxf(ch.z,c.z);}
 float best=1e30;int ba=-1,bs=0;enum{K=16};for(int a=0;a<3;a++){float lo=((float*)&cl)[a],hi=((float*)&ch)[a];if(hi-lo<1e-6)continue;int cn[K]={0};V l[K],h[K];for(int k=0;k<K;k++){l[k]=(V){1e9,1e9,1e9};h[k]=(V){-1e9,-1e9,-1e9};}for(int i=s;i<e;i++){int k=(((float*)&C[O[i]])[a]-lo)/(hi-lo)*K;if(k>=K)k=K-1;cn[k]++;for(int j=0;j<3;j++){V p=P[I[O[i]*3+j]];l[k].x=fminf(l[k].x,p.x);l[k].y=fminf(l[k].y,p.y);l[k].z=fminf(l[k].z,p.z);h[k].x=fmaxf(h[k].x,p.x);h[k].y=fmaxf(h[k].y,p.y);h[k].z=fmaxf(h[k].z,p.z);}}
  float ra[K];int rc[K];V rl={1e9,1e9,1e9},rh={-1e9,-1e9,-1e9};int c=0;for(int k=K-1;k>0;k--){c+=cn[k];rl.x=fminf(rl.x,l[k].x);rl.y=fminf(rl.y,l[k].y);rl.z=fminf(rl.z,l[k].z);rh.x=fmaxf(rh.x,h[k].x);rh.y=fmaxf(rh.y,h[k].y);rh.z=fmaxf(rh.z,h[k].z);rc[k]=c;ra[k]=c?ar(rl,rh):0;}
  rl=(V){1e9,1e9,1e9};rh=(V){-1e9,-1e9,-1e9};c=0;for(int k=0;k<K-1;k++){c+=cn[k];rl.x=fminf(rl.x,l[k].x);rl.y=fminf(rl.y,l[k].y);rl.z=fminf(rl.z,l[k].z);rh.x=fmaxf(rh.x,h[k].x);rh.y=fmaxf(rh.y,h[k].y);rh.z=fmaxf(rh.z,h[k].z);if(!c||!rc[k+1])continue;float co=c*ar(rl,rh)+rc[k+1]*ra[k+1];if(co<best){best=co;ba=a;bs=k;}}}
 int m;if(ba<0)m=(s+e)/2;else{float lo=((float*)&cl)[ba],hi=((float*)&ch)[ba];int i=s,j=e-1;while(i<=j){int k=(((float*)&C[O[i]])[ba]-lo)/(hi-lo)*K;if(k>=K)k=K-1;if(k<=bs)i++;else{int t=O[i];O[i]=O[j];O[j]=t;j--;}}m=i;if(m==s||m==e)m=(s+e)/2;}
 int l=nn;nn+=2;n->l=l;n->n=0;build(l,s,m);build(l+1,m,e);}
static inline float bx(const N*n,V o,V d,float t){float a=(n->lo.x-o.x)*d.x,b=(n->hi.x-o.x)*d.x,c=fminf(a,b),e=fmaxf(a,b);a=(n->lo.y-o.y)*d.y;b=(n->hi.y-o.y)*d.y;c=fmaxf(c,fminf(a,b));e=fminf(e,fmaxf(a,b));a=(n->lo.z-o.z)*d.z;b=(n->hi.z-o.z)*d.z;c=fmaxf(c,fminf(a,b));e=fminf(e,fmaxf(a,b));return e>=fmaxf(c,0)&&c<t?c:1e30f;}
static int trace(V o,V d,float*tm,float*uu,float*vv,int any){V i={1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z)};int st[64],sp=0,h=-1;st[sp++]=0;while(sp){N*n=&T[st[--sp]];if(bx(n,o,i,*tm)>1e29f)continue;if(n->n){for(int k=0;k<n->n;k++){Tr*t=&TR[n->l+k];V p=cr(d,t->e2);float D=dt(t->e1,p);if(fabsf(D)<1e-12f)continue;D=1/D;V s=sb(o,t->a);float u=dt(s,p)*D;if(u<0||u>1)continue;V q=cr(s,t->e1);float v=dt(d,q)*D;if(v<0||u+v>1)continue;float w=dt(t->e2,q)*D;if(w>1e-4f&&w<*tm){*tm=w;*uu=u;*vv=v;h=n->l+k;if(any)return h;}}}
  else{float a=bx(&T[n->l],o,i,*tm),b=bx(&T[n->l+1],o,i,*tm);if(a<b){if(b<1e29f)st[sp++]=n->l+1;st[sp++]=n->l;}else{if(a<1e29f)st[sp++]=n->l;if(b<1e29f)st[sp++]=n->l+1;}}}return h;}
static V SD;static float SC[3]={2.9,2.5,1.95};
typedef struct{float c[4];}F4;F4*E,*D0,*Out;int S,PASS;
static V sky(V d){float u=d.y;if(u<0)return(V){.10,.14,.05};float h=powf(1-u,3);return(V){.52+.40*h,.70+.24*h,1.0-.06*h};}
static inline unsigned rn(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return*s;}
#define RF (rn(&s)*2.3283064e-10f)
static int next;static pthread_mutex_t mu=PTHREAD_MUTEX_INITIALIZER;
static void*wk(void*_){for(;;){pthread_mutex_lock(&mu);int b=next;next+=2000;pthread_mutex_unlock(&mu);if(b>=nv)return 0;for(int v=b;v<b+2000&&v<nv;v++){unsigned s=v*2654435761u^(PASS*77777+1);for(int k=0;k<8;k++)rn(&s);if(!s)s=1;V n=Nn[v],o=ad(P[v],n,.006f);
  if(PASS==0){F4 r={{0,0,0,0}};float nl0=dt(n,SD);if(nl0>0){float t=1e9,u,w;if(trace(o,SD,&t,&u,&w,1)<0)for(int k=0;k<3;k++)r.c[k]=SC[k]*nl0;}
   for(int l=0;l<nl;l++){float*q=L+l*5;float a=0;int m=6;for(int k=0;k<m;k++){V p={q[0]+(RF-.5f)*q[4],q[1]+(RF-.5f)*q[4],q[2]+(RF-.5f)*q[4]};V d=sb(p,o);float r2=dt(d,d),di=sqrtf(r2);d=ad((V){0,0,0},d,1/di);float c=dt(n,d);if(c<=0||di>16)continue;float t=di-.17f,u,w;if(t>0&&trace(o,d,&t,&u,&w,1)>=0)continue;a+=c/(r2+.12f);}r.c[3]+=a/m*q[3];}D0[v]=r;continue;}
  V t1=nm(cr(fabsf(n.y)>.9f?(V){1,0,0}:(V){0,1,0},n)),t2=cr(n,t1);F4 a={{0,0,0,0}};int g=(int)sqrtf(S);for(int i=0;i<g*g;i++){float u=(i%g+RF)/g,w=(i/g+RF)/g*6.2831853f,q=sqrtf(u);V d=ad(ad(ad((V){0,0,0},t1,q*cosf(w)),t2,q*sinf(w)),n,sqrtf(1-u));float t=1e9,hu,hv;int h=trace(o,d,&t,&hu,&hv,0);if(h<0){V c=sky(d);a.c[0]+=c.x;a.c[1]+=c.y;a.c[2]+=c.z;}else{int q3=O[h];V gn=cr(TR[h].e1,TR[h].e2);if(dt(gn,d)>0&&MB[q3]!=2)continue;int*x=I+q3*3;float w0=1-hu-hv;for(int k=0;k<4;k++){float al=0,e=0;for(int j=0;j<3;j++){float wj=j==0?w0:j==1?hu:hv;int vi=x[j];float A=k<3?((float*)&Al[vi])[k]:(Al[vi].x*1.0f+Al[vi].y*.7f+Al[vi].z*.3f)/2;al+=wj*A;e+=wj*(E[vi].c[k]+D0[vi].c[k]);}a.c[k]+=al*e;}}}
  for(int k=0;k<4;k++)Out[v].c[k]=a.c[k]/(g*g);}}}
static void run(){next=0;pthread_t t[4];for(int i=0;i<4;i++)pthread_create(t+i,0,wk,0);for(int i=0;i<4;i++)pthread_join(t[i],0);}
int main(int ac,char**av){int fin=ac>1?atoi(av[1]):144;FILE*f=fopen("scene.raw","rb");int h[3];fread(h,4,3,f);nv=h[0];nt=h[1];nl=h[2];L=malloc(nl*20);fread(L,20,nl,f);P=malloc(nv*12);Nn=malloc(nv*12);Al=malloc(nv*12);for(int i=0;i<nv;i++){fread(P+i,12,1,f);fread(Nn+i,12,1,f);fread(Al+i,12,1,f);}I=malloc(nt*12);fread(I,12,nt,f);MB=malloc(nt*4);fread(MB,4,nt,f);
 int m=0;for(int i=0;i<nt;i++)if(MB[i]!=1){memmove(I+m*3,I+i*3,12);MB[m++]=MB[i];}nt=m;O=malloc(nt*4);C=malloc(nt*12);T=malloc(sizeof(N)*nt*2);for(int i=0;i<nt;i++){O[i]=i;V c=ad(ad(P[I[i*3]],P[I[i*3+1]],1),P[I[i*3+2]],1);C[i]=c;}nn=1;build(0,0,nt);TR=malloc(sizeof(Tr)*nt);for(int i=0;i<nt;i++){int*x=I+O[i]*3;TR[i]=(Tr){P[x[0]],sb(P[x[1]],P[x[0]]),sb(P[x[2]],P[x[0]])};}
 SD=nm((V){-.62,.74,.72});E=calloc(nv,16);D0=calloc(nv,16);Out=calloc(nv,16);PASS=0;run();fprintf(stderr,"direkt fertig\n");int sm[4]={36,49,64,fin};for(PASS=1;PASS<=4;PASS++){S=sm[PASS-1];run();F4*t=E;E=Out;Out=t;fprintf(stderr,"Durchgang %d\n",PASS);}
 for(int i=0;i<nv;i++)E[i].c[3]+=D0[i].c[3];f=fopen("light.raw","wb");fwrite(E,16,nv,f);return 0;}
