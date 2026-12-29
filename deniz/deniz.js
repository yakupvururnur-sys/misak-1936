// Deniz Parçası: tek başına çalışan WebGL2 sahnesi, dış kütüphane yok.
// Su modeli: Tessendorf'un FFT okyanusu (iki ölçek), eğim dağılımından pürüz, renk renk soğurma.
// Sıra: spektrum ve FFT → dalga konumu → normal → köpük → ışık engelleri → zemindeki gölge → sahne (HDR, MSAA) → ışıma → son görüntü.
"use strict";
(()=>{
const cv=document.getElementById("c"),ipucu=document.getElementById("ipucu");
const hata=m=>{cv.style.display="none";ipucu.textContent=m;ipucu.className=""};
const gl=cv.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"high-performance"});
if(!gl)return hata("Bu tarayıcı WebGL2 desteklemiyor, sahne açılamadı.");
const tamF=gl.getExtension("EXT_color_buffer_float"),yarimF=gl.getExtension("EXT_color_buffer_half_float");
if(!tamF&&!yarimF)return hata("Bu cihazın ekran kartı sahneyi çizemiyor.");
const soru=new URLSearchParams(location.search);

/* ---- büyük dalgalar: hem JS (güneşin yüzmesi) hem GLSL aynı listeyi kullanır ---- */
// yön açısı, dalga sayısı, yükseklik, açısal hız, sivrilik, faz
const DALGA=[[.55,2.35,.132,1.70,.95,.4],[2.45,3.0,.106,1.95,.90,2.1],[-.75,4.1,.058,2.30,.85,4.0],
 [1.45,6.1,.022,2.75,.70,1.2],[3.6,8.7,.010,3.1,.5,5.2],[-1.7,11.5,.006,3.6,.5,.9]];
const kabar=(x,z,t)=>{let X=x,Y=0,Z=z;for(const[a,k,h,w,q,f]of DALGA){const c=Math.cos(a),s=Math.sin(a),o=k*(c*x+s*z)-w*t+f;
 Y+=h*Math.cos(o);X-=q*h*c*Math.sin(o);Z-=q*h*s*Math.sin(o)}return[X,Y,Z]};
const n=v=>v<0?`(${v.toFixed(5)})`:v.toFixed(5);
const KABAR=`vec3 kabar(vec2 p,float t){vec3 r=vec3(p.x,0.,p.y);float o;vec2 d;\n`+DALGA.map(([a,k,h,w,q,f])=>
`d=vec2(${n(Math.cos(a))},${n(Math.sin(a))});o=${n(k)}*dot(d,p)-${n(w)}*t+${n(f)};r.y+=${n(h)}*cos(o);r.xz-=d*${n(q*h)}*sin(o);`).join("\n")+`return r;}`;

const N=768,ZEMIN=-.62,GOLGE=3.2; // simülasyon ızgarası, zemin yüksekliği, gölge haritasının yarı genişliği
const ISIK=(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)})([-.80,.72,-.18]);
const BAS="#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n";
const TAM=BAS+"out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0,1);}";

const LS=`const vec3 L=vec3(${ISIK.map(n)});`;
/* ---- rüzgâr spektrumundan çırpıntı ---- */
const NF=256,YAMA=[1.37,.31]; // iki yamanın kenarı: iri çırpıntı ve kılcal dalgalar
const TERS=`vec2 cm(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}`;
const fsTayf=BAS+TERS+`out vec4 o;uniform sampler2D H;uniform float t,Lp;uniform int kip;
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(H,i,0);vec2 m=vec2(i)-${n(NF)}*step(${n(NF/2)},vec2(i));
 vec2 k=m*6.2831853/Lp;float kl=max(length(k),1e-4),w=.72*sqrt(1.2*kl+3.3e-6*kl*kl*kl)*t;vec2 e=vec2(cos(w),sin(w));
 vec2 h=cm(a.xy,e)+cm(a.zw,vec2(e.x,-e.y)),ih=vec2(-h.y,h.x);
 o=kip==0?vec4(h*(1.-k.x/kl),ih*k.y/kl):vec4(ih*k.x-h*k.y,h);}`;
const fsFFT=BAS+TERS+`out vec4 o;uniform sampler2D A;uniform float s;uniform int yat;
void main(){ivec2 i=ivec2(gl_FragCoord.xy);float x=float(yat==1?i.x:i.y),c=floor(x/s)*s*.5+mod(x,s*.5);
 ivec2 a=yat==1?ivec2(int(c),i.y):ivec2(i.x,int(c)),b=a+(yat==1?ivec2(${NF/2},0):ivec2(0,${NF/2}));
 float g=6.2831853*x/s;vec2 w=vec2(cos(g),sin(g));vec4 p=texelFetch(A,a,0),q=texelFetch(A,b,0);o=p+vec4(cm(w,q.xy),cm(w,q.zw));}`;
const fsTopla=BAS+`out vec4 o;uniform sampler2D A;uniform int kip;void main(){vec4 a=texelFetch(A,ivec2(gl_FragCoord.xy),0);o=kip==0?vec4(a.xyz,1):vec4(a.xyz,dot(a.xy,a.xy));}`;
const fsKonum=BAS+`in vec2 u;out vec4 o;uniform float t,yr;uniform sampler2D Fa,Gu;${KABAR}
void main(){vec2 p=(floor(gl_FragCoord.xy)/${n(N-1)})*2.-1.;
 vec3 r=kabar(p,t);const mat2 M=mat2(.921,.389,-.389,.921);
 vec3 f=texture(Fa,M*p/${n(YAMA[0])}).xyz;float esin=.55+.9*texture(Gu,p*.31+t*.012).x,guc=esin*(1.+1.5*r.y);
 r.y+=f.x*guc;r.xz+=(f.yz*M)*guc*1.15;float c=.42+.15*f.x/yr*esin;
 float hd=distance(p,vec2(-.10));r.y+=.010*sin(hd*62.-t*7.5+1.5*sin(t*.9))*exp(-hd*6.5)*smoothstep(.06,.15,hd);
 o=vec4(r,c);}`;

