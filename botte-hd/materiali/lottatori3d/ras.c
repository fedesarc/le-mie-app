// gcc -O3 -march=native -ffast-math -shared -fPIC ras.c -o ras.so -lm
#include <math.h>
#include <stdint.h>
// z-buffer: xy in pixel, w=1/z per vertice; I=faccia, B=baricentriche corrette in prospettiva (2 float), Z=distanza
void vista(int nf,const int*F,const float*X,const float*Y,const float*Z,int W,int H,int*I,float*D,float*B){
 for(int f=0;f<nf;f++){int a=F[f*3],b=F[f*3+1],c=F[f*3+2];float x0=X[a],x1=X[b],x2=X[c],y0=Y[a],y1=Y[b],y2=Y[c],d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9f)continue;
  int l=fmaxf(0,floorf(fminf(x0,fminf(x1,x2))-.5f)),r=fminf(W-1,ceilf(fmaxf(x0,fmaxf(x1,x2)))),t=fmaxf(0,floorf(fminf(y0,fminf(y1,y2))-.5f)),q=fminf(H-1,ceilf(fmaxf(y0,fmaxf(y1,y2))));
  float wa=1/Z[a],wb=1/Z[b],wc=1/Z[c];
  for(int j=t;j<=q;j++)for(int i=l;i<=r;i++){float gx=i+.5f,gy=j+.5f,u=((gx-x0)*(y2-y0)-(x2-x0)*(gy-y0))/d,v=((x1-x0)*(gy-y0)-(gx-x0)*(y1-y0))/d;if(u<-1e-5f||v<-1e-5f||u+v>1.00001f)continue;
   float w=wa*(1-u-v)+wb*u+wc*v,z=1/w;long k=(long)j*W+i;if(z<D[k]){D[k]=z;I[k]=f;B[k*2]=u*wb*z;B[k*2+1]=v*wc*z;}}}}
// atlante: per ogni texel la faccia e le baricentriche (margine di pochi pixel oltre il bordo)
void atlante(int nf,const int*F,const float*U,int S,float m,int*I,float*B){float*E=__builtin_malloc((long)S*S*4);for(long k=0;k<(long)S*S;k++)E[k]=1e9;
 for(int f=0;f<nf;f++){const float*a=U+F[f*3]*2,*b=U+F[f*3+1]*2,*c=U+F[f*3+2]*2;float x0=a[0],y0=a[1],x1=b[0],y1=b[1],x2=c[0],y2=c[1],d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9f)continue;float s=d>0?1:-1;
  float l0=hypotf(x2-x1,y2-y1),l1=hypotf(x0-x2,y0-y2),l2=hypotf(x1-x0,y1-y0),ad=fabsf(d);
  int l=fmaxf(0,fminf(x0,fminf(x1,x2))-m-1),r=fminf(S-1,fmaxf(x0,fmaxf(x1,x2))+m+1),t=fmaxf(0,fminf(y0,fminf(y1,y2))-m-1),q=fminf(S-1,fmaxf(y0,fmaxf(y1,y2))+m+1);
  for(int j=t;j<=q;j++)for(int i=l;i<=r;i++){float gx=i+.5f,gy=j+.5f,u=((gx-x0)*(y2-y0)-(x2-x0)*(gy-y0))/d,v=((x1-x0)*(gy-y0)-(gx-x0)*(y1-y0))/d,w=1-u-v;
   float e=fmaxf(0,fmaxf(-w*ad/l0,fmaxf(-u*ad/l1,-v*ad/l2)));if(e>m)continue;long k=(long)j*S+i;if(e<E[k]){E[k]=e;I[k]=f;B[k*2]=u;B[k*2+1]=v;}}}__builtin_free(E);}
