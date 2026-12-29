// Deniz filmi için ışın izleyici. Embree üstünde; su kapalı bir hacimdir: kırılma, soğurma ve saçılma ışın boyunca hesaplanır.
// g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC iz.cpp -o iz.so -lembree4
#include <embree4/rtcore.h>
#include <cmath>
#include <cstring>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <omp.h>
struct V{float x,y,z;V(float a=0):x(a),y(a),z(a){}V(float a,float b,float c):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}static inline V operator*(V a,float b){return{a.x*b,a.y*b,a.z*b};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline float len(V a){return sqrtf(dot(a,a));}static inline V nrm(V a){return a*(1.f/std::max(len(a),1e-20f));}
static inline V ex(V s,float d){return{expf(-s.x*d),expf(-s.y*d),expf(-s.z*d)};}static inline V mix(V a,V b,float t){return a*(1-t)+b*t;}
static inline float sm(float a,float b,float x){x=std::clamp((x-a)/(b-a),0.f,1.f);return x*x*(3-2*x);}
static inline V mn(V a,float m){float l=std::max(a.x,std::max(a.y,a.z));return l>m?a*(m/l):a;}
struct Rng{uint64_t s;Rng(uint64_t a){s=a*0x9E3779B97F4A7C15ull+0xD1B54A32D192ED03ull;(*this)();(*this)();}float operator()(){s^=s>>12;s^=s<<25;s^=s>>27;return float((s*2685821657736338717ull)>>40)*(1.f/16777216.f);}};
static const float PI=3.14159265f;
struct Ayar{ // python ile aynı sıra
 float G[3],G2[3],hed[3],hed2[3];float tanx,tany,odak,mercek;
 float S[3],R,t,zemin,L[3],Lac;float sa[3],ss[3];float Lk[3],Lg[3];int n,m,W,H,ornek,su_ornek,dw;uint32_t tohum;float gz,gg;};
static RTCDevice dev=nullptr;static RTCScene sc=nullptr;static Ayar A;
static const float *top_,*tn,*kop,*damla;static float*vb[4];static int zN;static const float*zk;static const float*lif,*dan;static int lN,dN;
static V vS,vL,sa,ss,st,Lk,Lg;
struct Hit{float t;int id;unsigned pr;float u,v;V ng;};
static inline V al(const float*p){return{p[0],p[1],p[2]};}
static inline bool kure(V o,V d,float&t){V c=o-vS;float b=dot(c,d),q=dot(c,c)-A.R*A.R,k=b*b-q;if(k<0)return false;k=sqrtf(k);float a=-b-k;if(a<1e-4f)a=-b+k;if(a<1e-4f||a>=t)return false;t=a;return true;}
static inline Hit izle(V o,V d,float tmin=1e-4f,float tmax=1e9f){
 RTCRayHit r;r.ray.org_x=o.x;r.ray.org_y=o.y;r.ray.org_z=o.z;r.ray.dir_x=d.x;r.ray.dir_y=d.y;r.ray.dir_z=d.z;r.ray.tnear=tmin;r.ray.tfar=tmax;r.ray.time=0;r.ray.mask=-1;r.ray.flags=0;
 r.hit.geomID=RTC_INVALID_GEOMETRY_ID;r.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(sc,&r);
 Hit h;h.t=r.ray.tfar;h.id=r.hit.geomID==RTC_INVALID_GEOMETRY_ID?-1:(int)r.hit.geomID;h.pr=r.hit.primID;h.u=r.hit.u;h.v=r.hit.v;h.ng=V(r.hit.Ng_x,r.hit.Ng_y,r.hit.Ng_z);return h;}
// kutu ön elemesi: parçanın dışından geçen ışın Embree'ye girmez
static V kmn,kmx;static inline bool kutu(V o,V d){float a=0,b=1e9f;for(int i=0;i<3;i++){float O=(&o.x)[i],D=(&d.x)[i],iv=1.f/(fabsf(D)<1e-9f?1e-9f:D),p=((&kmn.x)[i]-O)*iv,q=((&kmx.x)[i]-O)*iv;a=std::max(a,std::min(p,q));b=std::min(b,std::max(p,q));}return a<=b;}
static inline Hit dis(V o,V d,float tmin=1e-4f){if(!kutu(o,d)){Hit h;h.t=1e9f;h.id=-1;return h;}return izle(o,d,tmin);}
static inline float dok(const float*T,int N,int c,int k,float x,float y){x-=floorf(x);y-=floorf(y);x*=N;y*=N;int i=(int)x,j=(int)y;float a=x-i,b=y-j;i&=N-1;j&=N-1;int i2=(i+1)&(N-1),j2=(j+1)&(N-1);
 return (T[(j*N+i)*c+k]*(1-a)+T[(j*N+i2)*c+k]*a)*(1-b)+(T[(j2*N+i)*c+k]*(1-a)+T[(j2*N+i2)*c+k]*a)*b;}
// üst yüz: parametre konumundan pürüzsüz normal ve köpük
struct Ust{V n;float k,x,y;};
static inline Ust ust(const Hit&h){int n=A.n;int q=h.pr>>1,i=q%(n-1),j=q/(n-1);float a,b;// üçgen 0:(0,1,2)=(i,j),(i,j+1),(i+1,j+1)  1:(i,j),(i+1,j+1),(i+1,j)
 if(!(h.pr&1)){a=h.v;b=h.u+h.v;}else{a=h.u+h.v;b=h.u;}
 int p=(j*n+i);float w0=(1-a)*(1-b),w1=a*(1-b),w2=(1-a)*b,w3=a*b;
 const float*N=tn;V s=al(N+3*p)*w0+al(N+3*(p+1))*w1+al(N+3*(p+n))*w2+al(N+3*(p+n+1))*w3;
 Ust o;o.n=nrm(s);o.x=(i+a)/(n-1);o.y=(j+b)/(n-1);
 float fx=o.x*(zN*0+1023),fy=o.y*1023;int I=std::min((int)fx,1022),J=std::min((int)fy,1022);fx-=I;fy-=J;const float*K=kop+J*1024+I;o.k=(K[0]*(1-fx)+K[1]*fx)*(1-fy)+(K[1024]*(1-fx)+K[1025]*fx)*fy;return o;}
static inline V yn(const Hit&h){return nrm(h.ng);}
// ---- ışıklar
static V T1,T2;static inline V anaYon(Rng&r){float a=sqrtf(r())*A.Lac,f=6.2831853f*r();return nrm(vL+T1*(a*cosf(f))+T2*(a*sinf(f)));}
static inline V cevre(V r,bool isikli){ // stüdyo: mercan duvar, koyu tavan, tepede uzun bantlar
 V e=mix(V(.66f,.150f,.095f),V(.60f,.225f,.170f),sm(-.12f,.10f,r.y));e=mix(e,V(.05f,.095f,.105f),sm(.10f,.55f,r.y));
 if(r.y>.1f){float kx=r.x/(.3f+r.y),kz=r.z/(.3f+r.y);
  // düz kenarlı levha yerine yumuşak geçişli ışık alanları: su üstünde boya gibi iki ton oluşmaz
  float p=kx*.55f+kz*.84f+.52f,q=kx*.84f-kz*.55f,b1=expf(-p*p*16.f-q*q*1.6f);p=kx*.8f-kz*.6f-.55f;q=kx*.6f+kz*.8f;float b2=expf(-p*p*26.f-q*q*2.2f);p=kx+.1f;q=kz-.25f;float b3=expf(-(p*p+q*q)*.9f);
  e=e+(V(.95f,1.5f,1.55f)*b1+V(.75f,1.25f,1.3f)*b2+V(.10f,.21f,.22f)*b3)*sm(.1f,.45f,r.y);
  float g=dot(r,vL);e=e+V(.9f,1.0f,1.0f)*sm(.80f,1.f,g)*.6f;}
 if(isikli){float c=dot(r,vL),k=cosf(A.Lac*1.05f),k2=cosf(A.Lac*.85f);if(c>k)e=e+Lk*sm(k,k2,c);}
 return e;}
// ---- zemin (önceden hesaplanmış ışık haritası + doku)
static V zem(V p){float r=sqrtf(p.x*p.x+p.z*p.z);const float g=3.6f;float u=(p.x/g*.5f+.5f)*(zN-1),v=(p.z/g*.5f+.5f)*(zN-1);V i(1.f);float kn=1;
 if(u>0&&v>0&&u<zN-1&&v<zN-1){int a=(int)u,b=(int)v;u-=a;v-=b;V q;for(int c=0;c<3;c++){const float*z=zk+(b*zN+a)*3+c;(&q.x)[c]=(z[0]*(1-u)+z[3]*u)*(1-v)+(z[zN*3]*(1-u)+z[zN*3+3]*u)*v;}
  kn=sm(3.6f,3.0f,std::max(fabsf(p.x),fabsf(p.z)));i=mix(V(1.f),q,kn);}
 float X=(p.x-p.z)*.7071f,Y=(p.x+p.z)*.7071f;float d=dok(lif,lN,2,0,X*.5f,Y*1.3f)*.55f+dok(lif,lN,2,1,X*.8f+.3f,Y*.8f)*.45f;
 float uz=sm(4.f,16.f,r);V c=mix(V(.700f,.196f,.142f),V(.655f,.203f,.152f),sm(.6f,2.8f,r));c=c*(1.f+d*.040f*(1-uz));
 return mix(c*i,V(.655f,.205f,.155f),uz);}
static inline V arka(V o,V d){if(d.y<-1e-4f){float s=(A.zemin-o.y)/d.y;if(s<60)return zem(o+d*s);}return V(.655f,.205f,.155f);}
// ---- güneş yüzeyi
static float gh(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)*(1.f/16777215.f);}
static float g3(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);c=c*c*c*(c*(c*6-15)+10);
 #define H(i,j,k) gh(x+i,y+j,z+k)
 float q=0;for(int k=0;k<2;k++){float u=(H(0,0,k)*(1-a)+H(1,0,k)*a)*(1-b)+(H(0,1,k)*(1-a)+H(1,1,k)*a)*b;q+=u*(k?c:1-c);}return q;}
