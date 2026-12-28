'use strict';
// Tek resme derinlik haritasıyla 3B his veren görüntü motoru.
const glc = document.getElementById('gl'), ustc = document.getElementById('ust'), g2 = ustc.getContext('2d');
const gl = glc.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'});
const M = {w: 1, h: 1, buy: 1, T: 0, cx: 0, cy: 0, hx: 0, hy: 0, sx: 0, sy: 0, z: 1.1, a: null, b: null, p: 1, ox: .5, oy: .5, ton: [1, 1, 1], tonH: [1, 1, 1], beyaz: 0, beyazH: 0, sis: 0, sisH: 0};
const FS = `precision highp float;
uniform sampler2D A,B,D;uniform vec4 KA,KB;uniform vec2 R,C,S,O;uniform float T,P,Z,BY,SI,DA,DB;uniform vec3 TN;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float dr(vec2 u,vec2 k){return texture2D(D,(k+clamp(u,.012,.988))/8.).r;}
vec3 al(sampler2D X,vec2 q,vec4 K,float z,float dal){
 vec2 u=.5+q/(Z*K.w*z)+C;vec2 v=u;
 for(int i=0;i<4;i++)v=u+(dr(v,K.xy)-.45)*S;
 float par=0.;
 if(v.y>K.z){float k=v.y-K.z,y=1./(k+.05);float n=ns(vec2(v.x*22.*(1.-k),y*3.+T*1.1))-.5;float e=smoothstep(0.,.05,k)*(1.-smoothstep(.55,.9,dr(v,K.xy)));
  v.x+=n*.011*e*(.4+k*2.);v.y+=(ns(vec2(v.x*15.,y*4.-T*1.4))-.5)*.008*e;par=e*smoothstep(.74,.95,ns(vec2(v.x*70.,y*9.+T*1.8)));}
 v+=dal*.0045*vec2(sin(v.y*17.+T*1.1)+sin(v.y*31.-T*.8)*.5,cos(v.x*15.+T*.9));
 vec3 c=texture2D(X,clamp(v,.002,.998)).rgb;float L=dot(c,vec3(.3,.6,.1));
 c+=par*L*vec3(1.,.95,.8)*.5;
 c+=smoothstep(.72,1.,L)*(.05+.05*sin(T*.8+v.x*6.))*vec3(1.,.93,.78);
 return c;}
void main(){
 vec2 px=vec2(gl_FragCoord.x-.5*R.x,.5*R.y-gl_FragCoord.y);vec2 q=px/max(R.x,R.y);vec3 c;
 if(P>=1.)c=al(B,q,KB,1.,DB);
 else{vec2 o=(O-.5*R)/max(R.x,R.y);float e=P*P;
  vec3 a=al(A,o+(q-o)/(1.+e*1.6),KA,1.,DA);vec3 b=al(B,q,KB,1.+.3*pow(1.-P,2.),DB);
  float m=smoothstep(.0,.35,P*1.5-length(q-o)*.55-ns(q*7.+T*.1)*.28);c=mix(a,b,m);
  c+=vec3(1.,.88,.62)*(m*(1.-m)*2.2+pow(max(0.,1.-abs(P*2.-1.)),2.)*.28);}
 c*=TN;
 if(SI>0.){float n=ns(q*3.+vec2(T*.09,T*.03))*.6+ns(q*7.-vec2(T*.12,0.))*.4;c=mix(c,vec3(1.,.93,.9),SI*smoothstep(.15,.85,n));}
 if(BY>0.){float r=length(q);vec3 l=mix(vec3(1.,.985,.94),vec3(.99,.88,.66),smoothstep(0.,.75,r+.05*sin(T*.6)));c=mix(c,l,BY);}
 c*=1.-.32*dot(q,q)*(1.-BY);gl_FragColor=vec4(c,1);}`;
const prg = gl.createProgram();
for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(prg, o); }
gl.linkProgram(prg); gl.useProgram(prg);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prg, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prg, 'a'), 2, gl.FLOAT, false, 0, 0);
const U = {}; for (const n of ['A', 'B', 'D', 'KA', 'KB', 'R', 'C', 'S', 'O', 'T', 'P', 'Z', 'BY', 'SI', 'DA', 'DB', 'TN']) U[n] = gl.getUniformLocation(prg, n);
gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.D, 2);

