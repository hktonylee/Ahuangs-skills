// Compact light probes for the open colonnades. XZ voxels 2.5m, Y 1.25m.
// Sources: sky visibility, sunlit diffuse facade and ground, and one more
// iteration of interreflection. No runtime dependency on the C++ toolchain.
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;
constexpr int X=192,Z=300,Y=32,N=X*Z*Y;
struct V {
 float x,y,z;
 V operator+(V p) const {return {x+p.x,y+p.y,z+p.z};}
 V operator*(float a) const {return {x*a,y*a,z*a};}
 V operator*(V p) const {return {x*p.x,y*p.y,z*p.z};}
};
V albedo[]={{0,0,0},{.58,.19,.115},{.57,.54,.47},{.35,.39,.39},{.29,.33,.22}};
unsigned char occ[N];
V radiance[N],first[N],second[N];
float sky[N];
int at(int x,int y,int z){return x+X*(z+Z*y);}
int coord(float x,float y,float z){
 int i=floor(x/2.5)+96,j=floor(y/1.25)+1,k=floor(z/2.5)+198;
 if(i<0||i>=X||j<0||j>=Y||k<0||k>=Z)return -1;
 return at(i,j,k);
}
V pos(int i){return {(i%X-95.5f)*2.5f,(i/(X*Z)-.5f)*1.25f,(i/X%Z-197.5f)*2.5f};}
int near(V v){return coord(v.x,v.y,v.z);}
V sun={-.788,.341,.513};
int main(){
 float x,z,w,d,a,b;int mat;
 for(int i=0;i<X*Z;i++){auto p=pos(i);occ[i]=fabs(p.x)<95&&p.z>90?2:4;}
 while(scanf("%f%f%f%f%f%f%d",&x,&z,&w,&d,&a,&b,&mat)==7){
  for(int i=X*Z;i<N;i++){
   V p=pos(i);
   if(abs(p.x-x)<=w*.5&&abs(p.z-z)<=d*.5&&p.y>=a&&p.y<=b)occ[i]=mat;
  }
 }
 // Classify each exposed voxel face by a sun ray.
 for(int i=0;i<N;i++)if(occ[i]){
  V p=pos(i);int hits=0;float di=0;
  for(V n:{V{-1,0,0},V{0,1,0},V{0,0,1}}){
   V f=p+n*(n.y?1.25f:2.5f);
   int k=near(f);if(k<0||occ[k])continue;
   hits++;
   bool lit=true;
   for(int l=1;l<102;l++){int o=near(f+sun*(l*1.32f));if(o<0)break;if(occ[o]){lit=false;break;}}
   if(lit)di=max(di,-n.x*.788f+n.y*.341f+n.z*.513f);
  }
  radiance[i]=albedo[occ[i]]*(V{.17,.21,.27}+V{1.87,1.24,.725}*di);
 }
 // Integrate 40 stratified directions. Store only transfer paths to a surface.
 struct Ray{int hit,prev;float weight;};
 vector<Ray> links;vector<int> starts(N+1);
 for(int i=0;i<N;i++){
  starts[i]=links.size();if(occ[i])continue;
  V p=pos(i);int count=0;
  for(int k=0;k<40;k++){
   float v=(k+.5f)/20-1,theta=k*2.399963f,r=sqrt(1-v*v);
   V dir={r*cos(theta),v,r*sin(theta)};
   int prev=i;
   for(int l=1;l<=27;l++){
    int j=near(p+dir*(l*1.55f));if(j<0)break;
    if(occ[j]){
     links.push_back({j,prev,(1.f/(1.f+l*l*.0025f))/40.f});
     if(v>0)count++;break;
    }
    prev=j;
   }
  }
  sky[i]=1-count/20.f;
  for(int k=starts[i];k<links.size();k++)first[i]=first[i]+radiance[links[k].hit]*links[k].weight;
 }
 starts[N]=links.size();
 for(int i=0;i<N;i++)if(!occ[i]){
  second[i]=first[i];
  for(int k=starts[i];k<starts[i+1];k++){auto q=links[k];second[i]=second[i]+first[q.prev]*albedo[occ[q.hit]]*(q.weight*.82f);}
 }
 for(int pass=0;pass<2;pass++){
  vector<V> temp(N); vector<float> open(N);
  for(int i=0;i<N;i++){
   V p=pos(i);float sum=0;
   for(int j:{i,i,i,i,near(p+V{2.5,0,0}),near(p+V{-2.5,0,0}),near(p+V{0,0,2.5}),near(p+V{0,0,-2.5}),near(p+V{0,1.25,0}),near(p+V{0,-1.25,0})}){
    if(j>=0&&!(pass==0&&occ[j])){sum++;temp[i]=temp[i]+second[j];open[i]+=sky[j];}
   }
   if(sum>0){temp[i]=temp[i]*(1/sum);open[i]/=sum;}
  }
  copy(temp.begin(),temp.end(),second);copy(open.begin(),open.end(),sky);
 }
 for(int i=0;i<N;i++){
  V e=second[i];for(float c:{e.x*2,e.y*2,e.z*2,sky[i]})putchar(min(255,int(c*255+.5f)));
 }
}
