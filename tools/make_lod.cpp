// Half-edge-collapse simplifier: keeps the original vertices, only writes a shorter index list,
// so distant horses share the full model's vertex, UV and skin data.
// in: u32 nv, u32 nt, u32 target, f32 pos[nv*3], u32 idx[nt*3], and if some points must stay: u32 count, u32 their numbers   out: u32 idx[]
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <map>
#include <queue>
#include <set>
#include <tuple>
#include <vector>
using namespace std; typedef array<double,3> D3; struct Q{double a[10]={0};void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}
 double ev(D3 p)const{double x=p[0],y=p[1],z=p[2];return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
D3 sub(D3 a,D3 b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}D3 cr(D3 a,D3 b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}double dt(D3 a,D3 b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
Q pl(D3 n,double d,double w){Q q;double v[4]={n[0],n[1],n[2],d};int k=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)q.a[k++]=v[i]*v[j]*w;return q;}
int main(){unsigned h[3];fread(h,4,3,stdin);unsigned nv=h[0],nt=h[1],tg=h[2];vector<float>f(nv*3);vector<unsigned>ix(nt*3);fread(f.data(),4,nv*3,stdin);fread(ix.data(),4,nt*3,stdin);unsigned nl=0;vector<unsigned>lk;if(fread(&nl,4,1,stdin)==1){lk.resize(nl);fread(lk.data(),4,nl,stdin);}
 map<array<int,3>,int>W;vector<int>w(nv);vector<D3>P;vector<int>rep;for(unsigned i=0;i<nv;i++){array<int,3>k;for(int c=0;c<3;c++)k[c]=lround(f[i*3+c]*1e5);auto it=W.find(k);if(it==W.end()){W[k]=P.size();w[i]=P.size();P.push_back({f[i*3],f[i*3+1],f[i*3+2]});rep.push_back(i);}else w[i]=it->second;}
 int n=P.size();vector<array<int,3>>T(nt);vector<char>al(nt,1);vector<set<int>>vt(n);vector<Q>q(n);map<pair<int,int>,int>ec;int live=0;
 for(unsigned t=0;t<nt;t++){for(int c=0;c<3;c++)T[t][c]=w[ix[t*3+c]];auto&x=T[t];if(x[0]==x[1]||x[1]==x[2]||x[0]==x[2]){al[t]=0;continue;}live++;D3 m=cr(sub(P[x[1]],P[x[0]]),sub(P[x[2]],P[x[0]]));double l=sqrt(dt(m,m))+1e-15;for(auto&v:m)v/=l;Q k=pl(m,-dt(m,P[x[0]]),l);for(int c=0;c<3;c++){q[x[c]].add(k);vt[x[c]].insert(t);int a=x[c],b=x[(c+1)%3];ec[{min(a,b),max(a,b)}]++;}}
 for(auto&e:ec)if(e.second==1){auto[a,b]=e.first;for(int v:{a,b}){Q k=pl({1,0,0},-P[v][0],1e-5);k.add(pl({0,1,0},-P[v][1],1e-5));k.add(pl({0,0,1},-P[v][2],1e-5));q[v].add(k);}}
 typedef tuple<double,int,int,int,int>E;priority_queue<E,vector<E>,greater<E>>H;vector<int>st(n,0);vector<char>dead(n,0),fix(n,0);for(unsigned v:lk)fix[w[v]]=1;
 auto push=[&](int a,int b){Q s=q[a];s.add(q[b]);D3 d=sub(P[a],P[b]);double L=dt(d,d)*1e-7;if(!fix[a])H.push({s.ev(P[b])+L,a,b,st[a],st[b]});if(!fix[b])H.push({s.ev(P[a])+L,b,a,st[b],st[a]});};
 for(auto&e:ec)push(e.first.first,e.first.second);
 while(live>(int)tg&&!H.empty()){auto[c,a,b,sa,sb]=H.top();H.pop();if(dead[a]||dead[b]||st[a]!=sa||st[b]!=sb)continue;bool ok=vt[a].size()+vt[b].size()<26;
  for(int t:vt[a]){auto x=T[t];if(x[0]==b||x[1]==b||x[2]==b)continue;D3 o=cr(sub(P[x[1]],P[x[0]]),sub(P[x[2]],P[x[0]]));for(int&v:x)if(v==a)v=b;D3 m=cr(sub(P[x[1]],P[x[0]]),sub(P[x[2]],P[x[0]]));if(dt(o,m)<.15*sqrt(dt(o,o)*dt(m,m))){ok=false;break;}}
  if(!ok)continue;for(int t:vector<int>(vt[a].begin(),vt[a].end())){auto&x=T[t];if(x[0]==b||x[1]==b||x[2]==b){al[t]=0;live--;for(int v:x)vt[v].erase(t);}else{for(int&v:x)if(v==a)v=b;vt[b].insert(t);}}
  dead[a]=1;q[b].add(q[a]);st[b]++;set<int>nb;for(int t:vt[b])for(int v:T[t])if(v!=b)nb.insert(v);for(int v:nb)push(b,v);}
 for(unsigned t=0;t<nt;t++)if(al[t])for(int c=0;c<3;c++){unsigned v=rep[T[t][c]];if(T[t][c]==w[ix[t*3+c]])v=ix[t*3+c];fwrite(&v,4,1,stdout);}}
