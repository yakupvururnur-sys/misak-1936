'use strict';
// Tek resme derinlik haritasıyla 3B his veren görüntü motoru.
const glc = document.getElementById('gl'), ustc = document.getElementById('ust'), g2 = ustc.getContext('2d');
const gl = glc.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'});
const M = {w: 1, h: 1, buy: 1, T: 0, cx: 0, cy: 0, hx: 0, hy: 0, sx: 0, sy: 0, z: 1.1, a: null, b: null, p: 1, ox: .5, oy: .5, ton: [1, 1, 1], tonH: [1, 1, 1], beyaz: 0, beyazH: 0, sis: 0, sisH: 0, cn: 0, go: 0, dl: 0, dlH: 0, ex: 0, ey: 0, eg: [0, 0], th: new Float32Array(12).fill(9), ti: 0};
function halkaAt(x, y, g = 1) { const [u, v] = tersi(x, y); M.th.set([u, v, 0, g], M.ti * 4); M.ti = (M.ti + 1) % 3; }
const FS = `precision highp float;
uniform sampler2D A,B,D,E;uniform vec4 KA,KB;uniform vec2 R,C,S,O;uniform float T,P,Z,BY,SI,DA,DB,DL,CN,GO;uniform vec3 TN;uniform vec4 TH[3];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec2 hc(vec2 u,vec2 k){return (k+clamp(u,.012,.988))/${IZGARA}.;}
float dr(vec2 u,vec2 k){return texture2D(D,hc(u,k)).r;}
vec3 al(sampler2D X,vec2 q,vec4 K,float z,float dal,float dol,float cn){
 vec2 u=.5+q/(Z*K.w*z)+C,v=u;float d=.5;
 for(int i=0;i<5;i++){d=dr(v,K.xy);v=u+(d-.45)*(S-(u-.5)*dol);} // yakın olan daha çok kayar: gerçek derinlik
 vec3 m=texture2D(E,hc(v,K.xy)).rgb;float sel=smoothstep(.7,.92,m.g),su=smoothstep(.26,.46,m.g)*(1.-sel),yap=smoothstep(.25,.8,m.b);
 su=max(su,step(K.z,v.y)*smoothstep(0.,.05,v.y-K.z)*(1.-smoothstep(.55,.9,d))*(1.-yap));
 // dokunuş dalgası: su halkalanır, yaprak titrer
 float par=0.;for(int i=0;i<3;i++){vec4 h=TH[i];if(h.z<2.6){vec2 e=v-h.xy;float l=length(e)+1e-4,f=l-h.z*.16;float w=sin(f*95.)*exp(-f*f*420.)*exp(-h.z*1.5)*h.w*(.25+su*1.6+yap);v+=e/l*w*.011;par+=max(w,0.)*su*.8;}}
 // rüzgâr bitkilerde dolaşır
 float ruz=ns(vec2(v.x*2.6-T*.55,v.y*2.+T*.1));v+=yap*vec2((ns(v*9.+T*.9)-.5)*.0085+(ruz-.45)*.011,(ns(v*11.-T*.8)-.5)*.0045)*(.45+d*.75);
 // su yüzeyi
 float kd=.16+d*1.1;vec2 wq=vec2(v.x*17./kd,v.y*46./kd);float n=ns(wq+vec2(T*.35,T*1.05))-.5,n2=ns(wq*1.9-vec2(T*.5,T*.8))-.5;
 v+=su*vec2(n+n2*.5,(n2+n*.4)*.7)*.0125*kd;par+=su*su*(1.-dal)*smoothstep(.14,.62,n+n2*.35)*.42;
 // canlılar: nefes, yüzüş, dörtnal
 float cm=smoothstep(.5,.75,d)*(1.-m.r);v.y+=cm*(cn<1.?cn*.008*sin(T*1.5):cn<2.?.013*sin(v.x*6.5-T*1.8):.0055*sin(T*8.+v.x*9.));
 v+=dal*.0045*vec2(sin(v.y*17.+T*1.1)+sin(v.y*31.-T*.8)*.5,cos(v.x*15.+T*.9));
 // akış: gökyüzü yavaşça sürüklenir, şelale düşer (iki fazlı, dikişsiz)
 float p1=fract(T/17.),p2=fract(T/17.+.5),q1=fract(T/1.15+ns(v*30.)*.35),q2=fract(q1+.5);
 vec2 f1=m.r*vec2(-.05,.006)*(p1-.5)+sel*vec2(0.,-.055)*(q1-.5),f2=m.r*vec2(-.05,.006)*(p2-.5)+sel*vec2(0.,-.055)*(q2-.5);
 float g1=mix(1.,texture2D(E,hc(v+f1,K.xy)).r,m.r),g2=mix(1.,texture2D(E,hc(v+f2,K.xy)).r,m.r);
 vec3 c1=texture2D(X,clamp(v+f1*g1,.002,.998)).rgb,c2=texture2D(X,clamp(v+f2*g2,.002,.998)).rgb;
 vec3 c=mix(c1,c2,mix(abs(2.*p1-1.),abs(2.*q1-1.),step(.01,sel)));float L=dot(c,vec3(.3,.6,.1));
 c+=par*(.04+L*.6)*vec3(1.,.95,.85);c+=sel*L*(ns(vec2(v.x*120.,v.y*22.-T*7.))-.45)*.28;
 c*=1.-GO*(1.-m.r)*.26*smoothstep(.42,.72,ns(v*vec2(1.7,2.6)+vec2(T*.07,T*.02))); // bulut gölgeleri
 float sic=smoothstep(.62,.95,L)*smoothstep(.0,.35,c.r-c.b);c*=1.+sic*(ns(vec2(T*4.5,v.x*5.))-.5)*.22; // alev ve fener titremesi
 c+=smoothstep(.75,1.,L)*(.04+.04*sin(T*.8+v.x*6.))*vec3(1.,.94,.8);
 return c;}
void main(){
 vec2 px=vec2(gl_FragCoord.x-.5*R.x,.5*R.y-gl_FragCoord.y);vec2 q=px/max(R.x,R.y);vec3 c;
 if(P>=1.)c=al(B,q,KB,1.,DB,DL,CN);
 else{vec2 o=(O-.5*R)/max(R.x,R.y);float e=P*P*(3.-2.*P);
  float m=smoothstep(.0,.4,P*1.7-.35-length(q-o)*.5-ns(q*6.+T*.1)*.3);
  c=vec3(0);if(m<1.)c+=(1.-m)*al(A,o*e*.55+(q-o*e*.55)/(1.+e*1.1),KA,1.,DA,DL+e*.75,0.); // içine yürüyerek geç
  if(m>0.)c+=m*al(B,q,KB,1.+.22*pow(1.-P,2.),DB,DL-.5*pow(1.-P,2.),CN);
  c+=vec3(1.,.9,.68)*m*(1.-m)*1.1;}
 c*=TN;
 if(SI>0.){float n=ns(q*3.+vec2(T*.09,T*.03))*.6+ns(q*7.-vec2(T*.12,0.))*.4;c=mix(c,vec3(1.,.93,.9),SI*smoothstep(.15,.85,n));}
 if(BY>0.){float r=length(q);vec3 l=mix(vec3(1.,.985,.94),vec3(.99,.88,.66),smoothstep(0.,.75,r+.05*sin(T*.6)));c=mix(c,l,BY);}
 c=mix(c,c*c*(3.-2.*c),.22*(1.-BY));c*=1.-.34*dot(q,q)*(1.-BY);c+=(h1(gl_FragCoord.xy+fract(T)*61.)-.5)*.018; // film dokusu
 gl_FragColor=vec4(c,1);}`;