const fsNormal=BAS+`out vec4 o;uniform sampler2D K;
vec4 g(ivec2 i){return texelFetch(K,clamp(i,ivec2(0),ivec2(${N-1})),0);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);
 vec4 a=g(i-ivec2(1,0)),b=g(i+ivec2(1,0)),c=g(i-ivec2(0,1)),d=g(i+ivec2(0,1)),m=g(i);
 vec3 nn=normalize(cross(d.xyz-c.xyz,b.xyz-a.xyz));
 vec2 X=(b.xz-a.xz)*191.750,Z=(d.xz-c.xz)*191.750;float J=X.x*Z.y-X.y*Z.x; // 1 düz, 0 kıvrılmış sırt
 o=vec4(nn.xz,m.w,J);}`;

// köpük: sırt sıkışınca doğar, suyla birlikte taşınır, yavaşça dağılır
const fsKopuk=BAS+`in vec2 u;out vec4 o;uniform sampler2D Nn,Es,Gu;uniform float dt,t;
void main(){vec2 e=vec2(1.2/512.,0);float y=dt>0.?.12:0.;
 vec2 k=mix(texture(Es,u).xy,(texture(Es,u+e).xy+texture(Es,u-e).xy+texture(Es,u+e.yx).xy+texture(Es,u-e.yx).xy)*.25,y);
 vec4 n=textureLod(Nn,u,2.);float g=texture(Gu,u*2.3+t*.01).x;
 float kay=smoothstep(.33,.16,n.w+(g-.5)*.16)*smoothstep(.25,.55,n.z);
 k.x=max(k.x-dt*(.30+1.1*k.x),kay);  // taze, yoğun köpük
 k.y=max(k.y-dt*(.12+.40*k.y),kay*.8); // geride kalan dantel
 o=vec4(k,0,1);}`;
// ışık engelleri: dalgaların birbirine düşürdüğü gölge, güneşi kapatan sırtlar, çukur karanlığı
const fsEngel=BAS+LS+`in vec2 u;out vec4 o;uniform sampler2D K;uniform vec3 S;
vec3 al(vec2 q){return texelFetch(K,ivec2(clamp(q,0.,1.)*${n(N-1)}),0).xyz;}
float iz(vec3 p,vec3 d,float uz,float yum){float a=1.;for(int i=1;i<=16;i++){float s=uz*(float(i)-.5)/16.;vec3 q=p+d*s;vec2 g=q.xz*.5+.5;
 if(any(lessThan(g,vec2(0)))||any(greaterThan(g,vec2(1))))break;a=min(a,1.-(al(g).y-q.y)*yum/(s+.05));}return clamp(a,0.,1.);}
void main(){vec3 p=al(u);p.y+=.022;vec3 l=normalize(vec3(L.x,L.y*.62,L.z)),v=S+vec3(0,.07,0)-p;float d=length(v);
 float ao=0.;for(int i=0;i<8;i++){float a=float(i)*.785+.3;vec2 y=vec2(cos(a),sin(a));float m=0.;
  for(int j=1;j<=4;j++){float s=.035*float(j*j)*.55;vec2 g=(p.xz+y*s)*.5+.5;if(any(lessThan(g,vec2(0)))||any(greaterThan(g,vec2(1))))break;m=max(m,(al(g).y-p.y)/s);}
  ao+=m/sqrt(1.+m*m);}
 o=vec4(iz(p,l,.9,1.9),iz(p,v/d,max(d-.12,.01),2.2),1.-ao/8.,1);}`;

// zemine düşen gölge: su saydam, yalnızca ışığa yan duran kıvrımlar iz bırakır
const vsAg=`uniform sampler2D K;uniform int M;
vec3 kose(out vec2 uv,out float etek){int v=gl_VertexID;ivec2 i=ivec2(v%(M+3),v/(M+3))-1;ivec2 j=clamp(i,ivec2(0),ivec2(M));
 etek=(i==j)?0.:1.;ivec2 x=min(j*${N}/M,ivec2(${N-1}));uv=(vec2(x)+.5)/${n(N)};
 vec3 p=texelFetch(K,x,0).xyz;p.y-=etek*.012;return p;}`;
const vsGolge=BAS+vsAg+LS+`out vec2 uv;void main(){float e;vec3 p=kose(uv,e);vec2 q=p.xz-L.xz/L.y*(p.y-${n(ZEMIN)});
 gl_Position=vec4(q/${n(GOLGE)},0,1);}`;
const fsGolge=BAS+LS+`in vec2 uv;out vec4 o;uniform sampler2D Nn;void main(){vec2 a=textureLod(Nn,uv,4.6).xy;
 vec3 nn=vec3(a.x,sqrt(max(0.,1.-dot(a,a))),a.y);float c=abs(dot(nn,L));o=vec4(smoothstep(.47,.34,c),smoothstep(.0,.03,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y))),0,1);}`;

const ORTAK=`uniform vec3 G,S;uniform float t,R;uniform vec2 odak;
float coc(vec3 p){float d=distance(p,G);float k=(d-odak.x)/d*odak.y;return clamp(sign(k)*max(abs(k)-.10,0.),-1.,1.);}
const vec3 TUR=vec3(1.,.20,.02);`;
const GUNES=`float gh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float g3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(1,0);
 return mix(mix(mix(gh(i),gh(i+e.xyy),f.x),mix(gh(i+e.yxy),gh(i+e.xxy),f.x),f.y),mix(mix(gh(i+e.yyx),gh(i+e.xyx),f.x),mix(gh(i+e.yxx),gh(i+1.),f.x),f.y),f.z);}
vec3 gunes(vec3 q,vec3 w){vec3 k=q*4.2+vec3(0,-t*.10,t*.05);float a=g3(k),b=g3(k*2.3+a*1.6),d=g3(k*6.1-b*1.2);
 float g=a*.45+b*.35+d*.20,m=max(dot(q,w),0.);
 vec3 c=mix(vec3(.92,.085,.003),vec3(1.08,.285,.004),smoothstep(.0,.80,m+(g-.5)*.10));
 c*=.94+.12*smoothstep(.25,.75,g);c+=vec3(.05,.022,.002)*smoothstep(.55,.85,b)*m;
 float alt=smoothstep(.02,-.92,q.y+(a-.5)*.16);return mix(c,vec3(1.,.070,.008)*(.80+.35*g),alt*.88);}`;

