// Optical depth and sun transmittance along hemisphere rays through the
// remnants of a convective cloud deck. A pair of coefficients per direction
// leaves sky colour and sun position grading to the real-time shader.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <thread>
#include <atomic>
using namespace std;
const int W=2048,H=512;
float field[128*128*128];
unsigned char result[W*H*2];
float at(int x,int y,int z){return field[(x&127)+128*(y&127)+16384*(z&127)];}
float mixf(float a,float b,float t){return a+t*(b-a);}
float s(float x){return x*x*(3-2*x);}
float noise(float x,float y,float z){
 int i=floor(x),j=floor(y),k=floor(z);
 float a=s(x-i),b=s(y-j),c=s(z-k);
 auto n=[&](int l){return mixf(mixf(at(i,j,l),at(i+1,j,l),a),mixf(at(i,j+1,l),at(i+1,j+1,l),a),b);};
 return mixf(n(k),n(k+1),c);
}
float density(float x,float y,float z,bool detail){
 float h=(y-1.84f)*1.76f;
 float edge=.33f*h*h+.5f*max(0.f,1.48f-y);
 float low=noise(x+.16f*y,y*1.13f,z);
 if(low<edge-.055f)return 0;
 float d=.628f*low+.22f*noise(z*2.21f-19,x*2.21f+10,y*2.21f)+.095f*noise(14+x*4.84f,y*4.84f,z*4.84f);
 if(detail)d+=.044f*noise(x*10.7f,z*10.7f,y*10.7f)+.028f*noise(z*23,y*23,x*23)+.017f*noise(z*43,x*43,y*43);
 else d+=.046f;
 return clamp((d-.522f-edge)*5.08f,0.f,1.f);
}
atomic<int> row;
void run(){
 for(int j=row++;j<H;j=row++){
   float a=1.5707963f*(j+.5f)/H;
   float ca=cos(a),sa=sin(a);
   for(int i=0;i<W;i++){
     const float theta=((i+.5f)/W-.5f)*6.2831853f;
     float ax=cos(theta)*ca,az=sin(theta)*ca;
     const float t0=1.26f/sa,t1=min(2.57f/sa,19.f);
     const float dt=(t1-t0)/58;
     float trans=1,bright=0;
     if(t1>t0)for(int k=0;k<58;k++){
       float t=t0+dt*(k+.5f),x=16.7f+t*ax,y=t*sa,z=2.5f+t*az;
       float f=density(x,y,z,true);
       if(f<.001f)continue;
       float shadow=0,ds=.046f;
       for(int m=0;m<5;m++){
         shadow+=ds*density(x-.788f*ds,y+.341f*ds,z+.513f*ds,false);
         ds*=1.93f;
       }
       float alpha=1-exp(-dt*f*13.5f);
       bright+=alpha*trans*(.082f+exp(-6.5f*shadow)*.86f+.095f*(y-1.72f));
       trans*=1-alpha;
       if(trans<.002f)break;
     }
     int k=(j*W+i)*2;
     result[k]=round((1-trans)*255);
     result[k+1]=round(clamp(bright,0.f,1.f)*255);
   }
 }
}
int main(){
 unsigned state=3197;
 for(auto &v:field){state=1664525*state+1013904223;v=state/4294967296.f;}
 vector<thread> workers;
 for(int i=0;i<5;i++)workers.emplace_back(run);
 for(auto &t:workers)t.join();
 fwrite(result,1,sizeof result,stdout);
}
