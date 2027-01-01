// Verdeckung je Raumpunkt: Dreiecke ins 2-cm-Gitter, dann 96 Strahlen je Punkt (Himmel zählt mehr als Boden).
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define NX 70
#define NY 78
#define NZ 160
#define F 2
#define GX (NX*F)
#define GY (NY*F)
#define GZ (NZ*F)
static unsigned char v[GZ][GY][GX],r[NZ][NY][NX];static float q[NZ][NY][NX],t[NZ][NY][NX];
int main(int c,char**a){const float A[3]={-1.4f,-.1f,-3.1f},S[3]={2.8f/GX,3.1f/GY,6.4f/GZ};FILE*f=fopen(a[1],"rb");float d[9];
 while(fread(d,4,9,f)==9){float e1=0,e2=0;for(int k=0;k<3;k++){e1+=pow(d[3+k]-d[k],2);e2+=pow(d[6+k]-d[k],2);}
  int n=(int)ceil(sqrt(fmax(e1,e2))/.008)+1;for(int i=0;i<=n;i++)for(int j=0;j<=n-i;j++){int p[3];for(int k=0;k<3;k++)p[k]=(int)floor((d[k]+(d[3+k]-d[k])*i/n+(d[6+k]-d[k])*j/n-A[k])/S[k]);
   if(p[0]>=0&&p[0]<GX&&p[1]>=0&&p[1]<GY&&p[2]>=0&&p[2]<GZ)v[p[2]][p[1]][p[0]]=1;}}fclose(f);
 enum{N=96};float R[N][3],W[N];for(int i=0;i<N;i++){float y=1-2*(i+.5f)/N,w=i*2.399963f,s=sqrtf(1-y*y);R[i][0]=s*cosf(w);R[i][1]=y;R[i][2]=s*sinf(w);W[i]=y>0?1.f:.62f;}
 for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){float o=0,g=0;
  float px=(x+.5f)*F,py=(y+.5f)*F,pz=(z+.5f)*F;
  for(int i=0;i<N;i++){float licht=W[i];g+=.81f;float s=1.6f;for(;s<62;s+=1){int X=px+R[i][0]*s,Y=py+R[i][1]*s,Z=pz+R[i][2]*s;if(X<0||Z<0||X>=GX||Z>=GZ||Y>=GY)break;if(Y<0)break;if(v[Z][Y][X]){licht*=.55f*(s/62)*(s/62);break;}}
   // Bodenstrahl: unter dem Wagen ist der Boden selbst dunkel
   if(R[i][1]<0&&licht>.2f){float k=(py*S[1]+A[1])/-R[i][1],bx=px*S[0]+A[0]+R[i][0]*k,bz=pz*S[2]+A[2]+R[i][2]*k;if(fabsf(bx)<1.05f&&fabsf(bz)<2.9f)licht*=.30f;}
   o+=licht;}
  q[z][y][x]=o/g;}
 // Punkte im Material mit hellem Rand mischen, damit nichts durchblutet
 for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){float s=0,w=0;for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){int X=x+i,Y=y+j,Z=z+k;if(X<0||Y<0||Z<0||X>=NX||Y>=NY||Z>=NZ)continue;float g=(i||j||k)?.35f:2.f;s+=q[Z][Y][X]*g;w+=g;}t[z][y][x]=s/w;}
 for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){float b=powf(fminf(1,t[z][y][x]/.52f),.9f);r[z][y][x]=(unsigned char)(255*(.10f+.90f*b));}
 f=fopen(a[2],"wb");fwrite(r,1,sizeof r,f);fclose(f);return 0;}
