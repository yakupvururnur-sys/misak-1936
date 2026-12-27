'use strict';
// Nehir sahnesi: hazır görsel yok. Gökyüzü, dağ ve su gölgelendiriciyle; ağaçlar canvas ile çizilir.
const cv = document.getElementById('c'), soz = document.getElementById('soz');
const gl = cv.getContext('webgl', {antialias: false, alpha: false});
if (!gl) { soz.textContent = 'Bu tarayıcı sahneyi açamıyor.'; throw new Error('WebGL yok'); }
const UFUK = -0.03, SU = 0.1; // ufuk yüksekliği; ağaç resmindeki su çizgisi

const ORTAK = `precision highp float;
uniform float T,N,CAM; uniform vec2 R;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
const float HY=${UFUK.toFixed(3)};
`;
const VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS = ORTAK + `
uniform vec4 HL[8];
vec3 gok(vec2 p){
 float y=max(p.y-HY,0.);
 vec3 g=mix(vec3(1.,.80,.56),vec3(.95,.57,.55),smoothstep(0.,.17,y));
 g=mix(g,vec3(.42,.48,.70),smoothstep(.10,.34,y));g=mix(g,vec3(.12,.31,.52),smoothstep(.28,.62,y));
 vec3 n=mix(vec3(.22,.52,.56),vec3(.07,.19,.36),smoothstep(0.,.22,y));n=mix(n,vec3(.02,.05,.16),smoothstep(.15,.6,y));
 vec3 c=mix(g,n,N);
 vec2 q=p-vec2(.16-CAM*.012,HY+.15);float d=length(q);
 vec3 isik=mix(vec3(1.,.78,.45),vec3(.55,.95,.9),N);
 c+=isik*(.42*exp(-d*5.)+.32*exp(-d*17.));
 c=mix(c,mix(vec3(2.4,2.1,1.5),vec3(1.2,1.4,1.35),N),smoothstep(.050,.046,d));
 // yıldızlar ve samanyolu
 vec2 r=mat2(.82,-.57,.57,.82)*(p-vec2(CAM*.006,0));
 float band=exp(-pow((r.y-.18)*5.,2.));
 float mw=band*fbm(r*7.);
 c+=N*mw*mix(vec3(.25,.5,.75),vec3(.75,.42,.7),fbm(r*3.+4.))*.9*smoothstep(.03,.2,y);
 for(int k=0;k<2;k++){vec2 s=r*(k==0?48.:95.),i=floor(s),f=fract(s)-.5;float h=h1(i+float(k)*31.);
  vec2 o=(vec2(h1(i+3.),h1(i+9.))-.5)*.6;float b=step(.80-band*.2,h)*smoothstep(.13,.0,length(f-o));
  c+=N*b*(.6+.4*sin(T*(1.+h*2.)+h*90.))*smoothstep(.02,.14,y);}
 // kuzey ışığı gibi perdeler
 float ax=p.x*1.7+fbm(vec2(p.x*2.+T*.03,T*.02))*1.5;
 float pr=pow(ns(vec2(ax*5.,T*.08)),2.)*smoothstep(.1,.24,y)*smoothstep(.56,.2,y);
 c+=N*pr*mix(vec3(.1,.75,.55),vec3(.5,.25,.8),smoothstep(.16,.46,y))*.55;
 // bulutlar
 vec2 u=vec2(p.x*1.25-CAM*.02+T*.006,p.y*4.3);float b=fbm(u*2.);float bb=fbm(u*2.+vec2(-.10,.16));
 float m=smoothstep(.47,.76,b)*smoothstep(.04,.2,y);
 vec3 bc=mix(mix(vec3(.72,.44,.55),vec3(1.,.86,.70),clamp((b-bb)*4.+.5,0.,1.)),vec3(.12,.27,.40),N);
 return mix(c,bc,m*(.72-.35*N));}
float sirt(float x,float s){float a=.5,v=0.;vec2 p=vec2(x,s);for(int i=0;i<6;i++){v+=a*(1.-abs(2.*ns(p)-1.));p=p*2.03+3.1;a*=.47;}return v;}
vec3 dunya(vec2 p){
 vec3 c=gok(p);float y=p.y-HY;
 vec3 pus=mix(vec3(1.,.74,.60),vec3(.20,.48,.53),N);
 for(int i=0;i<4;i++){float k=float(i),x=p.x+CAM*(.022+.02*k)+k*4.7;
  float vadi=smoothstep(.0,.62,abs(p.x-.16+CAM*.02));
  float e=(sirt(x*(1.25+k*.55),k*9.+2.)-.30)*(.80-k*.17)*mix(.30,1.,vadi)+.012;
  float a=smoothstep(-.0012,.0012,e-y);
  if(a>0.){
   float dx=.012;float e2=(sirt((x+dx)*(1.25+k*.55),k*9.+2.)-.30)*(.80-k*.17)*mix(.30,1.,vadi)+.012;
   float doku=fbm(vec2(x*16.+y*9.,y*30.+k*5.));
   float is=clamp(.5+(e-e2)*14.*sign(p.x-.16)+(doku-.5)*1.1,0.,1.);
   vec3 koyu=mix(mix(vec3(.43,.41,.60),vec3(.09,.31,.32),k/3.),mix(vec3(.08,.20,.33),vec3(.015,.08,.13),k/3.),N);
   vec3 acik=mix(mix(vec3(.96,.67,.62),vec3(.47,.56,.33),k/3.),mix(vec3(.18,.43,.50),vec3(.05,.20,.24),k/3.),N);
   vec3 mc=mix(koyu,acik,is);
   mc=mix(mc,mix(vec3(1.,.91,.82),vec3(.5,.8,.84),N),smoothstep(.17,.27,y+(doku-.5)*.12)*(1.-k/3.)*.75);
   // şelale
   if(i==1){float w=abs(p.x+.36+CAM*.042+sin(y*24.)*.004);float f=smoothstep(.010,.002,w)*smoothstep(.0,.02,e-y-.012);
    mc=mix(mc,mix(vec3(1.,.96,.9),vec3(.6,.96,.95),N),f*(.65+.35*ns(vec2(p.x*260.,y*36.+T*3.))));}
   mc=mix(pus,mc,smoothstep(-.03,.14+.02*k,y)*(.72+k*.09));
   c=mix(c,mc,a);}
 }
 return c+pus*.32*exp(-abs(y)*26.);}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec3 c;
 if(p.y>HY) c=dunya(p);
 else{
  float s=max((HY-p.y)*2.,.002);vec2 w=vec2(p.x/s+CAM,1./s);
  float gx=0.,ha=0.;float sol=smoothstep(.0,.13,s);
  vec2 q=vec2(w.x*2.3,w.y*5.);
  gx=(fbm(q+vec2(T*.12,T*.35))-.47)+(ns(q*3.1-vec2(T*.2,T*.6))-.5)*.35;
  for(int i=0;i<8;i++){vec4 e=HL[i];float ya=T-e.z;if(ya<7.){
    float d=length((w-e.xy)*vec2(1.,.55));float f=d-ya*.24;
    float hh=sin(f*48.)*exp(-f*f*75.)*exp(-ya*.55);gx+=hh*.75;ha+=max(hh,0.);}}
  vec2 m=vec2(p.x+gx*.05*sol,2.*HY-p.y+gx*.085*sol);m.y=max(m.y,HY+.001);
  c=dunya(m);
  vec3 dip=mix(vec3(.05,.40,.46),vec3(.01,.13,.22),N);
  float fr=smoothstep(.95,.05,s);c=mix(dip+c*.32,c*.90,fr*.75+.1);
  // güneşin suya serptiği ışık
  float yol=exp(-pow((p.x-.16+CAM*.012)/(.05+s*.22),2.));
  float pr=smoothstep(.62,.86,ns(vec2(w.x*17.,w.y*26.)+vec2(T*.5,T*1.3))+gx*.35);
  c+=mix(vec3(1.,.82,.52),vec3(.55,.95,.9),N)*pr*(yol*.9+.05)*smoothstep(.0,.08,s)*smoothstep(.95,.35,s);
  c+=mix(vec3(1.,.9,.7),vec3(.3,1.,.88),N)*ha*.42;}
 c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c));
 float v=length(p/vec2(R.x/R.y,1.));c*=1.-.35*v*v;
 gl_FragColor=vec4(c+(h1(gl_FragCoord.xy)-.5)/200.,1);}`;