const fsZemin=BAS+LS+ORTAK+`in vec2 u;out vec4 o;uniform sampler2D Go,Gu;uniform mat3 B;uniform vec2 F;
void main(){vec3 d=normalize(B*vec3((u*2.-1.)*F,-1.));
 float s=d.y<-1e-4?(${n(ZEMIN)}-G.y)/d.y:1e4;vec3 p=G+d*min(s,60.);float r=length(p.xz);
 float uzak=smoothstep(4.,16.,r);
 vec3 c=mix(vec3(.700,.195,.143),vec3(.655,.200,.150),smoothstep(.6,2.8,r));
 // güneşin suyun altından sızan sıcaklığı
 float sic=exp(-dot(p.xz,p.xz)*.42);c=mix(c,vec3(.86,.150,.085),sic*.75);
 // tuval dokusu
 vec2 q=vec2(p.x-p.z,p.x+p.z);float dk=texture(Gu,q*vec2(.45,3.1)).x*.5+texture(Gu,q*vec2(1.3,5.3)).y*.35+texture(Gu,q*2.7).z*.15;
 c*=1.+(dk-.5)*.24*(1.-uzak);
 vec2 g=p.xz/${n(GOLGE)}*.5+.5;
 if(all(greaterThan(g,vec2(0)))&&all(lessThan(g,vec2(1)))){
  vec2 a=textureLod(Go,g,.8).xy*.55+textureLod(Go,g,2.4).xy*.45;float yum=textureLod(Go,g,5.).y;
  c*=1.-vec3(.42,.50,.42)*a.x;c*=1.-vec3(.05,.09,.09)*yum;}
 float te=exp(-dot(p.xz,p.xz)*1.3);c*=1.-te*vec3(.10,.24,.24);
 c=mix(c,vec3(.655,.205,.155),uzak);
 o=vec4(c,s>50.?1.:coc(p));}`;

