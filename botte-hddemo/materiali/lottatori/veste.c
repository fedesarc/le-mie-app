#include <math.h>
#include <string.h>
// colpo piu' lontano lungo la normale: per ogni punto, fra i triangoli della sua classe, con la faccia rivolta in fuori
void lancia(int n,const float*o,const float*d,const int*co,int m,const float*t,const float*tn,const int*ct,float lo,const float*hi,float cmin,float*td,int*ti){
#pragma omp parallel for schedule(dynamic,64)
 for(int i=0;i<n;i++){const float*O=o+3*i,*D=d+3*i;float best=-1e9;int bi=-1;
  for(int j=0;j<m;j++){if(!(co[i]&ct[j]))continue;const float*A=t+9*j;float cx=A[0]-O[0],cy=A[1]-O[1],cz=A[2]-O[2];if(cx*cx+cy*cy+cz*cz>3600)continue;const float*N=tn+3*j;float dn=N[0]*D[0]+N[1]*D[1]+N[2]*D[2];if(dn<cmin)continue;
   float e1x=A[3]-A[0],e1y=A[4]-A[1],e1z=A[5]-A[2],e2x=A[6]-A[0],e2y=A[7]-A[1],e2z=A[8]-A[2];float px=D[1]*e2z-D[2]*e2y,py=D[2]*e2x-D[0]*e2z,pz=D[0]*e2y-D[1]*e2x;float de=e1x*px+e1y*py+e1z*pz;if(fabsf(de)<1e-9f)continue;float inv=1/de,tx=-cx,ty=-cy,tz=-cz;float u=(tx*px+ty*py+tz*pz)*inv;if(u<-1e-4f||u>1.0001f)continue;float qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x;float v=(D[0]*qx+D[1]*qy+D[2]*qz)*inv;if(v<-1e-4f||u+v>1.0001f)continue;float s=(e2x*qx+e2y*qy+e2z*qz)*inv;if(s<lo||s>hi[i])continue;if(s>best){best=s;bi=j;}}
  td[i]=best;ti[i]=bi;}}
// triangoli nella tavola: a ogni punto il suo triangolo e i pesi (pd = margine in punti)
void tavola(int m,const float*uv,int W,int H,int*id,float*b,float mar){
 for(int i=0;i<W*H;i++)id[i]=-1;
 for(int ps=0;ps<2;ps++)for(int j=0;j<m;j++){const float*a=uv+6*j;float x0=a[0]*W,y0=a[1]*H,x1=a[2]*W,y1=a[3]*H,x2=a[4]*W,y2=a[5]*H;float de=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(de)<1e-9f)continue;float M=ps?mar:0;int ax=floorf(fminf(x0,fminf(x1,x2))-M),bx=ceilf(fmaxf(x0,fmaxf(x1,x2))+M),ay=floorf(fminf(y0,fminf(y1,y2))-M),by=ceilf(fmaxf(y0,fmaxf(y1,y2))+M);if(ax<0)ax=0;if(ay<0)ay=0;if(bx>W-1)bx=W-1;if(by>H-1)by=H-1;
  float l0=hypotf(x1-x2,y1-y2)/fabsf(de),l1=hypotf(x2-x0,y2-y0)/fabsf(de),l2=hypotf(x1-x0,y1-y0)/fabsf(de);
  for(int y=ay;y<=by;y++)for(int x=ax;x<=bx;x++){int k=y*W+x;if(id[k]>=0)continue;float X=x+.5f,Y=y+.5f;float w1=((X-x0)*(y2-y0)-(x2-x0)*(Y-y0))/de,w2=((x1-x0)*(Y-y0)-(X-x0)*(y1-y0))/de,w0=1-w1-w2;if(w0<-M*l0-1e-5f||w1<-M*l1-1e-5f||w2<-M*l2-1e-5f)continue;if(ps){if(w0<0)w0=0;if(w1<0)w1=0;if(w2<0)w2=0;float s=w0+w1+w2;w0/=s;w1/=s;w2/=s;}id[k]=j;b[3*k]=w0;b[3*k+1]=w1;b[3*k+2]=w2;}}}