// Sprite: M=0 ağaç, 1 suda yansıma, 2 hale, 3 ön plan
const SVS = `attribute vec2 a;uniform vec4 K;uniform vec2 R;uniform float M;varying vec2 u;varying vec2 sp;
void main(){u=a*.5+.5;float y=(M==1.)?(${SU}-u.y):(u.y-${SU});if(M==3.)y=u.y;
 vec2 p=vec2(K.x+a.x*.5*K.z,K.y+y*K.w);sp=p;gl_Position=vec4(p.x*2.*R.y/R.x,p.y*2.,0,1);}`;
const SFS = ORTAK + `uniform sampler2D X;uniform float M,G,S;varying vec2 u;varying vec2 sp;
void main(){vec2 v=u;
 if(M==2.){float d=length((u-vec2(.5,.55))*2.);float a=pow(max(1.-d,0.),2.)*G;
  gl_FragColor=vec4(mix(vec3(1.,.72,.4)*.13,vec3(.25,.75,.7)*.30,N)*a,0);return;}
 float h=max(v.y-${SU},0.);
 v.x+=sin(T*.9+S*7.+v.y*3.)*h*h*.022+sin(T*2.3+v.x*26.+v.y*18.)*h*.0022;
 if(M==1.){float s=(HY-sp.y)*2.;v.x+=(ns(vec2(sp.x/s*5.,5./s+T*1.1))-.5)*.05*(.25+h*2.);}
 vec4 c=texture2D(X,v);vec3 kenar=vec3(0);
 if(M<2.){float d=length((v-vec2(.5,${SU}))*vec2(1.,1.))+(ns(v*22.)-.5)*.1;float r=G*1.25;
  float a=smoothstep(r,r-.07,d);kenar=vec3(1.,.86,.5)*smoothstep(.10,.0,abs(d-r+.04))*c.a*(1.-smoothstep(.85,1.,G));c*=a;kenar*=a;}
 float L=max(c.r,max(c.g,c.b));
 vec3 gece=c.rgb*vec3(.24,.46,.62)+c.rgb*smoothstep(.55,1.,L)*.62;
 c.rgb=mix(c.rgb*vec3(1.04,.98,.92),gece,N)+kenar;
 if(M==1.)c*=.66*smoothstep(1.,.25,u.y);
 gl_FragColor=c;}`;