const vsSu=BAS+vsAg+`uniform mat4 V;out vec3 P;out vec2 uv;out float E;void main(){P=kose(uv,E);gl_Position=V*vec4(P,1);}`;
const fsSu=BAS+LS+ORTAK+GUNES+`in vec3 P;in vec2 uv;in float E;out vec4 o;uniform sampler2D Nn,Gu,Kp,En,Fb;
vec3 ac(vec2 a){return normalize(vec3(a.x,sqrt(max(.0025,1.-dot(a,a))),a.y));}
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float ggx(float nh,float a){float a2=a*a,b=nh*nh*(a2-1.)+1.;return a2/(3.1416*b*b);}
float parilti(vec2 q,float kap,vec3 r){
 vec2 i=floor(q),f=fract(q)-.5;vec3 h=h3(i);float R=mix(.14,.34,h.z);
 float w=max(length(fwidth(q))*.7,.02)+abs(coc(P))*.5;R+=abs(coc(P))*.15;float d=length(f-(h.xy-.5)*.3);
 return smoothstep(R+w,R-w,d)*step(1.-kap,h3(i+71.).x)*pow(.5+.5*sin(t*(1.6+3.*h.x)+h.y*40.+dot(r,vec3(23.,17.,29.))),3.);}
const vec3 L2=vec3(.5488,.6187,.5488);
// stüdyo: mercan zemin ve duvar, koyu tavan, iki geniş ışık kutusu; pürüz arttıkça kenarlar yumuşar
vec3 cevre(vec3 r,float y){
 vec3 e=mix(vec3(.66,.135,.080),vec3(.62,.255,.200),smoothstep(-.22-y,.12+y,r.y));
 e=mix(e,vec3(.030,.070,.078),smoothstep(.02-y,.62+y,r.y));
 float a=dot(r,L),b=dot(r,L2);
 e+=vec3(.62,.88,.92)*smoothstep(.90-y*.45,.985,a)/(1.+y*3.);
 e+=vec3(.26,.38,.40)*smoothstep(.93-y*.45,.99,b)/(1.+y*3.);
 // tavandaki uzun, yumuşak ışık bantları: tepeden bakınca kırışıkları bunlar okutur
 vec2 k=r.xz/(.35+max(r.y,0.));float bn=.5+.5*sin(k.x*7.+k.y*3.2+.6),bm=.5+.5*sin(k.y*6.1-k.x*2.3+2.);
 e+=vec3(1.15,1.75,1.80)*mix(bn*bn*(.25+.75*bm),.22,min(y*1.2,1.))*smoothstep(.15,.95,r.y);
 return e+vec3(.05,.09,.095)*smoothstep(.2,1.,a);}
void main(){
 vec4 ham=texture(Nn,uv);vec3 V=normalize(G-P);float fw=length(fwidth(uv));
 vec3 iri=ac(textureLod(Nn,uv,3.6).xy);float ters=(dot(iri,V)<0.&&!gl_FrontFacing)?-1.:1.;
 // eğim: ızgaradaki dalga + iki kat kılcal dalga; piksele sığmayan eğim pürüze dönüşür
 vec3 g0=ac(ham.xy);vec2 eg=-g0.xz/max(g0.y,.22);
 float esin=.45+1.1*texture(Gu,uv*.9+t*.016).y,bk=esin*(.75+.5*smoothstep(.2,.7,ham.z));
 const mat2 M1=mat2(.829,.559,-.559,.829),M2=mat2(.454,-.891,.891,.454);
 vec2 q1=uv*${n(2/YAMA[1])};
 vec4 b1=texture(Fb,M1*q1),b2=texture(Fb,M2*q1*3.37+.37);
 eg+=(b1.xy*M1)*bk+(b2.xy*M2)*bk*.55;
 float vr=max(b1.w-dot(b1.xy,b1.xy),0.)*bk*bk+max(b2.w-dot(b2.xy,b2.xy),0.)*bk*bk*.30+.012*smoothstep(.0015,.012,fw)+.0002;
 vec3 nn=normalize(vec3(-eg.x,1.,-eg.y));if(ters<0.){nn=-nn;iri=-iri;}
 float dv=dot(nn,V);if(dv<.03)nn=normalize(nn+V*(.03-dv));
 float nv=max(dot(nn,V),.001),sg=sqrt(vr);
 float F=.02+.98*pow(1.-nv,5.*exp(-2.69*sg))/(1.+22.7*pow(sg,1.5)); // pürüzlü su için Fresnel
 float tepe=smoothstep(.18,.80,ham.z);
 vec4 en=texture(En,uv);vec3 sv=S-P;float sd=length(sv);vec3 sl=sv/sd;
 float golge=mix(.86,1.,smoothstep(.0,.9,en.x)),gor=mix(mix(.15,1.,smoothstep(.0,.6,en.y)),1.,smoothstep(.62,.28,sd)),ao=mix(.86,1.,en.z);
 // --- suyun içi: kırılan bakış ışını boyunca saçılan ve soğurulan ışık
 vec3 T=refract(-V,nn,.752);const vec3 SOG=vec3(3.0,5.2,6.4);
 float ince2=smoothstep(-.02,.28,P.y)*tepe;
 // derinlik karartmayla değil renkle verilir: dipte mavi-yeşil, sırtta açık turkuaz
 vec3 ic=mix(vec3(.0062,.0330,.0385),vec3(.0165,.0780,.0710),tepe)*(.55+.45*ao);
 ic+=vec3(.013,.062,.058)*pow(max(dot(nn,L),0.),1.6)*(.42+.9*tepe)*golge;
 ic+=vec3(.008,.105,.080)*pow(max(dot(T,L)*.5+.5,0.),2.)*ince2*(.3+.7*golge);
 float b=dot(T,sv),d2=max(sd*sd-b*b,0.),uz=1.4,dk=b*b-(sd*sd-R*R);bool vur=dk>0.&&b>0.&&sd>R;
 if(vur)uz=max(b-sqrt(dk),0.);
 float dd=sqrt(d2+.0012);float hv0=(atan((uz-b)/dd)+atan(b/dd))/dd; // noktasal ışığın su içindeki huzmesi
 ic+=vec3(1.,.19,.030)*.0125*max(hv0,0.)*exp(-SOG*max(sd-R,0.)*.75)*(.35+.65*gor);
 if(vur){vec3 q=(P+T*uz-S)/R;ic+=gunes(q,-T)*exp(-SOG*uz*1.5)*.85;} // güneşin batık yarısı suyun içinden görünür
 ic+=vec3(.34,.125,.018)*pow(max(dot(-V,sl),0.),4.)*ince2*exp(-sd*2.2);
 // --- yüzey: çevre, ışık kutuları ve güneşin yansıması
 vec3 r=reflect(-V,nn);vec3 yz=cevre(r,sg*1.6)*(.30+.70*ao);
 float ay=asin(min(R/sd,.99)),ac1=acos(clamp(dot(r,sl),-1.,1.)),yb=sg*1.7+.012;
 float ort=smoothstep(ay+yb*1.6,max(ay-yb*1.6,0.),ac1)*pow(ay/(ay+yb*.6),1.5);
 float od=clamp(ac1/max(ay,.01),0.,1.);
 yz+=vec3(25.,3.0,.12)*ort*mix(1.,.38,od*od)*smoothstep(.15,.7,gor);
 vec3 h1=normalize(L+V),h2=normalize(L2+V);float al=max(sg*1.41,.045);
 yz+=vec3(1.,1.02,1.)*(ggx(max(dot(nn,h1),0.),al)*.62*golge+ggx(max(dot(nn,h2),0.),al)*.20*ao)*.25;
 vec3 c=ic*(1.-F)+yz*F;
 // --- köpük
 float sirt=smoothstep(.36,.16,textureLod(Nn,uv,2.5).w);
 vec2 kp=texture(Kp,uv).xy;
 vec2 fv=mat2(.814,-.581,.581,.814)*uv;fv+=.012*(texture(Gu,uv*3.).xy-.5)+b1.xy*.004;
 float ag=abs(texture(Gu,fv*vec2(11.,5.)+.01*t).y-.5)*2.,ag2=abs(texture(Gu,fv*vec2(27.,15.)).z-.5)*2.;
 float tane=texture(Gu,uv*47.).x*.5+texture(Gu,uv.yx*131.).y*.5;tane=smoothstep(.22,.78,tane);
 float dantel=smoothstep(.24,.0,ag*.62+ag2*.38+.10-kp.y*.30)*smoothstep(.04,.40,kp.y);
 float yogun=smoothstep(.42,1.05,kp.x*.92+(tane-.5)*.62+(.5-ag2)*.42);
 float kor=clamp(dantel*(.06+.20*tane)+yogun*.52,0.,.56);
 vec3 kisik=vec3(.58,.65,.65)*(.16+.84*max(dot(nn,L),0.)*golge)*(.45+.55*ao)*(.7+.6*tane)+vec3(1.,.17,.02)*gor*.10*(.3+max(dot(nn,sl),0.))/(.07+sd*sd);
 c=mix(c,kisik,kor);
 // uzaktan seçilen tek tük pırıltı; yakında yerini gerçek parlamaya bırakır
 float kume=smoothstep(.50,.66,texture(Gu,uv*1.7+vec2(.013,.007)*t).y);
 float yon=max(smoothstep(.80,.97,dot(iri,h1)),smoothstep(.86,.98,dot(iri,h2)));
 float kap=.085*kume*yon*smoothstep(.38,.62,ham.z)+.02*sirt;
 c+=vec3(1.,.97,.93)*parilti(uv*88.,kap*.6,V)*1.5*(.3+.7*golge)*step(0.,ters)*smoothstep(2.3,3.7,distance(G,P));
 float kn=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
 c+=vec3(.010,.032,.031)*smoothstep(.004,.0,kn)*(1.-E*.6);
 if(ters<0.)c=mix(ic,vec3(.10,.028,.018),.30)+TUR*.05*exp(-sd*sd*4.);
 o=vec4(max(c,0.),coc(P));}`;