static float fb(V p,int n){float s=0,a=.5f;for(int i=0;i<n;i++){s+=a*g3(p);p=V(p.y*2.03f+1.7f,p.z*2.03f+9.2f,p.x*2.03f+5.1f);a*=.53f;}return s;}
static V gunes(V q,V w){float t=A.t;V p=q*2.6f+V(0,-t*.10f,t*.06f);float a=fb(p,4);V k=p+V(a,fb(p+V(5.2f),3),a*.7f)*1.5f;float g=fb(k*1.7f+V(t*.05f),6);float ip=1-fabsf(2*fb(k*2.6f+V(3.f),5)-1);
 float m=std::max(dot(q,w),0.f);V c=mix(V(.95f,.078f,.003f),V(1.13f,.315f,.008f),powf(m,.62f));
 float d=sm(.30f,.66f,g);c=c*(.89f+.17f*d);c=c+V(.12f,.065f,.005f)*(powf(std::max(ip,0.f),7.f)*m);
 float al=sm(-.05f,-.95f,q.y);return mix(c,V(1.f,.085f,.008f)*(.8f+.3f*d),al*.6f);}
static inline V gYan(V q,V w){return Lg*(.45f+.55f*powf(std::max(dot(q,w),0.f),.7f));}
static inline float fres(float c,float eta){float g2=eta*eta-1+c*c;if(g2<0)return 1;float g=sqrtf(g2),a=(g-c)/(g+c),b=(c*(g+c)-1)/(c*(g-c)+1);return .5f*a*a*(1+b*b);}
static inline float hg(float c,float g){float d=1+g*g-2*g*c;return (1-g*g)/(4*PI*d*sqrtf(d));}
// ---- çok kez saçılma: her basamakta söndürme ve yön keskinliği azalır
static inline V sac(V tau,float c,int n=5,float bk=.42f){V o(0);float a=1,b=1,g=.72f;for(int i=0;i<n;i++){o=o+V(expf(-tau.x*b),expf(-tau.y*b),expf(-tau.z*b))*(a*hg(c,g));a*=.72f;b*=bk;g*=.5f;}return o;}
// su içinde o'dan d yönünde: saçılan ışık + sonda görünen
static V suici(V o,V d,Rng&r,int der){
 Hit h=izle(o,d,2e-4f);float s=h.t;bool top=false;if(h.id<0)s=.02f;float tk=s;if(kure(o,d,tk)){s=tk;top=true;}
 V L(0);
 {float x=r();float sg=st.y,e=1-expf(-sg*s);float u=-logf(1-x*e)/sg;float pdf=sg*expf(-sg*u)/std::max(e,1e-6f);V p=o+d*u,T=ex(st,u)*(1.f/pdf);
  V w=anaYon(r);Hit g=izle(p,w,1e-4f);float dd=g.id<0?0.f:g.t;V tau=st*dd;float gc=.94f;float bt=1e9f;if(kure(p,w,bt)&&bt<dd)gc=0;
  float Om=PI*A.Lac*A.Lac;L=L+T*ss*sac(tau,dot(d,w))*Lk*(Om*gc);
  // çevreden süzülen yaygın ışık: yüzeye olan uzaklıkla söner
  V up=nrm(V(r()*2-1,.5f+r(),r()*2-1));Hit y=izle(p,up,1e-4f);float dy=y.id<0?0.f:y.t;L=L+T*ss*(ex(st*.36f,dy)*V(.42f,.50f,.52f)*(.9f*A.gz));}
 {// güneşin su içindeki huzmesi: eşaçılı örnekleme
  float b=dot(vS-o,d);V c=o+d*b;float D=std::max(len(vS-c),1e-3f);float ta=atan2f(0-b,D),tb=atan2f(s-b,D),x=ta+(tb-ta)*r(),u=std::clamp(b+D*tanf(x),0.f,s);float pdf=D/((tb-ta)*(D*D+(u-b)*(u-b)));
  V p=o+d*u,v=vS-p;float q=len(v);if(q>A.R*1.0005f&&tb-ta>1e-6f){V w=v*(1/q);
   // ışığın su içindeki yolu
   float ic=q-A.R;Hit g=izle(p,w,1e-4f,ic);if(g.id>=0)ic=std::min(ic,g.t+.25f*(ic-g.t)*.0f);
   float sn=std::min(A.R*A.R/(q*q),1.f),Om=2*PI*(1-sqrtf(std::max(0.f,1-sn)));
   L=L+ex(V(10.f,12.f,13.f),u)*V(5.4f,1.15f,.5f)*sac(V(19.f,25.f,30.f)*ic,dot(d,w),3,.74f)*Lg*(Om/pdf*A.gg);}}
 V T=ex(st,s),p=o+d*s;
 if(top){V q=nrm(p-vS);return L+T*gunes(q,d*-1.f)*1.0f;}
 if(h.id<0)return L;
 V n=h.id==0?ust(h).n:yn(h);if(dot(n,d)<0)n=n*-1.f;float c=dot(n,d),F=fres(c,1/1.333f);
 if(F<.999f){float e=1.333f,k=1-e*e*(1-c*c);V t=nrm(d*e+n*(sqrtf(std::max(k,0.f))-e*c));V Lo;float tt=1e9f;V q=p+t*1e-3f;if(kure(q,t,tt))Lo=gYan(nrm(q+t*tt-vS),t*-1.f);else Lo=t.y<-.02f?arka(q,t):cevre(t,false);L=L+T*Lo*(1-F);}
 if(der>0&&std::max(T.x,std::max(T.y,T.z))*F>.03f){V rr=d-n*(2*c);L=L+T*suici(p-n*3e-4f,rr,r,der-1)*F;}
 else if(F>.0f)L=L+T*V(.17f,.15f,.135f)*F; // yolun kalanı: kenarda biriken yaygın ışık
 return L;}