// Işık zerreleri
const PVS = `attribute vec3 a;uniform float T,N,CAM;uniform vec2 R;varying float o;void main(){
 float w=R.x/R.y;vec2 p=vec2((fract(a.x+T*.006*(a.z+.3)+sin(T*.2+a.y*40.)*.02-CAM*.05*a.z)-.5)*w*1.1,a.y*.8-.5+sin(T*.35+a.x*50.)*.03);
 o=(.35+.65*sin(T*(.7+a.z)+a.x*90.))*(.35+N*.6);gl_Position=vec4(p.x*2./w,p.y*2.,0,1);gl_PointSize=R.y*(.004+.009*a.z);}`;
const PFS = `precision highp float;uniform float N;varying float o;void main(){float d=length(gl_PointCoord-.5)*2.;
 float a=(pow(max(1.-d,0.),3.)+.5*smoothstep(.22,.0,d))*max(o,0.);gl_FragColor=vec4(mix(vec3(1.,.88,.6),vec3(.75,1.,.7),N)*a,0);}`;

function prog(v, f) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; return {p, u: n => n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))};
}
const P = prog(VS, FS), Q = prog(SVS, SFS), Z = prog(PVS, PFS);
const tampon = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };

let tohum = 7; const rs = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
const quad = tampon([-1, -1, 1, -1, -1, 1, 1, 1]), zerre = tampon(Array.from({length: 270}, rs));
const ara = (a, b) => a + (b - a) * rs();