const vsGun=BAS+ORTAK+`uniform mat4 V;out vec3 Q;void main(){int i=gl_VertexID/6,k=gl_VertexID%6;ivec2 a=ivec2(i%64,i/64);
 a+=ivec2[6](ivec2(0),ivec2(1,0),ivec2(1),ivec2(0),ivec2(1),ivec2(0,1))[k];
 float f=float(a.x)*6.2831853/64.,y=float(a.y)*3.1415927/32.;Q=vec3(sin(y)*cos(f),cos(y),sin(y)*sin(f));gl_Position=V*vec4(S+Q*R,1);}`;
const fsGun=BAS+ORTAK+GUNES+`in vec3 Q;out vec4 o;void main(){vec3 q=normalize(Q);o=vec4(gunes(q,normalize(G-S-q*R)),coc(S+q*R));}`;

const fsKucult=BAS+`in vec2 u;out vec4 o;uniform sampler2D A;uniform float ilk;void main(){vec2 p=.5/vec2(textureSize(A,0));vec3 s=vec3(0);
 for(int y=-1;y<2;y+=2)for(int x=-1;x<2;x+=2){vec3 c=min(texture(A,u+p*vec2(x,y)*1.5).rgb,vec3(6));
 float l=max(c.r,max(c.g,c.b));s+=ilk>.5?c*smoothstep(.98,1.35,l):c;}o=vec4(s*.25,1);}`;
const fsBuyut=BAS+`in vec2 u;out vec4 o;uniform sampler2D A;void main(){vec2 p=1./vec2(textureSize(A,0));vec3 s=texture(A,u).rgb*4.;
 for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 d=vec2(cos(a),sin(a));s+=texture(A,u+d*p).rgb*2.+texture(A,u+(d+d.yx*vec2(-1,1))*p*.8).rgb;}
 o=vec4(s/16.,1);}`;
const fsSon=BAS+`in vec2 u;out vec4 o;uniform sampler2D A,Bl;uniform float zar,bul;uniform vec2 boy;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 egri(vec3 c){vec3 x=max(c-.62,0.);return min(c,.62)+.38*(1.-exp(-x/.38));}
void main(){vec4 m=texture(A,u);vec2 px=1./boy;float r0=abs(m.a)*bul;
 // alan derinliği: odak dışındaki örnekler yuvarlak lekeye açılır
 vec3 s=m.rgb;float w=1.;const float don=.4;
 for(int i=1;i<=30;i++){float f=sqrt(float(i)/30.)*bul,a=float(i)*2.39996+don;vec4 k=texture(A,u+vec2(cos(a),sin(a))*f*px);
  float kr=abs(k.a)*bul;if(k.a>m.a)kr=min(kr,r0*1.5);float g=smoothstep(f-1.,f+1.,kr);s+=min(k.rgb,vec3(1.6))*g;w+=g;}
 vec3 c=s/w;c+=texture(Bl,u).rgb*vec3(.26,.10,.12);
 vec2 v=u-.5;c*=1.-dot(v,v)*.26;c=egri(c);
 c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
 c+=(h(gl_FragCoord.xy+fract(zar)*517.)+h(gl_FragCoord.xy+fract(zar)*131.+37.)-1.)*.015;
 o=vec4(c,1);}`;

/* ---- yardımcılar ---- */
function prog(v,f){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);p["s"+k]=h}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(p["s"+gl.VERTEX_SHADER])+gl.getShaderInfoLog(p["s"+gl.FRAGMENT_SHADER]));
 const u={};for(let i=0,c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<c;i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}
 return{p,u}}
function kur(P,d){gl.useProgram(P.p);let b=0;for(const k in d){const e=P.u[k];if(!e)continue;const[l,y]=e,x=d[k];
 if(y===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+b);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(l,b++)}
 else if(y===gl.FLOAT)gl.uniform1f(l,x);else if(y===gl.INT)gl.uniform1i(l,x);else if(y===gl.FLOAT_VEC2)gl.uniform2fv(l,x);
 else if(y===gl.FLOAT_VEC3)gl.uniform3fv(l,x);else if(y===gl.FLOAT_MAT3)gl.uniformMatrix3fv(l,false,x);else if(y===gl.FLOAT_MAT4)gl.uniformMatrix4fv(l,false,x)}}
function doku(w,h,f,min,sar){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);
 const mip=min===gl.LINEAR_MIPMAP_LINEAR;gl.texStorage2D(gl.TEXTURE_2D,mip?Math.floor(Math.log2(Math.max(w,h)))+1:1,f,w,h);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,min===gl.NEAREST?gl.NEAREST:gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,sar||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,sar||gl.CLAMP_TO_EDGE);return x}
function hedef(w,h,f,min,sar){const x=doku(w,h,f,min,sar),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);return{x,b,w,h}}
const at=(h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,h?h.b:null);gl.viewport(0,0,h?h.w:cv.width,h?h.h:cv.height)};
const ucgen=()=>gl.drawArrays(gl.TRIANGLES,0,3);
const mipYap=x=>{gl.bindTexture(gl.TEXTURE_2D,x);gl.generateMipmap(gl.TEXTURE_2D)};