static V kopRenk(V p,V n,Rng&r){V w=anaYon(r);float c=std::max(dot(n,w),0.f);V L(0);if(c>0){Hit g=dis(p+n*2e-3f,w);float bt=1e9f;if(g.id<0&&!kure(p,w,bt))L=L+Lk*(PI*A.Lac*A.Lac*c/PI);else if(g.id>=0)L=L+Lk*(A.Lac*A.Lac*c*.25f);}
 V v=vS-p;float q=len(v);v=v*(1/q);float cs=std::max(dot(n,v)*.7f+.3f,0.f),sn=std::min(A.R*A.R/(q*q),1.f);L=L+Lg*(sn*cs*.45f);
 return (L+V(.34f,.36f,.37f)*(.6f+.4f*n.y))*V(.86f,.90f,.90f);}
static V govde; // ikincil yansımalarda görülen suyun ortalama rengi
static V yans(V p,V d,Rng&r){Hit h=dis(p,d,8e-4f);float tk=h.t;if(kure(p,d,tk))return gYan(nrm(p+d*tk-vS),d*-1.f);
 if(h.id==0||h.id>0){if(h.id==4)return cevre(d,false);V n=h.id==0?ust(h).n:yn(h);if(dot(n,d)>0)n=n*-1.f;float c=-dot(n,d),F=fres(std::max(c,.02f),1.333f);V rr=d+n*(2*c);V q=p+d*h.t;float t2=1e9f;V e=kure(q,rr,t2)?gYan(nrm(q+rr*t2-vS),rr*-1.f):(rr.y<-.03f?arka(q,rr):cevre(rr,true));
  V v=vS-q;float l2=dot(v,v);return e*F+govde+V(.9f,.16f,.02f)*(.012f/(l2+.02f));}
 if(d.y<-.02f)return arka(p,d);return cevre(d,true);}