function doku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function yaprak(g, x, y, r, a, renk) { g.fillStyle = renk; g.beginPath(); g.ellipse(x, y, r, r * .5, a, 0, 7); g.fill(); }
function cizgi(g, x, y, X, Y, k, r) { g.strokeStyle = r; g.lineWidth = k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }
function cicek(g, x, y, r, renk) {
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; yaprak(g, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .5, r * .6, a, renk); }
  g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill();
}
const CICEK = ['#ffd9e4', '#fff3d6', '#f7a6bd', '#ffc56b', '#c9b8ff'];
function adacik(g, W, H) {
  const y0 = H * (1 - SU), cx = W / 2, tepe = x => 46 * Math.pow(Math.max(0, 1 - Math.pow((x - cx) / (W * .30), 2)), .7);
  const gr = g.createLinearGradient(0, y0 - 46, 0, y0 + 8); gr.addColorStop(0, '#7f9f4c'); gr.addColorStop(.6, '#3e6b45'); gr.addColorStop(1, '#23453f');
  g.fillStyle = gr; g.beginPath(); g.moveTo(cx - W * .3, y0);
  for (let x = cx - W * .3; x <= cx + W * .3; x += 4) g.lineTo(x, y0 - tepe(x));
  g.quadraticCurveTo(cx, y0 + 20, cx - W * .3, y0); g.fill();
  for (let i = 0; i < 1500; i++) {
    const x = cx + (rs() + rs() - 1) * W * .3, t = tepe(x), y = y0 - t * rs(), b = ara(7, 20);
    cizgi(g, x, y, x + ara(-6, 6), y - b, 1.6, `hsl(${ara(75, 135)} ${ara(35, 55)}% ${ara(24, 56)}%)`);
  }
  for (let i = 0; i < 90; i++) { const x = cx + (rs() + rs() - 1) * W * .28; cicek(g, x, y0 - tepe(x) * rs() - 7, ara(3, 6.5), CICEK[i % 5]); }
}
function agac(ton, doy) {
  return (g, W, H) => {
    const uc = [], dal = [];
    (function bol(x, y, a, u, k, d) {
      a = Math.max(-Math.PI / 2 - 1.2, Math.min(-Math.PI / 2 + 1.2, a)); // dallar aşağı sarkmasın
      const n = 7; let X = x, Y = y;
      for (let i = 0; i < n; i++) { a += ara(-.09, .09); const nx = X + Math.cos(a) * u / n, ny = Y + Math.sin(a) * u / n; dal.push([X, Y, nx, ny, k * (1 - .32 * i / n)]); X = nx; Y = ny; }
      if (d < 5) uc.push([X, Y, d]);
      if (!d) return;
      const c = d > 4 ? 3 : 2 + (rs() > .55);
      for (let i = 0; i < c; i++) bol(X, Y, a + (i - (c - 1) / 2) * ara(.5, .78) + ara(-.12, .12) - Math.cos(a) * .06, u * ara(.70, .84), k * .63, d - 1);
    })(W / 2, H * (1 - SU) - 34, -Math.PI / 2 + ara(-.06, .06), H * .168, 40, 6);
    for (const [x, y, X, Y, k] of dal) cizgi(g, x, y, X, Y, k, '#3a2a33');
    for (const [x, y, X, Y, k] of dal) if (k > 3) { cizgi(g, x + k * .2, y, X + k * .2, Y, k * .42, '#8a6253'); cizgi(g, x + k * .34, y, X + k * .34, Y, k * .12, '#e0ac84'); }
    // koyudan açığa beş kat yaprak: hacim hissi buradan gelir
    for (let kat = 0; kat < 5; kat++) for (const [x, y] of uc) for (let i = 0; i < 9; i++) {
      const a = rs() * 7, r = Math.sqrt(rs()) * (40 - kat * 4), X = x + Math.cos(a) * r + kat * 3.5 - 6, Y = y + Math.sin(a) * r * .75 - kat * 5 + 9;
      if (X < 14 || X > W - 14 || Y < 14) continue;
      yaprak(g, X, Y, ara(4, 8.5), rs() * 7, `hsla(${ton + kat * 4 + ara(-9, 9)} ${doy}% ${20 + kat * 14 + ara(-5, 5)}% / .92)`);
    }
    adacik(g, W, H);
  };
}
function hurma(g, W, H) {
  let x = W / 2, y = H * (1 - SU) - 30; const adim = 46;
  for (let i = 0; i < adim; i++) {
    const X = W / 2 + Math.sin(i / adim * 1.7) * 70, Y = y - H * .0115, k = 34 - i * .3;
    cizgi(g, x, y, X, Y, k, i % 2 ? '#5b4038' : '#432f33'); cizgi(g, x + k * .2, y, X + k * .2, Y, k * .3, i % 2 ? '#c08c62' : '#94684f'); x = X; y = Y;
  }
  for (let kat = 0; kat < 3; kat++) for (let i = 0; i < 15; i += 1 + (kat > 0)) {
    const a = -Math.PI / 2 + (i - 7) * .25 + ara(-.12, .12), L = ara(280, 400) - kat * 45; let px = x, py = y;
    for (let t = 0; t < 1; t += .022) {
      const X = x + Math.cos(a) * L * t, Y = y + Math.sin(a) * L * t * .85 + t * t * (250 - kat * 50), yo = Math.atan2(Y - py, X - px), b = 46 * Math.sin(Math.PI * Math.min(1, t * .9 + .1));
      const r = `hsl(${128 - kat * 24 + ara(-8, 8)} ${44 + kat * 6}% ${19 + kat * 14 + ara(-4, 7)}%)`;
      cizgi(g, px, py, X, Y, 5, r); for (const s of [-1, 1]) cizgi(g, X, Y, X + Math.cos(yo + s * .75) * b, Y + Math.sin(yo + s * .75) * b + 12, 2.6, r);
      px = X; py = Y;
    }
  }
  for (let i = 0; i < 170; i++) { const s = i % 2 ? 1 : -1, t = rs(); g.fillStyle = `hsl(${ara(22, 42)} 88% ${ara(38, 68)}%)`; g.beginPath(); g.ellipse(x + s * (16 + t * 34) + ara(-15, 15) * (1 - t * .5), y + 14 + t * 92, 6, 9, 0, 0, 7); g.fill(); }
  adacik(g, W, H);
}
const AGAC = [agac(36, 86), agac(338, 70), hurma, agac(168, 50), agac(88, 48)].map(f => doku(1024, 1024, f));
const ON = doku(2048, 512, (g, W, H) => {
  const k = x => Math.pow(Math.abs(x / W - .5) * 2, 1.7);
  for (let i = 0; i < 2600; i++) {
    const x = rs() * W, t = i / 2600, b = (40 + 330 * k(x)) * ara(.45, 1), eg = ara(-50, 50);
    g.strokeStyle = `hsl(${ara(105, 165)} ${ara(30, 48)}% ${7 + t * 24 + ara(0, 7)}%)`; g.lineWidth = ara(2.5, 6);
    g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + eg * .2, H - b * .6, x + eg, H - b); g.stroke();
  }
  for (let i = 0; i < 120; i++) { const x = rs() * W, b = (30 + 330 * k(x)) * ara(.35, 1); cizgi(g, x, H, x + 6, H - b, 3, '#2f5b41'); cicek(g, x + 6, H - b, ara(8, 19), CICEK[i % 5]); }
});