let pT,pFF,pTo,hY,hA,hB,tayf,yr=1,pK,pKo,pE,hF,hE,pN,pG,pZ,pS,pU,pKu,pBu,pSon,hK,hN,hG,gur,M,sayi;
let hdr,msaa,isima=[],W=0,H=0,olcek=1;
function hazirla(){
 gl.bindVertexArray(gl.createVertexArray());
 pT=prog(TAM,fsTayf);pFF=prog(TAM,fsFFT);pTo=prog(TAM,fsTopla);pK=prog(TAM,fsKonum);pN=prog(TAM,fsNormal);pG=prog(vsGolge,fsGolge);pZ=prog(TAM,fsZemin);pS=prog(vsSu,fsSu);pU=prog(vsGun,fsGun);
 pKo=prog(TAM,fsKopuk);pE=prog(TAM,fsEngel);
 pKu=prog(TAM,fsKucult);pBu=prog(TAM,fsBuyut);pSon=prog(TAM,fsSon);
 const LM=gl.LINEAR_MIPMAP_LINEAR;
 hK=hedef(N,N,tamF?gl.RGBA32F:gl.RGBA16F,gl.NEAREST);hN=hedef(N,N,gl.RGBA16F,LM);hG=hedef(1024,1024,gl.RGBA8,LM);hE=hedef(256,256,gl.RGBA8,gl.LINEAR);
 hF=[0,1].map(()=>{const h=hedef(512,512,gl.RGBA16F,gl.LINEAR);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return h});
 const an=gl.getExtension("EXT_texture_filter_anisotropic");
 if(an){gl.bindTexture(gl.TEXTURE_2D,hN.x);gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}
 // başlangıç spektrumu: k^-4 enerji, rüzgâr yönünde yoğun; eğimin karekök ortalaması sabitlenir
 {const F32=tamF?gl.RGBA32F:gl.RGBA16F;hY=[0,1].map(()=>hedef(NF,NF,F32,gl.NEAREST));
 hA=hedef(NF,NF,gl.RGBA16F,LM,gl.REPEAT);hB=hedef(NF,NF,gl.RGBA16F,LM,gl.REPEAT);if(an){gl.bindTexture(gl.TEXTURE_2D,hB.x);gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}
 let td=4711;const ra=()=>(td=(td*48271)%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(ra()+1e-12))*Math.cos(6.2831853*ra());
 tayf=[[15,320,.185,.62],[270,1700,.085,1.02]].map(([k0,k1,egim,yn],c)=>{
  const Lp=YAMA[c],a=new Float32Array(NF*NF*2),dn=yn+(c?-.594:.399);let ve=0,vh=0;
  for(let y=0;y<NF;y++)for(let x=0;x<NF;x++){const mx=x<NF/2?x:x-NF,my=y<NF/2?y:y-NF;if(mx===-NF/2||my===-NF/2||(!mx&&!my))continue;
   const kx=mx*6.2831853/Lp,ky=my*6.2831853/Lp,k=Math.hypot(kx,ky),co=(kx*Math.cos(dn)+ky*Math.sin(dn))/k;
   const pen=1/(1+Math.pow(k0/k,8))/(1+Math.pow(k/k1,6)),sp=(co>0?1:.12)*(.10+Math.pow(Math.abs(co),c?1.5:3));
   const g=Math.sqrt(pen*sp)/(k*k*(c?1:Math.pow(k/14,.12))),i=(y*NF+x)*2;a[i]=gs()*g;a[i+1]=gs()*g;const e=2*(a[i]*a[i]+a[i+1]*a[i+1]);ve+=e*k*k;vh+=e}
  const o=egim/Math.sqrt(ve),b=new Float32Array(NF*NF*4);if(!c)yr=Math.sqrt(vh)*o;
  for(let y=0;y<NF;y++)for(let x=0;x<NF;x++){const i=(y*NF+x),j=((NF-y)%NF)*NF+(NF-x)%NF;b[i*4]=a[i*2]*o;b[i*4+1]=a[i*2+1]*o;b[i*4+2]=a[j*2]*o;b[i*4+3]=-a[j*2+1]*o}
  const x=doku(NF,NF,gl.RGBA32F,gl.NEAREST);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NF,NF,gl.RGBA,gl.FLOAT,b);return x})}
 // döşenebilir yumuşak gürültü
 const g=256,ver=new Uint8Array(g*g*4);let to=7;const rs=()=>(to=(to*16807)%2147483647)/2147483647;
 for(let k=0;k<4;k++){const a=new Float32Array(g*g);let am=1,tp=0;
  for(let hz=8;hz<=128;hz*=2){const d=Float32Array.from({length:hz*hz},rs);
   for(let y=0;y<g;y++)for(let x=0;x<g;x++){const fx=x*hz/g,fy=y*hz/g,ix=fx|0,iy=fy|0,s=v=>v*v*(3-2*v),u=s(fx-ix),v=s(fy-iy),jx=(ix+1)%hz,jy=(iy+1)%hz;
    a[y*g+x]+=am*((d[iy*hz+ix]*(1-u)+d[iy*hz+jx]*u)*(1-v)+(d[jy*hz+ix]*(1-u)+d[jy*hz+jx]*u)*v)}tp+=am;am*=.62}
  for(let i=0;i<g*g;i++)ver[i*4+k]=Math.max(0,Math.min(255,((a[i]/tp-.5)*1.7+.5)*255))}
 gur=doku(g,g,gl.RGBA8,LM,gl.REPEAT);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,g,g,gl.RGBA,gl.UNSIGNED_BYTE,ver);gl.generateMipmap(gl.TEXTURE_2D);
 // ağ (kenarda etek halkasıyla)
 M=384;const s=M+3,ix=new Uint32Array((s-1)*(s-1)*6);let k=0;
 for(let y=0;y<s-1;y++)for(let x=0;x<s-1;x++){const a=y*s+x;ix.set([a,a+s,a+1,a+1,a+s,a+s+1],k);k+=6}
 sayi=k;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
 hdr=null;W=0;
}
function boyutla(){
 const o=Math.min(devicePixelRatio||1,2)*olcek,w=Math.max(2,Math.round(innerWidth*o)),h=Math.max(2,Math.round(innerHeight*o));
 if(w===W&&h===H)return;W=cv.width=w;H=cv.height=h;
 if(hdr){for(const x of[hdr,...isima]){gl.deleteTexture(x.x);gl.deleteFramebuffer(x.b)}gl.deleteFramebuffer(msaa.b);gl.deleteRenderbuffer(msaa.r);gl.deleteRenderbuffer(msaa.d)}
 hdr=hedef(w,h,gl.RGBA16F,gl.LINEAR);
 const nn=Math.min(4,...gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES).slice(0,1),4)||0;
 msaa={b:gl.createFramebuffer(),r:gl.createRenderbuffer(),d:gl.createRenderbuffer(),w,h};
 gl.bindFramebuffer(gl.FRAMEBUFFER,msaa.b);
 gl.bindRenderbuffer(gl.RENDERBUFFER,msaa.r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,nn,gl.RGBA16F,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,msaa.r);
 gl.bindRenderbuffer(gl.RENDERBUFFER,msaa.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,nn,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,msaa.d);
 isima=[];for(let i=1;i<7;i++)isima.push(hedef(Math.max(1,w>>i),Math.max(1,h>>i),gl.RGBA16F,gl.LINEAR));
}