static V su(V o,V d,const Hit&h,Rng&r,V*N,V*alb){
 V p=o+d*h.t,n;float k=0;Ust u;bool us=h.id==0;if(us){u=ust(h);k=u.k;float a=6.2831853f*r(),b=.030f*sqrtf(-2*logf(1-r()*.98f));n=nrm(u.n+V(b*cosf(a),0,b*sinf(a)));}else n=yn(h);if(dot(yn(h),d)>0&&!us)n=n*-1.f;
 float c=-dot(n,d);if(c<.02f){n=nrm(n+d*(-(.02f-c)*-1.f)*-1.f);c=std::max(-dot(n,d),.02f);}
 *N=n;float F=fres(c,1.333f);V rr=d+n*(2*c);if(rr.y<-.0f&&us&&dot(rr,V(0,1,0))<-.35f){}
 float e=1/1.333f,q=1-e*e*(1-c*c);V t=nrm(d*e+n*(e*c-sqrtf(std::max(q,0.f))));
 V L=mn(yans(p+n*3e-4f,rr,r),30.f)*F+suici(p-n*3e-4f,t,r,1)*(1-F);*alb=V(.15f,.35f,.34f);
 if(k>.02f){float X=u.x,Y=u.y;float g1=dok(dan,dN,2,0,X*4.6f,Y*4.6f),g2=dok(dan,dN,2,1,X*15.f+.3f,Y*15.f);float a=sm(.0f,.60f,k*1.10f-(1-g1)*.50f-(1-g2)*.42f)*sm(.02f,.25f,k)*.80f;
  if(a>.004f){L=mix(L,kopRenk(p,n,r),a);*alb=mix(*alb,V(.85f),a);}}
 return L;}