// ---- durum ----
const agaclar = [], halka = new Float32Array(32).fill(-99);
let cam = 0, hedef = 0, hi = 0, bas = null, t0 = performance.now(), sabitN = null, yazi = 0;
const arg = new URLSearchParams(location.search); if (arg.has('gece')) sabitN = +arg.get('gece');
const simdi = () => (performance.now() - t0) / 1000 + 20;
const dik = (X, s, tur, dogum) => { agaclar.push({X, s, tur, dogum, S: rs()}); agaclar.sort((a, b) => a.s - b.s); };
dik(-2.5, .17, 1, -50); dik(2.9, .20, 0, -50); dik(-1.35, .36, 2, -50); dik(1.32, .42, 1, -50);
const SOZLER = ['Diktiğin an büyüdü. Beklemek yok.', 'Hiç acelen olmasaydı, ne dikerdin?', 'Bu gölgede kiminle oturmak isterdin?', 'Bin yıl sonra da burada olacak.', 'Peki ya bu nehrin kaynağında ne var?'];
function soyle(m) { clearTimeout(soyle.z); soz.style.opacity = 0; soyle.z = setTimeout(() => { soz.textContent = m; soz.style.opacity = 1; soyle.z = setTimeout(() => soz.style.opacity = 0, 6500); }, 900); }
function dokun(cx, cy) {
  const h = innerHeight, x = (cx - innerWidth / 2) / h, s = (UFUK - (.5 - cy / h)) * 2, t = simdi();
  if (s < .06) return;
  const X = x / s + cam; halka.set([X, 1 / s, t, 0], hi * 4); hi = (hi + 1) % 8;
  const S = Math.min(s, .7);
  if (agaclar.some(a => Math.abs(a.X - X) < .42 && Math.abs(Math.log(a.s / S)) < .28)) return;
  if (agaclar.length >= 16) { let e = agaclar[0]; for (const a of agaclar) if (a.dogum < e.dogum) e = a; agaclar.splice(agaclar.indexOf(e), 1); }
  dik(X, S, yazi % 5, t + .5); soyle(SOZLER[yazi++ % SOZLER.length]);
}
cv.addEventListener('pointerdown', e => { if (!e.isPrimary) return; cv.setPointerCapture(e.pointerId); bas = {x: e.clientX, y: e.clientY, c: hedef, k: 0}; });
cv.addEventListener('pointermove', e => { if (!bas || !e.isPrimary) return; const d = e.clientX - bas.x; if (Math.hypot(d, e.clientY - bas.y) > 12) bas.k = 1; if (bas.k) hedef = Math.max(-3, Math.min(3, bas.c - d / innerHeight * 2.4)); });
cv.addEventListener('pointerup', e => { if (bas && e.isPrimary) { if (!bas.k) dokun(e.clientX, e.clientY); bas = null; } });
cv.addEventListener('pointercancel', () => bas = null);
addEventListener('contextmenu', e => e.preventDefault());

