#include <algorithm>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <vector>
using namespace std;
struct Edge{double ax,ay,bx,by;};
struct Obs{double x,y,eye;int land,existing;};
struct Hit{double t;bool enter;};
struct Grid{
 int w,h;vector<uint8_t> land;vector<float> terrain,now,future,oldnow,oldfuture;vector<Edge> edges;vector<vector<int>> edgeids;vector<Obs> obs;
 static double cross(double x,double y,double u,double v){return x*v-y*u;}
 bool blocked(double H,double a,double b,double eye,double curvature) const{
  if(b-a<1e-13)return false;
  auto gap=[&](double t){return H+curvature*t*(1-t)-eye*(1-t);};
  double top=max(gap(a),gap(b));
  if(curvature>0){double t=(curvature+eye)/(2*curvature);if(t>a&&t<b)top=max(top,gap(t));}
  return top>1e-7;
 }
 bool trace(const Obs&o,int targetr,int targetc,int state,int mode)const{
  double dx=targetc+.5-o.x,dy=targetr+.5-o.y;double dist2=(dx*dx+dy*dy)*400;
  if(dist2<1e-16)return true;
  double C=.85714*dist2/(2*6371000.);
  int c=floor(o.x),r=floor(o.y),oc=c,orr=r;
  int sx=(dx>0)-(dx<0),sy=(dy>0)-(dy<0);
  double ax=sx?((sx>0?c+1:c)-o.x)/dx:1e100;
  double ay=sy?((sy>0?r+1:r)-o.y)/dy:1e100;
  double stepx=sx?abs(1/dx):1e100,stepy=sy?abs(1/dy):1e100;
  double t=0;bool inland=o.land;
  if(mode&&o.land==2){
   double len=hypot(dx,dy),px=o.x+dx/len*1e-7,py=o.y+dy/len*1e-7;inland=false;
   for(const auto&e:edges)if((e.ay>py)!=(e.by>py)){
    double crossing=e.ax+(py-e.ay)*(e.bx-e.ax)/(e.by-e.ay);if(crossing>px)inland=!inland;
   }
  }
  const vector<float>&H=mode?(state?future:now):(state?oldfuture:oldnow);
  vector<Hit> hits;hits.reserve(12);
  for(int iteration=0;iteration<w+h+10;iteration++){
   if(r<0||r>=h||c<0||c>=w)return false;
   int cell=r*w+c;double end=min(1.,min(ax,ay));double height=(c==oc&&r==orr)?o.eye-1.7:H[cell];
   if(!mode){if(blocked(height,t,end,o.eye,C))return false;}
   else{
    hits.clear();
    for(int id:edgeids[cell]){
     const auto&e=edges[id];double vx=e.bx-e.ax,vy=e.by-e.ay;
     double den=cross(dx,dy,vx,vy);if(abs(den)<1e-13)continue;
     double qx=e.ax-o.x,qy=e.ay-o.y;
     double ti=cross(qx,qy,vx,vy)/den,u=cross(qx,qy,dx,dy)/den;
     if(ti>t+1e-10&&ti<=end+1e-10&&u>=-1e-10&&u<=1+1e-10)hits.push_back({clamp(ti,t,end),cross(vx,vy,dx,dy)<0});
    }
    sort(hits.begin(),hits.end(),[](auto&a,auto&b){return a.t<b.t;});double begin=t;
    for(size_t k=0;k<hits.size();){
     double split=hits[k].t;bool enter=false,leave=false;size_t j=k;
     while(j<hits.size()&&abs(hits[j].t-split)<1e-9){enter|=hits[j].enter;leave|=!hits[j].enter;j++;}
     if(blocked(inland?height:0,begin,split,o.eye,C))return false;
     if(enter!=leave)inland=enter; // Opposite signs at a shared vertex mean a tangent.
     begin=split;k=j;
    }
    if(blocked(inland?height:0,begin,end,o.eye,C))return false;
   }
   if(end>=1-1e-12)return true;
   bool advancex=ax<=ay+1e-12,advancey=ay<=ax+1e-12;
   if(advancex){c+=sx;ax+=stepx;}if(advancey){r+=sy;ay+=stepy;}
   t=end;
  }
  return false;
 }
};
template<class T> void scalar(ifstream&f,T&v){f.read((char*)&v,sizeof(T));}
template<class T> void arrayin(ifstream&f,vector<T>&v,size_t n){v.resize(n);f.read((char*)v.data(),n*sizeof(T));}
int main(int argc,char**argv){
 if(argc!=3){cerr<<"input output\n";return 2;}ifstream f(argv[1],ios::binary);Grid g;int ne;scalar(f,g.w);scalar(f,g.h);scalar(f,ne);int n=g.w*g.h;arrayin(f,g.land,n);arrayin(f,g.terrain,n);arrayin(f,g.now,n);arrayin(f,g.future,n);arrayin(f,g.oldnow,n);arrayin(f,g.oldfuture,n);arrayin(f,g.edges,ne);int no;scalar(f,no);g.obs.resize(no);
 for(auto&o:g.obs){scalar(f,o.x);scalar(f,o.y);scalar(f,o.eye);scalar(f,o.land);scalar(f,o.existing);}if(!f){cerr<<"truncated input\n";return 3;}
 g.edgeids.resize(n);
 for(int i=0;i<ne;i++){auto&e=g.edges[i];int c0=max(0,(int)floor(min(e.ax,e.bx)-1e-9)),c1=min(g.w-1,(int)floor(max(e.ax,e.bx)+1e-9));int r0=max(0,(int)floor(min(e.ay,e.by)-1e-9)),r1=min(g.h-1,(int)floor(max(e.ay,e.by)+1e-9));for(int r=r0;r<=r1;r++)for(int c=c0;c<=c1;c++)g.edgeids[r*g.w+c].push_back(i);}
 ofstream out(argv[2],ios::binary);out.write((char*)&g.w,4);out.write((char*)&g.h,4);int count=0;
 for(int i=0;i<no;i++)for(int state=0;state<2;state++){
  auto&o=g.obs[i];if(!state&&!o.existing)continue;
  for(int mode=0;mode<2;mode++){
   vector<uint8_t>a(n,0);long visible=0;
   for(int r=max(0,(int)floor(o.y-100));r<min(g.h,(int)ceil(o.y+101));r++)for(int c=max(0,(int)floor(o.x-100));c<min(g.w,(int)ceil(o.x+101));c++){
    if(g.land[r*g.w+c])continue;double dx=c+.5-o.x,dy=r+.5-o.y;if(dx*dx+dy*dy>10000+1e-9)continue;
    bool v=g.trace(o,r,c,state,mode);a[r*g.w+c]=v;visible+=v;
   }
   out.write((char*)&i,4);out.write((char*)&state,4);out.write((char*)&mode,4);out.write((char*)a.data(),n);count++;cout<<i<<" "<<state<<" "<<mode<<" cells "<<visible<<"\n"<<flush;
  }
 }
 cout<<"records "<<count<<"\n";return out?0:4;
}