static inline float damT(V d){return 0;}
static V piksel(float fx,float fy,Rng&r,int*tur,V*N,V*alb){
 float tt=r();V G=mix(al(A.G),al(A.G2),tt),he=mix(al(A.hed),al(A.hed2),tt);V z=nrm(G-he),x=nrm(cross(V(0,1,0),z)),y=cross(z,x);
 V d=x*(fx*A.tanx)+y*(fy*A.tany)-z;V f=G+d*A.odak;float a=sqrtf(r())*A.mercek,b=6.2831853f*r();V o=G+x*(a*cosf(b))+y*(a*sinf(b));d=nrm(f-o);
 Hit h=dis(o,d);float tk=h.t;*N=V(0,1,0);*alb=V(.7f,.3f,.25f);
 if(kure(o,d,tk)){V q=nrm(o+d*tk-vS);*tur=2;*N=q;*alb=V(1,.6f,.2f);return gunes(q,d*-1.f);}
 if(h.id<0){*tur=0;return arka(o,d);}
 *tur=1;if(h.id==4){V n=yn(h);*N=n;float c=std::max(-dot(n,d),.02f),F=fres(c,1.333f);V rr=d+n*(2*c);V p=o+d*h.t;V e=1/1.333f;float ee=1/1.333f,q=1-ee*ee*(1-c*c);V t=nrm(d*ee+n*(ee*c-sqrtf(q)));t=nrm(t*1.3f-n*.35f);
  return mn(yans(p+n*1e-3f,rr,r),20)*F+mn(yans(p+t*.02f,t,r),20)*(1-F)*.92f;}
 return su(o,d,h,r,N,alb);}