let olcek = Math.min(devicePixelRatio || 1, 1.5), son = 0, yavas = 0;
function kare(now) {
  requestAnimationFrame(kare);
  // cihaz zorlanırsa çözünürlüğü kendiliğinden düşür
  const dt = now - son; son = now; if (dt < 250) yavas = yavas * .95 + dt * .05; if (yavas > 26 && olcek > .65) { olcek *= .85; yavas = 16; }
  const w = Math.round(innerWidth * olcek), h = Math.round(innerHeight * olcek); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); cam += (hedef - cam) * Math.min(1, dt / 220);
  const T = simdi(), d = .5 - .5 * Math.cos((T - 20) / 100 * 2 * Math.PI), N = sabitN ?? d * d * (3 - 2 * d);
  const kur = o => { gl.useProgram(o.p); gl.uniform1f(o.u('T'), T); gl.uniform1f(o.u('N'), N); gl.uniform1f(o.u('CAM'), cam); gl.uniform2f(o.u('R'), w, h); };
  gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND); kur(P); gl.uniform4fv(P.u('HL'), halka); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); kur(Q);
  const bs = (m, x, y, W, H, G, S, t) => { gl.uniform1f(Q.u('M'), m); gl.uniform4f(Q.u('K'), x, y, W, H); gl.uniform1f(Q.u('G'), G); gl.uniform1f(Q.u('S'), S); gl.bindTexture(gl.TEXTURE_2D, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const L = agaclar.map(a => { const g = Math.max(0, Math.min(1, (T - a.dogum) / 4.5)); return {a, G: 1 - Math.pow(1 - g, 2.2), x: (a.X - cam) * a.s, y: UFUK - a.s / 2, b: .10 + a.s * 1.05}; });
  for (const o of L) bs(1, o.x, o.y, o.b, o.b, o.G, o.a.S, AGAC[o.a.tur]);
  for (const o of L) { bs(2, o.x, o.y, o.b * 1.7, o.b * 1.4, o.G, 0, AGAC[0]); bs(0, o.x, o.y, o.b, o.b, o.G, o.a.S, AGAC[o.a.tur]); }
  const gen = Math.max(w / h * 1.3, 1.3); bs(3, -cam * .06, -.52, gen, .30, 1, .3, ON);
  kur(Z); gl.bindBuffer(gl.ARRAY_BUFFER, zerre); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, 90);
}
requestAnimationFrame(kare);
