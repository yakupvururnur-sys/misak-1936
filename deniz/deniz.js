// Deniz Parçası: tek başına çalışan WebGL2 sahnesi, dış kütüphane yok.
// Sıra: dalga konumu → normal → zemindeki gölge → sahne (HDR, MSAA) → ışıma → son görüntü.
"use strict";
(()=>{
const cv=document.getElementById("c"),ipucu=document.getElementById("ipucu");
const hata=m=>{ipucu.textContent=m;ipucu.className=""};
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

const fsKonum=BAS+`in vec2 u;out vec4 o;uniform float t;${KABAR}
// ince çırpıntı: sırtları sivri, birbirini sürükleyen dalga dizisi
float cirpinti(vec2 p){
 vec2 q=p+.16*vec2(sin(p.y*3.1+1.+.3*t),sin(p.x*2.7+.25*t))+.06*vec2(sin(p.y*7.3-.4*t),sin(p.x*6.1+2.));
 float a=1.,f=9.,s=0.,w=0.,h=1.5;
 for(int i=0;i<24;i++){float y=.62+(fract(float(i)*.618)-.5)*1.25+(i%4==3?1.9:0.);vec2 d=vec2(cos(y),sin(y));float x=dot(d,q)*f-t*h+float(i)*1.7;
  float e=exp(sin(x)-1.);q-=d*e*cos(x)*a*.026;s+=e*a;w+=a;a*=.862;f*=1.165;h*=1.07;}
 return s/w;}
void main(){vec2 p=(floor(gl_FragCoord.xy)/${n(N-1)})*2.-1.;
 vec3 r=kabar(p,t);float c=cirpinti(r.xz*.35+p*.65);
 float guc=.098*(1.+1.4*r.y);r.y+=guc*(c-.42);
 o=vec4(r,c);}`;

const fsNormal=BAS+`out vec4 o;uniform sampler2D K;
vec4 g(ivec2 i){return texelFetch(K,clamp(i,ivec2(0),ivec2(${N-1})),0);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);
 vec4 a=g(i-ivec2(1,0)),b=g(i+ivec2(1,0)),c=g(i-ivec2(0,1)),d=g(i+ivec2(0,1)),m=g(i);
 vec3 nn=normalize(cross(d.xyz-c.xyz,b.xyz-a.xyz));
 vec2 X=(b.xz-a.xz)*191.750,Z=(d.xz-c.xz)*191.750;float J=X.x*Z.y-X.y*Z.x; // 1 düz, 0 kıvrılmış sırt
 o=vec4(nn.xz,m.w,J);}`;

// zemine düşen gölge: su saydam, yalnızca ışığa yan duran kıvrımlar iz bırakır
const vsAg=`uniform sampler2D K;uniform int M;
vec3 kose(out vec2 uv,out float etek){int v=gl_VertexID;ivec2 i=ivec2(v%(M+3),v/(M+3))-1;ivec2 j=clamp(i,ivec2(0),ivec2(M));
 etek=(i==j)?0.:1.;ivec2 x=min(j*${N}/M,ivec2(${N-1}));uv=(vec2(x)+.5)/${n(N)};
 vec3 p=texelFetch(K,x,0).xyz;p.y-=etek*.012;return p;}`;
const LS=`const vec3 L=vec3(${ISIK.map(n)});`;
const vsGolge=BAS+vsAg+LS+`out vec2 uv;void main(){float e;vec3 p=kose(uv,e);vec2 q=p.xz-L.xz/L.y*(p.y-${n(ZEMIN)});
 gl_Position=vec4(q/${n(GOLGE)},0,1);}`;
const fsGolge=BAS+LS+`in vec2 uv;out vec4 o;uniform sampler2D Nn;void main(){vec2 a=textureLod(Nn,uv,4.6).xy;
 vec3 nn=vec3(a.x,sqrt(max(0.,1.-dot(a,a))),a.y);float c=abs(dot(nn,L));o=vec4(smoothstep(.47,.34,c),smoothstep(.0,.03,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y))),0,1);}`;

// gökyüzü kubbesi: bir kez çizilir, su bunu yansıtır
const fsGok=BAS+`in vec2 u;out vec4 o;
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+1.).x,f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*gur(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
float top(vec2 p){vec2 i=floor(p),f=fract(p);float m=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);
 vec2 r=g+h2(i+g)-f;float R=.55+.5*h2(i+g+9.).y;m=max(m,sqrt(max(0.,1.-dot(r,r)/(R*R)))*R);}return m;}
float yuk(vec2 p){p+=.10*vec2(fbm(p*2.),fbm(p*2.+9.));float s=0.,a=.55,k=3.2;for(int i=0;i<5;i++){s+=a*top(p*k+float(i)*5.3);a*=.44;k*=2.1;}
 return s*(.45+.9*smoothstep(.28,.62,fbm(p*2.1+1.7)));}
void main(){vec2 p=u*2.-1.;float d=yuk(p);vec2 l=normalize(vec2(-.7,.6));float g=0.;
 for(int i=1;i<=6;i++)g+=max(0.,yuk(p+l*float(i)*.020)-d-.010*float(i));
 float isik=exp(-g*3.4);float yog=smoothstep(.36,.80,d);
 float kenar=clamp((d-yuk(p+l*.012))*7.+.45,0.,1.);
 o=vec4(isik*(.45+.55*kenar),yog,d,1);}`;

const ORTAK=`uniform vec3 G,S;uniform float t,R;uniform vec2 odak;
float coc(vec3 p){float d=distance(p,G);float k=(d-odak.x)/d*odak.y;return clamp(sign(k)*max(abs(k)-.10,0.),-1.,1.);}
const vec3 TUR=vec3(1.,.20,.02);`;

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
const fsSu=BAS+LS+ORTAK+KABAR+`
vec3 duz(vec2 p){vec2 e=vec2(.03,0);return normalize(cross(kabar(p+e.yx,t)-kabar(p-e.yx,t),kabar(p+e,t)-kabar(p-e,t)));}
in vec3 P;in vec2 uv;in float E;out vec4 o;uniform sampler2D Nn,Gk,Gu;
vec3 ac(vec2 a){return normalize(vec3(a.x,sqrt(max(.0025,1.-dot(a,a))),a.y));}
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float parilti(vec2 q,float kap,vec3 r){ // iri, yuvarlak, göz kırpan ışık taneleri
 vec2 i=floor(q),f=fract(q)-.5;vec3 h=h3(i);float R=mix(.16,.40,h.z);
 float w=max(length(fwidth(q))*.7,.02)+abs(coc(P))*.5;R+=abs(coc(P))*.15;float d=length(f-(h.xy-.5)*.3);
 float goz=pow(.5+.5*sin(t*(1.6+3.*h.x)+h.y*40.+dot(r,vec3(23.,17.,29.))),3.);
 return smoothstep(R+w,R-w,d)*step(1.-kap,h3(i+71.).x)*goz;}
void main(){
 vec4 ham=texture(Nn,uv);vec3 V=normalize(G-P);
 vec3 ince=ac(ham.xy),iri=ac(textureLod(Nn,uv,3.6).xy);
 vec3 nn=normalize(mix(iri,ince,1.3));float ters=1.;
 if(dot(iri,V)<0.&&!gl_FrontFacing){ters=-1.;nn=-nn;iri=-iri;}
 float nv=max(dot(nn,V),0.),fr=.02+.98*pow(1.-nv,4.);
 vec3 r=reflect(-V,nn),ry=reflect(-V,normalize(mix(duz(uv*2.-1.),ince,.05)));
 float tepe=smoothstep(.18,.80,ham.z);
 // suyun kendi rengi: derinde neredeyse siyah, sırtlarda zümrüt
 vec3 c=mix(vec3(.0025,.0095,.011),vec3(.010,.050,.048),tepe*tepe);
 float ark=pow(max(dot(-V,L)*.5+.5,0.),2.)*smoothstep(-.05,.35,P.y);
 c+=vec3(.006,.060,.050)*ark*tepe;
 c+=vec3(.010,.036,.036)*max(dot(nn,L),0.)*(.3+tepe);
 // ufka yakın yansıma: stüdyonun soluk mercanı
 c+=vec3(.42,.235,.205)*fr*smoothstep(-.35,.35,r.y)*.6;
 // gökyüzü: yamaç sana döndükçe bulutlar açılır
 float yk=ry.y;vec2 bk=normalize(G.xz+1e-4),kp=P.xz;float se=normalize(G).y,dk=dot(kp,bk);kp+=bk*(dk*se-P.y*sqrt(1.-se*se)-dk);vec2 kb=kp*.47+ry.xz*.10;float ac0=.02*t;kb=mat2(cos(ac0),sin(ac0),-sin(ac0),cos(ac0))*kb;
 vec4 gk=texture(Gk,kb+.5);
 float acik=smoothstep(.78,.93,yk+.34*(gk.z-.66))*step(0.,ters)*mix(.08,1.,smoothstep(.55,-.35,dot(P.xz,normalize(G.xz+1e-4))));
 vec3 hava=vec3(.008,.066,.066);
 vec3 bulut=mix(vec3(.008,.070,.085),vec3(.155,.46,.64),smoothstep(.12,.92,gk.x)*(.30+.70*gk.y));
 c=mix(c,mix(hava,bulut,gk.y)*(.80+.35*tepe),acik*.93);
 c+=vec3(.003,.022,.022)*smoothstep(.5,.95,yk);
 // güneş: sıcak aydınlatma ve kırık yansıma
 vec3 sv=S-P;float sd=length(sv);vec3 sl=sv/sd;
 c+=TUR*vec3(1.,.42,1.)*(.020*(.25+max(dot(nn,sl),0.)*1.6)/(.03+sd*sd))*.55;
 vec3 rs=reflect(-V,normalize(mix(iri,ince,1.7)));
 float ay=asin(min(R/sd,.99)),ac1=acos(clamp(dot(rs,sl),-1.,1.));
 float yan=smoothstep(ay*1.0+.06,ay*.8+.04,ac1);
 c+=vec3(1.,.062,.022)*yan*(.55+.9*fr)*smoothstep(1.7,.35,sd)*1.15;
 // ıslak parlaklık
 vec3 hv=normalize(L+V);float sp=pow(max(dot(nn,hv),0.),240.);
 vec3 L2=normalize(vec3(.55,.62,.55));float sp2=pow(max(dot(nn,normalize(L2+V)),0.),160.);
 c+=vec3(.95,1.,1.)*(sp*.05+sp2*.02);
 // köpük damarları
 float sirt=smoothstep(.47,.33,textureLod(Nn,uv,1.5).w);
 float lif=smoothstep(.45,.80,ham.z);
 c+=vec3(.105,.120,.112)*lif*lif*(.25+.75*smoothstep(.9,.3,ham.w))*smoothstep(-.2,.25,P.y+.05);
 c=mix(c,vec3(.62,.80,.88),sirt*(.15+.85*lif)*.8);
 // pırıltılar yalnızca ışığa bakan sırtlarda kümelenir
 float kume=smoothstep(.50,.66,texture(Gu,uv*1.7+vec2(.013,.007)*t).y);
 float yon=max(smoothstep(.80,.97,dot(iri,hv)),smoothstep(.86,.98,dot(iri,normalize(L2+V))));
 float kap=.20*kume*yon*smoothstep(.38,.62,ham.z)+.12*sirt;
 float pr=parilti(uv*88.,kap,V)+parilti(uv.yx*66.+7.3,kap*.5,V);
 c+=vec3(1.,.97,.93)*pr*1.9*step(0.,ters);
 // kesik kenar: ince, içinden ışık geçen cam gibi
 float kn=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
 c+=vec3(.012,.035,.034)*smoothstep(.004,.0,kn)*(1.-E*.6);
 if(ters<0.)c=mix(c,vec3(.10,.028,.018),.30)+TUR*.05*exp(-sd*sd*4.);
 o=vec4(c,coc(P));}`;

const vsGun=BAS+ORTAK+`uniform mat4 V;out vec3 Q;void main(){int i=gl_VertexID/6,k=gl_VertexID%6;ivec2 a=ivec2(i%64,i/64);
 a+=ivec2[6](ivec2(0),ivec2(1,0),ivec2(1),ivec2(0),ivec2(1),ivec2(0,1))[k];
 float f=float(a.x)*6.2831853/64.,y=float(a.y)*3.1415927/32.;Q=vec3(sin(y)*cos(f),cos(y),sin(y)*sin(f));gl_Position=V*vec4(S+Q*R,1);}`;
const fsGun=BAS+LS+ORTAK+`in vec3 Q;out vec4 o;void main(){vec3 q=normalize(Q),V=normalize(G-S);float m=max(dot(q,V),0.);
 vec3 c=mix(vec3(1.02,.255,.001),vec3(1.10,.330,.002),smoothstep(-.4,.9,dot(q,L)));
 float hl=dot(q,normalize(vec3(.62,-.62,.18)));c=mix(c,vec3(.95,.040,.008),smoothstep(.56,.62,hl));
 c=mix(c,vec3(.95,.050,.010),smoothstep(-.60,-.68,q.y));
 o=vec4(c,coc(S+q*R));}`;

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
 for(int i=1;i<=44;i++){float f=sqrt(float(i)/44.)*bul,a=float(i)*2.39996+don;vec4 k=texture(A,u+vec2(cos(a),sin(a))*f*px);
  float kr=abs(k.a)*bul;if(k.a>m.a)kr=min(kr,r0*1.5);float g=smoothstep(f-1.,f+1.,kr);s+=min(k.rgb,vec3(1.6))*g;w+=g;}
 vec3 c=s/w;c+=texture(Bl,u).rgb*vec3(.26,.10,.12);
 vec2 v=u-.5;c*=1.-dot(v,v)*.26;c=egri(c);
 c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
 c+=(h(gl_FragCoord.xy+fract(zar)*517.)+h(gl_FragCoord.xy+fract(zar)*131.+37.)-1.)*.022;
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

let pK,pN,pG,pZ,pS,pU,pKu,pBu,pSon,hK,hN,hG,gok,gur,M,sayi;
let hdr,msaa,isima=[],W=0,H=0,olcek=1;
function hazirla(){
 gl.bindVertexArray(gl.createVertexArray());
 pK=prog(TAM,fsKonum);pN=prog(TAM,fsNormal);pG=prog(vsGolge,fsGolge);pZ=prog(TAM,fsZemin);pS=prog(vsSu,fsSu);pU=prog(vsGun,fsGun);
 pKu=prog(TAM,fsKucult);pBu=prog(TAM,fsBuyut);pSon=prog(TAM,fsSon);
 const LM=gl.LINEAR_MIPMAP_LINEAR;
 hK=hedef(N,N,tamF?gl.RGBA32F:gl.RGBA16F,gl.NEAREST);hN=hedef(N,N,gl.RGBA16F,LM);hG=hedef(1024,1024,gl.RGBA8,LM);
 const an=gl.getExtension("EXT_texture_filter_anisotropic");
 if(an){gl.bindTexture(gl.TEXTURE_2D,hN.x);gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)}
 // kubbe
 const h=hedef(1024,1024,gl.RGBA8,LM,gl.MIRRORED_REPEAT);at(h);gl.disable(gl.DEPTH_TEST);const pq=prog(TAM,fsGok);kur(pq,{});ucgen();mipYap(h.x);gok=h.x;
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
 if(e.type==="pointerup"&&!cokluydu&&yol<=6&&performance.now()-basT<350)dondur()};
cv.addEventListener("pointerup",birak);cv.addEventListener("pointercancel",birak);
cv.addEventListener("wheel",e=>{e.preventDefault();git.z*=Math.exp(Math.max(-80,Math.min(80,e.deltaY))*.0022);gizle()},{passive:false});
for(const o of["gesturestart","gesturechange"])document.addEventListener(o,e=>e.preventDefault());
addEventListener("keydown",e=>{const k={ArrowLeft:[-1.4,0],ArrowRight:[1.4,0],ArrowUp:[0,.9],ArrowDown:[0,-.9]}[e.key];
 if(k){hiz.a+=k[0]*.5;hiz.e+=k[1]*.5}else if(e.key===" "){dondur()}else if(e.key==="+"||e.key==="=")git.z*=.88;else if(e.key==="-")git.z/=.88;
 else if(e.key==="Home"||e.key==="0"){const f=Math.round((kam.a-BASLA.a)/(2*Math.PI))*2*Math.PI;donus={a:BASLA.a+f,e:BASLA.e};git.z=1}else return;e.preventDefault();gizle()});
let akis=1,akisH=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1;akis=akisH;
function dondur(){akisH=akisH?0:1;gizle()}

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
function ciz(dt){
 boyutla();const k=kamera(dt),t=zaman;
 const g=kabar(-.10,-.10,t),S=[g[0],g[1]+.075,g[2]];
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 at(hK);kur(pK,{t});ucgen();
 at(hN);kur(pN,{K:hK.x});ucgen();mipYap(hN.x);
 at(hG);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
 kur(pG,{K:hK.x,Nn:hN.x,M});gl.drawElements(gl.TRIANGLES,sayi,gl.UNSIGNED_INT,0);gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);mipYap(hG.x);
 // odak güneşin üstünde
 const od=Math.hypot(S[0]-k.G[0],S[1]-k.G[1],S[2]-k.G[2]),or={G:k.G,S,t,R,odak:[od,1.5],V:k.V};
 at(msaa);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 kur(pZ,{...or,Go:hG.x,Gu:gur,B:k.B,F:k.F});ucgen();
 gl.enable(gl.DEPTH_TEST);
 kur(pU,or);gl.drawArrays(gl.TRIANGLES,0,64*32*6);
 kur(pS,{...or,K:hK.x,Nn:hN.x,Gk:gok,Gu:gur,M});gl.drawElements(gl.TRIANGLES,sayi,gl.UNSIGNED_INT,0);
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
 ciz(dt);
 if(ham<250){ort+=(ham-ort)*.06;if(++say>70){if(ort>23&&olcek>.45){olcek=Math.max(.45,olcek*.84);say=0;ort=16}}}}
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();kayip=true});
cv.addEventListener("webglcontextrestored",()=>{gl.getExtension("EXT_color_buffer_float");gl.getExtension("EXT_color_buffer_half_float");kayip=false;hazirla();requestAnimationFrame(dongu)});
try{hazirla();if(soru.has("t")){ipucu.hidden=true;ciz(0);window.kare=t=>{zaman=t;ciz(0)};window.kam=kam}else requestAnimationFrame(dongu)}
catch(e){console.error(e);hata("Sahne açılamadı: "+String(e.message||e).slice(0,160))}
})();