extern "C"{
void sahne(const Ayar*a,const float*ustP,const float*ustN,const float*altP,const uint32_t*yan,int nyan,const float*yanP,int nyp,const float*kopuk,const float*dam,int ndam){
 A=*a;top_=ustP;tn=ustN;kop=kopuk;damla=dam;vS=al(A.S);vL=nrm(al(A.L));sa=al(A.sa);ss=al(A.ss);st=sa+ss;Lk=al(A.Lk);Lg=al(A.Lg);T1=nrm(cross(vL,V(0,0,1)));T2=cross(vL,T1);
 govde=V(.008f,.040f,.038f)*A.gz;
 if(!dev)dev=rtcNewDevice("threads=4");if(sc)rtcReleaseScene(sc);sc=rtcNewScene(dev);rtcSetSceneBuildQuality(sc,RTC_BUILD_QUALITY_MEDIUM);
 auto izg=[&](const float*P,int n,int id,bool ters){RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,P,0,12,(size_t)n*n);
  uint32_t*I=(uint32_t*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,(size_t)(n-1)*(n-1)*2);
  #pragma omp parallel for
  for(int j=0;j<n-1;j++)for(int i=0;i<n-1;i++){uint32_t p=j*n+i;uint32_t*q=I+((size_t)j*(n-1)+i)*6;q[0]=p;q[1]=p+n;q[2]=p+n+1;q[3]=p;q[4]=p+n+1;q[5]=p+1;}
  rtcCommitGeometry(g);rtcAttachGeometryByID(sc,g,id);rtcReleaseGeometry(g);};
 izg(ustP,A.n,0,false);izg(altP,A.m,1,true);
 {RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,yanP,0,12,nyp);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,yan,0,12,nyan);rtcCommitGeometry(g);rtcAttachGeometryByID(sc,g,2);rtcReleaseGeometry(g);}
 if(ndam){RTCGeometry g=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_SPHERE_POINT);rtcSetSharedGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,dam,0,16,ndam);rtcCommitGeometry(g);rtcAttachGeometryByID(sc,g,4);rtcReleaseGeometry(g);}
 rtcCommitScene(sc);RTCBounds b;rtcGetSceneBounds(sc,&b);kmn=V(b.lower_x,b.lower_y,b.lower_z);kmx=V(b.upper_x,b.upper_y,b.upper_z);}