const prg = gl.createProgram();
for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(prg, o); }
gl.linkProgram(prg); gl.useProgram(prg);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prg, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prg, 'a'), 2, gl.FLOAT, false, 0, 0);
const U = {}; for (const n of ['A', 'B', 'D', 'KA', 'KB', 'R', 'C', 'S', 'O', 'T', 'P', 'Z', 'BY', 'SI', 'DA', 'DB', 'TN', 'E', 'DL', 'CN', 'GO', 'TH']) U[n] = gl.getUniformLocation(prg, n);
gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.D, 2); gl.uniform1i(U.E, 4);

function yukle(yol) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = yol; }); }
function dokuYap(i, birim) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + birim); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
// Resim belleği: indirilenler tutulur, ekran kartında en fazla 5 doku kalır
const resim = {}, doku = new Map();
const resimAl = n => resim[n] || (resim[n] = yukle('img/' + n + '.webp').catch(e => { delete resim[n]; throw e; }));
async function dokuAl(n) { if (doku.has(n)) { const t = doku.get(n); doku.delete(n); doku.set(n, t); return t; } const i = await resimAl(n), t = dokuYap(i, 3); doku.set(n, t); for (const [k, v] of doku) { if (doku.size <= 5) break; if (k !== n && M.a?.n !== k && M.b?.n !== k) { gl.deleteTexture(v); doku.delete(k); } } const L = Object.keys(resim); if (L.length > 14) for (const k of L.slice(0, L.length - 14)) if (k !== n) delete resim[k]; return t; }
async function sahneGoster(s, ox, oy) {
  const n = s.r, t = await dokuAl(n), i = SIRA.indexOf(n);
  M.a = M.b; M.b = {n, t, k: [i % IZGARA, i / IZGARA | 0, s.su ?? 2, s.yak || 1], d: s.dalga || 0}; M.cn = s.canli || 0; M.go = s.golge ?? (s.kip === 'gece' ? 0 : 1); M.dl = 0; if (!M.a) M.a = M.b;
  M.p = M.a === M.b ? 1 : 0; M.ox = ox ?? M.w / 2; M.oy = oy ?? M.h * .45; M.hx = 0; M.hy = s.hy || 0; M.tonH = s.ton || [1, 1, 1]; M.beyazH = s.beyaz || 0; M.sisH = s.sis || 0;
}
// Resimdeki bir nokta (0-1) ekranda nerede?
function ekr(u, v, d = .5) { const z = M.z * (M.b?.k[3] || 1) * M.buy; return [M.w / 2 + (u - .5 - M.cx - (d - .45) * M.sx) * z, M.h / 2 + (v - .5 - M.cy - (d - .45) * M.sy) * z, z]; }
function tersi(x, y) { const z = M.z * (M.b?.k[3] || 1) * M.buy; return [(x - M.w / 2) / z + .5 + M.cx, (y - M.h / 2) / z + .5 + M.cy]; }
function sinir() { const z = M.z * (M.b?.k[3] || 1); const mx = Math.max(0, .5 - M.w / M.buy / z / 2 - .02), my = Math.max(0, .5 - M.h / M.buy / z / 2 - .02); M.hx = Math.max(-mx, Math.min(mx, M.hx)); M.hy = Math.max(-my, Math.min(my, M.hy)); }
let olc = Math.min(devicePixelRatio || 1, 2), sonT = 0;
function boyut() {
  M.w = innerWidth; M.h = innerHeight; M.buy = Math.max(M.w, M.h);
  glc.width = M.w * olc; glc.height = M.h * olc; const k = Math.min(olc, 1.5); ustc.width = M.w * k; ustc.height = M.h * k; M.k2 = k;
}
addEventListener('resize', boyut); boyut();
// Takılırsa netliği azaltıp akıcılığı korur; azaltmak işe yaramıyorsa eski netliğe döner
let hz = {t: 0, n: 0, once: 0, kilit: 0};
function hizAyar(dt) { if (hz.kilit || M.p < 1) { hz.t = hz.n = 0; return; } hz.t += dt; hz.n++; if (hz.t < 2) return; const o = hz.t / hz.n * 1000; hz.t = hz.n = 0; if (hz.once && o > hz.once * .93) { olc = hz.eski; hz.kilit = 1; boyut(); return; } hz.once = 0; if (o > 20 && olc > .95) { hz.once = o; hz.eski = olc; olc *= .8; boyut(); } }
const adimlar = []; // her karede çağrılanlar (parçacık, oyun)
function kare(now) {
  requestAnimationFrame(kare); const dt = Math.min(.05, (now - sonT) / 1000 || .016); sonT = now;
  hizAyar(dt);
  M.T += dt; sinir(); const y = 1 - Math.exp(-dt * 6); M.cx += (M.hx - M.cx) * y; M.cy += (M.hy - M.cy) * y;
  M.ex += (M.eg[0] - M.ex) * y; M.ey += (M.eg[1] - M.ey) * y; for (const i of [2, 6, 10]) M.th[i] += dt; M.dl += ((M.dlH || .05 + .06 * Math.sin(M.T * .17)) - M.dl) * (1 - Math.exp(-dt * 1.4));
  M.sx = Math.sin(M.T * .23) * .026 + M.cx * .24 + M.ex * .06; M.sy = Math.cos(M.T * .19) * .012 + M.cy * .2 + M.ey * .05; if (M.p < 1) M.p = Math.min(1, M.p + dt / 1.7);
  const yy = 1 - Math.exp(-dt * 2.2); for (let i = 0; i < 3; i++) M.ton[i] += (M.tonH[i] - M.ton[i]) * yy; M.beyaz += (M.beyazH - M.beyaz) * yy; M.sis += (M.sisH - M.sis) * yy;
  if (M.b) {
    gl.viewport(0, 0, glc.width, glc.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M.a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M.b.t);
    gl.uniform4fv(U.KA, M.a.k); gl.uniform4fv(U.KB, M.b.k); gl.uniform1f(U.DA, M.a.d); gl.uniform1f(U.DB, M.b.d); gl.uniform2f(U.R, glc.width, glc.height); gl.uniform2f(U.C, M.cx, M.cy); gl.uniform2f(U.S, M.sx, M.sy); gl.uniform2f(U.O, M.ox * olc, M.oy * olc);
    gl.uniform1f(U.T, M.T % 1700); gl.uniform1f(U.DL, M.dl); gl.uniform1f(U.CN, M.cn); gl.uniform1f(U.GO, M.go); gl.uniform4fv(U.TH, M.th); gl.uniform1f(U.P, M.p); gl.uniform1f(U.Z, M.z); gl.uniform1f(U.BY, M.beyaz); gl.uniform1f(U.SI, M.sis); gl.uniform3fv(U.TN, M.ton); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  g2.setTransform(M.k2, 0, 0, M.k2, 0, 0); g2.clearRect(0, 0, M.w, M.h); for (const f of adimlar) f(dt);
}
// Tableti eğince manzara da eğilir
let egilme0 = null;
function egim(e) { if (e.beta == null) return; const a = (screen.orientation?.angle ?? window.orientation ?? 0) % 360, [x, y] = a === 90 ? [e.beta, -e.gamma] : a === 270 || a === -90 ? [-e.beta, e.gamma] : a === 180 ? [-e.gamma, -e.beta] : [e.gamma, e.beta]; if (!egilme0 || egilme0.a !== a) egilme0 = {x, y, a}; egilme0.x += (x - egilme0.x) * .004; egilme0.y += (y - egilme0.y) * .004; M.eg = [Math.max(-1, Math.min(1, (x - egilme0.x) / 22)), Math.max(-1, Math.min(1, (y - egilme0.y) / 22))]; }
function egimAc() { try { const D = window.DeviceOrientationEvent; if (!D) return; if (D.requestPermission) D.requestPermission().then(r => { if (r === 'granted') addEventListener('deviceorientation', egim); }).catch(() => 0); else addEventListener('deviceorientation', egim); } catch (e) { } }