/* ---- kamera ---- */
const BASLA={a:Math.PI/4,e:.66,z:1};
const kam={...BASLA},hiz={a:0,e:0},git={z:1};let donus=null;
if(soru.has("a"))kam.a=+soru.get("a");if(soru.has("e"))kam.e=+soru.get("e");if(soru.has("z"))kam.z=git.z=+soru.get("z");
const EMIN=.12,EMAX=1.52;
const top=new Map();let mesafe=0,yol=0,basT=0,cokluydu=false;
const gizle=()=>{ipucu.className="git"};
cv.addEventListener("pointerdown",e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(!top.size){yol=0;basT=performance.now();cokluydu=false}top.set(e.pointerId,[e.clientX,e.clientY]);hiz.a=hiz.e=0;donus=null;
 if(top.size>1){cokluydu=true;const[p,q]=[...top.values()];mesafe=Math.hypot(p[0]-q[0],p[1]-q[1])}});
cv.addEventListener("pointermove",e=>{const o=top.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];o[0]=e.clientX;o[1]=e.clientY;yol+=Math.hypot(dx,dy);
 const pay=1/top.size,k=5.2/Math.min(innerWidth,innerHeight,900)*pay;
 if(yol>6){kam.a+=dx*k;kam.e+=dy*k*.75;hiz.a=hiz.a*.6+dx*k*.4*60;hiz.e=hiz.e*.6+dy*k*.3*60;hiz.t=performance.now();gizle()}
 if(top.size>1){const[p,q]=[...top.values()],m=Math.hypot(p[0]-q[0],p[1]-q[1]);if(mesafe>0&&m>0)git.z*=mesafe/m;mesafe=m}});
const birak=e=>{if(!top.delete(e.pointerId))return;mesafe=0;if(top.size)return;
 if(performance.now()-(hiz.t||0)>90)hiz.a=hiz.e=0;
 const ilk=sesAc();
 if(!ilk&&e.type==="pointerup"&&!cokluydu&&yol<=6&&performance.now()-basT<350)dondur()};
cv.addEventListener("pointerup",birak);cv.addEventListener("pointercancel",birak);
cv.addEventListener("wheel",e=>{e.preventDefault();git.z*=Math.exp(Math.max(-80,Math.min(80,e.deltaY))*.0022);gizle()},{passive:false});
for(const o of["gesturestart","gesturechange"])document.addEventListener(o,e=>e.preventDefault());
addEventListener("keydown",e=>{const k={ArrowLeft:[-1.4,0],ArrowRight:[1.4,0],ArrowUp:[0,.9],ArrowDown:[0,-.9]}[e.key];
 if(k){hiz.a+=k[0]*.5;hiz.e+=k[1]*.5}else if(e.key===" "){dondur()}else if(e.key==="+"||e.key==="=")git.z*=.88;else if(e.key==="-")git.z/=.88;
 else if(e.key==="Home"||e.key==="0"){const f=Math.round((kam.a-BASLA.a)/(2*Math.PI))*2*Math.PI;donus={a:BASLA.a+f,e:BASLA.e};git.z=1}else return;e.preventDefault();gizle();sesAc()});
let akis=1,akisH=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1;akis=akisH;
function dondur(){akisH=akisH?0:1;gizle()}

/* ---- ses ---- */
const dugme=document.getElementById("ses");let ses=null,sesli=true;
const isaretle=()=>{const a=!!ses&&sesli;dugme.setAttribute("aria-pressed",a);dugme.setAttribute("aria-label",a?"Sesi kapat":"Sesi aç")};
// ilk dokunuş yalnızca sesi açar (tarayıcı izinsiz ses çaldırmaz); açtıysa true döner
function sesAc(){
 if(ses){if(sesli&&ses.ctx.state!=="running"&&!document.hidden)ses.ctx.resume();return false}
 if(!sesli||!window.DenizSesi)return false;const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 try{if(navigator.audioSession)navigator.audioSession.type="playback";const x=new C();x.resume();ses=DenizSesi.kur(x,kabar)}catch(e){console.error(e);sesli=false;return false}
 isaretle();ipucu.textContent="Bir daha dokununca dalga donar.";ipucu.className="";setTimeout(gizle,4500);return true}
dugme.addEventListener("click",()=>{if(!ses){sesli=true;sesAc();return}sesli=!sesli;if(sesli)sesAc();ses.kisik(!sesli);isaretle()});
document.addEventListener("visibilitychange",()=>{if(!ses)return;if(document.hidden)ses.ctx.suspend();else if(sesli)ses.ctx.resume()});