void dokular(const float*l,int ln,const float*d,int dn){lif=l;lN=ln;dan=d;dN=dn;}
// zemindeki ışık: ana ışık gölgesi, sudan kırılıp geçen ışık (kostik), güneşin parıltısı, çevre kapanması. 1 = gölgesiz
void zemin(int N,float*o,int ornek){zN=N;zk=o;const float g=3.6f;std::vector<float>K((size_t)N*N*3,0.f);
 // foton: üst yüzeye düşen ışık demetleri
 int T=omp_get_max_threads();std::vector<std::vector<float>>P(T);int n=A.n;
 #pragma omp parallel
 {auto&Q=P[omp_get_thread_num()];Q.assign((size_t)N*N*3,0.f);Rng r(A.tohum*77+omp_get_thread_num());
  #pragma omp for schedule(dynamic,16)
  for(int j=0;j<n-1;j++)for(int i=0;i<n-1;i++){size_t p=(size_t)j*n+i;V a=al(top_+3*p),b=al(top_+3*(p+1)),c=al(top_+3*(p+n));float u=r(),v=r();V x=a+(b-a)*u+(c-a)*v;V nn=nrm(al(tn+3*p));V w=anaYon(r)*-1.f;V ge=cross(c-a,b-a);float al2=-dot(w,ge);if(al2<=0)continue;
   Hit s=dis(x+nn*1e-3f,w*-1.f);if(s.id>=0)continue;float cc=std::max(-dot(w,nn),.02f),F=fres(cc,1.333f),e=1/1.333f;V d=nrm(w*e+nn*(e*cc-sqrtf(std::max(1-e*e*(1-cc*cc),0.f))));
   Hit h=izle(x-nn*3e-4f,d,2e-4f);if(h.id<0)continue;V q=x+d*h.t;V m=h.id==0?ust(h).n:yn(h);if(dot(m,d)<0)m=m*-1.f;float c2=dot(m,d),F2=fres(c2,1/1.333f);if(F2>.99f)continue;V t=nrm(d*1.333f+m*(sqrtf(std::max(1-1.333f*1.333f*(1-c2*c2),0.f))-1.333f*c2));
   if(t.y>-.05f)continue;float y=(A.zemin-q.y)/t.y;V z=q+t*y;float U=(z.x/g*.5f+.5f)*N-.5f,W=(z.z/g*.5f+.5f)*N-.5f;int I=floorf(U),J=floorf(W);if(I<0||J<0||I>=N-1||J>=N-1)continue;U-=I;W-=J;
   V en=ex(V(1.6f,2.4f,2.8f),h.t)*(al2*(1-F)*(1-F2));for(int k=0;k<4;k++){float ww=((k&1)?U:1-U)*((k&2)?W:1-W);float*o2=&Q[((size_t)(J+(k>>1))*N+I+(k&1))*3];o2[0]+=en.x*ww;o2[1]+=en.y*ww;o2[2]+=en.z*ww;}}
 }
 for(auto&Q:P)for(size_t i=0;i<Q.size();i++)K[i]+=Q[i];
 float hu=2*g/N;float nb=1/(hu*hu*vL.y);
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<N;j++){Rng r(((uint64_t)j<<20)+A.tohum);for(int i=0;i<N;i++){V p(((i+.5f)/N*2-1)*g,A.zemin,((j+.5f)/N*2-1)*g);float ac=0;V gl(0);float ka=0;
  for(int s=0;s<ornek;s++){V w=anaYon(r);Hit h=dis(p,w);float bt=1e9f;if(h.id<0&&!kure(p,w,bt))ac+=1;
   {float a=6.2831853f*r(),b=sqrtf((s+r())/ornek);V q(b*cosf(a),sqrtf(1-b*b),b*sinf(a));Hit k=dis(p,q);if(k.id>=0)ka+=1;}
   if(!(s&1)){V v=vS-p;V f=nrm(V(r()*2-1,r()*2-1,r()*2-1))*A.R*.8f;v=v+f;float q=len(v);V w2=v*(1/q);Hit k=dis(p,w2);V Tt(1.f);if(k.id>=0){float gi=k.t;Hit k2=izle(p+w2*(gi+2e-4f),w2,1e-4f);float yo=k2.id<0?.05f:std::min(k2.t,q-gi);Tt=ex(V(2.2f,6.5f,8.f),std::max(yo,0.f));}
    gl=gl+Tt*Lg*(A.R*A.R/(q*q)*w2.y*2);}}
  float in=1.f/ornek;ac*=in;ka*=in;gl=gl*in;float*q=o+((size_t)j*N+i)*3;const float*k=&K[((size_t)j*N+i)*3];
  // toplam: ana ışık %58, yaygın %42
  for(int c=0;c<3;c++){float am=.56f*(1-ka*(c==0?.16f:.46f));q[c]=.44f*(ac+std::min(k[c]*nb,3.5f)*(c==0?1.15f:.80f))+am+(&gl.x)[c]*(c==0?1.1f:c==1?1.3f:1.3f);}}}}
void ciz(float*im,float*nr,float*ab,uint8_t*mas){int W=A.W,H=A.H;
 #pragma omp parallel for schedule(dynamic,1)
 for(int by=0;by<(H+15)/16;by++)for(int bx=0;bx<(W+15)/16;bx++)for(int y=by*16;y<std::min(H,by*16+16);y++)for(int x=bx*16;x<std::min(W,bx*16+16);x++){
  Rng r(((uint64_t)y*W+x)*1315423911ull+A.tohum*2654435761ull);V s(0),n(0),a(0);int c=0,top=A.ornek,mk=0;float r0=r(),r1=r();
  for(int i=0;i<top;i++){float jx=r0+i*.7548777f,jy=r1+i*.5698403f;jx-=floorf(jx);jy-=floorf(jy);
   // hafif geniş süzgeç (çadır): kenarlarda basamak kalmaz
   auto cad=[](float u){u=2*u;return u<1?sqrtf(u)-1:1-sqrtf(2-u);};float px=x+.5f+cad(jx)*.85f,py=y+.5f+cad(jy)*.85f;int t=0;V N,B;
   V l=piksel(px/W*2-1,1-py/H*2,r,&t,&N,&B);if(!(l.x==l.x&&l.y==l.y&&l.z==l.z))l=V(0);s=s+mn(l,14.f);n=n+N;a=a+B;c++;if(t==1&&!mk){mk=1;top=A.su_ornek;}else if(t==2&&!mk){mk=2;top=std::max(top,A.su_ornek/2);}}
  size_t p=((size_t)y*W+x)*3;float k=1.f/c;for(int q=0;q<3;q++){im[p+q]=(&s.x)[q]*k;nr[p+q]=(&n.x)[q]*k;ab[p+q]=(&a.x)[q]*k;}mas[p/3]=mk;}}
}