function yukle(yol) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = yol; }); }
function dokuYap(i, birim) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + birim); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
// Resim belleği: indirilenler tutulur, ekran kartında en fazla 5 doku kalır
const resim = {}, doku = new Map();
const resimAl = n => resim[n] || (resim[n] = yukle('img/' + n + '.webp').catch(e => { delete resim[n]; throw e; }));
async function dokuAl(n) { if (doku.has(n)) { const t = doku.get(n); doku.delete(n); doku.set(n, t); return t; } const i = await resimAl(n), t = dokuYap(i, 3); doku.set(n, t); for (const [k, v] of doku) { if (doku.size <= 5) break; if (k !== n && M.a?.n !== k && M.b?.n !== k) { gl.deleteTexture(v); doku.delete(k); } } const L = Object.keys(resim); if (L.length > 14) for (const k of L.slice(0, L.length - 14)) if (k !== n) delete resim[k]; return t; }
async function sahneGoster(s, ox, oy) {
  const n = s.r, t = await dokuAl(n), i = SIRA.indexOf(n);
  M.a = M.b; M.b = {n, t, k: [i % 8, i >> 3, s.su ?? 2, s.yak || 1], d: s.dalga || 0}; if (!M.a) M.a = M.b;
  M.p = M.a === M.b ? 1 : 0; M.ox = ox ?? M.w / 2; M.oy = oy ?? M.h * .45; M.hx = 0; M.hy = s.hy || 0; M.tonH = s.ton || [1, 1, 1]; M.beyazH = s.beyaz || 0; M.sisH = s.sis || 0;
}
// Resimdeki bir nokta (0-1) ekranda nerede?
function ekr(u, v, d = .5) { const z = M.z * (M.b?.k[3] || 1) * M.buy; return [M.w / 2 + (u - .5 - M.cx - (d - .45) * M.sx) * z, M.h / 2 + (v - .5 - M.cy - (d - .45) * M.sy) * z, z]; }
function tersi(x, y) { const z = M.z * (M.b?.k[3] || 1) * M.buy; return [(x - M.w / 2) / z + .5 + M.cx, (y - M.h / 2) / z + .5 + M.cy]; }
function sinir() { const z = M.z * (M.b?.k[3] || 1); const mx = Math.max(0, .5 - M.w / M.buy / z / 2 - .02), my = Math.max(0, .5 - M.h / M.buy / z / 2 - .02); M.hx = Math.max(-mx, Math.min(mx, M.hx)); M.hy = Math.max(-my, Math.min(my, M.hy)); }
let olc = Math.min(devicePixelRatio || 1, 2), sonT = 0, yavas = 16;
function boyut() {
  M.w = innerWidth; M.h = innerHeight; M.buy = Math.max(M.w, M.h);
  glc.width = M.w * olc; glc.height = M.h * olc; const k = Math.min(olc, 1.5); ustc.width = M.w * k; ustc.height = M.h * k; M.k2 = k;
}
addEventListener('resize', boyut); boyut();
const adimlar = []; // her karede çağrılanlar (parçacık, oyun)
function kare(now) {
  requestAnimationFrame(kare); const dt = Math.min(.05, (now - sonT) / 1000 || .016); if (now - sonT < 200) yavas = yavas * .96 + (now - sonT) * .04; sonT = now;
  if (yavas > 24 && olc > .8) { olc *= .85; yavas = 16; boyut(); } // takılırsa netliği azalt, akıcılığı koru
  M.T += dt; sinir(); const y = 1 - Math.exp(-dt * 6); M.cx += (M.hx - M.cx) * y; M.cy += (M.hy - M.cy) * y;
  M.sx = Math.sin(M.T * .27) * .016 + M.cx * .16; M.sy = Math.cos(M.T * .21) * .008 + M.cy * .16; if (M.p < 1) M.p = Math.min(1, M.p + dt / 1.5);
  const yy = 1 - Math.exp(-dt * 2.2); for (let i = 0; i < 3; i++) M.ton[i] += (M.tonH[i] - M.ton[i]) * yy; M.beyaz += (M.beyazH - M.beyaz) * yy; M.sis += (M.sisH - M.sis) * yy;
  if (M.b) {
    gl.viewport(0, 0, glc.width, glc.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M.a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M.b.t);
    gl.uniform4fv(U.KA, M.a.k); gl.uniform4fv(U.KB, M.b.k); gl.uniform1f(U.DA, M.a.d); gl.uniform1f(U.DB, M.b.d); gl.uniform2f(U.R, glc.width, glc.height); gl.uniform2f(U.C, M.cx, M.cy); gl.uniform2f(U.S, M.sx, M.sy); gl.uniform2f(U.O, M.ox * olc, M.oy * olc);
    gl.uniform1f(U.T, M.T % 1000); gl.uniform1f(U.P, M.p); gl.uniform1f(U.Z, M.z); gl.uniform1f(U.BY, M.beyaz); gl.uniform1f(U.SI, M.sis); gl.uniform3fv(U.TN, M.ton); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  g2.setTransform(M.k2, 0, 0, M.k2, 0, 0); g2.clearRect(0, 0, M.w, M.h); for (const f of adimlar) f(dt);
}