function kamera(dt){
 if(donus){const k=1-Math.exp(-dt*4);kam.a+=(donus.a-kam.a)*k;kam.e+=(donus.e-kam.e)*k}
 if(!top.size){kam.a+=hiz.a*dt;kam.e+=hiz.e*dt;const s=Math.exp(-dt*2.6);hiz.a*=s;hiz.e*=s}
 kam.e=Math.max(EMIN,Math.min(EMAX,kam.e));git.z=Math.max(.34,Math.min(1.7,git.z));kam.z+=(git.z-kam.z)*(1-Math.exp(-dt*10));
 const or=W/H,ty=Math.tan(.245)*Math.max(1,Math.min(1.5,.95/or)),tx=ty*or; // dar görüş açısı: maket hissi
 const ce=Math.cos(kam.e),se=Math.sin(kam.e),uz=Math.max((1.07+.5*se*se*se)/ty,1.76/tx)*kam.z,y0=-.13;
 // sağa sürükleyince sahne sağa döner
 const a=Math.PI/2-kam.a,z=[Math.sin(a)*ce,se,Math.cos(a)*ce];
 const yk1=Math.max(0,Math.min(1,(1-kam.z)/.5)),G=[-.1*yk1+z[0]*uz,y0+(.06-y0)*yk1+z[1]*uz,-.1*yk1+z[2]*uz]; // yaklaştıkça bakış güneşe kayar
 const x=[Math.cos(a),0,-Math.sin(a)],y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 const yk=Math.max(.03,uz-2.2),uzk=uz+4,A=(uzk+yk)/(yk-uzk),C=2*uzk*yk/(yk-uzk),d=v=>v[0]*G[0]+v[1]*G[1]+v[2]*G[2];
 const fx=1/tx,fy=1/ty;
 return{G,uz,F:[tx,ty],B:[...x,...y,...z],V:[x[0]*fx,y[0]*fy,z[0]*A,-z[0], x[1]*fx,y[1]*fy,z[1]*A,-z[1], x[2]*fx,y[2]*fy,z[2]*A,-z[2], -d(x)*fx,-d(y)*fy,-d(z)*A+C,d(z)]};
}

/* ---- çizim ---- */
const R=.128;let zaman=soru.has("t")?+soru.get("t"):12.4;
function dalga(t,dt){ // konum, normal ve köpüğü bir adım ilerletir
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 for(let c=0;c<2;c++){at(hY[0]);kur(pT,{H:tayf[c],t,Lp:YAMA[c],kip:c});ucgen();
  for(let y=1;y>=0;y--)for(let s=2;s<=NF;s*=2){at(hY[1]);kur(pFF,{A:hY[0].x,s,yat:y});ucgen();hY.reverse()}
  const h=c?hB:hA;at(h);kur(pTo,{A:hY[0].x,kip:c});ucgen();mipYap(h.x)}
 at(hK);kur(pK,{t,yr,Fa:hA.x,Gu:gur});ucgen();
 at(hN);kur(pN,{K:hK.x});ucgen();mipYap(hN.x);
 at(hF[1]);kur(pKo,{Nn:hN.x,Es:hF[0].x,Gu:gur,dt,t});ucgen();hF.reverse()}
function ciz(dt,ddt){
 boyutla();const k=kamera(dt),t=zaman;
 const g=kabar(-.10,-.10,t),S=[g[0],g[1]+.075,g[2]];
 dalga(t,ddt);
 at(hE);kur(pE,{K:hK.x,S});ucgen();
 at(hG);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
 kur(pG,{K:hK.x,Nn:hN.x,M});gl.drawElements(gl.TRIANGLES,sayi,gl.UNSIGNED_INT,0);gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);mipYap(hG.x);
 // odak güneşin üstünde
 const od=Math.hypot(S[0]-k.G[0],S[1]-k.G[1],S[2]-k.G[2]),or={G:k.G,S,t,R,odak:[od,1.5],V:k.V};
 at(msaa);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 kur(pZ,{...or,Go:hG.x,Gu:gur,B:k.B,F:k.F});ucgen();
 gl.enable(gl.DEPTH_TEST);
 kur(pU,or);gl.drawArrays(gl.TRIANGLES,0,64*32*6);
 kur(pS,{...or,K:hK.x,Nn:hN.x,Gu:gur,Kp:hF[0].x,En:hE.x,Fb:hB.x,M});gl.drawElements(gl.TRIANGLES,sayi,gl.UNSIGNED_INT,0);
 gl.disable(gl.DEPTH_TEST);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msaa.b);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,hdr.b);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msaa.b);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
 let on=hdr.x;isima.forEach((h,i)=>{at(h);kur(pKu,{A:on,ilk:i?0:1});ucgen();on=h.x});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(let i=isima.length-2;i>=0;i--){at(isima[i]);kur(pBu,{A:isima[i+1].x});ucgen()}
 gl.disable(gl.BLEND);
 at(null);kur(pSon,{A:hdr.x,Bl:isima[0].x,zar:soru.has("t")?.3:(performance.now()*.00137)%1,bul:Math.min(W,H)*.0085,boy:[W,H]});ucgen();
}

/* ---- döngü ve kendiliğinden çözünürlük ayarı ---- */
let son=0,ort=16,say=0,kayip=false;
function dongu(ms){if(kayip)return;requestAnimationFrame(dongu);
 const ham=ms-son;son=ms;const dt=Math.min(.05,Math.max(0,ham/1000));
 akis+=(akisH-akis)*(1-Math.exp(-dt*5));zaman+=dt*akis;
 ciz(dt,dt*akis);
 if(ses&&ses.ctx.state==="running")ses.guncelle({t:zaman,akis,a:kam.a,z:kam.z});
 if(ham<250){ort+=(ham-ort)*.06;if(++say>70){if(ort>23&&olcek>.45){olcek=Math.max(.45,olcek*.84);say=0;ort=16}}}}
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();kayip=true});
cv.addEventListener("webglcontextrestored",()=>{gl.getExtension("EXT_color_buffer_float");gl.getExtension("EXT_color_buffer_half_float");kayip=false;hazirla();requestAnimationFrame(dongu)});
try{hazirla();if(soru.has("t")){ipucu.hidden=dugme.hidden=true;const isit=()=>{for(let i=30;i>0;i--)dalga(zaman-i*.1,.1);ciz(0,.1)};isit();window.kare=t=>{const d=Math.max(0,Math.min(.2,t-zaman));zaman=t;ciz(0,d)};window.kam=kam}else requestAnimationFrame(dongu)}
catch(e){console.error(e);hata("Sahne açılamadı: "+String(e.message||e).slice(0,160))}
})();
